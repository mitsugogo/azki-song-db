import { buildVercelCacheTagHeader, cacheTags } from "@/app/lib/cacheTags";
import type { SongMetadataLookupEntry } from "@/app/lib/songMetadataLookup";
import { lookupSongMetadata } from "@/app/lib/server/songMetadataLookup";
import {
  noStoreCacheControl,
  publicSongsCacheControl,
  songsVersionHeader,
} from "@/app/lib/songsApi";

const cacheTagHeader = buildVercelCacheTagHeader([
  cacheTags.coreDataset,
  cacheTags.songs,
  cacheTags.songsList,
]);

const jsonResponse = (entries: SongMetadataLookupEntry[], version?: string) =>
  Response.json(entries, {
    headers: {
      "Cache-Control": entries.length
        ? publicSongsCacheControl
        : noStoreCacheControl,
      "Vercel-Cache-Tag": cacheTagHeader,
      ...(version ? { [songsVersionHeader]: version } : {}),
    },
  });

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const requestedLocale =
    requestUrl.searchParams.get("hl")?.toLowerCase() ?? "ja";
  const locale = requestedLocale === "en" ? "en" : "ja";
  const videoId = requestUrl.searchParams.get("v")?.trim();
  const start = requestUrl.searchParams.get("t") ?? undefined;

  if (!videoId) {
    return Response.json(
      { error: "Missing required parameter: v" },
      {
        status: 400,
        headers: { "Cache-Control": noStoreCacheControl },
      },
    );
  }

  try {
    const { entries, version } = await lookupSongMetadata({
      locale,
      videoId,
      start,
      baseUrlOverride: requestUrl.origin,
    });
    return jsonResponse(entries, version);
  } catch {
    return Response.json(
      { error: "Failed to fetch song metadata" },
      {
        status: 502,
        headers: { "Cache-Control": noStoreCacheControl },
      },
    );
  }
}
