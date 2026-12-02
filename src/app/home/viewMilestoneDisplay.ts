import { getArtTrackVideoIdsHiddenWhenMusicVideoExists } from "../[locale]/discography/utils/releaseVariants";
import { isSungByAzki } from "../[locale]/search/utils/azkiOnly";
import type { Song } from "../types/song";

export function getArtTrackVideoIdsHiddenFromHomeViewMilestones(songs: Song[]) {
  return getArtTrackVideoIdsHiddenWhenMusicVideoExists(songs);
}

export function getAzkiSungVideoIds(songs: Song[]) {
  return new Set(
    songs
      .filter((song) => song.video_id && isSungByAzki(song))
      .map((song) => song.video_id),
  );
}
