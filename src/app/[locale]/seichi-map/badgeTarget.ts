import { isSeichiMapAchievementId } from "../../lib/seichiMapAchievementId";
import type { SeichiMapAchievementView } from "../../types/seichiMapAchievements";

/** 地図を最初からバッジで絞り込むための URL パラメータ */
export const SEICHI_MAP_BADGE_QUERY_KEY = "badge";

/** URL で受け取ったバッジの ID。形式が違えば null */
export const normalizeSeichiMapBadgeId = (value?: string | null) => {
  const badgeId = value?.trim();
  return isSeichiMapAchievementId(badgeId) ? badgeId : null;
};

export type SeichiMapBadgeTarget = {
  locationIds: string[];
  achievement: SeichiMapAchievementView;
};

/**
 * バッジの対象地点とバッジの情報を取得する。
 * 存在しないバッジや同期前（404）は null、それ以外の失敗は例外にする。
 */
export async function fetchSeichiMapBadgeTarget(
  achievementId: string,
): Promise<SeichiMapBadgeTarget | null> {
  const response = await fetch(
    `/api/seichi-map/achievements/${encodeURIComponent(achievementId)}/locations`,
    { cache: "no-store" },
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Failed to load target locations");
  const payload = (await response.json()) as Partial<SeichiMapBadgeTarget>;
  if (!payload.achievement) return null;
  return {
    locationIds: payload.locationIds ?? [],
    achievement: payload.achievement,
  };
}

/** URL から ?badge= を消す。履歴は増やさない */
export function removeBadgeFromUrl() {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has(SEICHI_MAP_BADGE_QUERY_KEY)) return;
  url.searchParams.delete(SEICHI_MAP_BADGE_QUERY_KEY);
  window.history.replaceState(
    window.history.state,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
}
