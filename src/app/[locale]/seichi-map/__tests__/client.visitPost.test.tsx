import { MantineProvider } from "@mantine/core";
import { fireEvent, render, screen, within } from "@testing-library/react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const { useAdminMode, popupContents } = vi.hoisted(() => ({
  useAdminMode: vi.fn(() => ({ enabled: false, seichiMapEnabled: false })),
  popupContents: [] as HTMLElement[],
}));

vi.mock("../../../context/AdminModeContext", () => ({ useAdminMode }));
// 翻訳関数が描画ごとに変わると、データの読み込みが繰り返されるので固定する
vi.mock("next-intl", () => {
  const t = (key: string) => key;
  return { useLocale: () => "ja", useTranslations: () => t };
});
vi.mock("next-auth/react", () => ({ signIn: vi.fn() }));
// 地図そのものは描かず、ポップアップに渡された中身だけを取り出す
vi.mock("leaflet", () => {
  const layer = () => ({
    addTo() {
      return this;
    },
    on() {
      return this;
    },
    clearLayers: vi.fn(),
  });
  const map = () => ({
    on: vi.fn(),
    off: vi.fn(),
    remove: vi.fn(),
    createPane: () => ({ style: {} }),
    closePopup: vi.fn(),
    invalidateSize: vi.fn(),
    setView: vi.fn(),
    getZoom: () => 12,
    getCenter: () => ({ lat: 35, lng: 139 }),
  });
  const popup = () => ({
    setLatLng() {
      return this;
    },
    setContent(content: HTMLElement) {
      popupContents.push(content);
      return this;
    },
    openOn: vi.fn(),
  });
  return {
    map,
    popup,
    tileLayer: layer,
    canvas: layer,
    layerGroup: layer,
    circleMarker: layer,
  };
});

import SeichiMapCompleteClient from "../client";

const SHARE_ID = "11111111-1111-4111-8111-111111111111";
const POST_URL = "https://x.com/example/status/1234567890123456789";

/** バッジの同期前と同じ応答。この画面のテストではバッジを出さない */
const ACHIEVEMENTS_NOT_READY = {
  ready: false,
  profile: null,
  items: [],
  unseen: [],
};

const location = (id: string, name: string) => ({
  id,
  folder: "レイヤー",
  name,
  description: "",
  styleUrl: "",
  latitude: 35,
  longitude: 139,
  uniqueVisitorCount: 0,
  singleVisitorNickname: null,
});

const visit = (id: string, locationName: string, url: string) => ({
  id: `visit-${id}`,
  locationId: id,
  locationName,
  visitedAt: "2026-12-31T00:00:00.000Z",
  note: "",
  updatedAt: "2026-12-31T00:00:00.000Z",
  url,
});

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

beforeEach(() => {
  popupContents.length = 0;
  window.localStorage.clear();
  window.history.replaceState(null, "", `/seichi-map?share=${SHARE_ID}`);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/achievements")) {
        return Response.json(ACHIEVEMENTS_NOT_READY);
      }
      if (url.includes("/api/seichi-map/locations")) {
        return Response.json([
          location("a", "投稿がある場所"),
          location("b", "投稿がない場所"),
        ]);
      }
      if (url.includes("/api/seichi-map/share?")) {
        return Response.json({
          share: {
            shareId: SHARE_ID,
            nickname: "開拓者A",
            createdAt: "",
            updatedAt: "",
          },
          items: [
            visit("a", "投稿がある場所", POST_URL),
            visit("b", "投稿がない場所", ""),
          ],
        });
      }
      return Response.json([]);
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("訪問記録の X の投稿を開くボタン", () => {
  it("訪問済みの一覧・選んだ行の操作欄・地図のポップアップから投稿を開ける", async () => {
    render(
      <MantineProvider>
        <SeichiMapCompleteClient isSignedIn={false} initialShareId={SHARE_ID} />
      </MantineProvider>,
    );

    fireEvent.click(await screen.findByLabelText("tabs.visited"));
    const row = await screen.findByText("投稿がある場所");

    // リンクがある行にだけ、行を押す操作とは別のボタンを出す
    const links = screen.getAllByRole("link", { name: "popup.viewPostOnX" });
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", POST_URL);
    expect(links[0].parentElement?.closest("a")).toBeNull();

    fireEvent.click(row);

    const actions = (await screen.findByText("popup.viewPost")).closest("a");
    expect(actions).toHaveAttribute("href", POST_URL);

    const popup = popupContents.at(-1)!;
    expect(
      within(popup).getByRole("link", { name: "popup.viewPostOnX" }),
    ).toHaveAttribute("href", POST_URL);

    // リンクの無い記録では、ポップアップにも出さない
    fireEvent.click(screen.getByText("投稿がない場所"));
    expect(
      within(popupContents.at(-1)!).queryByRole("link", {
        name: "popup.viewPostOnX",
      }),
    ).toBeNull();
  });

  it("操作欄は押した行の記録を使い、リンクの無い記録ではリンクの入力欄を開ける", async () => {
    window.history.replaceState(null, "", "/seichi-map");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/achievements")) {
          return Response.json(ACHIEVEMENTS_NOT_READY);
        }
        if (url.includes("/api/seichi-map/locations")) {
          return Response.json([location("a", "二度訪れた場所")]);
        }
        if (url.includes("/api/seichi-map/visited")) {
          return Response.json({
            items: [
              { ...visit("a", "二度訪れた場所", POST_URL), id: "new" },
              { ...visit("a", "二度訪れた場所", ""), id: "old" },
            ],
          });
        }
        return Response.json([]);
      }),
    );
    render(
      <MantineProvider>
        <SeichiMapCompleteClient isSignedIn initialShareId={null} />
      </MantineProvider>,
    );

    fireEvent.click(await screen.findByLabelText("tabs.visited"));
    const rows = await screen.findAllByText("二度訪れた場所");
    fireEvent.click(rows[0]);

    // リンクのある行の下には「投稿を見る」、リンクの無い行の下には「リンクを追加」が出る
    expect(
      (await screen.findByText("popup.viewPost")).closest("a"),
    ).toHaveAttribute("href", POST_URL);
    fireEvent.click(screen.getByText("popup.addPostLink"));
    expect(await screen.findByLabelText("modal.urlLabel")).toHaveAttribute(
      "data-autofocus",
      "true",
    );
  });
});
