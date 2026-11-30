/**
 * ライブコール v2 のタイミング調整（タップ記録）用ヘルパー
 */
import {
  parseLiveCallV2Entries,
  type LiveCallV2Entry,
  type LiveCallV2Segment,
} from "./liveCallV2";

/** タップで時刻を割り当てる対象。コール1つ、コールのない行1つ、または消去行1つ */
export type LiveCallV2SyncTarget = {
  kind: "call" | "line" | "clear";
  entryIndex: number;
  /** コールなら segments のインデックス。コールのない行なら null */
  segmentIndex: number | null;
  label: string;
  time: number;
};

const roundCentiseconds = (value: number) => Math.round(value * 100) / 100;

const pad2 = (value: number) => String(value).padStart(2, "0");

/** 秒を LRC の `mm:ss.xx`（1時間以上は `h:mm:ss.xx`）で表す */
export const formatLrcTime = (seconds: number): string => {
  const totalCs = Math.max(0, Math.round(seconds * 100));
  const cs = totalCs % 100;
  const totalSeconds = Math.floor(totalCs / 100);
  const secs = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const body = `${pad2(secs)}.${pad2(cs)}`;
  if (totalMinutes >= 60) {
    const hours = Math.floor(totalMinutes / 60);
    return `${hours}:${pad2(totalMinutes % 60)}:${body}`;
  }
  return `${pad2(totalMinutes)}:${body}`;
};

const escapeText = (text: string) => text.replace(/\n/g, "\\n");

/** 表示行・消去行の並びを v2 セルのテキストに戻す */
export const serializeLiveCallV2Entries = (
  entries: LiveCallV2Entry[],
): string => {
  const out: string[] = [];
  entries.forEach((entry, index) => {
    if (entry.kind === "clear") {
      out.push(`[${formatLrcTime(entry.time)}]`);
      return;
    }
    // 消去行の後は空行を入れて、かたまりを見やすくする
    if (index > 0 && entries[index - 1].kind === "clear") out.push("");
    const body = entry.segments
      .map((segment) =>
        segment.type === "call"
          ? `${
              Math.abs(segment.start - entry.time) < 0.005
                ? ""
                : `<${formatLrcTime(segment.start)}>`
            }{${escapeText(segment.text)}}`
          : escapeText(segment.text),
      )
      .join(" ");
    out.push(`[${formatLrcTime(entry.time)}]${body}`);
  });
  return out.join("\n");
};

/** 補足（声を出さない指示）とみなす語 */
const LIVE_CALL_V1_NOTE_RE = /クラップ|拍手|手拍子|※|注意|コールな/;

/** v1 の変換で、前のコールの終了からこれ以上空いたら消去行を入れる（秒） */
const LIVE_CALL_V1_GAP_SECONDS = 4;

/** v1（`H:MM:SS - H:MM:SS テキスト`）を v2 に変換する。空行でかたまりを区切る */
export const convertLiveCallV1ToV2 = (
  v1: string | null | undefined,
): string => {
  if (!v1) return "";
  const entries: LiveCallV2Entry[] = [];
  let groupEnd: number | null = null;
  const closeGroup = () => {
    const end = groupEnd;
    if (
      end !== null &&
      !entries.some((entry) => entry.kind === "clear" && entry.time === end)
    ) {
      entries.push({ kind: "clear", time: end });
    }
    groupEnd = null;
  };
  const toSec = (value: string) => {
    const [h, m, s] = value.split(":").map(Number);
    return h * 3600 + m * 60 + s;
  };

  for (const raw of v1.split(/\r\n|\r|\n/)) {
    const match = raw.match(/(\d+:\d+:\d+)\s*-\s*(\d+:\d+:\d+)\s*(.*)$/);
    if (!match) {
      if (!raw.trim()) closeGroup();
      continue;
    }
    const start = toSec(match[1]);
    // 開始と終了が同じ行は、1秒は表示する
    const end = Math.max(toSec(match[2]), start + 1);
    // 空行がなくても、前のコールから間が空いていれば一度消す
    if (groupEnd !== null && start - groupEnd > LIVE_CALL_V1_GAP_SECONDS) {
      closeGroup();
    }
    const text = match[3].trim().replace(/\\n/g, "\n");
    // 全体が（…）で、クラップや注意書きなど「声を出さない」内容は補足として扱う。
    // （Brighten up your star!）のように、かっこ書きでも叫ぶものはコールのまま
    const isNote =
      /^[（(][^（）()]*[）)]$/.test(text) && LIVE_CALL_V1_NOTE_RE.test(text);
    const segment: LiveCallV2Segment = isNote
      ? { type: "text", text }
      : { type: "call", text, start };
    groupEnd = Math.max(groupEnd ?? end, end);

    const sameTimeLine = entries.find(
      (entry): entry is Extract<LiveCallV2Entry, { kind: "line" }> =>
        entry.kind === "line" && entry.time === start,
    );
    if (sameTimeLine) {
      // 同じ時刻・同じ内容の重複行は1つにまとめ、内容が違えば同じ行に並べる
      const isDuplicate = sameTimeLine.segments.some(
        (item) => item.text === text,
      );
      if (!isDuplicate) sameTimeLine.segments.push(segment);
      continue;
    }
    entries.push({ kind: "line", time: start, segments: [segment] });
  }
  closeGroup();
  return serializeLiveCallV2Entries(
    parseLiveCallV2Entries(serializeLiveCallV2Entries(entries)),
  );
};

