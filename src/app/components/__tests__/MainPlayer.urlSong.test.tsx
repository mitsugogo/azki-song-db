import { Suspense } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { MantineProvider } from "@mantine/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Song } from "../../types/song";

let searchParams = new URLSearchParams();
vi.mock("next/navigation", () => ({
  usePathname: () => "/watch",
  useSearchParams: () => searchParams,
}));

const playlistsMock = {
  playlists: [],
  encodePlaylistUrlParam: () => "",
  decodePlaylistUrlParam: () => null,
  savePlaylist: () => {},
  isDuplicate: () => false,
  isInPlaylist: () => false,
  isNowPlayingPlaylist: () => false,
};
vi.mock("../../hook/usePlaylists", () => ({ default: () => playlistsMock }));
vi.mock("../../hook/useFavorites", () => ({
  default: () => ({ favorites: [] }),
}));

// ミニプレイヤーなどが先に取得を始めているため、曲データはページ本体の
// ハイドレーション直後に届くことがある。その最も早い場合を再現する。
vi.mock("../../lib/fetchDedup", () => ({
  fetchJsonDedup: () => Promise.resolve({ data: songs, headers: {} }),
}));

// 再生中の曲と一覧の状態だけを見るため、動画プレイヤーと一覧の描画は省く
vi.mock("../PlayerSection", () => ({
  default: ({ currentSong }: { currentSong: Song | null }) => (
    <p data-testid="current-song">{currentSong?.title ?? ""}</p>
  ),
}));
vi.mock("../SongList", () => ({ default: () => null }));
vi.mock("../SearchInput", () => ({ default: () => null }));
vi.mock("../ShareModal", () => ({ default: () => null }));
vi.mock("../NowPlayingSongInfo", () => ({ default: () => null }));

const song = (
  video_id: string,
  title: string,
  broadcast_at: string,
  tags: string[],
): Song => ({
  video_id,
  title,
  broadcast_at,
  tags,
  start: 0,
  end: 100,
  artist: "AZKi",
  album: "",
  lyricist: "",
  composer: "",
  arranger: "",
  album_list_uri: "",
  album_release_at: "",
  album_is_compilation: false,
  sing: "AZKi",
  sings: ["AZKi"],
  video_title: title,
  video_uri: "",
  year: 2019,
  milestones: [],
});

const songs = [
  song("cover-old", "古いカバー", "2019-03-01", ["カバー曲"]),
  song("cover-new", "新しいカバー", "2019-04-01", ["カバー曲"]),
  song("orig-first", "最初のオリ曲", "2018-12-28", ["オリ曲"]),
  song("orig-second", "指定したオリ曲", "2019-01-31", ["オリ曲"]),
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("MainPlayer（曲を指定したモードのURL）", () => {
  const actGlobal = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
  let previousActEnvironment: boolean | undefined;
  let root: Root | null = null;

  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json(null)),
    );
    // act は優先度の違う更新をまとめて流すため、実際の順序を見るここでは使わない
    previousActEnvironment = actGlobal.IS_REACT_ACT_ENVIRONMENT;
    actGlobal.IS_REACT_ACT_ENVIRONMENT = false;
  });

  afterEach(async () => {
    root?.unmount();
    root = null;
    await wait(0);
    actGlobal.IS_REACT_ACT_ENVIRONMENT = previousActEnvironment;
    window.history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
  });

  it.each([
    ["original-songs", "orig-second", "指定したオリ曲"],
    ["cover-songs", "cover-old", "古いカバー"],
  ])(
    "%s で開いても、指定した曲をモードの先頭曲に置き換えない",
    async (mode, videoId, title) => {
      window.history.replaceState(null, "", `/watch?v=${videoId}&q=${mode}`);
      searchParams = new URLSearchParams(window.location.search);
      const { default: MainPlayer } = await import("../MainPlayer");
      const { GlobalPlayerProvider } =
        await import("../../hook/useGlobalPlayer");

      const app = (
        <MantineProvider>
          <GlobalPlayerProvider>
            <Suspense fallback={null}>
              <MainPlayer />
            </Suspense>
          </GlobalPlayerProvider>
        </MantineProvider>
      );
      const container = document.createElement("div");
      container.innerHTML = renderToString(app);
      root = hydrateRoot(container, app);

      const currentTitle = () =>
        container.querySelector('[data-testid="current-song"]')?.textContent;
      await vi.waitFor(() => expect(currentTitle()).toBeTruthy(), {
        timeout: 3000,
      });
      await wait(600);

      expect(currentTitle()).toBe(title);
      expect(window.location.search).toBe(`?v=${videoId}&q=${mode}`);
    },
  );
});
