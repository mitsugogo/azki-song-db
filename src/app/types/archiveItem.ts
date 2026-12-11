import type { ActivityImportance } from "./activityImportance";

export interface ArchiveItem {
  sequence: number;
  topic: string;
  title: string;
  video_id: string;
  channel_id: string;
  video_url: string;
  video_duration: string;
  description: string;
  published_at: string;
  stream_started_at: string;
  timestamp_comment: string;
  member_only?: boolean;
  participants?: string[];
  importance?: ActivityImportance;
  /** Only in the summary view of /api/archives, which omits timestamp_comment. */
  is_shorts?: boolean;
}
