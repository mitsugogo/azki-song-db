import type { ArchiveItem } from "../types/archiveItem";

export const isShortsText = (value: string | undefined) =>
  /[#＃]\s*shorts\b/i.test(value || "");

type ArchiveShortsFields = Pick<
  ArchiveItem,
  "title" | "topic" | "description"
> &
  Partial<Pick<ArchiveItem, "timestamp_comment" | "is_shorts">>;

/**
 * The summary view of /api/archives drops `timestamp_comment` and sends the
 * server's judgement as `is_shorts` instead, so both views give the same answer.
 */
export const isShortsArchive = (archive: ArchiveShortsFields) =>
  archive.is_shorts === true ||
  [
    archive.title,
    archive.topic,
    archive.description,
    archive.timestamp_comment,
  ].some(isShortsText);
