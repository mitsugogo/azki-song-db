import { renderHook, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import YouTube from "react-youtube";
import usePlayerControls from "../usePlayerControls";
import type { Song } from "../../types/song";
import type { GlobalPlayerContextType } from "../useGlobalPlayer";
import { siteConfig } from "@/app/config/siteConfig";
import {
  deserializeSongPlayCountState,
  SONG_PLAY_COUNTS_STORAGE_KEY,
} from "../useSongPlayCounts";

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

const createMockPlayer = (
  initialVideoId = "vid1",
  initialTime = 0,
  initialDuration = 0,
) => {
  let currentTime = initialTime;
  let videoId = initialVideoId;
  let duration = initialDuration;
  return {
    getVideoData: vi.fn(() => ({ video_id: videoId })),
    getCurrentTime: vi.fn(() => currentTime),
    getDuration: vi.fn(() => duration),
    playVideo: vi.fn(),
    __setCurrentTime: (time: number) => {
      currentTime = time;
    },
    __setVideoId: (id: string) => {
      videoId = id;
    },
    __setDuration: (value: number) => {
      duration = value;
    },
  };
};

describe("usePlayerControls", () => {
  const mockSongs: Song[] = [
    {
      video_id: "vid1",
      start: 0,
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
    },
    {
      video_id: "vid2",
      start: 10,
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
    },
    {
      video_id: "vid3",
      start: 20,
      end: "",
      title: "Song 3",
      artist: "Artist 3",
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
    },
  ];

  let originalLocation: Location;
  let mockGlobalPlayer: GlobalPlayerContextType;

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockGlobalPlayer = createMockGlobalPlayer();
    // document.title をテスト毎に初期化（前のテストの副作用を防ぐ）
    document.title = siteConfig.siteName;
    // window.locationを簡易モック
    originalLocation = window.location;
    delete (window as any).location;
    (window as any).location = {
      ...originalLocation,
      href: "http://localhost/",
    };
    // replaceState の実行を安全化（JSDOMの制約でエラーになるため）
    vi.spyOn(window.history, "replaceState").mockImplementation(
      () => undefined as any,
    );
  });

  afterEach(() => {
    window.location = originalLocation as any;
    // mock を戻す
    (window.history.replaceState as any).mockRestore?.();
  });

  it("初期状態が正しく設定される", () => {
    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    expect(result.current.currentSong).toBeNull();
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.hideFutureSongs).toBe(false);
  });

  it("ミニプレイヤーから復帰した再生状態を初期値として引き継ぐ", () => {
    mockGlobalPlayer.isPlaying = true;

    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    expect(result.current.isPlaying).toBe(true);
  });

  it("changeCurrentSongで曲情報と再生曲を切り替えられる", () => {
    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.changeCurrentSong(mockSongs[0]);
    });

    expect(result.current.currentSong?.video_id).toBe("vid1");
    expect(result.current.currentSong?.title).toBe("Song 1");
  });

  it("songがnullでvideoIdとstartTimeが与えられた場合、該当する曲を選ぶ", () => {
    const allSongs: Song[] = [
      { ...mockSongs[0] },
      { ...mockSongs[1], video_id: "vidX", start: 0 },
      { ...mockSongs[2], video_id: "vidX", start: 10 },
      { ...mockSongs[0], video_id: "vidX", start: 20 },
    ];

    const { result } = renderHook(() =>
      usePlayerControls(allSongs, allSongs, mockGlobalPlayer),
    );

    act(() => {
      // targetStartTime=15 なので start=10 のエントリが選ばれるはず
      result.current.changeCurrentSong(null, "vidX", 15);
    });

    expect(result.current.currentSong).toBeTruthy();
    expect(result.current.currentSong?.video_id).toBe("vidX");
    expect(Number(result.current.currentSong!.start)).toBeLessThanOrEqual(15);
  });

  it("nullだけ渡すと何もしない", () => {
    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.changeCurrentSong(null);
    });

    expect(result.current.currentSong).toBeNull();
    expect(result.current.videoId).toBe("");
    expect(result.current.startTime).toBe(0);
  });

  it("URLのクエリがリセットされ、replacestateイベントが発生する", () => {
    const dispatchSpy = vi.spyOn(window, "dispatchEvent");

    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.changeCurrentSong(mockSongs[0]);
    });

    // replacestateイベントが発火される
    expect(dispatchSpy).toHaveBeenCalledWith(expect.any(Event));
    const calledEvent = dispatchSpy.mock.calls.find(
      (call) => (call[0] as Event).type === "replacestate",
    );
    expect(calledEvent).toBeTruthy();

    dispatchSpy.mockRestore();
  });

  it("setPreviousAndNextSongsで前後の曲が正しく設定される", () => {
    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    act(() => {
      result.current.setPreviousAndNextSongs(mockSongs[1], mockSongs);
    });

    expect(result.current.previousSong?.video_id).toBe("vid1");
    expect(result.current.nextSong?.video_id).toBe("vid3");
  });

  it("オリ曲モードではMVとアートトラックを1曲として次の一覧曲へ進む", () => {
    const musicVideo = {
      ...mockSongs[0],
      video_id: "music-video",
      start: "0",
      title: "Original Song",
      tags: ["オリ曲MV"],
    };
    const artTrack = {
      ...musicVideo,
      video_id: "art-track",
      tags: ["オリ曲", "アートトラック"],
    };
    const nextOriginal = {
      ...mockSongs[1],
      video_id: "next-original",
      start: "0",
      title: "Next Original",
      tags: ["オリ曲"],
    };
    const originalSongs = [musicVideo, artTrack, nextOriginal];
    const { result } = renderHook(() =>
      usePlayerControls(originalSongs, originalSongs, mockGlobalPlayer, true),
    );

    act(() => {
      result.current.setPreviousAndNextSongs(musicVideo, originalSongs);
    });

    expect(result.current.nextSong).toBe(nextOriginal);

    act(() => {
      result.current.setPreviousAndNextSongs(artTrack, originalSongs);
    });

    expect(result.current.nextSong).toBe(nextOriginal);
  });

  it("先頭の曲ではpreviousSongがnull", () => {
    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.setPreviousAndNextSongs(mockSongs[0], mockSongs);
    });

    expect(result.current.previousSong).toBeNull();
    expect(result.current.nextSong?.video_id).toBe("vid2");
  });

  it("最後の曲ではnextSongがnull", () => {
    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.setPreviousAndNextSongs(mockSongs[2], mockSongs);
    });

    expect(result.current.previousSong?.video_id).toBe("vid2");
    expect(result.current.nextSong).toBeNull();
  });

  it("setHideFutureSongsでlocalStorageに保存される", () => {
    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.setHideFutureSongs(true);
    });

    expect(result.current.hideFutureSongs).toBe(true);
    expect(localStorage.getItem("hideFutureSongs")).toBe("true");

    act(() => {
      result.current.setHideFutureSongs(false);
    });

    expect(result.current.hideFutureSongs).toBe(false);
    expect(localStorage.getItem("hideFutureSongs")).toBe("false");
  });

  it("localStorageからhideFutureSongsを復元できる", () => {
    localStorage.setItem("hideFutureSongs", "true");

    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    expect(result.current.hideFutureSongs).toBe(true);
  });

  it("playRandomSongでランダムに曲を再生する", () => {
    const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.5);

    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.playRandomSong(mockSongs);
    });

    expect(result.current.currentSong).toBeTruthy();
    expect(result.current.currentSong?.video_id).toBe("vid2"); // 0.5 * 3 = 1.5 -> index 1

    randomSpy.mockRestore();
  });

  it("playRandomSongで空のリストを渡すと何もしない", () => {
    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.playRandomSong([]);
    });

    expect(result.current.currentSong).toBeNull();
  });

  it("live_callが含まれる曲でtimedMessagesが正しくパースされる", () => {
    const songWithLiveCall: Song = {
      ...mockSongs[0],
      live_call: "0:00:10 - 0:00:15 コール1\n0:00:20 - 0:00:25 コール2",
    };

    const { result } = renderHook(() =>
      usePlayerControls(
        [songWithLiveCall],
        [songWithLiveCall],
        mockGlobalPlayer,
      ),
    );

    act(() => {
      result.current.changeCurrentSong(songWithLiveCall);
    });

    expect(result.current.currentSong?.live_call).toBe(
      songWithLiveCall.live_call,
    );
    // timedLiveCallTextは初期状態ではnull
    expect(result.current.timedLiveCallText).toBeNull();
  });

  it("同一の曲を再度changeCurrentSongで設定しても無視される", () => {
    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.changeCurrentSong(mockSongs[0]);
    });

    const firstSong = result.current.currentSong;

    act(() => {
      result.current.changeCurrentSong(mockSongs[0]);
    });

    // 同じオブジェクトのままで更新されない
    expect(result.current.currentSong).toBe(firstSong);
  });

  it("document.titleが再生状態に応じて変更される", () => {
    const { result, rerender } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    // 初期状態
    expect(document.title).toBe(siteConfig.siteName);

    act(() => {
      result.current.changeCurrentSong(mockSongs[0]);
    });

    // currentSong 設定によりタイトルが更新される
    rerender();
    expect(document.title).toBe("Song 1 / Artist 1 | " + siteConfig.siteName);
  });

  it("videoIdが変わるとvideoIdRefが更新される", () => {
    const { result } = renderHook(() =>
      usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.changeCurrentSong(mockSongs[0]);
    });

    expect(result.current.currentSong?.video_id).toBe("vid1");

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    expect(result.current.currentSong?.video_id).toBe("vid2");
  });

  it("videoIdとstartTimeを直接指定して再生できる", () => {
    const allSongs: Song[] = [
      ...mockSongs,
      { ...mockSongs[0], video_id: "directVid", start: 100 },
    ];

    const { result } = renderHook(() =>
      usePlayerControls(allSongs, allSongs, mockGlobalPlayer),
    );

    act(() => {
      result.current.changeCurrentSong(null, "directVid", 100);
    });

    expect(result.current.videoId).toBe("directVid");
    expect(result.current.startTime).toBe(100);
    expect(result.current.currentSong?.video_id).toBe("directVid");
  });

  it("songsが変わって現在の曲がリストにない場合でも現在曲を維持する", () => {
    const { result, rerender } = renderHook(
      ({ songs, allSongs }) =>
        usePlayerControls(songs, allSongs, mockGlobalPlayer),
      { initialProps: { songs: mockSongs, allSongs: mockSongs } },
    );

    act(() => {
      result.current.changeCurrentSong(mockSongs[1]);
    });

    expect(result.current.currentSong?.video_id).toBe("vid2");

    // songsを別のリストに変更（現在の曲が含まれない）
    const newSongs: Song[] = [mockSongs[0]];

    act(() => {
      rerender({ songs: newSongs, allSongs: mockSongs });
    });

    // 現在曲は維持される
    expect(result.current.currentSong?.video_id).toBe("vid2");
    // リスト外のため前後曲は未設定
    expect(result.current.previousSong).toBeNull();
    expect(result.current.nextSong).toBeNull();
  });

  // ===== 同一動画内での曲切り替えテスト =====

  describe("同一動画内での曲切り替え", () => {
    // 同一動画内に複数の曲があるモックデータ
    const sameVideoSongs: Song[] = [
      {
        video_id: "sameVid",
        start: 0,
        end: "",
        title: "Song A",
        artist: "Artist A",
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
      },
      {
        video_id: "sameVid",
        start: 100,
        end: "",
        title: "Song B",
        artist: "Artist B",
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
      },
      {
        video_id: "sameVid",
        start: 200,
        end: "",
        title: "Song C",
        artist: "Artist C",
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
      },
    ];

    it("同一動画内で別の曲を選択するとseekToが呼ばれる", () => {
      const { result } = renderHook(() =>
        usePlayerControls(sameVideoSongs, sameVideoSongs, mockGlobalPlayer),
      );

      // 最初の曲を選択（異なる動画への切り替えなのでseekToは呼ばれない）
      act(() => {
        result.current.changeCurrentSong(sameVideoSongs[0]);
      });

      expect(result.current.currentSong?.title).toBe("Song A");
      expect(result.current.videoId).toBe("sameVid");
      // 初回の動画読み込みなのでseekToは呼ばれない
      expect(mockGlobalPlayer.seekTo).not.toHaveBeenCalled();

      // 同一動画内の別の曲を選択
      act(() => {
        result.current.changeCurrentSong(sameVideoSongs[1]);
      });

      // 曲情報が更新される
      expect(result.current.currentSong?.title).toBe("Song B");
      expect(mockGlobalPlayer.setCurrentTime).toHaveBeenLastCalledWith(100);
      // seekToがsong.startの値で呼ばれる
      expect(mockGlobalPlayer.seekTo).toHaveBeenCalledWith(100);
    });

    it("同一動画内で曲を選択してもvideoIdは再設定されない（プレイヤーリロードなし）", () => {
      const { result } = renderHook(() =>
        usePlayerControls(sameVideoSongs, sameVideoSongs, mockGlobalPlayer),
      );

      // 最初の曲を選択
      act(() => {
        result.current.changeCurrentSong(sameVideoSongs[0]);
      });

      expect(result.current.videoId).toBe("sameVid");
      const initialVideoId = result.current.videoId;

      // 同一動画内の別の曲を選択
      act(() => {
        result.current.changeCurrentSong(sameVideoSongs[2]);
      });

      // videoIdは同じまま
      expect(result.current.videoId).toBe(initialVideoId);
      // 曲情報のみ更新
      expect(result.current.currentSong?.title).toBe("Song C");
    });

    it("skipSeek: trueの場合はseekToが呼ばれない（自動遷移用）", () => {
      const { result } = renderHook(() =>
        usePlayerControls(sameVideoSongs, sameVideoSongs, mockGlobalPlayer),
      );

      // 最初の曲を選択
      act(() => {
        result.current.changeCurrentSong(sameVideoSongs[0]);
      });

      vi.clearAllMocks();

      // skipSeek: trueで曲を変更（自動遷移をシミュレート）
      act(() => {
        result.current.changeCurrentSong(
          sameVideoSongs[1],
          undefined,
          undefined,
          { skipSeek: true },
        );
      });

      // 曲情報は更新される
      expect(result.current.currentSong?.title).toBe("Song B");
      expect(mockGlobalPlayer.setCurrentTime).not.toHaveBeenCalled();
      // seekToは呼ばれない
      expect(mockGlobalPlayer.seekTo).not.toHaveBeenCalled();
    });

    it("explicitStartTimeが渡された場合はその値でシークする", () => {
      const { result } = renderHook(() =>
        usePlayerControls(sameVideoSongs, sameVideoSongs, mockGlobalPlayer),
      );

      // 最初の曲を選択
      act(() => {
        result.current.changeCurrentSong(sameVideoSongs[0]);
      });

      vi.clearAllMocks();

      // 明示的なstartTimeを渡す
      act(() => {
        result.current.changeCurrentSong(sameVideoSongs[1], "sameVid", 150);
      });

      // 渡されたexplicitStartTimeでseekToが呼ばれる
      expect(mockGlobalPlayer.setCurrentTime).toHaveBeenLastCalledWith(150);
      expect(mockGlobalPlayer.seekTo).toHaveBeenCalledWith(150);
    });

    it("同一曲でもexplicitStartTimeがあれば再シークされる", () => {
      const { result } = renderHook(() =>
        usePlayerControls(sameVideoSongs, sameVideoSongs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(sameVideoSongs[0]);
      });

      vi.clearAllMocks();

      act(() => {
        result.current.changeCurrentSong(sameVideoSongs[0], "sameVid", 50);
      });

      expect(mockGlobalPlayer.seekTo).toHaveBeenCalledWith(50);
      expect(mockGlobalPlayer.setCurrentTime).toHaveBeenLastCalledWith(50);
    });

    it("異なる動画への切り替え時はseekToではなくvideoIdとstartTimeがセットされる", () => {
      const differentVideoSongs: Song[] = [
        ...sameVideoSongs,
        {
          video_id: "differentVid",
          start: 50,
          end: "",
          title: "Song D",
          artist: "Artist D",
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
        },
      ];

      const { result } = renderHook(() =>
        usePlayerControls(
          differentVideoSongs,
          differentVideoSongs,
          mockGlobalPlayer,
        ),
      );

      // 最初の曲を選択
      act(() => {
        result.current.changeCurrentSong(differentVideoSongs[0]);
      });

      vi.clearAllMocks();

      // 異なる動画の曲を選択
      act(() => {
        result.current.changeCurrentSong(differentVideoSongs[3]);
      });

      // seekToは呼ばれない（動画の再読み込みになる）
      expect(mockGlobalPlayer.seekTo).not.toHaveBeenCalled();
      expect(mockGlobalPlayer.setCurrentTime).toHaveBeenLastCalledWith(50);
      // videoIdとstartTimeが新しい値にセットされる
      expect(result.current.videoId).toBe("differentVid");
      expect(result.current.startTime).toBe(50);
      expect(result.current.currentSong?.title).toBe("Song D");
    });

    it("start/endの指定がある楽曲が一つの動画で連続再生される場合、正しくシークされる", () => {
      const videoSongs: Song[] = [
        {
          video_id: "vidSeq",
          start: 30,
          end: 90,
          title: "Segment 1",
          artist: "Artist S",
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
        },
        {
          video_id: "vidSeq",
          start: 100,
          end: 150,
          title: "Segment 2",
          artist: "Artist S",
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
        },
      ];

      const { result } = renderHook(() =>
        usePlayerControls(videoSongs, videoSongs, mockGlobalPlayer),
      );

      // 最初の曲を選択
      act(() => {
        result.current.changeCurrentSong(videoSongs[0]);
      });

      expect(result.current.currentSong?.title).toBe("Segment 1");

      // 同一動画内で次の曲に切り替え
      act(() => {
        result.current.changeCurrentSong(videoSongs[1]);
      });

      // startに基づいて正しくシークされる
      expect(mockGlobalPlayer.seekTo).toHaveBeenCalledWith(100);
      expect(result.current.currentSong?.title).toBe("Segment 2");
    });
  });

  describe("handlePlayerOnReady", () => {
    it("既存の URL パラメータを保持する", () => {
      (window as any).location.href = "http://localhost/watch?v=vid1&t=120";
      const dispatchSpy = vi.spyOn(window, "dispatchEvent");
      const player = createMockPlayer();

      const { result } = renderHook(() =>
        usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
      );

      act(() => {
        result.current.handlePlayerOnReady({ target: player } as any);
      });

      expect(player.playVideo).not.toHaveBeenCalled();
      expect(result.current.isPlaying).toBe(false);

      // 既存パラメータは保持されるため、replaceState は呼ばれない
      expect((window.history.replaceState as any).mock.calls.length).toBe(0);

      const calledEvent = dispatchSpy.mock.calls.find(
        (call) => (call[0] as Event).type === "replacestate",
      );
      expect(calledEvent).toBeFalsy();

      dispatchSpy.mockRestore();
    });
  });

  describe("handleStateChange", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-02-08T00:00:00Z"));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("PLAYINGでライブコールが更新され、範囲外で消える", () => {
      const songWithLiveCall: Song = {
        ...mockSongs[0],
        video_id: "liveVid",
        live_call: "0:00:10 - 0:00:20 コールA",
      };
      const player = createMockPlayer("liveVid", 10);

      const { result } = renderHook(() =>
        usePlayerControls(
          [songWithLiveCall],
          [songWithLiveCall],
          mockGlobalPlayer,
        ),
      );

      act(() => {
        result.current.changeCurrentSong(songWithLiveCall);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PLAYING,
        } as any);
      });

      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(result.current.timedLiveCallText).toBe("コールA");

      act(() => {
        player.__setCurrentTime(25);
        vi.advanceTimersByTime(500);
      });

      expect(result.current.timedLiveCallText).toBeNull();

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PAUSED,
        } as any);
      });
    });

    it("PAUSEDで監視タイマーが停止しisPlayingがfalseになる", () => {
      const clearSpy = vi.spyOn(global, "clearInterval");
      const player = createMockPlayer("vid1", 5);

      const { result } = renderHook(() =>
        usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(mockSongs[0]);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PLAYING,
        } as any);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PAUSED,
        } as any);
      });

      expect(clearSpy).toHaveBeenCalled();
      expect(result.current.isPlaying).toBe(false);

      clearSpy.mockRestore();
    });

    it("BUFFERINGでは監視タイマーと再生状態を維持する", () => {
      const clearSpy = vi.spyOn(global, "clearInterval");
      const player = createMockPlayer("vid1", 5);

      const { result } = renderHook(() =>
        usePlayerControls(mockSongs, mockSongs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(mockSongs[0]);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PLAYING,
        } as any);
      });

      clearSpy.mockClear();

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.BUFFERING,
        } as any);
      });

      expect(clearSpy).not.toHaveBeenCalled();
      expect(result.current.isPlaying).toBe(true);

      clearSpy.mockRestore();
    });

    it("ENDEDで次の曲に遷移しメッセージがリセットされる", () => {
      const songs: Song[] = [
        { ...mockSongs[0], video_id: "endVid", start: 0 },
        { ...mockSongs[1], video_id: "endVid", start: 100 },
      ];
      const player = createMockPlayer("endVid", 10);

      const { result } = renderHook(() =>
        usePlayerControls(songs, songs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(songs[0]);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PLAYING,
        } as any);
        vi.advanceTimersByTime(500);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.ENDED,
        } as any);
      });

      expect(result.current.currentSong?.start).toBe(100);
      expect(result.current.isPlaying).toBe(false);
      expect(result.current.timedLiveCallText).toBeNull();
    });

    describe("オリ曲モードの自動遷移", () => {
      const release = (
        title: string,
        kind: "mv" | "animated" | "art-track",
        overrides: Partial<Song> = {},
      ): Song => ({
        ...mockSongs[0],
        title,
        artist: "AZKi",
        video_id: `${title}-${kind}`,
        start: 0,
        tags: {
          mv: ["オリ曲", "オリ曲MV"],
          animated: ["オリ曲", "オリ曲MV", "アニAZ"],
          "art-track": ["オリ曲", "アートトラック"],
        }[kind],
        ...overrides,
      });
      // 一覧: A（MV・アニAZ・アートトラック）→ B（MVのみ）→ C（MV・アニAZ）→ D（アートトラックのみ）
      const aMv = release("A", "mv");
      const aAnimated = release("A", "animated");
      const aArtTrack = release("A", "art-track");
      const bMv = release("B", "mv");
      const cMv = release("C", "mv");
      const cAnimated = release("C", "animated");
      const dArtTrack = release("D", "art-track");
      const songs = [aMv, aAnimated, aArtTrack, bMv, cMv, cAnimated, dArtTrack];

      const setup = (list = songs) => {
        const player = createMockPlayer("", 0, 240);
        const view = renderHook(() =>
          usePlayerControls(list, list, mockGlobalPlayer, true),
        );
        const start = (song: Song) =>
          act(() => view.result.current.changeCurrentSong(song));
        const send = (data: number) =>
          view.result.current.handleStateChange({
            target: player,
            data,
          } as any);
        const playToEnd = () => {
          player.__setVideoId(view.result.current.currentSong!.video_id);
          player.__setCurrentTime(1);
          act(() => {
            send(YouTube.PlayerState.PLAYING);
            vi.advanceTimersByTime(4000);
          });
          act(() => {
            player.__setCurrentTime(240);
            send(YouTube.PlayerState.ENDED);
          });
          return view.result.current.currentSong?.video_id;
        };
        return { ...view, player, start, send, playToEnd };
      };

      const prefer = (kind: string) =>
        localStorage.setItem("preferred-release-variant", JSON.stringify(kind));

      it("別の版へは進まず、一覧の次の曲へ進む", () => {
        const { start, playToEnd } = setup();
        start(aMv);

        expect(playToEnd()).toBe(bMv.video_id);
        expect(playToEnd()).toBe(cMv.video_id);
        expect(playToEnd()).toBe(dArtTrack.video_id);
      });

      it("選んだ種類がない曲を挟んでも、次にある曲ではその種類を再生する", () => {
        prefer("animated");
        const { start, playToEnd } = setup();
        start(aAnimated);

        expect(playToEnd()).toBe(bMv.video_id);
        expect(playToEnd()).toBe(cAnimated.video_id);
        expect(playToEnd()).toBe(dArtTrack.video_id);
      });

      it("一覧の最後の曲が終わったら、先頭の曲を選んだ種類で再生する", () => {
        prefer("art-track");
        const { start, playToEnd } = setup();
        start(dArtTrack);

        expect(playToEnd()).toBe(aArtTrack.video_id);
      });

      it("曲の終了秒がある場合も、再生中の監視から一覧の次の曲へ進む", () => {
        const aMvWithEnd = { ...aMv, end: 200 };
        const { result, player, start, send } = setup([
          aMvWithEnd,
          ...songs.slice(1),
        ]);
        start(aMvWithEnd);
        player.__setVideoId(aMvWithEnd.video_id);
        player.__setCurrentTime(1);
        act(() => {
          send(YouTube.PlayerState.PLAYING);
          vi.advanceTimersByTime(4000);
        });
        act(() => {
          player.__setCurrentTime(200.4);
          vi.advanceTimersByTime(500);
        });

        expect(result.current.currentSong?.video_id).toBe(bMv.video_id);
      });

      it("ランダム再生でも1曲1候補にして、選んだ種類を優先する", () => {
        prefer("animated");
        const { result } = setup();
        const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.5);
        act(() => result.current.playRandomSong(songs));
        randomSpy.mockRestore();

        // 4曲のうち3番目
        expect(result.current.currentSong).toBe(cAnimated);
      });
    });

    it("検索フィルタ中のENDEDではフィルタ内の次曲に遷移する", () => {
      const filteredSongs: Song[] = [
        { ...mockSongs[0], video_id: "qVid", start: 100 },
        { ...mockSongs[1], video_id: "qVid", start: 300 },
      ];
      const allSongs: Song[] = [
        ...filteredSongs,
        { ...mockSongs[2], video_id: "qVid", start: 200 },
      ];
      const player = createMockPlayer("qVid", 400, 400);

      const { result } = renderHook(() =>
        usePlayerControls(filteredSongs, allSongs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(filteredSongs[0]);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PLAYING,
        } as any);
        vi.advanceTimersByTime(500);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.ENDED,
        } as any);
      });

      expect(result.current.currentSong?.start).toBe(300);
      expect(result.current.currentSong?.start).not.toBe(200);
    });

    it("曲選択直後の読み込み中ENDEDでは次曲へ遷移しない", () => {
      const songs: Song[] = [
        { ...mockSongs[0], video_id: "loadVid", start: 0 },
        { ...mockSongs[1], video_id: "loadVid", start: 100 },
      ];
      const player = createMockPlayer("loadVid", 0, 0);

      const { result } = renderHook(() =>
        usePlayerControls(songs, songs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(songs[0]);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.ENDED,
        } as any);
      });

      expect(result.current.currentSong?.start).toBe(0);
      expect(result.current.currentSong?.title).toBe(songs[0].title);
    });

    it("開始位置へシークする前の0秒再生では次曲へ遷移しない", () => {
      const songs: Song[] = [
        { ...mockSongs[0], video_id: "seekVid", start: 0 },
        { ...mockSongs[1], video_id: "seekVid", start: 100 },
      ];
      const player = createMockPlayer("seekVid", 0, 200);

      const { result } = renderHook(() =>
        usePlayerControls(songs, songs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(songs[1]);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PLAYING,
        } as any);
        vi.advanceTimersByTime(3001);
        vi.advanceTimersByTime(500);
      });

      expect(result.current.currentSong?.start).toBe(100);
    });

    it("本再生開始前のENDEDは動画メタデータがあっても次曲へ遷移しない", () => {
      const songs: Song[] = [
        { ...mockSongs[0], video_id: "metaVid", start: 0 },
        { ...mockSongs[1], video_id: "metaVid", start: 100 },
      ];
      const player = createMockPlayer("metaVid", 0, 180);

      const { result } = renderHook(() =>
        usePlayerControls(songs, songs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(songs[0]);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.ENDED,
        } as any);
      });

      expect(result.current.currentSong?.start).toBe(0);
    });

    it("自動遷移ではskipSeekが使われる", () => {
      const sameVideoSongs: Song[] = [
        { ...mockSongs[0], video_id: "autoVid", start: 0 },
        { ...mockSongs[1], video_id: "autoVid", start: 100 },
      ];
      const player = createMockPlayer("autoVid", 120);

      const { result } = renderHook(() =>
        usePlayerControls(sameVideoSongs, sameVideoSongs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(sameVideoSongs[0]);
      });

      act(() => {
        vi.setSystemTime(new Date("2026-02-08T00:00:01Z"));
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PLAYING,
        } as any);
        vi.advanceTimersByTime(3001); // 手動変更の猶予時間を過ぎる
        vi.advanceTimersByTime(500);
      });

      expect(result.current.currentSong?.start).toBe(100);
      expect(mockGlobalPlayer.seekTo).not.toHaveBeenCalled();
    });

    it("フィルタ外の曲検出時は次曲に自動遷移する", () => {
      const songs: Song[] = [
        { ...mockSongs[0], video_id: "filterVid", start: 100 },
        { ...mockSongs[1], video_id: "filterVid", start: 200 },
      ];
      const allSongs: Song[] = [
        { ...mockSongs[2], video_id: "filterVid", start: 50 },
        ...songs,
      ];
      const player = createMockPlayer("filterVid", 60);

      const { result } = renderHook(() =>
        usePlayerControls(songs, allSongs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(songs[0]);
      });

      act(() => {
        vi.setSystemTime(new Date("2026-02-08T00:00:01Z"));
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PLAYING,
        } as any);
        vi.advanceTimersByTime(500);
        vi.advanceTimersByTime(500);
      });

      expect(result.current.currentSong?.start).toBe(100);
    });

    it("チャプターの70%を実視聴したら再生数を1回加算する", async () => {
      const songs: Song[] = [
        { ...mockSongs[0], video_id: "countVid", start: 0, end: 1 },
      ];
      const player = createMockPlayer("countVid", 0.2, 1);

      const { result } = renderHook(() =>
        usePlayerControls(songs, songs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(songs[0]);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PLAYING,
        } as any);
        vi.advanceTimersByTime(500);
      });

      act(() => {
        player.__setCurrentTime(0.8);
        vi.advanceTimersByTime(500);
      });

      await act(async () => {
        player.__setCurrentTime(1.0);
        vi.advanceTimersByTime(500);
        await Promise.resolve();
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PAUSED,
        } as any);
      });

      const persisted = deserializeSongPlayCountState(
        localStorage.getItem(SONG_PLAY_COUNTS_STORAGE_KEY),
      );

      expect(result.current.currentSongPlayCount).toBe(1);
      expect(
        persisted.records[`${songs[0].title}::${songs[0].artist}`]?.playCount,
      ).toBe(1);
    });

    it("早送りだけでは再生数を加算しない", () => {
      const songs: Song[] = [
        { ...mockSongs[0], video_id: "seekVid", start: 0, end: 100 },
      ];
      const player = createMockPlayer("seekVid", 1, 100);

      const { result } = renderHook(() =>
        usePlayerControls(songs, songs, mockGlobalPlayer),
      );

      act(() => {
        result.current.changeCurrentSong(songs[0]);
      });

      act(() => {
        result.current.handleStateChange({
          target: player,
          data: YouTube.PlayerState.PLAYING,
        } as any);
        vi.advanceTimersByTime(500);
      });

      act(() => {
        player.__setCurrentTime(80);
        vi.advanceTimersByTime(500);
      });

      const persisted = deserializeSongPlayCountState(
        localStorage.getItem(SONG_PLAY_COUNTS_STORAGE_KEY),
      );

      expect(result.current.currentSongPlayCount).toBe(0);
      expect(
        persisted.records[`${songs[0].title}::${songs[0].artist}`],
      ).toBeUndefined();
    });
  });
});
