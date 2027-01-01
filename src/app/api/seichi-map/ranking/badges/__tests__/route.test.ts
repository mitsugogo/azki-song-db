import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  loadBadgeRankingsMock,
  loadNicknamesMock,
  loadShareIdsMock,
  getSessionMock,
} = vi.hoisted(() => ({
  loadBadgeRankingsMock: vi.fn(),
  loadNicknamesMock: vi.fn(),
  loadShareIdsMock: vi.fn(),
  getSessionMock: vi.fn(),
}));

vi.mock("@/app/lib/server/seichiMapAchievements", () => ({
  loadSeichiMapBadgeRankings: loadBadgeRankingsMock,
}));

vi.mock("@/app/lib/seichiMapVisitedSheet", () => ({
  SEICHI_MAP_RANKING_LIMIT: 2,
  loadSeichiMapRankingNicknames: loadNicknamesMock,
}));

vi.mock("@/app/lib/seichiMapShareSheet", () => ({
  loadSeichiMapShareIdsByUserIds: loadShareIdsMock,
}));

vi.mock("@/app/lib/authSession", () => ({
  getOptionalServerSession: getSessionMock,
}));

import { GET } from "../route";

const badge = { level: 3, points: 80, title: null };
const rarityCounts = { N: 1, R: 1, SR: 0, SSR: 0, UR: 0 };
const row = (userId: string, value: number, withBadge = true) => ({
  userId,
  value,
  badge: withBadge ? badge : null,
  rarityCounts: withBadge ? rarityCounts : null,
});
const rareItem = {
  achievementId: "layer",
  name: { ja: "レイヤー", en: null },
  metric: "LOCATION_COUNT",
  level: 1,
  thresholdType: "PERCENT",
  thresholdValue: 100,
  rarity: "UR",
  holderCount: 1,
  holderRate: 0.25,
  isEarned: false,
  seichiMapUrl: "/seichi-map?badge=layer",
};

describe("seichi-map badge ranking route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getSessionMock.mockResolvedValue({ user: { id: "user-2" } });
    loadBadgeRankingsMock.mockResolvedValue({
      ready: true,
      level: [row("user-1", 540), row("user-2", 80), row("user-3", 10)],
      badges: [row("user-2", 5), row("user-1", 4)],
      prefectures: [row("user-4", 3, false)],
      rare: [rareItem],
    });
    loadNicknamesMock.mockResolvedValue(
      new Map([
        ["user-1", "あずきち"],
        ["user-4", "開拓者"],
      ]),
    );
    loadShareIdsMock.mockResolvedValue(
      new Map([
        ["user-1", "share-1"],
        ["user-2", "share-2"],
      ]),
    );
  });

  it("上限までの開拓者を、userId を含めずに返す", async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(loadBadgeRankingsMock).toHaveBeenCalledWith("user-2");
    expect(JSON.stringify(body)).not.toContain("user-");
    expect(body.level).toEqual([
      {
        nickname: "あずきち",
        value: 540,
        achievement: badge,
        rarityCounts,
        isSelf: false,
        sharedMapUrl: "/seichi-map?share=share-1",
      },
      {
        nickname: null,
        value: 80,
        achievement: badge,
        rarityCounts,
        isSelf: true,
        // 匿名の人には、共有マップがあってもつながない
        sharedMapUrl: null,
      },
    ]);
    expect(body.prefectures).toEqual([
      expect.objectContaining({
        nickname: "開拓者",
        value: 3,
        achievement: null,
        rarityCounts: null,
        sharedMapUrl: null,
      }),
    ]);
    expect(body.rare).toEqual([rareItem]);
    // 上限で切ったあとのユーザーだけを調べる
    expect(loadNicknamesMock).toHaveBeenCalledWith([
      "user-1",
      "user-2",
      "user-4",
    ]);
    expect(loadShareIdsMock).toHaveBeenCalledWith(["user-1", "user-4"]);
  });

  it("同期前は ready: false で空のランキングを返す", async () => {
    loadBadgeRankingsMock.mockResolvedValue({
      ready: false,
      level: [],
      badges: [],
      prefectures: [],
      rare: [],
    });

    const body = await (await GET()).json();

    expect(body).toEqual({
      ready: false,
      level: [],
      badges: [],
      prefectures: [],
      rare: [],
    });
    expect(loadNicknamesMock).not.toHaveBeenCalled();
  });

  it("セッションやニックネームが取れなくても、匿名としてランキングを返す", async () => {
    getSessionMock.mockRejectedValue(new Error("session"));
    loadNicknamesMock.mockRejectedValue(new Error("db"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const body = await (await GET()).json();

    expect(loadBadgeRankingsMock).toHaveBeenCalledWith(null);
    expect(body.level[0]).toMatchObject({
      nickname: null,
      isSelf: false,
      sharedMapUrl: null,
    });
    expect(loadShareIdsMock).toHaveBeenCalledWith([]);
  });

  it("集計に失敗したら 500 を返す", async () => {
    loadBadgeRankingsMock.mockRejectedValue(new Error("db"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await GET();

    expect(response.status).toBe(500);
  });
});
