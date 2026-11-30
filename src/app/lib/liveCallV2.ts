/**
 * ライブコール v2 のパーサ
 *
 * 書式は LRC をベースにする。
 *
 *   [00:48.00]{WOW WOW～}
 *   [00:51.00]
 *   [00:57.10]<00:57.80>{でっかい！}
 *   [00:58.60]
 *
 * - 行頭の `[mm:ss.xx]`（`[h:mm:ss.xx]` も可）はその行の表示開始時刻。
 *   `[t1][t2]...` のように複数書くと、同じ行を複数の時刻に出す（LRC の慣例）。
 * - `{...}` がコール。直前に `<mm:ss.xx>` があればそれがコール開始時刻、
 *   なければ行の時刻がコール開始時刻になる。
 * - `{}` の外のテキストは補足（「（クラップ）」など）として扱う。
 * - 本文のないタイムスタンプ行は「消去マーカー」。直前の行をその時刻で消す。
 *   消去マーカーがなければ、次の行が始まるまで表示を続ける。
 * - タイムスタンプのない行（空行・コメント行など）は無視する。
 */

export type LiveCallV2Segment =
  | { type: "text"; text: string }
  | { type: "call"; text: string; start: number };

export type LiveCallV2Line = {
  /** 行の表示開始時刻（秒） */
  time: number;
  /** 行を消す時刻（秒） */
  end: number;
  segments: LiveCallV2Segment[];
};

/** 最後の行に消去マーカーがないとき、最後のコールから何秒後に消すか */
export const LIVE_CALL_V2_TAIL_SECONDS = 5;

/** コールを言っている間として、コール開始から何秒は中央に残すか */
export const LIVE_CALL_V2_HOLD_SECONDS = 1;

/** カウントダウンを始めるのはコールの何秒前か */
export const LIVE_CALL_V2_LEAD_SECONDS = 2;

const TIME_PATTERN = String.raw`(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:\.\d{1,3})?)`;
const LEADING_TIMESTAMP_RE = new RegExp(String.raw`^\s*\[${TIME_PATTERN}\]`);
const CALL_RE = new RegExp(
  String.raw`(?:<${TIME_PATTERN}>\s*)?\{([^}]*)\}`,
  "g",
);
const INLINE_TIMESTAMP_RE = new RegExp(String.raw`<${TIME_PATTERN}>`, "g");

const toSeconds = (
  hours: string | undefined,
  minutes: string,
  seconds: string,
): number => {
  return (
    (hours ? parseInt(hours, 10) : 0) * 3600 +
    parseInt(minutes, 10) * 60 +
    parseFloat(seconds)
  );
};

const normalizeText = (text: string) =>
  text.replace(/\\n/g, "\n").replace(/\s+$/g, "").replace(/^\s+/g, "");

/** セルの1行分（表示行か消去行）。時刻順に並ぶ */
export type LiveCallV2Entry =
  | { kind: "line"; time: number; segments: LiveCallV2Segment[] }
  | { kind: "clear"; time: number };
type RawEntry = LiveCallV2Entry;

const parseBody = (
  body: string,
  lineTime: number,
  offset: number,
): LiveCallV2Segment[] => {
  const segments: LiveCallV2Segment[] = [];
  const pushText = (raw: string) => {
    // コール以外の場所に書かれた `<...>` は無視する
    const text = normalizeText(raw.replace(INLINE_TIMESTAMP_RE, ""));
    if (text) segments.push({ type: "text", text });
  };

  let lastIndex = 0;
  for (const match of body.matchAll(CALL_RE)) {
    const index = match.index ?? 0;
    pushText(body.slice(lastIndex, index));
    lastIndex = index + match[0].length;

    const text = normalizeText(match[4] ?? "");
    if (!text) continue;
    const start =
      match[2] !== undefined && match[3] !== undefined
        ? toSeconds(match[1], match[2], match[3]) + offset
        : lineTime;
    segments.push({ type: "call", text, start });
  }
  pushText(body.slice(lastIndex));
  return segments;
};

const roundTime = (value: number) => Math.round(value * 1000) / 1000;

/**
 * セルを表示行・消去行の並びに分解する（時刻順、同時刻なら消去行が先）
 */
export const parseLiveCallV2Entries = (
  source: string | null | undefined,
): LiveCallV2Entry[] => {
  if (!source || !source.trim()) return [];

  const entries: RawEntry[] = [];

  for (const rawLine of source.split(/\r\n|\r|\n/)) {
    let rest = rawLine;
    const times: number[] = [];
    let match = rest.match(LEADING_TIMESTAMP_RE);
    while (match) {
      times.push(toSeconds(match[1], match[2], match[3]));
      rest = rest.slice(match[0].length);
      match = rest.match(LEADING_TIMESTAMP_RE);
    }
    if (times.length === 0) continue;

    const body = rest.trim();
    const baseTime = times[0];
    for (const time of times) {
      if (!body) {
        entries.push({ kind: "clear", time });
        continue;
      }
      // 複数タイムスタンプの行では、<...> も同じだけずらす
      const segments = parseBody(body, time, time - baseTime);
      if (segments.length === 0) {
        entries.push({ kind: "clear", time });
        continue;
      }
      entries.push({ kind: "line", time, segments });
    }
  }

  // 同時刻なら消去マーカーを先にして、同じ時刻に始まる行を消さないようにする
  entries.sort((a, b) => {
    if (a.time !== b.time) return a.time - b.time;
    if (a.kind === b.kind) return 0;
    return a.kind === "clear" ? -1 : 1;
  });
  return entries;
};

