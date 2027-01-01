import { isSeichiMapAchievementId } from "@/app/lib/seichiMapAchievementId";
import { loadSeichiMapAchievementTarget } from "@/app/lib/server/seichiMapAchievements";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    achievementId: string;
  }>;
};

/**
 * バッジの達成条件の対象になっている地点の ID 一覧と、バッジの名前やグレード。
 * 地点とバッジの情報だけで個人の記録は含まないので、ログインは要らない。
 */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { achievementId } = await context.params;
    if (!isSeichiMapAchievementId(achievementId)) {
      return NextResponse.json(
        { error: "バッジのIDの形式が不正です" },
        { status: 400 },
      );
    }

    const target = await loadSeichiMapAchievementTarget(achievementId);
    if (!target) {
      return NextResponse.json(
        { error: "対象地点を取得できません" },
        { status: 404 },
      );
    }

    return NextResponse.json(target, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Failed to load seichi map achievement targets", error);
    return NextResponse.json(
      { error: "対象地点の取得に失敗しました" },
      { status: 500 },
    );
  }
}
