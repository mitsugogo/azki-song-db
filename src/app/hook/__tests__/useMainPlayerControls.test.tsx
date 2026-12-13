import { renderHook, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import useMainPlayerControls from "../useMainPlayerControls";
import type { Song } from "../../types/song";
import type { GlobalPlayerContextType } from "../useGlobalPlayer";

// モック用のglobalPlayerを作成
const createMockGlobalPlayer = (): GlobalPlayerContextType => ({
  currentSong: null,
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
});

const createMockPlayer = (videoId = "vid1", title = "Song 1") => ({
  getCurrentTime: vi.fn(() => 0),
  getDuration: vi.fn(() => 100),
  getVideoData: vi.fn(() => ({ video_id: videoId, title })),
  // 既定は未開始（-1）。自動再生が止められたスマホの ready 直後と同じ状態
  getPlayerState: vi.fn(() => -1),
  seekTo: vi.fn(),
  loadVideoById: vi.fn(),
  cueVideoById: vi.fn(),
  playVideo: vi.fn(),
  pauseVideo: vi.fn(),
  setVolume: vi.fn(),
  mute: vi.fn(),
  unMute: vi.fn(),
});

describe("useMainPlayerControls", () => {
  const mockSongs: Song[] = [
    {
      video_id: "vid1",
      start: "0",
      end: "",
      title: "Song 1",
      artist: "Artist 1",
      album: "",
      album_list_uri: "",
      album_release_at: "",
      album_is_compilation: false,
      sing: "",
      video_title: "",
      video_uri: "",
      broadcast_at: "",
      year: 0,
      tags: [],
      milestones: [],
      lyricist: "",
      composer: "",
      arranger: "",
    },
    {
      video_id: "vid2",
      start: "10",
      end: "",
      title: "Song 2",
      artist: "Artist 2",
      album: "",
      album_list_uri: "",
      album_release_at: "",
      album_is_compilation: false,
      sing: "",
      video_title: "",
      video_uri: "",
      broadcast_at: "",
      year: 0,
      tags: [],
      milestones: [],
      lyricist: "",
      composer: "",
      arranger: "",
    },
  ];
  const membersOnlySong: Song = {
    ...mockSongs[1],
    is_members_only: true,
  };

  let mockGlobalPlayer: GlobalPlayerContextType;

  beforeEach(() => {
    mockGlobalPlayer = createMockGlobalPlayer();
    Object.defineProperty(window.navigator, "userAgent", {
      value:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 14.5; rv:138.0) Gecko/20100101 Firefox/138.0",
      configurable: true,
    });
    // localStorageをモック
    vi.spyOn(Storage.prototype, "getItem").mockImplementation((key) => {
      if (key === "player-volume") return "100";
      if (key === "player-muted") return "false";
      if (key === "hideFutureSongs") return "false";
      return null;
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {});
    // タイマーをモック
    vi.stubGlobal(
      "setInterval",
      vi.fn((cb) => {
        cb();
        return 1;
      }),
    );
    vi.stubGlobal("clearInterval", vi.fn());
    vi.stubGlobal(
      "setTimeout",
      vi.fn((cb) => cb()),
    );
  });

  it("初期状態が正しい", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    expect(result.current.currentSong).toBeNull();
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.playerControls.isReady).toBe(false);
    expect(result.current.playerControls.volume).toBe(100);
    expect(result.current.playerControls.isMuted).toBe(false);
  });

  it("handlePlayerOnReadyでプレイヤーが準備される", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid1", "Song 1");

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    expect(result.current.playerControls.isReady).toBe(true);
  });

  it("ミニからの復帰直後にplayerが0秒を返しても引き継いだ時刻を表示する", () => {
    mockGlobalPlayer.currentTime = 42.8;
    mockGlobalPlayer.currentSong = mockSongs[0];

    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    expect(result.current.playerControls.currentTime).toBe(42.8);

    const mockPlayer = createMockPlayer("vid1", "Song 1");
    act(() => {
      result.current.handlePlayerOnReady({ target: mockPlayer } as any);
    });

    expect(result.current.playerControls.currentTime).toBe(42.8);
    expect(mockGlobalPlayer.setCurrentTime).not.toHaveBeenCalledWith(0);
  });

  it("共有iframeのhandoffでは初期seekや動画再読み込みを行わない", () => {
    mockGlobalPlayer.currentTime = 42.8;
    mockGlobalPlayer.currentSong = mockSongs[1];
    mockGlobalPlayer.isPlaying = true;

    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");
    mockPlayer.getCurrentTime.mockReturnValue(42.8);

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
        isSharedPlayerHandoff: true,
      } as any);
    });

    expect(mockPlayer.seekTo).not.toHaveBeenCalled();
    expect(mockPlayer.loadVideoById).not.toHaveBeenCalled();
    expect(mockPlayer.cueVideoById).not.toHaveBeenCalled();
    expect(result.current.playerControls.currentTime).toBe(42.8);
    expect(result.current.isPlaying).toBe(true);
  });

  it("メンバー限定動画でエラー101/150が出た場合は1回だけプレイヤーを再作成する", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: [mockSongs[0], membersOnlySong],
        allSongs: [mockSongs[0], membersOnlySong],
        globalPlayer: mockGlobalPlayer,
      }),
    );

    act(() => {
      result.current.changeCurrentSong(membersOnlySong);
    });

    const playerKeyBeforeError = result.current.playerKey;

    act(() => {
      result.current.handlePlayerError({ data: 150 } as any);
    });

    expect(result.current.playerKey).toBe(playerKeyBeforeError + 1);

    act(() => {
      result.current.handlePlayerError({ data: 150 } as any);
    });

    expect(result.current.playerKey).toBe(playerKeyBeforeError + 1);
  });

  it("Android Chrome のメンバー限定動画は onReady 後に loadVideoById で同一動画を再読込する", () => {
    Object.defineProperty(window.navigator, "userAgent", {
      value:
        "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Mobile Safari/537.36",
      configurable: true,
    });

    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: [mockSongs[0], membersOnlySong],
        allSongs: [mockSongs[0], membersOnlySong],
        globalPlayer: mockGlobalPlayer,
      }),
    );

    act(() => {
      result.current.changeCurrentSong(membersOnlySong);
    });

    const mockPlayer = createMockPlayer("vid2", "Song 2");

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    expect(mockPlayer.loadVideoById).toHaveBeenCalledWith({
      videoId: "vid2",
      startSeconds: 10,
    });
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();
  });

  it("PC版 Chrome のメンバー限定動画は onReady 後に loadVideoById で同一動画を再読込する", () => {
    Object.defineProperty(window.navigator, "userAgent", {
      value:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36",
      configurable: true,
    });

    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: [mockSongs[0], membersOnlySong],
        allSongs: [mockSongs[0], membersOnlySong],
        globalPlayer: mockGlobalPlayer,
      }),
    );

    act(() => {
      result.current.changeCurrentSong(membersOnlySong);
    });

    const mockPlayer = createMockPlayer("vid2", "Song 2");

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    expect(mockPlayer.loadVideoById).toHaveBeenCalledWith({
      videoId: "vid2",
      startSeconds: 10,
    });
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();
  });

  it("Safari のメンバー限定動画は onReady 後に loadVideoById で同一動画を再読込する", () => {
    Object.defineProperty(window.navigator, "userAgent", {
      value:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
      configurable: true,
    });

    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: [mockSongs[0], membersOnlySong],
        allSongs: [mockSongs[0], membersOnlySong],
        globalPlayer: mockGlobalPlayer,
      }),
    );

    act(() => {
      result.current.changeCurrentSong(membersOnlySong);
    });

    const mockPlayer = createMockPlayer("vid2", "Song 2");

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    expect(mockPlayer.loadVideoById).toHaveBeenCalledWith({
      videoId: "vid2",
      startSeconds: 10,
    });
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();
  });

  it("メンバー限定以外の動画ではエラー150でも再作成しない", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    const playerKeyBeforeError = result.current.playerKey;

    act(() => {
      result.current.handlePlayerError({ data: 150 } as any);
    });

    expect(result.current.playerKey).toBe(playerKeyBeforeError);
  });

  it("切り替え後に古い動画のonReadyが来ても無視される", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const stalePlayer = {
      ...createMockPlayer(),
      getVideoData: vi.fn(() => ({ video_id: "vid1", title: "Song 1" })),
    };

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    act(() => {
      result.current.handlePlayerOnReady({
        target: stalePlayer,
      } as any);
    });

    expect(stalePlayer.playVideo).not.toHaveBeenCalled();
    expect(result.current.playerControls.isReady).toBe(false);
  });

  it("曲を異なるvideoへ変更したときにplayerControls.isReadyがfalseになる", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid1", "Song 1");

    act(() => {
      // 最初の曲を選択してプレイヤーを準備する
      result.current.changeCurrentSong(mockSongs[0]);
      result.current.handlePlayerOnReady({ target: mockPlayer } as any);
    });

    expect(result.current.playerControls.isReady).toBe(true);

    act(() => {
      // 異なるvideoに切り替える
      result.current.changeCurrentSong(mockSongs[1]);
    });

    expect(result.current.playerControls.isReady).toBe(false);
  });

  it("キーボードイベントでシークできる", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");
    mockPlayer.getCurrentTime.mockReturnValue(50);

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    // 右キーを押す
    act(() => {
      const event = new KeyboardEvent("keydown", { key: "ArrowRight" });
      window.dispatchEvent(event);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledWith(60, true);
    expect(mockGlobalPlayer.setCurrentTime).toHaveBeenCalledWith(60);

    // 左キーを押す
    act(() => {
      const event = new KeyboardEvent("keydown", { key: "ArrowLeft" });
      window.dispatchEvent(event);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledWith(40, true);
    expect(mockGlobalPlayer.setCurrentTime).toHaveBeenCalledWith(40);
  });

  it("INPUT要素ではキーボードイベントが無視される", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    // INPUT要素を作成
    const input = document.createElement("input");
    document.body.appendChild(input);
    input.focus();

    // 右キーを押す
    act(() => {
      const event = new KeyboardEvent("keydown", { key: "ArrowRight" });
      Object.defineProperty(event, "target", { value: input });
      window.dispatchEvent(event);
    });

    expect(mockPlayer.seekTo).not.toHaveBeenCalled();

    document.body.removeChild(input);
  });

  it("ボリューム変更が機能する", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    act(() => {
      result.current.playerControls.setVolume(50);
    });

    expect(mockPlayer.setVolume).toHaveBeenCalledWith(50);
    expect(result.current.playerControls.volume).toBe(50);
  });

  it("ミュート機能が機能する", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    act(() => {
      result.current.playerControls.mute();
    });

    expect(mockPlayer.mute).toHaveBeenCalled();
    expect(result.current.playerControls.isMuted).toBe(true);

    act(() => {
      result.current.playerControls.unMute();
    });

    expect(mockPlayer.unMute).toHaveBeenCalled();
    expect(result.current.playerControls.isMuted).toBe(false);
  });

  it("再生・一時停止が機能する", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    act(() => {
      result.current.playerControls.play();
    });

    expect(mockPlayer.playVideo).toHaveBeenCalled();

    act(() => {
      result.current.playerControls.pause();
    });

    expect(mockPlayer.pauseVideo).toHaveBeenCalled();
  });

  it("unmount時にプレイヤー実体の最新再生位置を保存する", () => {
    const { result, unmount } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();
    mockPlayer.getCurrentTime.mockReturnValue(37);

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    unmount();

    expect(mockGlobalPlayer.setCurrentTime).toHaveBeenCalledWith(37);
  });

  it("unmount時に破棄中のプレイヤーが0秒を返しても直前の再生位置を保持する", () => {
    const { result, unmount } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();
    mockPlayer.getCurrentTime.mockReturnValue(37);

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    mockPlayer.getCurrentTime.mockReturnValue(0);

    unmount();

    expect(mockGlobalPlayer.setCurrentTime).toHaveBeenCalledWith(37);
    expect(mockGlobalPlayer.setCurrentTime).not.toHaveBeenCalledWith(0);
  });

  it("シーク機能が機能する", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    act(() => {
      result.current.playerControls.seekTo(75);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledWith(75, true);
    expect(mockGlobalPlayer.setCurrentTime).toHaveBeenCalledWith(75);
  });

  it("連続して同一時刻へシークされた場合は重複を抑止する", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();

    act(() => {
      result.current.handlePlayerOnReady({ target: mockPlayer } as any);
    });

    act(() => {
      // 連続して同じ位置へシーク要求を出す
      result.current.playerControls.seekTo(50);
      result.current.playerControls.seekTo(50);
    });

    // 実プレイヤーへの seekTo 呼び出しは 1 回だけに抑止される
    expect(mockPlayer.seekTo).toHaveBeenCalledTimes(1);
    expect(mockPlayer.seekTo).toHaveBeenCalledWith(50, true);
  });

  it("currentSongがnullの場合、globalPlayerがリセットされる", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: [],
        allSongs: [],
        globalPlayer: mockGlobalPlayer,
      }),
    );

    expect(result.current.currentSong).toBeNull();
    expect(mockGlobalPlayer.setCurrentSong).toHaveBeenCalledWith(null);
  });

  it("video_idが変更された場合、再生位置がリセットされる", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    // 最初の曲を設定
    act(() => {
      result.current.changeCurrentSong(mockSongs[0]);
    });

    // 明示的に別動画の曲へ切り替え
    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    expect(mockGlobalPlayer.setCurrentTime).toHaveBeenCalledWith(0);
  });

  it("キーボードイベントでgetDurationが機能しない場合の境界チェック", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();
    mockPlayer.getCurrentTime.mockReturnValue(90);
    mockPlayer.getDuration.mockReturnValue(NaN); // NaNを返す

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    // playerDuration を設定するために updatePlayerSnapshot をシミュレート
    mockPlayer.getDuration.mockReturnValue(100);
    act(() => {
      // 何らかのトリガーで updatePlayerSnapshot が呼ばれる
      result.current.handlePlayerStateChange({
        target: mockPlayer,
      } as any);
    });

    // 右キーを押す（100秒を超えないように）
    act(() => {
      const event = new KeyboardEvent("keydown", { key: "ArrowRight" });
      window.dispatchEvent(event);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledWith(100, true);
  });

  it("ボリューム変更時にミュートが解除される", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    // ミュート状態にする
    act(() => {
      result.current.playerControls.mute();
    });

    expect(result.current.playerControls.isMuted).toBe(true);

    // ボリュームを上げる
    act(() => {
      result.current.playerControls.setVolume(50);
    });

    expect(mockPlayer.unMute).toHaveBeenCalled();
    expect(result.current.playerControls.isMuted).toBe(false);
  });

  it("ボリュームを0にするとミュートされ、永続化される", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    act(() => {
      result.current.playerControls.setVolume(0);
    });

    expect(mockPlayer.setVolume).toHaveBeenCalledWith(0);
    expect(mockPlayer.mute).toHaveBeenCalled();
    expect(result.current.playerControls.isMuted).toBe(true);
    expect(Storage.prototype.setItem).toHaveBeenCalledWith(
      "player-muted",
      "true",
    );
  });

  it("プレイヤーが準備されていない場合、操作が無視される", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    // プレイヤーが準備されていない状態で操作
    act(() => {
      result.current.playerControls.setVolume(50);
    });

    expect(result.current.playerControls.volume).toBe(100); // 変更されない
  });

  it("シーク時の境界チェック（playerDurationを使用）", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();
    mockPlayer.getDuration.mockReturnValue(NaN);

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    // playerDuration を設定
    mockPlayer.getDuration.mockReturnValue(100);
    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
      } as any);
    });

    // 境界を超えたシーク
    act(() => {
      result.current.playerControls.seekTo(150); // 100秒を超える
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledWith(100, true); // playerDurationで制限
  });

  it("再生位置の復元は再生開始後にシークする", () => {
    const mockGlobalPlayerWithTime = {
      ...mockGlobalPlayer,
      currentTime: 50,
    };

    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayerWithTime,
      }),
    );

    const mockPlayer = createMockPlayer();

    act(() => {
      result.current.changeCurrentSong(mockSongs[0]);
    });

    // 同じビデオIDで再度準備（previousVideoId を設定）
    act(() => {
      result.current.setPreviousVideoId(mockSongs[0].video_id);
    });

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    expect(mockPlayer.seekTo).not.toHaveBeenCalled();

    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledWith(50, true);
  });

  it("readyの時点で再生中なら開始位置へシークする", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");
    mockPlayer.getPlayerState.mockReturnValue(1);

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledWith(10, true);
    expect(mockGlobalPlayer.setCurrentTime).toHaveBeenCalledWith(10);
  });

  it("再生開始前はシークせず、iframeのstart指定に任せる", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");
    mockPlayer.getCurrentTime.mockReturnValue(0);

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    // 未開始（-1）・バッファリング（3）・頭出し（5）
    for (const data of [-1, 3, 5]) {
      act(() => {
        result.current.handlePlayerStateChange({
          target: mockPlayer,
          data,
        } as any);
      });
    }

    expect(mockPlayer.seekTo).not.toHaveBeenCalled();

    mockPlayer.getCurrentTime.mockReturnValue(10);
    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(mockPlayer.seekTo).not.toHaveBeenCalled();
    expect(result.current.isPlaying).toBe(true);
  });

  it("バッファリング中に開始位置を返しても、0秒付近から再生されたら補正する", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    // スマホでは再生前に getCurrentTime() が予約中の開始位置を返す
    mockPlayer.getCurrentTime.mockReturnValue(10);
    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 3,
      } as any);
    });

    // 実際の再生は 0 秒付近から始まる
    mockPlayer.getCurrentTime.mockReturnValue(0.2);
    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledTimes(1);
    expect(mockPlayer.seekTo).toHaveBeenCalledWith(10, true);
    // 開始位置へ着くまでは再生中として扱わない
    expect(result.current.isPlaying).toBe(false);
  });

  it("再生開始後に開始位置より手前にいる場合は補正シークする", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    mockPlayer.getCurrentTime.mockReturnValue(3);
    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledTimes(1);
    expect(mockPlayer.seekTo).toHaveBeenLastCalledWith(10, true);
  });

  it("開始位置へのシーク前にENDEDが来ても次の楽曲へ遷移しない", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");
    mockPlayer.getCurrentTime.mockReturnValue(0);

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    act(() => {
      result.current.handlePlayerOnReady({ target: mockPlayer } as any);
    });

    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 0,
      } as any);
    });

    expect(result.current.currentSong).toEqual(mockSongs[1]);
    // 再生開始前の ENDED ではシークしない（iframe の start 指定に任せる）
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();
  });

  it("0:00開始の曲が読み込み中にENDEDしても次の楽曲へ遷移しない", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid1", "Song 1");
    mockPlayer.getCurrentTime.mockReturnValue(0);
    mockPlayer.getDuration.mockReturnValue(0);

    act(() => {
      result.current.changeCurrentSong(mockSongs[0]);
    });

    act(() => {
      result.current.handlePlayerOnReady({ target: mockPlayer } as any);
    });

    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 0,
      } as any);
    });

    expect(result.current.currentSong).toEqual(mockSongs[0]);
  });

  it("0:00から再生開始した場合の補正シークは1回だけ試みる", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: [mockSongs[0], membersOnlySong],
        allSongs: [mockSongs[0], membersOnlySong],
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");
    mockPlayer.getCurrentTime.mockReturnValue(0);

    act(() => {
      result.current.changeCurrentSong(membersOnlySong);
    });

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    expect(mockPlayer.seekTo).not.toHaveBeenCalled();

    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledTimes(1);
    expect(mockPlayer.seekTo).toHaveBeenLastCalledWith(10, true);

    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledTimes(1);
  });

  it("通常動画でも0:00から再生開始した場合は補正シークを1回だけ試みる", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");
    mockPlayer.getCurrentTime.mockReturnValue(0);

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    expect(mockPlayer.seekTo).not.toHaveBeenCalled();

    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledTimes(1);
    expect(mockPlayer.seekTo).toHaveBeenLastCalledWith(10, true);

    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledTimes(1);
  });

  it("共有iframeの別動画切替ではonReadyが再発火しなくても開始位置を補正する", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer("vid2", "Song 2");
    mockPlayer.getCurrentTime.mockReturnValue(0);

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledTimes(1);
    expect(mockPlayer.seekTo).toHaveBeenCalledWith(10, true);
    expect(result.current.isPlaying).toBe(false);

    mockPlayer.getCurrentTime.mockReturnValue(10);

    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(result.current.isPlaying).toBe(true);
  });

  it("別動画へ切替後の旧動画の通知で開始位置補正を消費しない", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );
    const oldPlayer = createMockPlayer("vid1", "Song 1");
    const newPlayer = createMockPlayer("vid2", "Song 2");
    newPlayer.getCurrentTime.mockReturnValue(2);

    act(() => {
      result.current.changeCurrentSong(mockSongs[0]);
    });
    act(() => {
      result.current.handlePlayerOnReady({ target: oldPlayer } as any);
    });
    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    act(() => {
      result.current.handlePlayerStateChange({
        target: oldPlayer,
        data: 3,
      } as any);
      result.current.handlePlayerStateChange({
        target: oldPlayer,
        data: 3,
      } as any);
    });

    expect(oldPlayer.seekTo).not.toHaveBeenCalled();

    act(() => {
      result.current.handlePlayerStateChange({
        target: newPlayer,
        data: 1,
      } as any);
    });

    expect(newPlayer.seekTo).toHaveBeenCalledWith(10, true);
    expect(result.current.currentSong).toEqual(mockSongs[1]);
  });

  it("explicitな開始秒がある場合はcurrentSong.startより優先して補正シークされる", () => {
    const sameVideoSongs: Song[] = [
      mockSongs[0],
      {
        ...mockSongs[1],
        video_id: "vid1",
        start: "500",
      },
    ];

    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: sameVideoSongs,
        allSongs: sameVideoSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();

    act(() => {
      result.current.changeCurrentSong(null, "vid1", 387);
    });

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    expect(result.current.currentSong?.video_id).toBe("vid1");
    expect(Number(result.current.currentSong?.start)).toBe(0);
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();

    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledWith(387, true);
    expect(mockGlobalPlayer.setCurrentTime).toHaveBeenCalledWith(387);
  });

  it("isPlayingがtrueの場合、時間更新のインターバルが実行される", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();
    mockPlayer.getCurrentTime.mockReturnValue(10);

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    // 再生を開始
    act(() => {
      result.current.playerControls.play();
    });

    act(() => {
      result.current.handlePlayerStateChange({
        target: mockPlayer,
        data: 1,
      } as any);
    });

    expect(result.current.isPlaying).toBe(true);

    expect(mockGlobalPlayer.setCurrentTime).toHaveBeenCalledWith(10);
  });

  it("キーボードイベントでのsetCurrentTimeのエラーハンドリング", () => {
    const { result } = renderHook(() =>
      useMainPlayerControls({
        songs: mockSongs,
        allSongs: mockSongs,
        globalPlayer: mockGlobalPlayer,
      }),
    );

    const mockPlayer = createMockPlayer();
    mockPlayer.getCurrentTime.mockReturnValue(50);

    act(() => {
      result.current.handlePlayerOnReady({
        target: mockPlayer,
      } as any);
    });

    // 右キーを押す
    act(() => {
      const event = new KeyboardEvent("keydown", { key: "ArrowRight" });
      window.dispatchEvent(event);
    });

    expect(mockPlayer.seekTo).toHaveBeenCalledWith(60, true);
    expect(mockGlobalPlayer.setCurrentTime).toHaveBeenCalledWith(60);
  });
});
