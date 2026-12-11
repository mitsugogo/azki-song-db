import "server-only";
import {
  filterSongMetadataLookupEntries,
  toSongMetadataLookupEntry,
  type SongMetadataLookupEntry,
} from "@/app/lib/songMetadataLookup";
import {
  fetchSongsFromApiCached,
  fetchSongsVersionFromApi,
} from "@/app/lib/server/fetchSongs";
import { getRecentSongsBucket } from "@/app/lib/songsApi";

type SongMetadataIndex = {
  version: string;
  byVideoId: Map<string, SongMetadataLookupEntry[]>;
};

type LookupSongMetadataOptions = {
  locale?: string;
  videoId: string;
  start?: string | number | null;
  baseUrlOverride?: string;
};

export type SongMetadataLookupResult = {
  entries: SongMetadataLookupEntry[];
  version: string;
};

declare global {
  var __azkiSongMetadataIndexes: Map<string, SongMetadataIndex> | undefined;
  var __azkiSongMetadataIndexLoads:
    Map<string, Promise<SongMetadataIndex>> | undefined;
  var __azkiSongMetadataLatestVersions: Map<string, string> | undefined;
}

const metadataIndexes =
  globalThis.__azkiSongMetadataIndexes ??
  (globalThis.__azkiSongMetadataIndexes = new Map());
const metadataIndexLoads =
  globalThis.__azkiSongMetadataIndexLoads ??
  (globalThis.__azkiSongMetadataIndexLoads = new Map());
const metadataLatestVersions =
  globalThis.__azkiSongMetadataLatestVersions ??
  (globalThis.__azkiSongMetadataLatestVersions = new Map());

const buildIndex = (
  version: string,
  songs: SongMetadataLookupEntry[],
): SongMetadataIndex => {
  const byVideoId = new Map<string, SongMetadataLookupEntry[]>();
  for (const song of songs) {
    const entries = byVideoId.get(song.video_id) ?? [];
    entries.push(song);
    byVideoId.set(song.video_id, entries);
  }
  return { version, byVideoId };
};

const loadIndex = async (
  locale: string,
  version: string,
  baseUrlOverride?: string,
): Promise<SongMetadataIndex> => {
  metadataLatestVersions.set(locale, version);
  const cached = metadataIndexes.get(locale);
  if (cached?.version === version) return cached;

  const loadKey = `${locale}:${version}`;
  const activeLoad = metadataIndexLoads.get(loadKey);
  if (activeLoad) return activeLoad;

  const load = (async () => {
    const songs = await fetchSongsFromApiCached({
      locale,
      baseUrlOverride,
      ...(version.startsWith("recent:")
        ? { freshness: "recent" as const }
        : { version }),
    });
    const index = buildIndex(version, songs.map(toSongMetadataLookupEntry));
    if (metadataLatestVersions.get(locale) === version) {
      metadataIndexes.set(locale, index);
    }
    return index;
  })();

  metadataIndexLoads.set(loadKey, load);
  try {
    return await load;
  } finally {
    metadataIndexLoads.delete(loadKey);
  }
};

const normalizeLocale = (locale?: string) =>
  locale?.toLowerCase() === "en" ? "en" : "ja";

/**
 * Looks up song metadata for one video in this process. The songs version is
 * checked against `/api/songs` on every call, so a purge of that response is
 * reflected without a separate request to `/api/songs/lookup`.
 */
export async function lookupSongMetadata({
  locale: requestedLocale,
  videoId,
  start,
  baseUrlOverride,
}: LookupSongMetadataOptions): Promise<SongMetadataLookupResult> {
  const locale = normalizeLocale(requestedLocale);
  const startParam =
    start === undefined || start === null ? undefined : String(start);

  const version = await fetchSongsVersionFromApi({
    locale,
    baseUrlOverride,
  }).catch(() => `recent:${getRecentSongsBucket()}`);
  const index = await loadIndex(locale, version, baseUrlOverride);
  const entries = filterSongMetadataLookupEntries(
    index.byVideoId.get(videoId) ?? [],
    videoId,
    startParam,
  );
  if (entries.length || version.startsWith("recent:")) {
    return { entries, version };
  }

  const recentSongs = await fetchSongsFromApiCached({
    locale,
    baseUrlOverride,
    freshness: "recent",
  });
  return {
    entries: filterSongMetadataLookupEntries(
      recentSongs.map(toSongMetadataLookupEntry),
      videoId,
      startParam,
    ),
    version: `recent:${getRecentSongsBucket()}`,
  };
}

export async function fetchSongMetadataLookup(
  options: LookupSongMetadataOptions,
): Promise<SongMetadataLookupEntry[]> {
  return (await lookupSongMetadata(options)).entries;
}
