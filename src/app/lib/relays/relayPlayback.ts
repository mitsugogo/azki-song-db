import type {
  RelayEntry,
  RelaySlot,
  RelayVideoTiming,
} from "@/app/types/relay";

/** 枠が再生できるか（アーカイブが残っているか）。 */
export function isPlayableSlot(slot: RelaySlot | undefined): boolean {
  return Boolean(slot && slot.archive === "available" && slot.videoId);
}

/** 枠の歌い始め（OPを飛ばした位置）の秒数。 */
export function getSlotStartSeconds(slot: RelaySlot): number {
  if (typeof slot.startSeconds === "number" && slot.startSeconds >= 0) {
    return slot.startSeconds;
  }
  if (slot.entries.length === 0) return 0;
  return Math.min(...slot.entries.map((entry) => entry.time));
}

/** from より後で最初に再生できる枠の位置。なければ -1。 */
export function findNextPlayableIndex(
  slots: RelaySlot[],
  from: number,
): number {
  for (let index = from + 1; index < slots.length; index += 1) {
    if (isPlayableSlot(slots[index])) return index;
  }
  return -1;
}

/** from より前で最後に再生できる枠の位置。なければ -1。 */
export function findPreviousPlayableIndex(
  slots: RelaySlot[],
  from: number,
): number {
  for (let index = from - 1; index >= 0; index -= 1) {
    if (isPlayableSlot(slots[index])) return index;
  }
  return -1;
}

/** current と next の間で飛ばした（アーカイブのない）枠。 */
export function getSkippedSlots(
  slots: RelaySlot[],
  current: number,
  next: number,
): RelaySlot[] {
  if (next <= current + 1) return [];
  return slots.slice(current + 1, next).filter((slot) => !isPlayableSlot(slot));
}

/** 再生位置にあたるセトリの項目の位置。歌い始め前なら -1。 */
export function findCurrentEntryIndex(
  entries: RelayEntry[],
  currentTime: number,
): number {
  let found = -1;
  entries.forEach((entry, index) => {
    if (entry.time <= currentTime + 0.5) found = index;
  });
  return found;
}

/**
 * 今の枠をどこで切り上げるか（秒）。
 * 次の枠の歌い始めの実時刻を、今の枠のアーカイブ内の位置に直して返す。
 * その位置がアーカイブの終わりより後になる、または時刻が分からないときは null を返し、
 * アーカイブの終わりまで流してから次の枠へ移る。
 */
export function resolveSlotEndSeconds(params: {
  current: RelayVideoTiming | null;
  next: RelayVideoTiming | null;
  nextStartSeconds: number;
  currentStartSeconds: number;
}): number | null {
  const { current, next, nextStartSeconds, currentStartSeconds } = params;
  if (!current?.actualStartMs || !next?.actualStartMs) return null;

  const handoffSeconds =
    (next.actualStartMs + nextStartSeconds * 1000 - current.actualStartMs) /
    1000;
  if (!Number.isFinite(handoffSeconds)) return null;
  if (handoffSeconds <= currentStartSeconds) return null;

  const duration = current.durationSeconds;
  // アーカイブの長さは実配信の長さと十数秒ずれるため、終わり間際なら最後まで流す。
  if (duration && handoffSeconds >= duration - 2) return null;

  return Math.floor(handoffSeconds);
}

/** ISO 8601 の動画の長さ（例: PT19M48S）を秒に直す。 */
export function parseIsoDurationSeconds(
  value: string | null | undefined,
): number | null {
  if (!value) return null;
  const match = value.match(
    /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/,
  );
  if (!match) return null;
  const [, d, h, m, s] = match;
  const total =
    Number(d ?? 0) * 86400 +
    Number(h ?? 0) * 3600 +
    Number(m ?? 0) * 60 +
    Number(s ?? 0);
  return Number.isFinite(total) && total > 0 ? total : null;
}

/** /api/yt/video の結果から、切り替えに使う時刻を取り出す。 */
export function toRelayVideoTiming(data: unknown): RelayVideoTiming | null {
  if (!data || typeof data !== "object") return null;
  const record = data as {
    liveStreamingDetails?: { actualStartTime?: string | null } | null;
    contentDetails?: { duration?: string | null } | null;
  };
  const startText = record.liveStreamingDetails?.actualStartTime;
  const startMs = startText ? Date.parse(startText) : NaN;
  return {
    actualStartMs: Number.isFinite(startMs) ? startMs : null,
    durationSeconds: parseIsoDurationSeconds(record.contentDetails?.duration),
  };
}

/** 秒数を m:ss 形式に。 */
export function formatRelayTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}