/** タップの対象（コール、またはコールのない行）を順番に並べる */
export const LIVE_CALL_V2_CLEAR_LABEL = "（コールを消す）";

export const getLiveCallV2SyncTargets = (
  entries: LiveCallV2Entry[],
  options: { includeClears?: boolean } = {},
): LiveCallV2SyncTarget[] => {
  const { includeClears = true } = options;
  const targets: LiveCallV2SyncTarget[] = [];
  entries.forEach((entry, entryIndex) => {
    if (entry.kind === "clear") {
      if (includeClears) {
        targets.push({
          kind: "clear",
          entryIndex,
          segmentIndex: null,
          label: LIVE_CALL_V2_CLEAR_LABEL,
          time: entry.time,
        });
      }
      return;
    }
    let hasCall = false;
    entry.segments.forEach((segment, segmentIndex) => {
      if (segment.type !== "call") return;
      hasCall = true;
      targets.push({
        kind: "call",
        entryIndex,
        segmentIndex,
        label: segment.text,
        time: segment.start,
      });
    });
    if (!hasCall) {
      targets.push({
        kind: "line",
        entryIndex,
        segmentIndex: null,
        label: entry.segments.map((segment) => segment.text).join(" "),
        time: entry.time,
      });
    }
  });
  return targets;
};

const isLastTargetOfLine = (entry: LiveCallV2Entry, segmentIndex: number) =>
  entry.kind === "line" &&
  !entry.segments.some(
    (segment, index) => index > segmentIndex && segment.type === "call",
  );

/**
 * タップした時刻を対象に割り当てる。
 * - 行の最初のコールが行の時刻と同じだったときは、行の時刻も一緒に動かす
 * - 行の最後の対象を動かしたら、直後の消去行も同じだけずらす（あとで消去行をタップすれば上書きされる）
 * - 消去行はその時刻だけを動かす
 */
export const applyLiveCallV2Tap = (
  entries: LiveCallV2Entry[],
  target: LiveCallV2SyncTarget,
  rawTime: number,
): LiveCallV2Entry[] => {
  const time = roundCentiseconds(Math.max(0, rawTime));
  const next = entries.map((entry) =>
    entry.kind === "line"
      ? {
          ...entry,
          segments: entry.segments.map((segment) => ({ ...segment })),
        }
      : { ...entry },
  );
  const entry = next[target.entryIndex];
  if (!entry) return entries;
  if (entry.kind === "clear") {
    entry.time = time;
    return next;
  }

  let delta: number;
  let movesClear: boolean;
  if (target.segmentIndex === null) {
    delta = time - entry.time;
    entry.time = time;
    movesClear = true;
  } else {
    const segment = entry.segments[target.segmentIndex];
    if (!segment || segment.type !== "call") return entries;
    delta = time - segment.start;
    const firstCallIndex = entry.segments.findIndex(
      (item) => item.type === "call",
    );
    if (
      target.segmentIndex === firstCallIndex &&
      Math.abs(segment.start - entry.time) < 0.005
    ) {
      entry.time = time;
    }
    segment.start = time;
    if (time < entry.time) entry.time = time;
    movesClear = isLastTargetOfLine(entry, target.segmentIndex);
  }

  const following = next[target.entryIndex + 1];
  if (movesClear && following && following.kind === "clear") {
    following.time = roundCentiseconds(
      Math.max(following.time + delta, time + 0.1),
    );
  }
  return next;
};

/** すべての時刻を同じだけずらす（タップの反応遅れの補正など） */
export const shiftLiveCallV2Entries = (
  entries: LiveCallV2Entry[],
  delta: number,
): LiveCallV2Entry[] =>
  entries.map((entry) =>
    entry.kind === "line"
      ? {
          ...entry,
          time: roundCentiseconds(Math.max(0, entry.time + delta)),
          segments: entry.segments.map((segment) =>
            segment.type === "call"
              ? {
                  ...segment,
                  start: roundCentiseconds(Math.max(0, segment.start + delta)),
                }
              : segment,
          ),
        }
      : { ...entry, time: roundCentiseconds(Math.max(0, entry.time + delta)) },
  );
