import type { ActivityTimelineItem } from "../hook/useActivityTimeline";
import { isShortsArchive, isShortsText } from "./archiveShorts";

export type ActivityTimelineDisplayFilters = {
  includeShorts: boolean;
  includeArchives: boolean;
  includeSongUpdates: boolean;
  includeViewMilestones: boolean;
  includeAnniversaries: boolean;
};

const isShortsSong = (
  item: Extract<ActivityTimelineItem, { kind: "song_update" }>,
) =>
  item.songs.some(
    (song) =>
      song.tags.some((tag) => tag.trim().toLowerCase() === "楽曲紹介shorts") ||
      isShortsText(song.video_title) ||
      isShortsText(song.title),
  );

export function isShortsActivityItem(item: ActivityTimelineItem) {
  if (item.kind === "song_update") {
    return isShortsSong(item);
  }

  if (item.kind === "archive") {
    return isShortsArchive(item.archive);
  }

  return false;
}

export function filterActivityTimelineItemsForDisplay(
  items: ActivityTimelineItem[],
  filters: ActivityTimelineDisplayFilters,
) {
  return items.filter((item) => {
    if (!filters.includeShorts && isShortsActivityItem(item)) {
      return false;
    }

    if (!filters.includeArchives && item.kind === "archive") {
      return false;
    }

    if (!filters.includeSongUpdates && item.kind === "song_update") {
      return false;
    }

    if (!filters.includeViewMilestones && item.kind === "view_milestone") {
      return false;
    }

    if (!filters.includeAnniversaries && item.kind === "anniversary") {
      return false;
    }

    return true;
  });
}