export const parseLiveCallV2 = (
  source: string | null | undefined,
): LiveCallV2Line[] | null => {
  const entries = parseLiveCallV2Entries(source);
  const lines: LiveCallV2Line[] = [];
  entries.forEach((entry, index) => {
    if (entry.kind !== "line") return;
    const next = entries[index + 1];
    const lastCallStart = entry.segments.reduce(
      (max, segment) =>
        segment.type === "call" ? Math.max(max, segment.start) : max,
      entry.time,
    );
    const end = next ? next.time : lastCallStart + LIVE_CALL_V2_TAIL_SECONDS;
    lines.push({
      time: roundTime(entry.time),
      end: roundTime(Math.max(end, entry.time)),
      segments: entry.segments.map((segment) =>
        segment.type === "call"
          ? { ...segment, start: roundTime(segment.start) }
          : segment,
      ),
    });
  });

  return lines.length > 0 ? lines : null;
};

/** 行の中で最初のコール開始時刻。コールがなければ行の時刻 */
export const getLiveCallV2FirstCallStart = (line: LiveCallV2Line): number => {
  const starts = line.segments
    .filter((segment) => segment.type === "call")
    .map((segment) => (segment as { start: number }).start);
  return starts.length > 0 ? Math.min(...starts) : line.time;
};

/** 行の中で最後のコール開始時刻。コールがなければ行の時刻 */
export const getLiveCallV2LastCallStart = (line: LiveCallV2Line): number =>
  line.segments.reduce(
    (max, segment) =>
      segment.type === "call" ? Math.max(max, segment.start) : max,
    line.time,
  );

/**
 * 2 つの行が消去行を挟まずに続いているか（前の行が次の行の開始まで表示され続けるか）
 */
export const isLiveCallV2Continuous = (
  line: LiveCallV2Line,
  next: LiveCallV2Line,
): boolean => line.end >= next.time;

export type LiveCallV2View = {
  /** 今表示中（LRC 的に「現在の行」）の行。なければ -1 */
  activeIndex: number;
  /** 画面の中央に出す行。現在の行がなければ、カウントダウン中の次の行 */
  focusIndex: number;
};

/**
 * 再生位置から、現在の行と中央に出す行を求める
 */
export const getLiveCallV2View = (
  lines: LiveCallV2Line[],
  time: number,
  leadSeconds: number = LIVE_CALL_V2_LEAD_SECONDS,
): LiveCallV2View => {
  let activeIndex = -1;
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const line = lines[i];
    if (line.time <= time && time < line.end) {
      activeIndex = i;
      break;
    }
  }
  // 中央に出すのは「まだ言い終わっていない行」のうち先頭の行。
  // 後ろの行のカウントダウンが先に始まっても、前の行を飛ばして中央に出さない
  // （行が詰まっているときに表示が行ったり来たりしないように）。
  const pendingIndex = lines.findIndex(
    (line, index) =>
      time < Math.min(getLiveCallV2HoldUntil(lines, index), line.end),
  );
  let focusIndex = -1;
  if (pendingIndex >= 0) {
    const pending = lines[pendingIndex];
    const showFrom = Math.min(
      pending.time,
      getLiveCallV2FirstCallStart(pending) - leadSeconds,
    );
    if (time >= showFrom) focusIndex = pendingIndex;
  }
  // 先頭の未完了行がまだ出番前なら、言い終えた行を消えるまで中央に残す
  if (focusIndex < 0) focusIndex = activeIndex;
  return { activeIndex, focusIndex };
};

/**
 * 行を「言っている間」として中央に残す期限。
 * 最後のコールから LIVE_CALL_V2_HOLD_SECONDS 秒だが、次の行のコールが近いときは
 * 2つのコールの中間までに縮めて、次の行がコールより前に中央へ来るようにする。
 */
export const getLiveCallV2HoldUntil = (
  lines: LiveCallV2Line[],
  index: number,
): number => {
  const lastCallStart = getLiveCallV2LastCallStart(lines[index]);
  const hold = lastCallStart + LIVE_CALL_V2_HOLD_SECONDS;
  const next = lines[index + 1];
  if (!next) return hold;
  const nextCallStart = getLiveCallV2FirstCallStart(next);
  return Math.min(
    hold,
    Math.max(lastCallStart, (lastCallStart + nextCallStart) / 2),
  );
};

/**
 * カウントダウンバーの残り割合（1 → 0）。カウントダウン中でなければ null
 */
export const getLiveCallV2Countdown = (
  callStart: number,
  time: number,
  leadSeconds: number = LIVE_CALL_V2_LEAD_SECONDS,
): number | null => {
  if (time >= callStart || time < callStart - leadSeconds) return null;
  return Math.min(1, Math.max(0, (callStart - time) / leadSeconds));
};

const pad2 = (value: number) => String(value).padStart(2, "0");

/** 秒を `m:ss` / `h:mm:ss` で表す（一覧表示用） */
export const formatLiveCallV2Time = (seconds: number): string => {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return hours > 0
    ? `${hours}:${pad2(minutes)}:${pad2(secs)}`
    : `${minutes}:${pad2(secs)}`;
};
