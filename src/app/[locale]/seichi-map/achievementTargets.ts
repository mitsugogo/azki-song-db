import type {
  SeichiMapAchievementTierView,
  SeichiMapAchievementView,
} from "../../types/seichiMapAchievements";

export type SeichiMapNextTarget = {
  achievement: SeichiMapAchievementView;
  /** まだ獲得していない最初のグレード */
  tier: SeichiMapAchievementTierView;
  /** 達成までの残り件数（1以上） */
  remaining: number;
  /** 進捗の割合（0 より大きく 1 未満） */
  ratio: number;
};

/**
 * 「次に狙えるバッジ」を、あと少しで獲得できる順に選ぶ。
 * 進捗が 0 のバッジと、分母が 0 で準備中のバッジは含めない。
 */
export function pickNextSeichiMapTargets(
  items: readonly SeichiMapAchievementView[],
  limit = 3,
): SeichiMapNextTarget[] {
  const targets: SeichiMapNextTarget[] = [];

  for (const achievement of items) {
    if (achievement.denominator <= 0 || achievement.progressCount <= 0) {
      continue;
    }
    const tier = achievement.tiers.find(
      (candidate) => !candidate.achievedAt && candidate.requiredCount !== null,
    );
    if (!tier || tier.requiredCount === null) continue;
    const remaining = tier.requiredCount - achievement.progressCount;
    if (remaining <= 0) continue;

    targets.push({
      achievement,
      tier,
      remaining,
      ratio: achievement.progressCount / tier.requiredCount,
    });
  }

  return targets
    .sort(
      (left, right) =>
        right.ratio - left.ratio ||
        left.remaining - right.remaining ||
        left.achievement.id.localeCompare(right.achievement.id),
    )
    .slice(0, Math.max(0, limit));
}

export type SeichiMapAchievementFilter = "all" | "earned" | "unearned";

export function filterSeichiMapAchievements(
  items: readonly SeichiMapAchievementView[],
  filter: SeichiMapAchievementFilter,
): SeichiMapAchievementView[] {
  if (filter === "all") return [...items];
  const hasEarned = (item: SeichiMapAchievementView) =>
    item.tiers.some((tier) => tier.achievedAt);
  return items.filter((item) =>
    filter === "earned" ? hasEarned(item) : !hasEarned(item),
  );
}

/** 次に狙うグレード（まだ獲得しておらず、今の進捗では届いていない最初のグレード）。無ければ null */
export function getNextSeichiMapAchievementTier(
  achievement: SeichiMapAchievementView,
): SeichiMapAchievementTierView | null {
  return (
    achievement.tiers.find(
      (tier) =>
        tier.requiredCount !== null &&
        !tier.achievedAt &&
        tier.requiredCount > achievement.progressCount,
    ) ?? null
  );
}

/** 一覧で見せるレア度。次に狙うグレードのもの、すべて獲得済みなら最後のグレードのもの */
export function getSeichiMapAchievementDisplayTier(
  achievement: SeichiMapAchievementView,
): SeichiMapAchievementTierView | null {
  return (
    getNextSeichiMapAchievementTier(achievement) ??
    achievement.tiers.at(-1) ??
    null
  );
}

/** 対象地点で絞り込めるバッジか。全地点が対象のものと準備中（分母 0）のものは絞り込めない */
export const canFilterSeichiMapByAchievement = (
  achievement: SeichiMapAchievementView,
) => !achievement.targetsAll && achievement.denominator > 0;

/**
 * 地図の絞り込みに使えるバッジを、次のグレードにあと少しで届くものから並べる。
 * すべてのグレードを獲得したバッジは最後に回す。同じ順位なら元の並び順を保つ。
 */
export function listSeichiMapFilterableAchievements(
  items: readonly SeichiMapAchievementView[],
): SeichiMapAchievementView[] {
  const ranked = items
    .filter(canFilterSeichiMapByAchievement)
    .map((achievement, index) => {
      const next = getNextSeichiMapAchievementTier(achievement);
      const required = next?.requiredCount ?? null;
      return {
        achievement,
        index,
        completed: next === null,
        ratio: required ? achievement.progressCount / required : 0,
        remaining: required
          ? required - achievement.progressCount
          : Number.POSITIVE_INFINITY,
      };
    });

  return ranked
    .sort(
      (left, right) =>
        Number(left.completed) - Number(right.completed) ||
        right.ratio - left.ratio ||
        left.remaining - right.remaining ||
        left.index - right.index,
    )
    .map(({ achievement }) => achievement);
}
