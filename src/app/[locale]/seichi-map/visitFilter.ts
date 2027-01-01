/** 地図と一覧に出す地点を、訪問状況で絞り込む */
export type SeichiMapVisitFilter = "all" | "unvisited" | "visited";

export const SEICHI_MAP_VISIT_FILTER_STORAGE_KEY =
  "azki-seichi-map:visit-filter";

export const isSeichiMapVisitFilter = (
  value: unknown,
): value is SeichiMapVisitFilter =>
  value === "all" || value === "unvisited" || value === "visited";

export function filterSeichiMapLocationsByVisit<T>(
  locations: readonly T[],
  isVisited: (location: T) => boolean,
  filter: SeichiMapVisitFilter,
): T[] {
  if (filter === "all") return [...locations];
  const wantVisited = filter === "visited";
  return locations.filter((location) => isVisited(location) === wantVisited);
}

export function readSeichiMapVisitFilter(
  storage: Pick<Storage, "getItem"> | null | undefined,
): SeichiMapVisitFilter {
  try {
    const value = storage?.getItem(SEICHI_MAP_VISIT_FILTER_STORAGE_KEY);
    return isSeichiMapVisitFilter(value) ? value : "all";
  } catch {
    // localStorage may be unavailable in private browsing contexts.
    return "all";
  }
}

export function saveSeichiMapVisitFilter(
  storage: Pick<Storage, "setItem"> | null | undefined,
  filter: SeichiMapVisitFilter,
) {
  try {
    storage?.setItem(SEICHI_MAP_VISIT_FILTER_STORAGE_KEY, filter);
  } catch {
    // localStorage may be unavailable in private browsing contexts.
  }
}
