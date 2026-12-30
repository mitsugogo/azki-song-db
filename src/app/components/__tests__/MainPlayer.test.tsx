import React from "react";
import { act, render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Song } from "../../types/song";

const coverSong: Song = {
  video_id: "cover-1",
  start: 0,
  end: 60,
  title: "Cover Song",
  artist: "AZKi",
  album: "",
  lyricist: "",
  composer: "",
  arranger: "",
  album_list_uri: "",
  album_release_at: "",
  album_is_compilation: false,
  sing: "AZKi",
  video_title: "cover-video",
  video_uri: "",
  broadcast_at: "2025-01-01",
  year: 2025,
  tags: ["カバー曲"],
  milestones: [],
  hl: {
    ja: {
      title: "",
      artist: "",
      album: undefined,
      sing: undefined,
      sings: undefined,
    },
    en: undefined,
  },
  sings: [],
};

const originalSong: Song = {
  video_id: "orig-1",
  start: 30,
  end: 120,
  title: "Original Song",
  artist: "AZKi",
  album: "",
  lyricist: "",
  composer: "",
  arranger: "",
  album_list_uri: "",
  album_release_at: "",
  album_is_compilation: false,
  sing: "AZKi",
  video_title: "orig-video",
  video_uri: "",
  broadcast_at: "2025-02-01",
  year: 2025,
  tags: ["オリ曲"],
  milestones: [],
  hl: {
    ja: {
      title: "",
      artist: "",
      album: undefined,
      sing: undefined,
      sings: undefined,
    },
    en: undefined,
  },
  sings: [],
};

const allSongs: Song[] = [coverSong, originalSong];

const sharedVideoFirstSong: Song = {
  ...coverSong,
  video_id: "shared-video",
  start: 0,
  end: 120,
  title: "Shared Video First Song",
};

const sharedVideoLaterSong: Song = {
  ...originalSong,
  video_id: "shared-video",
  start: 480,
  end: 720,
  title: "Shared Video Later Song",
};

const searchState = {
  songs: allSongs,
  setSongs: vi.fn<(songs: Song[]) => void>(),
  searchTerm: "",
  setSearchTerm: vi.fn<(term: string) => void>(),
  searchSongs: vi.fn(() => allSongs),
};

const controlsState = {
  currentSong: originalSong as Song | null,
  previousSong: null as Song | null,
  nextSong: null as Song | null,
  isPlaying: false,
  playerKey: 1,
  hideFutureSongs: false,
  videoId: "orig-1",
  videoTitle: "orig-video",
  videoData: null,
  videoInfo: null,
  startTime: 30,
  timedLiveCallText: null as string | null,
  setHideFutureSongs: vi.fn(),
  changeCurrentSong: vi.fn(),
  playRandomSong: vi.fn(),
  handlePlayerOnReady: vi.fn(),
  handlePlayerStateChange: vi.fn(),
  handlePlayerError: vi.fn(),
  setPreviousAndNextSongs: vi.fn(),
  setHasRestoredPosition: vi.fn(),
  setPreviousVideoId: vi.fn(),
  syncCurrentTimeFromPlayer: vi.fn(),
  playerControls: {
    isReady: true,
    play: vi.fn(),
    pause: vi.fn(),
    seekTo: vi.fn(),
    setVolume: vi.fn(),
    mute: vi.fn(),
    unMute: vi.fn(),
    currentTime: 0,
    seekInFlight: null,
    volume: 50,
    isMuted: false,
    duration: 300,
  },
};

const globalPlayerMockValue = {
  currentSong: null as Song | null,
  isPlaying: false,
  isMinimized: false,
  currentTime: 0,
  setCurrentSong: vi.fn(),
  setIsPlaying: vi.fn(),
  setIsMinimized: vi.fn(),
  setCurrentTime: vi.fn(),
  minimizePlayer: vi.fn(),
  maximizePlayer: vi.fn(),
  seekTo: vi.fn(),
  setSeekTo: vi.fn(),
};

const songListProps = vi.hoisted(() => ({ current: null as any }));
const mainPlayerControlsSpy = vi.hoisted(() => vi.fn());

vi.mock("../PlayerSection", () => ({
  __esModule: true,
  default: () => <div data-testid="player-section" />,
}));

vi.mock("../SearchAndSongList", () => ({
  __esModule: true,
  default: (props: any) => {
    songListProps.current = props;
    return <div data-testid="search-and-song-list" />;
  },
}));

vi.mock("../NowPlayingSongInfo", () => ({
  __esModule: true,
  default: () => <div data-testid="now-playing" />,
}));

vi.mock("../ShareModal", () => ({
  __esModule: true,
  default: () => <div data-testid="share-modal" />,
}));

