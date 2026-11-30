import React from "react";
import { fireEvent, render } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import PlayerSection from "../PlayerSection";
import { MantineProvider } from "@mantine/core";
import type { Song } from "../../types/song";
import type { YouTubeApiVideoResult } from "../../types/api/yt/video";

const { sharedPlayerSourceRef, adminModeRef } = vi.hoisted(() => ({
  sharedPlayerSourceRef: { current: null as any },
  adminModeRef: {
    current: { isAdmin: false, enabled: false, setEnabled: () => {} },
  },
}));

vi.mock("../../context/AdminModeContext", () => ({
  useAdminMode: () => adminModeRef.current,
}));

// Polyfill matchMedia for Mantine internals in the test environment
if (typeof window !== "undefined" && !window.matchMedia) {
  // @ts-ignore
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

// Mock OverlayScrollbarsComponent to avoid heavy native behavior
vi.mock("overlayscrollbars-react", () => ({
  OverlayScrollbarsComponent: ({ children, className }: any) => (
    <div data-testid="os" className={className}>
      {children}
    </div>
  ),
}));

// Mock motion/react to simplify animations
vi.mock("motion/react", () => ({
  AnimatePresence: ({ children }: any) => <>{children}</>,
  motion: {
    p: (props: any) => <p {...props} />,
    div: ({ initial, animate, exit, transition, ...props }: any) => (
      <div {...props} />
    ),
  },
}));

// We'll control the hook's return value per-test by reassigning this variable
let mockControlBar: any = {
  songsInVideo: [],
  canUsePlayerControls: true,
  allSongsHaveEnd: false,
  songCumulativeMap: [],
  totalSongsDuration: 0,
  videoDuration: 0,
  videoStartTime: 0,
  displayDuration: 0,
  tempSeekValue: 0,
  handleSeekChange: () => {},
  handleSeekStart: () => {},
  handleSeekEnd: () => {},
  hoveredChapter: null,
  setHoveredChapter: () => {},
  formattedCurrentTime: "0:00",
  formattedDuration: "0:00",
  displaySongTitle: "",
  displaySongArtist: "",
  handleTogglePlay: () => {},
  isMuted: false,
  tempVolumeValue: 50,
  handleVolumeIconClick: () => {},
  isTouchDevice: false,
  showVolumeSlider: false,
  handleVolumeChange: () => {},
  handleNext: () => {},
  volumeValue: 50,
};

vi.mock("../../hook/useControlBar", () => ({
  __esModule: true,
  default: () => mockControlBar,
}));

// Mock children components used inside PlayerSection
vi.mock("../SharedYouTubePlayer", () => ({
  SharedYouTubePlayerSlot: ({ sourceId, active }: any) => (
    <div
      data-testid="shared-youtube-slot"
      data-source-id={sourceId}
      data-active={active ? "1" : "0"}
    />
  ),
  useSharedYouTubePlayerSource: (source: any) => {
    sharedPlayerSourceRef.current = source;
  },
}));

vi.mock("../PlayerControlsBar", () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="player-controls" data-props={JSON.stringify(props)} />
  ),
}));

vi.mock("../NowPlayingSongInfo", () => ({
  __esModule: true,
  default: () => <div data-testid="now-playing" />,
}));

vi.mock("../SongModeControls", () => ({
  __esModule: true,
  default: () => <div data-testid="song-mode-controls" />,
}));

const baseSong: Song = {
  title: "S1",
  artist: "A",
  album: "",
  lyricist: "",
  composer: "",
  arranger: "",
  album_list_uri: "",
  album_release_at: "",
  album_is_compilation: false,
  sing: "",
  video_title: "",
  video_uri: "",
  video_id: "v1",
  start: "0",
  end: "10",
  broadcast_at: "",
  year: 0,
  tags: [],
  milestones: [],
};

