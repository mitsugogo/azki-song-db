import { SEARCH_PATH, buildWatchHref } from "@/app/lib/watchUrl";

/**
 * Legacy top-page links such as `/?v=...`, `/?playlist=...` and `/?q=...`
 * forward to the watch or search page. Resolving this in the proxy keeps the
 * top page itself static.
 *
 * Returns the unprefixed destination path with its query, or null.
 */
export function resolveHomeRedirect(
  searchParams: URLSearchParams,
): string | null {
  const q = searchParams.get("q") || undefined;
  const playlist = searchParams.get("playlist") || undefined;
  const videoId =
    searchParams.get("v") || searchParams.get("videoId") || undefined;

  if (videoId || playlist) {
    return buildWatchHref({
      videoId,
      start: searchParams.get("t"),
      searchTerm: q,
      playlist,
    });
  }

  if (q) {
    return `${SEARCH_PATH}?q=${encodeURIComponent(q)}`;
  }

  return null;
}
