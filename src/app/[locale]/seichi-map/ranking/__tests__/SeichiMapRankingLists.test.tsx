import { MantineProvider } from "@mantine/core";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  LocationRanking,
  PlayerRanking,
  RANKING_PAGE_SIZE,
  RareBadgeRanking,
  type LocationRow,
  type PlayerRow,
  type RareBadgeRow,
} from "../SeichiMapRankingLists";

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

const visitorRows = (count: number): PlayerRow[] =>
  Array.from({ length: count }, (_, index) => ({
    name: `開拓者${index + 1}`,
    count: 1000 - index,
    badge: null,
  }));

const locationRows = (count: number): LocationRow[] =>
  Array.from({ length: count }, (_, index) => ({
    name: `地点${index + 1}`,
    count: 500 - index,
    isVisited: index === 1,
    administrativeArea: index === 0 ? "香川県土庄町" : null,
    seichiMapUrl: `/seichi-map?location=${index}`,
  }));

const renderWithMantine = (ui: React.ReactElement) =>
  render(<MantineProvider>{ui}</MantineProvider>);

describe("PlayerRanking", () => {
  it("1〜3位をメダル付きのカードで、4位以降を行で表示する", () => {
    renderWithMantine(
      <PlayerRanking
        rows={visitorRows(5)}
        unit="件"
        empty="なし"
        showMoreLabel="さらに表示"
        formatSelfRank={(rank) => `あなた: ${rank}位`}
      />,
    );

    expect(screen.getByRole("img", { name: "1" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "2" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "3" })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "4" })).not.toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("開拓者5")).toBeInTheDocument();
    expect(screen.getByText("1,000")).toBeInTheDocument();
  });

  it("共有マップがある人の行だけ、押すとその人の共有マップを開く", () => {
    renderWithMantine(
      <PlayerRanking
        rows={[
          {
            name: "共有している人",
            count: 10,
            badge: null,
            sharedMapUrl: "/seichi-map?share=abc",
          },
          { name: "共有していない人", count: 5, badge: null },
        ]}
        unit="件"
        empty="なし"
        showMoreLabel="さらに表示"
        formatSelfRank={(rank) => `あなた: ${rank}位`}
      />,
    );

    expect(
      screen.getByRole("link", { name: /共有している人/ }),
    ).toHaveAttribute("href", "/seichi-map?share=abc");
    expect(
      screen.queryByRole("link", { name: /共有していない人/ }),
    ).not.toBeInTheDocument();
  });

  it("同じ名前・同じ値の匿名の行が並んでも、key が重ならない", () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    renderWithMantine(
      <PlayerRanking
        rows={[
          { name: "通りすがりの開拓者", count: 1, badge: null },
          { name: "通りすがりの開拓者", count: 1, badge: null },
        ]}
        unit="件"
        empty="なし"
        showMoreLabel="さらに表示"
        formatSelfRank={(rank) => `あなた: ${rank}位`}
      />,
    );

    expect(screen.getAllByText("通りすがりの開拓者")).toHaveLength(2);
    expect(
      consoleError.mock.calls.some((call) =>
        String(call[0]).includes("same key"),
      ),
    ).toBe(false);
    consoleError.mockRestore();
  });

  it("同数の順位は同じメダルにする", () => {
    renderWithMantine(
      <PlayerRanking
        rows={[
          { name: "A", count: 10, badge: null },
          { name: "B", count: 10, badge: null },
          { name: "C", count: 5, badge: null },
        ]}
        unit="件"
        empty="なし"
        showMoreLabel="さらに表示"
        formatSelfRank={(rank) => `あなた: ${rank}位`}
      />,
    );

    expect(screen.getAllByRole("img", { name: "1" })).toHaveLength(2);
    expect(screen.getByRole("img", { name: "3" })).toBeInTheDocument();
  });

  it("20件ずつ表示し、「さらに表示」で続きを出す", () => {
    renderWithMantine(
      <PlayerRanking
        rows={visitorRows(RANKING_PAGE_SIZE + 5)}
        unit="件"
        empty="なし"
        showMoreLabel="さらに表示"
        formatSelfRank={(rank) => `あなた: ${rank}位`}
      />,
    );

    expect(screen.getByText(`開拓者${RANKING_PAGE_SIZE}`)).toBeInTheDocument();
    expect(
      screen.queryByText(`開拓者${RANKING_PAGE_SIZE + 1}`),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "さらに表示" }));

    expect(
      screen.getByText(`開拓者${RANKING_PAGE_SIZE + 5}`),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "さらに表示" }),
    ).not.toBeInTheDocument();
  });

  it("行が無ければ空の案内だけを表示する", () => {
    renderWithMantine(
      <PlayerRanking
        rows={[]}
        unit="件"
        empty="訪問記録はまだありません。"
        showMoreLabel="さらに表示"
        formatSelfRank={(rank) => `あなた: ${rank}位`}
      />,
    );

    expect(screen.getByText("訪問記録はまだありません。")).toBeInTheDocument();
  });
});