describe("PlayerSection", () => {
  beforeEach(() => {
    sharedPlayerSourceRef.current = null;
    adminModeRef.current = {
      isAdmin: false,
      enabled: false,
      setEnabled: () => {},
    };
    mockControlBar = {
      ...mockControlBar,
      songsInVideo: [],
      canUsePlayerControls: true,
    };
  });

  const renderWithWrapper = (ui: any) =>
    render(ui, {
      wrapper: ({ children }) => <MantineProvider>{children}</MantineProvider>,
    });

  it("registers the shared YouTube player when currentSong is provided", () => {
    mockControlBar.songsInVideo = [baseSong];
    const { getByTestId, container } = renderWithWrapper(
      <PlayerSection
        currentSong={baseSong}
        previousSong={null}
        nextSong={null}
        allSongs={[baseSong]}
        songs={[baseSong]}
        searchTerm=""
        isPlaying={false}
        playerKey={1}
        hideFutureSongs={false}
        handlePlayerOnReady={() => {}}
        handleStateChange={() => {}}
        changeCurrentSong={() => {}}
        playRandomSong={() => {}}
        setSongsToCurrentVideo={() => {}}
        setSongs={() => {}}
        searchSongs={() => []}
        setOpenShareModal={() => {}}
        setSearchTerm={() => {}}
        setHideFutureSongs={() => {}}
        isTheaterMode={false}
        onToggleTheaterMode={() => {}}
      />,
    );

    expect(getByTestId("shared-youtube-slot")).toHaveAttribute(
      "data-active",
      "1",
    );
    expect(sharedPlayerSourceRef.current).toMatchObject({
      sourceId: "main",
      active: true,
      videoId: "v1",
      playerKey: 1,
    });
    expect(container.querySelector("aside")).toHaveClass(
      "watch-player-section",
      "min-w-0",
      "w-3/5",
    );
  });

  it("tabletopでは動画と詳細を上下セグメントへ分離する", () => {
    mockControlBar.songsInVideo = [baseSong];
    const { getByTestId, queryByTestId } = renderWithWrapper(
      <PlayerSection
        currentSong={baseSong}
        previousSong={null}
        nextSong={null}
        allSongs={[baseSong]}
        songs={[baseSong]}
        searchTerm=""
        isPlaying={false}
        isMembersOnlyPlayerRecovering={false}
        playerKey={1}
        hideFutureSongs={false}
        handlePlayerOnReady={() => {}}
        handleStateChange={() => {}}
        changeCurrentSong={() => {}}
        playRandomSong={() => {}}
        setSongsToCurrentVideo={() => {}}
        setSongs={() => {}}
        searchSongs={() => []}
        setOpenShareModal={() => {}}
        setSearchTerm={() => {}}
        setHideFutureSongs={() => {}}
        isTheaterMode={false}
        onToggleTheaterMode={() => {}}
        layoutMode="tabletop"
        tabletopPanes={{
          top: {
            x: 0,
            y: 0,
            left: 0,
            top: 0,
            width: 700,
            height: 320,
            right: 700,
            bottom: 320,
          },
          bottom: {
            x: 0,
            y: 336,
            left: 0,
            top: 336,
            width: 700,
            height: 320,
            right: 700,
            bottom: 656,
          },
        }}
      />,
    );

    const videoPane = getByTestId("watch-video-pane");
    const detailsPane = getByTestId("watch-player-details-pane");

    expect(videoPane).toHaveStyle({ position: "fixed" });
    expect(videoPane).toHaveAttribute("data-segment-layout", "css-env");
    expect(detailsPane).toHaveStyle({ position: "fixed" });
    expect(detailsPane).toHaveAttribute("data-segment-layout", "css-env");
    expect(queryByTestId("os")).toHaveClass("watch-player-tabletop-scrollbars");
    expect(
      JSON.parse(getByTestId("player-controls").dataset.props ?? "{}"),
    ).toMatchObject({ showTheaterToggle: false });
    expect(sharedPlayerSourceRef.current).toMatchObject({ zIndex: 20 });
  });

  it("tabletop切替でも共有プレイヤースロットのDOMを維持する", () => {
    mockControlBar.songsInVideo = [baseSong];
    const props = {
      currentSong: baseSong,
      previousSong: null,
      nextSong: null,
      allSongs: [baseSong],
      songs: [baseSong],
      searchTerm: "",
      isPlaying: true,
      isMembersOnlyPlayerRecovering: false,
      playerKey: 1,
      hideFutureSongs: false,
      handlePlayerOnReady: () => {},
      handleStateChange: () => {},
      changeCurrentSong: () => {},
      playRandomSong: () => {},
      setSongsToCurrentVideo: () => {},
      setSongs: () => {},
      searchSongs: () => [],
      setOpenShareModal: () => {},
      setSearchTerm: () => {},
      setHideFutureSongs: () => {},
      isTheaterMode: false,
      onToggleTheaterMode: () => {},
    };
    const { getByTestId, rerender } = renderWithWrapper(
      <PlayerSection {...props} layoutMode="landscape-columns" />,
    );
    const slot = getByTestId("shared-youtube-slot");
    const scrollContainer = getByTestId("os");

    rerender(<PlayerSection {...props} layoutMode="tabletop" />);

    expect(getByTestId("shared-youtube-slot")).toBe(slot);
    expect(getByTestId("os")).toBe(scrollContainer);
    expect(scrollContainer).toHaveClass("watch-player-tabletop-scrollbars");
  });

  it("compact tabletopでは下段を全幅化して表示切替タブを出す", () => {
    mockControlBar.songsInVideo = [baseSong];
    const onTabletopViewChange = vi.fn();
    const { getByTestId, getByRole, queryByTestId } = renderWithWrapper(
      <PlayerSection
        currentSong={baseSong}
        previousSong={null}
        nextSong={null}
        allSongs={[baseSong]}
        songs={[baseSong]}
        searchTerm=""
        isPlaying={false}
        isMembersOnlyPlayerRecovering={false}
        playerKey={1}
        hideFutureSongs={false}
        handlePlayerOnReady={() => {}}
        handleStateChange={() => {}}
        changeCurrentSong={() => {}}
        playRandomSong={() => {}}
        setSongsToCurrentVideo={() => {}}
        setSongs={() => {}}
        searchSongs={() => []}
        setOpenShareModal={() => {}}
        setSearchTerm={() => {}}
        setHideFutureSongs={() => {}}
        isTheaterMode={false}
        onToggleTheaterMode={() => {}}
        layoutMode="tabletop"
        tabletopVariant="compact"
        tabletopView="details"
        onTabletopViewChange={onTabletopViewChange}
        tabletopPanes={{
          top: {
            x: 0,
            y: 0,
            left: 0,
            top: 0,
            width: 412,
            height: 458,
            right: 412,
            bottom: 458,
          },
          bottom: {
            x: 0,
            y: 458,
            left: 0,
            top: 458,
            width: 412,
            height: 457,
            right: 412,
            bottom: 915,
          },
        }}
      />,
    );

    const detailsPane = getByTestId("watch-player-details-pane");
    expect(getByTestId("compact-tabletop-tabs")).toHaveStyle({
      position: "fixed",
      height: "48px",
    });
    expect(detailsPane.style.width).not.toContain("/ 2");
    expect(detailsPane.style.top).toContain("48px");
    expect(queryByTestId("song-mode-controls")).not.toBeInTheDocument();

    fireEvent.click(getByRole("tab", { name: "songs" }));
    expect(onTabletopViewChange).toHaveBeenCalledWith("songs");
  });

  it("does not activate the shared YouTube player when currentSong is null", () => {
    const { getByTestId } = renderWithWrapper(
      <PlayerSection
        currentSong={null}
        previousSong={null}
        nextSong={null}
        allSongs={[]}
        songs={[]}
        searchTerm=""
        isPlaying={false}
        playerKey={1}
        hideFutureSongs={false}
        handlePlayerOnReady={() => {}}
        handleStateChange={() => {}}
        changeCurrentSong={() => {}}
        playRandomSong={() => {}}
        setSongsToCurrentVideo={() => {}}
        setSongs={() => {}}
        searchSongs={() => []}
        setOpenShareModal={() => {}}
        setSearchTerm={() => {}}
        setHideFutureSongs={() => {}}
        isTheaterMode={false}
        onToggleTheaterMode={() => {}}
      />,
    );

    expect(getByTestId("shared-youtube-slot")).toHaveAttribute(
      "data-active",
      "0",
    );
    expect(sharedPlayerSourceRef.current).toMatchObject({
      sourceId: "main",
      active: false,
    });
  });

  it("プレミア公開予定ではコントロールバーに時間非表示モードを渡す", () => {
    const upcomingVideoInfo = {
      snippet: {
        liveBroadcastContent: "upcoming",
      },
      lastFetchedAt: new Date().toISOString(),
    } as YouTubeApiVideoResult;

    const { getByTestId } = renderWithWrapper(
      <PlayerSection
        currentSong={baseSong}
        previousSong={null}
        nextSong={null}
        allSongs={[baseSong]}
        songs={[baseSong]}
        searchTerm=""
        isPlaying={false}
        playerKey={1}
        hideFutureSongs={false}
        videoInfo={upcomingVideoInfo}
        handlePlayerOnReady={() => {}}
        handleStateChange={() => {}}
        changeCurrentSong={() => {}}
        playRandomSong={() => {}}
        setSongsToCurrentVideo={() => {}}
        setSongs={() => {}}
        searchSongs={() => []}
        setOpenShareModal={() => {}}
        setSearchTerm={() => {}}
        setHideFutureSongs={() => {}}
        isTheaterMode={false}
        onToggleTheaterMode={() => {}}
      />,
    );

    const props = JSON.parse(
      getByTestId("player-controls").getAttribute("data-props") ?? "{}",
    );

    expect(props.timeDisplayMode).toBe("hidden");
  });

  it("配信中ではコントロールバーに経過秒数モードを渡す", () => {
    const liveVideoInfo = {
      snippet: {
        liveBroadcastContent: "live",
      },
      lastFetchedAt: new Date().toISOString(),
    } as YouTubeApiVideoResult;

    const { getByTestId } = renderWithWrapper(
      <PlayerSection
        currentSong={baseSong}
        previousSong={null}
        nextSong={null}
        allSongs={[baseSong]}
        songs={[baseSong]}
        searchTerm=""
        isPlaying={false}
        playerKey={1}
        hideFutureSongs={false}
        videoInfo={liveVideoInfo}
        handlePlayerOnReady={() => {}}
        handleStateChange={() => {}}
        changeCurrentSong={() => {}}
        playRandomSong={() => {}}
        setSongsToCurrentVideo={() => {}}
        setSongs={() => {}}
        searchSongs={() => []}
        setOpenShareModal={() => {}}
        setSearchTerm={() => {}}
        setHideFutureSongs={() => {}}
        isTheaterMode={false}
        onToggleTheaterMode={() => {}}
      />,
    );

    const props = JSON.parse(
      getByTestId("player-controls").getAttribute("data-props") ?? "{}",
    );

    expect(props.timeDisplayMode).toBe("elapsed-only");
  });

  it("renders timedLiveCallText and updates when prop changes", () => {
    const songWithLive: Song = { ...baseSong, live_call: true as any };
    mockControlBar.songsInVideo = [songWithLive];

    const { getByText, rerender, container } = renderWithWrapper(
      <PlayerSection
        currentSong={songWithLive}
        previousSong={null}
        nextSong={null}
        allSongs={[songWithLive]}
        songs={[songWithLive]}
        searchTerm=""
        isPlaying={false}
        playerKey={3}
        hideFutureSongs={false}
        timedLiveCallText={"line1\nline2"}
        handlePlayerOnReady={() => {}}
        handleStateChange={() => {}}
        changeCurrentSong={() => {}}
        playRandomSong={() => {}}
        setSongsToCurrentVideo={() => {}}
        setSongs={() => {}}
        searchSongs={() => []}
        setOpenShareModal={() => {}}
        setSearchTerm={() => {}}
        setHideFutureSongs={() => {}}
        isTheaterMode={false}
        onToggleTheaterMode={() => {}}
      />,
    );

    // The timed live call text should be present (rendered as innerHTML or text)
    const p = container.querySelector("p.truncate");
    expect(p).toBeTruthy();
    // Accept either rendered HTML with <br> or plain text with newline
    expect(
      p &&
        (p.innerHTML.includes("<br>") ||
          (p.textContent || "").includes("line2")),
    ).toBeTruthy();

    // Update prop and expect new text to appear
    rerender(
      <MantineProvider>
        <PlayerSection
          currentSong={songWithLive}
          previousSong={null}
          nextSong={null}
          allSongs={[songWithLive]}
          songs={[songWithLive]}
          searchTerm=""
          isPlaying={false}
          playerKey={3}
          hideFutureSongs={false}
          timedLiveCallText={"onlyone"}
          handlePlayerOnReady={() => {}}
          handleStateChange={() => {}}
          changeCurrentSong={() => {}}
          playRandomSong={() => {}}
          setSongsToCurrentVideo={() => {}}
          setSongs={() => {}}
          searchSongs={() => []}
          setOpenShareModal={() => {}}
          setSearchTerm={() => {}}
          setHideFutureSongs={() => {}}
          isTheaterMode={false}
          onToggleTheaterMode={() => {}}
        />
      </MantineProvider>,
    );

    expect(container.querySelector("p.truncate")?.textContent).toContain(
      "onlyone",
    );
  });

  it("ライブコールv2があればv1の代わりにv2表示を出す", () => {
    const songWithV2: Song = {
      ...baseSong,
      live_call: "0:00:10 - 0:00:12 v1コール",
      live_call_v2:
        "[00:10.00]{でっかい！}\n[00:12.00]\n[00:20.00]<00:21.00>{WOW WOW～}\n[00:22.00]",
    };
    mockControlBar.songsInVideo = [songWithV2];

    const {
      getByTestId,
      getAllByTestId,
      queryByText,
      queryByTestId,
      container,
    } = renderWithWrapper(
      <PlayerSection
        currentSong={songWithV2}
        previousSong={null}
        nextSong={null}
        allSongs={[songWithV2]}
        songs={[songWithV2]}
        searchTerm=""
        isPlaying={false}
        playerKey={3}
        hideFutureSongs={false}
        timedLiveCallText={"v1コール"}
        playerControls={{
          isReady: true,
          play: () => {},
          pause: () => {},
          seekTo: () => {},
          setVolume: () => {},
          mute: () => {},
          unMute: () => {},
          currentTime: 10.5,
          volume: 100,
          duration: 300,
        }}
        handlePlayerOnReady={() => {}}
        handleStateChange={() => {}}
        changeCurrentSong={() => {}}
        playRandomSong={() => {}}
        setSongsToCurrentVideo={() => {}}
        setSongs={() => {}}
        searchSongs={() => []}
        setOpenShareModal={() => {}}
        setSearchTerm={() => {}}
        setHideFutureSongs={() => {}}
        isTheaterMode={false}
        onToggleTheaterMode={() => {}}
      />,
    );

    expect(getByTestId("live-call-v2")).toBeTruthy();
    expect(container.querySelector("p.truncate")).toBeNull();
    expect(queryByText("v1コール")).toBeNull();

    const focusLine = getByTestId("live-call-v2-line-focus");
    expect(focusLine.textContent).toContain("でっかい！");
    const calls = getAllByTestId("live-call-v2-call");
    expect(calls[0].getAttribute("data-state")).toBe("on");
    // 消去行を挟む次のコールは先に表示しない
    expect(queryByTestId("live-call-v2-line-next")).toBeNull();
  });

  it("ライブコールv2が解析できなければv1表示のまま", () => {
    const songWithBrokenV2: Song = {
      ...baseSong,
      live_call: "0:00:10 - 0:00:12 v1コール",
      live_call_v2: "タイムスタンプなし",
    };
    mockControlBar.songsInVideo = [songWithBrokenV2];

    const { queryByTestId, container } = renderWithWrapper(
      <PlayerSection
        currentSong={songWithBrokenV2}
        previousSong={null}
        nextSong={null}
        allSongs={[songWithBrokenV2]}
        songs={[songWithBrokenV2]}
        searchTerm=""
        isPlaying={false}
        playerKey={3}
        hideFutureSongs={false}
        timedLiveCallText={"v1コール"}
        handlePlayerOnReady={() => {}}
        handleStateChange={() => {}}
        changeCurrentSong={() => {}}
        playRandomSong={() => {}}
        setSongsToCurrentVideo={() => {}}
        setSongs={() => {}}
        searchSongs={() => []}
        setOpenShareModal={() => {}}
        setSearchTerm={() => {}}
        setHideFutureSongs={() => {}}
        isTheaterMode={false}
        onToggleTheaterMode={() => {}}
      />,
    );

    expect(queryByTestId("live-call-v2")).toBeNull();
    expect(container.querySelector("p.truncate")?.textContent).toContain(
      "v1コール",
    );
  });

  it("コールのない行にも、行の時刻に向けたカウントダウンバーを出す", () => {
    const songWithNote: Song = {
      ...baseSong,
      live_call_v2: "[00:10.00]（リズムに乗ってクラップ）\n[00:20.00]",
    };
    mockControlBar.songsInVideo = [songWithNote];

    const { getByTestId } = renderWithWrapper(
      <PlayerSection
        currentSong={songWithNote}
        previousSong={null}
        nextSong={null}
        allSongs={[songWithNote]}
        songs={[songWithNote]}
        searchTerm=""
        isPlaying={false}
        playerKey={3}
        hideFutureSongs={false}
        timedLiveCallText={null as any}
        playerControls={{
          isReady: true,
          play: () => {},
          pause: () => {},
          seekTo: () => {},
          setVolume: () => {},
          mute: () => {},
          unMute: () => {},
          currentTime: 9,
          volume: 100,
          duration: 300,
        }}
        handlePlayerOnReady={() => {}}
        handleStateChange={() => {}}
        changeCurrentSong={() => {}}
        playRandomSong={() => {}}
        setSongsToCurrentVideo={() => {}}
        setSongs={() => {}}
        searchSongs={() => []}
        setOpenShareModal={() => {}}
        setSearchTerm={() => {}}
        setHideFutureSongs={() => {}}
        isTheaterMode={false}
        onToggleTheaterMode={() => {}}
      />,
    );

    const note = getByTestId("live-call-v2-note");
    expect(note.textContent).toContain("（リズムに乗ってクラップ）");
    const bar = note.querySelector(
      '[data-testid="live-call-v2-countdown"]',
    ) as HTMLElement;
    expect(bar.style.width).toBe("50%");
  });

  describe("コールv2 タイミング調整パネル", () => {
    const songWithCall: Song = {
      ...baseSong,
      live_call: "0:00:10 - 0:00:12 コール",
    };

    const renderSection = () => {
      mockControlBar.songsInVideo = [songWithCall];
      return renderWithWrapper(
        <PlayerSection
          currentSong={songWithCall}
          previousSong={null}
          nextSong={null}
          allSongs={[songWithCall]}
          songs={[songWithCall]}
          searchTerm=""
          isPlaying={false}
          playerKey={3}
          hideFutureSongs={false}
          timedLiveCallText={null as any}
          handlePlayerOnReady={() => {}}
          handleStateChange={() => {}}
          changeCurrentSong={() => {}}
          playRandomSong={() => {}}
          setSongsToCurrentVideo={() => {}}
          setSongs={() => {}}
          searchSongs={() => []}
          setOpenShareModal={() => {}}
          setSearchTerm={() => {}}
          setHideFutureSongs={() => {}}
          isTheaterMode={false}
          onToggleTheaterMode={() => {}}
        />,
      );
    };

    it("ログインしていなければ表示しない", () => {
      const { queryByTestId } = renderSection();
      expect(queryByTestId("live-call-v2-sync-panel")).toBeNull();
    });

    it("管理者でも「管理機能を有効」がオフなら表示しない", () => {
      adminModeRef.current = {
        isAdmin: true,
        enabled: false,
        setEnabled: () => {},
      };
      const { queryByTestId } = renderSection();
      expect(queryByTestId("live-call-v2-sync-panel")).toBeNull();
    });

    it("管理者で「管理機能を有効」がオンのときだけ表示する", () => {
      adminModeRef.current = {
        isAdmin: true,
        enabled: true,
        setEnabled: () => {},
      };
      const { getByTestId } = renderSection();
      expect(getByTestId("live-call-v2-sync-panel")).toBeTruthy();
    });
  });
});
