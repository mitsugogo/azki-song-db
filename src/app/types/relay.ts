/** リレー歌枠の1枠に含まれるセトリの項目。time は枠のアーカイブ内の秒数。 */
export interface RelayEntry {
  time: number;
  title: string;
  kind: "song" | "talk";
}

/**
 * リレー歌枠の1枠。
 * archive が "unarchived" の枠は、枠があることだけを表示して再生では飛ばす。
 */
export interface RelaySlot {
  order: number;
  member: string;
  /** 予定開始時刻（ISO 8601） */
  scheduledAt: string;
  videoId: string;
  archive: "available" | "unarchived";
  /** 歌い始めの秒数。省略時はセトリの最初の項目から決める。 */
  startSeconds?: number;
  entries: RelayEntry[];
}

export interface RelayEvent {
  slug: string;
  title: string;
  hashtag: string;
  organizers: string[];
  slots: RelaySlot[];
}

/** YouTube Data API から取れる、枠の切り替えに使う時刻情報。 */
export interface RelayVideoTiming {
  /** 実配信開始時刻（ミリ秒） */
  actualStartMs: number | null;
  /** アーカイブの長さ（秒） */
  durationSeconds: number | null;
}