vi.mock("../../[locale]/loading", () => ({
  __esModule: true,
  default: () => <div data-testid="loading" />,
}));

vi.mock("motion/react", () => ({
  motion: {
    div: (props: React.HTMLAttributes<HTMLDivElement>) => <div {...props} />,
  },
}));

vi.mock("../../hook/useSongs", () => ({
  __esModule: true,
  default: () => ({ allSongs, isLoading: false }),
}));

vi.mock("../../hook/useSearch", () => ({
  __esModule: true,
  default: () => searchState,
}));

vi.mock("../../hook/useMainPlayerControls", () => ({
  __esModule: true,
  default: (options: unknown) => {
    mainPlayerControlsSpy(options);
    return controlsState;
  },
}));

vi.mock("../../hook/useGlobalPlayer", () => ({
  __esModule: true,
  useGlobalPlayer: () => globalPlayerMockValue,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

vi.mock("@mantine/hooks", () => ({
  useMediaQuery: () => true,
  useLocalStorage: (options: { key: string; defaultValue: unknown }) => {
    if (options.key === "foldable-mode") {
      return ["default", vi.fn()] as const;
    }
    return [options.defaultValue, vi.fn()] as const;
  },
}));

import MainPlayer from "../MainPlayer";

describe("MainPlayer", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    searchState.songs = allSongs;
    searchState.searchTerm = "";

    controlsState.currentSong = originalSong;
    controlsState.videoId = originalSong.video_id;
    controlsState.startTime = Number(originalSong.start);
  });

  it("オリ曲モードの再生順を、一覧の並び順に合わせる", () => {
    const older = { ...originalSong, video_id: "orig-older", source_order: 2 };
    const sameDayFirst = { ...older, video_id: "orig-first", source_order: 1 };
    const newer = {
      ...originalSong,
      video_id: "orig-newer",
      broadcast_at: "2025-03-01",
    };
    searchState.searchTerm = "original-songs";
    searchState.songs = [older, sameDayFirst, newer];
    const lastOptions = () => {
      const options = mainPlayerControlsSpy.mock.lastCall![0];
      return {
        ids: options.songs.map((song: Song) => song.video_id),
        isOriginalSongsMode: options.isOriginalSongsMode,
      };
    };

    render(<MainPlayer />);
    expect(lastOptions()).toEqual({
      ids: ["orig-first", "orig-older", "orig-newer"],
      isOriginalSongsMode: true,
    });

    act(() => songListProps.current.onListOrderChange("desc"));
    expect(lastOptions().ids).toEqual([
      "orig-newer",
      "orig-first",
      "orig-older",
    ]);

    // プレイリスト再生中は1曲1枚にまとめないので、元の並びのまま進む
    act(() => songListProps.current.onListOrderChange(null));
    expect(lastOptions()).toEqual({
      ids: ["orig-older", "orig-first", "orig-newer"],
      isOriginalSongsMode: false,
    });
  });

  it("モード切替で現在曲が一覧外になっても、曲が変わっていなければ全曲へ戻さない", async () => {
    const { rerender } = render(<MainPlayer />);

    searchState.searchTerm = "cover-songs";
    searchState.songs = [coverSong];

    rerender(<MainPlayer />);

    await waitFor(() => {
      expect(searchState.setSearchTerm).not.toHaveBeenCalledWith("");
      expect(searchState.setSongs).not.toHaveBeenCalledWith(allSongs);
    });
  });

  it("絞り込み中に現在曲が一覧外の曲へ切り替わったときは全曲へ戻す", async () => {
    searchState.searchTerm = "cover-songs";
    searchState.songs = [coverSong];
    controlsState.currentSong = coverSong;
    controlsState.videoId = coverSong.video_id;
    controlsState.startTime = Number(coverSong.start);

    const { rerender } = render(<MainPlayer />);

    controlsState.currentSong = originalSong;
    controlsState.videoId = originalSong.video_id;
    controlsState.startTime = Number(originalSong.start);

    rerender(<MainPlayer />);

    await waitFor(() => {
      expect(searchState.setSearchTerm).toHaveBeenCalledWith("");
      expect(searchState.setSongs).toHaveBeenCalledWith(allSongs);
    });
  });

  it("URLのtに一致する曲がなくても開始秒を維持して再生する", async () => {
    window.history.replaceState({}, "", "/watch?v=shared-video&t=387s");

    searchState.songs = [sharedVideoFirstSong, sharedVideoLaterSong];
    controlsState.currentSong = null;
    controlsState.videoId = "";
    controlsState.startTime = 0;

    render(<MainPlayer />);

    await waitFor(() => {
      expect(controlsState.changeCurrentSong).toHaveBeenCalledWith(
        null,
        "shared-video",
        387,
      );
    });
  });
});
