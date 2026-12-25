import { getOptionalServerSession } from "@/app/lib/authSession";
import { loadSeichiMapShareIdsByUserIds } from "@/app/lib/seichiMapShareSheet";
import {
  loadSeichiMapRankingNicknames,
  SEICHI_MAP_RANKING_LIMIT,
} from "@/app/lib/seichiMapVisitedSheet";
import {
  loadSeichiMapBadgeRankings,
  type SeichiMapBadgeRankingPlayerRow,
} from "@/app/lib/server/seichiMapAchievements";
import type {
  SeichiMapBadgeRankingPlayer,
  SeichiMapBadgeRankingsResponse,
} from "@/app/types/seichiMapAchievements";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * バッジ系のランキング（レベル・獲得数・都道府県・獲得者が少ないバッジ）。
 * DB だけで集計できるので、KML を読む /api/seichi-map/ranking とは分けて速く返す。
 */
export async function GET() {
  try {
    // 自分の行と獲得済みの印を付けるため。セッションが取れなくてもランキングは返す。
    const selfUserId = await getOptionalServerSession()
      .then((session) => session?.user?.id ?? null)
      .catch(() => null);
    const rankings = await loadSeichiMapBadgeRankings(selfUserId);
    if (!rankings.ready) {
      return NextResponse.json(
        {
          ready: false,
          level: [],
          badges: [],
          prefectures: [],
          rare: [],
        } satisfies SeichiMapBadgeRankingsResponse,
        { headers: NO_STORE },
      );
    }

    const level = rankings.level.slice(0, SEICHI_MAP_RANKING_LIMIT);
    const badges = rankings.badges.slice(0, SEICHI_MAP_RANKING_LIMIT);
    const prefectures = rankings.prefectures.slice(0, SEICHI_MAP_RANKING_LIMIT);
    const userIds = [
      ...new Set(
        [...level, ...badges, ...prefectures].map(({ userId }) => userId),
      ),
    ];
    // ニックネームを取れなければ、全員を匿名として返す。
    const nicknames = await loadSeichiMapRankingNicknames(userIds).catch<
      Map<string, string>
    >((error) => {
      console.error("Failed to load seichi map ranking nicknames", error);
      return new Map();
    });
    // ニックネームを公開している人だけ、共有マップを開けるようにする。
    // 匿名の人の共有マップにはニックネームが出るので、つなぐと誰か分かってしまう。
    const shareIds = await loadSeichiMapShareIdsByUserIds(
      userIds.filter((userId) => nicknames.has(userId)),
    ).catch<Map<string, string>>((error) => {
      console.error("Failed to load seichi map shares for ranking", error);
      return new Map();
    });

    // userId は内部の照合にだけ使い、レスポンスには含めない。
    const toPlayer = (
      row: SeichiMapBadgeRankingPlayerRow,
    ): SeichiMapBadgeRankingPlayer => {
      const nickname = nicknames.get(row.userId) ?? null;
      const shareId = nickname ? shareIds.get(row.userId) : undefined;
      return {
        nickname,
        value: row.value,
        achievement: row.badge,
        rarityCounts: row.rarityCounts,
        isSelf: selfUserId !== null && row.userId === selfUserId,
        sharedMapUrl: shareId
          ? `/seichi-map?share=${encodeURIComponent(shareId)}`
          : null,
      };
    };

    return NextResponse.json(
      {
        ready: true,
        level: level.map(toPlayer),
        badges: badges.map(toPlayer),
        prefectures: prefectures.map(toPlayer),
        rare: rankings.rare,
      } satisfies SeichiMapBadgeRankingsResponse,
      { headers: NO_STORE },
    );
  } catch (error) {
    console.error("Failed to load seichi map badge rankings", error);
    return NextResponse.json(
      { error: "聖地マップのバッジのランキング取得に失敗しました" },
      { status: 500 },
    );
  }
}
