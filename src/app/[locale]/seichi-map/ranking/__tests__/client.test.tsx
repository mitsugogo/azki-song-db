import { MantineProvider } from "@mantine/core";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import jaMessages from "@/messages/ja.json";

vi.mock("next-intl", () => ({
  useLocale: () => "ja",
  useTranslations:
    (namespace: keyof typeof jaMessages) =>
    (key: string, values: Record<string, unknown> = {}) => {
      const template = key
        .split(".")
        .reduce<unknown>(
          (node, part) => (node as Record<string, unknown>)?.[part],
          jaMessages[namespace],
        );
      if (typeof template !== "string") return key;
      return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name]));
    },
}));

import SeichiMapRankingClient, { resolveSeichiMapRankingTab } from "../client";

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as typeof window.matchMedia;
});

const rankingPayload = {
  locations: [
    {
      id: "aaaaaaaaaaaaaaaa",
      name: "湊駅",
      administrativeArea: null,
      seichiMapUrl: "/seichi-map?location=aaaaaaaaaaaaaaaa",
      uniqueVisitorCount: 3,
    },
  ],
  visitors: [{ nickname: "訪問の人", visitCount: 12 }],
};

const badgePayload = {
  ready: true,
  level: [
    {
      nickname: "レベルの人",
      value: 540,
      achievement: { level: 7, points: 540, title: null },
      rarityCounts: { N: 1, R: 0, SR: 0, SSR: 0, UR: 1 },
      isSelf: false,
      sharedMapUrl: null,
    },
  ],
  badges: [],
  prefectures: [],
  rare: [],
};

type Responder = (url: string) => Promise<Response> | Response;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

const stubFetch = (overrides: Record<string, Responder> = {}) => {
  const responders: Record<string, Responder> = {
    "/api/seichi-map/ranking": () => json(rankingPayload),
    "/api/seichi-map/ranking/badges": () => json(badgePayload),
    "/api/seichi-map/visited": () => json({}, 401),
    ...overrides,
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async (url: string) => (await responders[url]?.(url)) ?? json({}, 404),
    ),
  );
};

const renderClient = (path = "/seichi-map/ranking") => {
  window.history.replaceState(null, "", path);
  return render(
    <MantineProvider>
      <SeichiMapRankingClient />
    </MantineProvider>,
  );
};

describe("SeichiMapRankingClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it("知らない tab は訪問数のタブにする", () => {
    expect(resolveSeichiMapRankingTab("level")).toBe("level");
    expect(resolveSeichiMapRankingTab("unknown")).toBe("visits");
    expect(resolveSeichiMapRankingTab(null)).toBe("visits");
  });

  it("6つのタブを出し、選んだタブを URL に残す", async () => {
    stubFetch();
    renderClient();

    expect(await screen.findByText("訪問の人")).toBeInTheDocument();
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "訪問数",
      "レベル",
      "バッジ数",
      "都道府県",
      "場所",
      "レアなバッジ",
    ]);

    fireEvent.click(screen.getByRole("tab", { name: "レベル" }));

    expect(await screen.findByText("レベルの人")).toBeInTheDocument();
    expect(window.location.search).toBe("?tab=level");
    // 開いていないタブの一覧は描画しない
    expect(screen.queryByText("訪問の人")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "訪問数" }));
    expect(window.location.search).toBe("");
  });

  it("?tab= で開いたタブは、バッジの集計を読み込んでいる間もそのまま", async () => {
    let resolveBadges: (response: Response) => void = () => {};
    stubFetch({
      "/api/seichi-map/ranking/badges": () =>
        new Promise<Response>((resolve) => {
          resolveBadges = resolve;
        }),
    });
    renderClient("/seichi-map/ranking?tab=level");

    expect(
      await screen.findByRole("tab", { name: "レベル", selected: true }),
    ).toBeInTheDocument();
    expect(screen.getByText("ランキングを読み込み中...")).toBeInTheDocument();

    resolveBadges(json(badgePayload));

    expect(await screen.findByText("レベルの人")).toBeInTheDocument();
  });

  it("同期前と分かったら、バッジのタブを消して訪問数のタブを開く", async () => {
    stubFetch({
      "/api/seichi-map/ranking/badges": () =>
        json({ ...badgePayload, ready: false, level: [] }),
    });
    renderClient("/seichi-map/ranking?tab=level");

    expect(await screen.findByText("訪問の人")).toBeInTheDocument();
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "訪問数",
      "場所",
    ]);
    expect(
      screen.getByRole("tab", { name: "訪問数", selected: true }),
    ).toBeInTheDocument();
  });

  it("バッジの集計に失敗しても、ほかのタブは使え、バッジのタブにだけエラーを出す", async () => {
    stubFetch({
      "/api/seichi-map/ranking/badges": () => json({}, 500),
    });
    renderClient();

    expect(await screen.findByText("訪問の人")).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(6);

    fireEvent.click(screen.getByRole("tab", { name: "場所" }));
    expect(await screen.findByText("湊駅")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "レアなバッジ" }));
    expect(
      await screen.findByText("ランキングの取得に失敗しました。"),
    ).toBeInTheDocument();
  });
});
