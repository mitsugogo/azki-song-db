import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchSeichiMapBadgeTarget,
  normalizeSeichiMapBadgeId,
  removeBadgeFromUrl,
} from "../badgeTarget";

const achievement = {
  id: "kanto",
  name: { ja: "関東制覇", en: null },
  description: null,
  metric: "LOCATION_COUNT" as const,
  progressCount: 0,
  denominator: 12,
  targetsAll: false,
  tiers: [],
};

describe("badgeTarget", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it("URL のバッジの ID は形式が合うものだけ使う", () => {
    expect(normalizeSeichiMapBadgeId(" kanto-1 ")).toBe("kanto-1");
    expect(normalizeSeichiMapBadgeId("Kanto")).toBeNull();
    expect(normalizeSeichiMapBadgeId("../x")).toBeNull();
    expect(normalizeSeichiMapBadgeId(undefined)).toBeNull();
  });

  it("対象地点とバッジの情報を取得する", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ locationIds: ["a"], achievement })),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchSeichiMapBadgeTarget("kanto")).resolves.toEqual({
      locationIds: ["a"],
      achievement,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/seichi-map/achievements/kanto/locations",
      { cache: "no-store" },
    );
  });

  it("存在しないバッジは null、ほかの失敗は例外にする", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response("{}", { status: 404 }))
        .mockResolvedValueOnce(new Response("{}", { status: 500 })),
    );

    await expect(fetchSeichiMapBadgeTarget("missing")).resolves.toBeNull();
    await expect(fetchSeichiMapBadgeTarget("kanto")).rejects.toThrow();
  });

  it("URL から badge だけを消し、履歴は増やさない", () => {
    window.history.replaceState(null, "", "/seichi-map?badge=kanto&lat=35#x");
    const length = window.history.length;

    removeBadgeFromUrl();

    expect(
      `${window.location.pathname}${window.location.search}${window.location.hash}`,
    ).toBe("/seichi-map?lat=35#x");
    expect(window.history.length).toBe(length);
  });
});
