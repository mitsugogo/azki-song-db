import type { Song } from "../types/song";

export type SongListOrder = "asc" | "desc";

export const sortSongsByBroadcastOrder = (
  songs: Song[],
  sortOrder: SongListOrder,
) => {
  const order = sortOrder === "asc" ? 1 : -1;

  return [...songs].sort((leftSong, rightSong) => {
    const leftDate = new Date(leftSong.broadcast_at || "").getTime();
    const rightDate = new Date(rightSong.broadcast_at || "").getTime();

    const normalizedLeftDate = Number.isNaN(leftDate) ? 0 : leftDate;
    const normalizedRightDate = Number.isNaN(rightDate) ? 0 : rightDate;

    if (normalizedLeftDate !== normalizedRightDate) {
      return (normalizedLeftDate - normalizedRightDate) * order;
    }

    const leftOrder = leftSong.source_order ?? Number.MAX_SAFE_INTEGER;
    const rightOrder = rightSong.source_order ?? Number.MAX_SAFE_INTEGER;

    if (leftOrder !== rightOrder) {
      return leftOrder - rightOrder;
    }

    return leftSong.title.localeCompare(rightSong.title) * order;
  });
};