describe("PlayerRanking（自分の行）", () => {
  it("自分の行がある場合だけ順位への案内を出し、押すと圏外の行も表示する", () => {
    const rows = visitorRows(RANKING_PAGE_SIZE + 5).map((row, index) => ({
      ...row,
      isSelf: index === RANKING_PAGE_SIZE + 2,
    }));
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    // 実際のブラウザと同じく、再描画のあとにスクロールの処理が走るようにする
    const frameCallbacks: Array<() => void> = [];
    vi.stubGlobal("requestAnimationFrame", (callback: () => void) => {
      frameCallbacks.push(callback);
      return 0;
    });

    renderWithMantine(
      <PlayerRanking
        rows={rows}
        unit="件"
        empty="なし"
        showMoreLabel="さらに表示"
        formatSelfRank={(rank) => `あなた: ${rank}位`}
      />,
    );

    const jump = screen.getByRole("button", {
      name: `あなた: ${RANKING_PAGE_SIZE + 3}位`,
    });
    expect(
      screen.queryByText(`開拓者${RANKING_PAGE_SIZE + 3}`),
    ).not.toBeInTheDocument();

    fireEvent.click(jump);
    frameCallbacks.forEach((callback) => callback());

    expect(
      screen.getByText(`開拓者${RANKING_PAGE_SIZE + 3}`),
    ).toBeInTheDocument();
    expect(scrollIntoView).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("自分の行が無ければ案内を出さない", () => {
    renderWithMantine(
      <PlayerRanking
        rows={visitorRows(3)}
        unit="件"
        empty="なし"
        showMoreLabel="さらに表示"
        formatSelfRank={(rank) => `あなた: ${rank}位`}
      />,
    );

    expect(
      screen.queryByRole("button", { name: /あなた/ }),
    ).not.toBeInTheDocument();
  });
});

describe("LocationRanking", () => {
  const renderLocations = (rows: LocationRow[]) =>
    renderWithMantine(
      <LocationRanking
        rows={rows}
        unit="人"
        empty="なし"
        visitedLabel="訪問済"
        attribution="住所情報：国土地理院"
        showMoreLabel="さらに表示"
      />,
    );

  it("地点名・住所・訪問済みバッジを表示し、行を押すと聖地マップでその地点を開く", () => {
    renderLocations(locationRows(3));

    expect(screen.getByText("香川県土庄町")).toBeInTheDocument();
    expect(screen.getAllByText("訪問済")).toHaveLength(1);

    const row = screen.getByRole("link", { name: /地点1/ });
    expect(row).toHaveAttribute("href", "/seichi-map?location=0");
  });

  it("国土地理院の出典リンクを表示する", () => {
    renderLocations(locationRows(1));

    const attribution = screen.getByRole("link", {
      name: "住所情報：国土地理院",
    });
    expect(attribution).toHaveAttribute(
      "href",
      "https://maps.gsi.go.jp/help/termsofuse.html",
    );
  });

  it("「さらに表示」で20件ずつ追加する", () => {
    renderLocations(locationRows(RANKING_PAGE_SIZE + 1));

    const list = screen.getByText(`地点${RANKING_PAGE_SIZE}`);
    expect(list).toBeInTheDocument();
    expect(
      screen.queryByText(`地点${RANKING_PAGE_SIZE + 1}`),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "さらに表示" }));
    expect(
      screen.getByText(`地点${RANKING_PAGE_SIZE + 1}`),
    ).toBeInTheDocument();
    expect(within(document.body).queryByText("さらに表示")).toBeNull();
  });
});

describe("PlayerRanking（自分の行の案内）", () => {
  type ObserverCallback = (
    entries: Partial<IntersectionObserverEntry>[],
  ) => void;
  let notify: ObserverCallback | null = null;

  const renderWithSelf = () => {
    class IntersectionObserverMock {
      constructor(callback: ObserverCallback) {
        notify = callback;
      }
      observe = vi.fn();
      disconnect = vi.fn();
    }
    vi.stubGlobal("IntersectionObserver", IntersectionObserverMock);
    renderWithMantine(
      <PlayerRanking
        rows={visitorRows(5).map((row, index) => ({
          ...row,
          isSelf: index === 3,
        }))}
        unit="件"
        empty="なし"
        showMoreLabel="さらに表示"
        formatSelfRank={(rank) => `あなた: ${rank}位`}
      />,
    );
  };

  afterEach(() => {
    vi.unstubAllGlobals();
    notify = null;
  });

  it("自分の行が画面の外にあるときだけ順位への案内を出す", () => {
    renderWithSelf();
    expect(
      screen.getByRole("button", { name: "あなた: 4位" }),
    ).toBeInTheDocument();

    act(() =>
      notify?.([
        { isIntersecting: false, boundingClientRect: { top: -50 } as DOMRect },
      ]),
    );
    expect(
      screen.getByRole("button", { name: "あなた: 4位" }),
    ).toBeInTheDocument();

    act(() => notify?.([{ isIntersecting: true }]));
    expect(
      screen.queryByRole("button", { name: "あなた: 4位" }),
    ).not.toBeInTheDocument();
  });
});

describe("PlayerRanking（バッジ数）", () => {
  it("レア度ごとの獲得数を、持っているレア度だけ高い順に出す", () => {
    renderWithMantine(
      <PlayerRanking
        rows={[
          {
            name: "コレクター",
            count: 6,
            badge: null,
            rarityCounts: { N: 3, R: 2, SR: 0, SSR: 0, UR: 1 },
          },
        ]}
        unit="個"
        empty="なし"
        showMoreLabel="さらに表示"
        formatSelfRank={(rank) => `あなた: ${rank}位`}
      />,
    );

    expect(screen.getByText("UR").parentElement).toHaveTextContent("UR1");
    expect(screen.getByText("N").parentElement).toHaveTextContent("N3");
    expect(screen.queryByText("SR")).not.toBeInTheDocument();
    expect(
      screen.getAllByText(/^(UR|R|N)$/).map((element) => element.textContent),
    ).toEqual(["UR", "R", "N"]);
  });
});

describe("PlayerRanking（同じ画面に複数の一覧）", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("自分の行へのジャンプは、押した一覧の行へスクロールする", () => {
    const scrolled: Element[] = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this);
    };
    vi.stubGlobal("requestAnimationFrame", (callback: () => void) => {
      callback();
      return 0;
    });
    const rows = (prefix: string): PlayerRow[] =>
      visitorRows(3).map((row, index) => ({
        ...row,
        name: `${prefix}${index + 1}`,
        isSelf: index === 2,
      }));

    renderWithMantine(
      <>
        <PlayerRanking
          rows={rows("一覧A")}
          unit="件"
          empty="なし"
          showMoreLabel="さらに表示"
          formatSelfRank={(rank) => `A: ${rank}位`}
        />
        <PlayerRanking
          rows={rows("一覧B")}
          unit="件"
          empty="なし"
          showMoreLabel="さらに表示"
          formatSelfRank={(rank) => `B: ${rank}位`}
        />
      </>,
    );

    fireEvent.click(screen.getByRole("button", { name: "B: 3位" }));

    expect(scrolled).toHaveLength(1);
    expect(scrolled[0]).toHaveTextContent("一覧B3");
  });
});

describe("RareBadgeRanking", () => {
  const rareRows: RareBadgeRow[] = [
    {
      name: "ホロメン全制覇",
      tierLabel: "全制覇",
      rarity: "UR",
      count: 1,
      holderRateLabel: "0.5%",
      isEarned: true,
      seichiMapUrl: "/seichi-map?badge=holomem",
    },
    {
      name: "開拓の第一歩",
      tierLabel: "10箇所",
      rarity: "N",
      count: 1,
      holderRateLabel: null,
      isEarned: false,
      seichiMapUrl: null,
    },
    {
      name: "ベテラン",
      tierLabel: "50%",
      rarity: "SR",
      count: 4,
      holderRateLabel: "2.0%",
      isEarned: false,
      seichiMapUrl: null,
    },
  ];

  const renderRare = (rows = rareRows) =>
    renderWithMantine(
      <RareBadgeRanking
        rows={rows}
        unit="人"
        empty="獲得されたバッジはまだありません。"
        earnedLabel="獲得済"
        showMoreLabel="さらに表示"
      />,
    );

  it("獲得者の数と割合、獲得済みの印を出し、絞り込めるバッジだけ地図へつなぐ", () => {
    renderRare();

    const link = screen.getByRole("link", { name: /ホロメン全制覇/ });
    expect(link).toHaveAttribute("href", "/seichi-map?badge=holomem");
    expect(link).toHaveTextContent("全制覇");
    expect(link).toHaveTextContent("獲得済");
    expect(link).toHaveTextContent("0.5%");
    expect(screen.getAllByText("獲得済")).toHaveLength(1);
    expect(
      screen.queryByRole("link", { name: /開拓の第一歩/ }),
    ).not.toBeInTheDocument();
  });

  it("獲得者が同じ数なら同じ順位にする", () => {
    renderRare();

    expect(screen.getAllByRole("img", { name: "1" })).toHaveLength(2);
    expect(screen.getByRole("img", { name: "3" })).toBeInTheDocument();
  });

  it("行が無ければ空の案内だけを表示する", () => {
    renderRare([]);

    expect(
      screen.getByText("獲得されたバッジはまだありません。"),
    ).toBeInTheDocument();
  });
});
