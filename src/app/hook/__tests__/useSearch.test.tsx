import { act, renderHook, waitFor } from "@testing-library/react";
import { Suspense, useEffect, useState } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi, beforeEach } from "vitest";
import useSearch from "../useSearch";
import { Song } from "../../types/song";
import { useSearchParams } from "next/navigation";

const decodePlaylistUrlParamMock = vi.fn();
const useLocaleMock = vi.fn(() => "ja");

// モック
vi.mock("next/navigation", () => ({
  useSearchParams: vi.fn(),
}));

vi.mock("../usePlaylists", () => ({
  default: () => ({
    decodePlaylistUrlParam: decodePlaylistUrlParamMock,
  }),
}));

vi.mock("next-intl", () => ({
  useLocale: () => useLocaleMock(),
}));

describe("useSearch", () => {
  const mockSongs: Song[] = [
    {
      video_id: "vid1",
      title: "Test Song 1",
      title_en: "Test Song 1 EN",
      artist: "Artist A",
      artist_en: "Artist A EN",
      album: "Album X",
      sing: "Singer 1",
      tags: ["オリ曲", "ロック"],
      video_title: "Video 1",
      broadcast_at: "2025-01-15",
      start: "0",
      end: "180",
      year: 2025,
      extra: "",
      milestones: ["100万人"],
      lyricist: "さくし1",
      composer: "さっきょく1",
      arranger: "あれんじゃー1",
      album_list_uri: "",
      album_release_at: "",
      album_is_compilation: false,
      video_uri: "",
    },
    {
      video_id: "vid2",
      title: "Test Song 2",
      title_en: "Second Song",
      artist: "Artist B",
      artist_en: "Artist B",
      album: "Album Y",
      sing: "AZKi",
      tags: ["カバー"],
      video_title: "Video 2",
      broadcast_at: "2024-06-20",
      start: "0",
      end: "200",
      year: 2024,
      extra: "",
      lyricist: "さくし2",
      composer: "さっきょく2",
      arranger: "あれんじゃー2",
      album_list_uri: "",
      album_release_at: "",
      album_is_compilation: false,
      video_uri: "",
      milestones: [],
    },
    {
      video_id: "vid3",
      title: "Winter Song",
      title_en: "Winter Song",
      artist: "Artist A",
      artist_en: "Artist A",
      album: "Album Z",
      sing: "Singer 2",
      tags: ["オリ曲"],
      video_title: "Video 3",
      broadcast_at: "2024-12-25",
      start: "0",
      end: "150",
      year: 2024,
      extra: "",
      lyricist: "さくし3",
      composer: "さっきょく3",
      arranger: "あれんじゃー3",
      album_list_uri: "",
      album_release_at: "",
      album_is_compilation: false,
      video_uri: "",
      milestones: [],
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    useLocaleMock.mockReturnValue("ja");
    (useSearchParams as any).mockReturnValue({
      get: vi.fn(() => null),
    });
  });

  it("日本語モードではtitle_en/artist_enのみではヒットしない", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("second song");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(0);
      },
      { timeout: 1000 },
    );
  });

  it("英語モードでは日本語と英語の両方で検索できる", async () => {
    useLocaleMock.mockReturnValue("en");
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("second song");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_id).toBe("vid2");
      },
      { timeout: 1000 },
    );

    act(() => {
      result.current.setSearchTerm("artist a");
    });

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(2);
      },
      { timeout: 1000 },
    );
  });

  it("初期状態では全ての曲を返す", () => {
    const { result } = renderHook(() =>
      useSearch(mockSongs, { syncUrl: true, urlUpdateMode: "push" }),
    );

    expect(result.current.songs).toEqual(mockSongs);
  });

  it("タイトル検索が動作する", async () => {
    const { result } = renderHook(() =>
      useSearch(mockSongs, { syncUrl: true, urlUpdateMode: "push" }),
    );

    result.current.setSearchTerm("title:winter");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].title).toBe("Winter Song");
      },
      { timeout: 1000 },
    );
  });

  it.each([
    { term: "title:Test Song", expect: 2 },
    { term: "title:Test Song 1", expect: 1 },
  ])(
    "タイトルにスペースが含まれていても動作する",
    async ({ term, expect: expectedCount }) => {
      const { result } = renderHook(() => useSearch(mockSongs));

      result.current.setSearchTerm(term);

      await waitFor(
        () => {
          expect(result.current.songs.length).toBe(expectedCount);
        },
        { timeout: 1000 },
      );
    },
  );

  it("アーティスト検索が動作する", async () => {
    const { result } = renderHook(() =>
      useSearch(mockSongs, { syncUrl: true, urlUpdateMode: "push" }),
    );

    result.current.setSearchTerm("artist:artist a");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBeGreaterThanOrEqual(2);
        expect(result.current.songs.some((s) => s.artist === "Artist A")).toBe(
          true,
        );
      },
      { timeout: 1000 },
    );
  });

  it("タグ検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("tag:オリ曲");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(2);
        expect(
          result.current.songs.every((s) => s.tags.includes("オリ曲")),
        ).toBe(true);
      },
      { timeout: 1000 },
    );
  });

  it("楽曲タグもtag検索で検索できる", async () => {
    const songWithSongTag: Song = {
      ...mockSongs[0],
      tags: [],
      song_tags: ["アニソン"],
    };
    const { result } = renderHook(() => useSearch([songWithSongTag]));

    result.current.setSearchTerm("tag:アニソン");

    await waitFor(
      () => {
        expect(result.current.songs).toEqual([songWithSongTag]);
      },
      { timeout: 1000 },
    );
  });

  it("楽曲タグもプレフィックスなしの通常検索で検索できる", async () => {
    const songWithSongTag: Song = {
      ...mockSongs[0],
      tags: [],
      song_tags: ["ARIA", "アニソン"],
    };
    const { result } = renderHook(() =>
      useSearch([songWithSongTag, mockSongs[1]]),
    );

    result.current.setSearchTerm("ARIA");

    await waitFor(
      () => {
        expect(result.current.songs).toEqual([songWithSongTag]);
      },
      { timeout: 1000 },
    );
  });

  it("楽曲タグが一致する曲をプレフィックスなしの除外検索で除外できる", async () => {
    const songWithSongTag: Song = {
      ...mockSongs[0],
      tags: [],
      song_tags: ["ARIA", "アニソン"],
    };
    const { result } = renderHook(() =>
      useSearch([songWithSongTag, mockSongs[1]]),
    );

    result.current.setSearchTerm("-ARIA");

    await waitFor(
      () => {
        expect(result.current.songs).toEqual([mockSongs[1]]);
      },
      { timeout: 1000 },
    );
  });

  it("年検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("year:2025");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].year).toBe(2025);
      },
      { timeout: 1000 },
    );
  });

  it("季節検索（冬）が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("season:冬");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(2); // 1月と12月の曲
      },
      { timeout: 1000 },
    );
  });

  it("マイルストーン検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("milestone:*");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].milestones).toBeDefined();
        expect(result.current.songs[0].milestones!.length).toBeGreaterThan(0);
      },
      { timeout: 1000 },
    );
  });

  it("複数条件（AND検索）が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("tag:オリ曲|year:2024");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].title).toBe("Winter Song");
      },
      { timeout: 1000 },
    );
  });

  it("ORキーワード検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("title:winter OR year:2025");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(2);
        expect(result.current.songs.map((song) => song.video_id)).toEqual(
          expect.arrayContaining(["vid1", "vid3"]),
        );
      },
      { timeout: 1000 },
    );
  });

  it("ORキーワードとAND検索を組み合わせられる", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("title:winter OR year:2025|year:2024");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_id).toBe("vid3");
      },
      { timeout: 1000 },
    );
  });

  it("クォートで完全一致（全文検索）が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm('"test song 1"');

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_id).toBe("vid1");
      },
      { timeout: 1000 },
    );
  });

  it("クォートで完全一致（prefix検索）が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm('title:"test song 1"');

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_id).toBe("vid1");
      },
      { timeout: 1000 },
    );
  });

  it("完全一致では部分一致を除外できる", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm('artist:"artist"');

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(0);
      },
      { timeout: 1000 },
    );
  });

  it("歌った人検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("sing:AZKi");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].sing).toContain("AZKi");
      },
      { timeout: 1000 },
    );
  });

  it("アーティスト・歌唱者・曲名の別名で検索できる", async () => {
    const songs: Song[] = [
      {
        ...mockSongs[1],
        video_id: "alias1",
        title: "♡桃色片思い♡",
        title_aliases: ["ももいろ"],
        artist: "AZKi",
        artist_aliases: ["あずき"],
        sing: "星街すいせい",
        sings: ["星街すいせい"],
        sing_aliases: ["ほしまち"],
      },
    ];
    const { result } = renderHook(() => useSearch(songs));

    result.current.setSearchTerm("あずき");

    await waitFor(
      () => {
        expect(result.current.songs).toHaveLength(1);
        expect(result.current.songs[0].video_id).toBe("alias1");
      },
      { timeout: 1000 },
    );

    act(() => {
      result.current.setSearchTerm("title:ももいろ");
    });

    await waitFor(
      () => {
        expect(result.current.songs).toHaveLength(1);
        expect(result.current.songs[0].title).toBe("♡桃色片思い♡");
      },
      { timeout: 1000 },
    );

    act(() => {
      result.current.setSearchTerm("artist:あずき");
    });

    await waitFor(
      () => {
        expect(result.current.songs).toHaveLength(1);
        expect(result.current.songs[0].artist).toBe("AZKi");
      },
      { timeout: 1000 },
    );

    act(() => {
      result.current.setSearchTerm("sing:ほしまち");
    });

    await waitFor(
      () => {
        expect(result.current.songs).toHaveLength(1);
        expect(result.current.songs[0].sing).toBe("星街すいせい");
      },
      { timeout: 1000 },
    );
  });

  it("アルバム検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("album:Album Y");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].album).toBe("Album Y");
      },
      { timeout: 1000 },
    );
  });

  it("album単独検索はsource_order順で並ぶ", async () => {
    const songs: Song[] = [
      {
        video_id: "album2",
        title: "Album Track 2",
        artist: "AZKi",
        album: "Album Ordered",
        sing: "AZKi",
        tags: [],
        video_title: "Video 2",
        broadcast_at: "2025-01-02",
        start: "0",
        end: "100",
        year: 2025,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
        source_order: 2,
      },
      {
        video_id: "album1",
        title: "Album Track 1",
        artist: "AZKi",
        album: "Album Ordered",
        sing: "AZKi",
        tags: [],
        video_title: "Video 1",
        broadcast_at: "2024-12-31",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
        source_order: 1,
      },
    ];

    const { result } = renderHook(() => useSearch(songs));

    result.current.setSearchTerm("album:Album Ordered");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(2);
        expect(result.current.songs[0].video_id).toBe("album1");
        expect(result.current.songs[1].video_id).toBe("album2");
      },
      { timeout: 1000 },
    );
  });

  it.each([
    { field: "lyricist", partial: "くし１", exact: "さくし1" },
    { field: "composer", partial: "きょく１", exact: "さっきょく1" },
    { field: "arranger", partial: "じゃー１", exact: "あれんじゃー1" },
  ])(
    "通常検索で $field の部分一致・完全一致・除外が動作する",
    async ({ partial, exact }) => {
      const { result } = renderHook(() => useSearch(mockSongs));

      act(() => {
        result.current.setSearchTerm(partial);
      });

      await waitFor(() => {
        expect(result.current.songs).toEqual([mockSongs[0]]);
      });

      act(() => {
        result.current.setSearchTerm(`"${exact}"`);
      });

      await waitFor(() => {
        expect(result.current.songs).toEqual([mockSongs[0]]);
      });

      act(() => {
        result.current.setSearchTerm(`-${exact}`);
      });

      await waitFor(() => {
        expect(result.current.songs).toEqual(mockSongs.slice(1));
      });
    },
  );

  it("作曲者検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("composer:さっきょく1");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
      },
      { timeout: 1000 },
    );
  });

  it("作詞者検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("lyricist:さくし1");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
      },
      { timeout: 1000 },
    );
  });

  it("編曲者検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("arranger:あれんじゃー1");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
      },
      { timeout: 1000 },
    );
  });

  it("動画タイトル検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("video_title:Video 2");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_title).toBe("Video 2");
      },
      { timeout: 1000 },
    );
  });

  it("動画ID検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("video_id:vid3");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_id).toBe("vid3");
      },
      { timeout: 1000 },
    );
  });

  it("ユニット検索が動作する", async () => {
    const songs: Song[] = [
      {
        video_id: "vid1",
        title: "Song 1",
        artist: "AZKi、星街すいせい",
        album: "Album 1",
        sing: "AZKi、星街すいせい",
        tags: [],
        video_title: "Video 1",
        broadcast_at: "2024-01-01",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
      {
        video_id: "vid2",
        title: "Song 2",
        artist: "AZKi、風真いろは",
        album: "Album 2",
        sing: "AZKi、風真いろは",
        tags: [],
        video_title: "Video 2",
        broadcast_at: "2024-01-02",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
      {
        video_id: "vid3",
        title: "Song 3",
        artist: "Advent",
        album: "Album 3",
        sing: "シオリ・ノヴェラ、古石ビジュー、ネリッサ・レイヴンクロフト、フワワ・アビスガード、モココ・アビスガード",
        tags: [],
        video_title: "Video 3",
        broadcast_at: "2024-01-03",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
    ];
    const { result } = renderHook(() => useSearch(songs));

    result.current.setSearchTerm("unit:AS_tar");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].sing).toBe("AZKi、星街すいせい");
      },
      { timeout: 1000 },
    );

    result.current.setSearchTerm("unit:あずいろ");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].sing).toBe("AZKi、風真いろは");
      },
      { timeout: 1000 },
    );

    result.current.setSearchTerm("unit:Advent");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].sing).toBe(
          "シオリ・ノヴェラ、古石ビジュー、ネリッサ・レイヴンクロフト、フワワ・アビスガード、モココ・アビスガード",
        );
      },
      { timeout: 1000 },
    );
  });

  it("検索語が空の場合は全ての曲を返す", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("");

    await waitFor(
      () => {
        expect(result.current.songs).toEqual(mockSongs);
      },
      { timeout: 1000 },
    );
  });

  it("検索がデバウンスされる", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    // 短時間に複数回検索語を変更
    result.current.setSearchTerm("year:2024");
    result.current.setSearchTerm("year:2025");

    // 即座には反映されない
    expect(result.current.songs).toEqual(mockSongs);

    // デバウンス後に最後の検索語が反映される
    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].year).toBe(2025);
      },
      { timeout: 1000 },
    );
  });

  it("除外検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("artist:artist|a|-title:winter");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(2);
        expect(result.current.songs[0].title).toBe("Test Song 1");
      },
      { timeout: 1000 },
    );
  });

  it("日付検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("date:2025/1/15");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].title).toBe("Test Song 1");
      },
      { timeout: 1000 },
    );
  });

  it("マイルストーン指定検索が動作する", async () => {
    const { result } = renderHook(() => useSearch(mockSongs));

    result.current.setSearchTerm("milestone:100万人");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_id).toBe("vid1");
      },
      { timeout: 1000 },
    );
  });

  it("プレイリストパラメータで並び順が維持される", async () => {
    (useSearchParams as any).mockReturnValue({
      get: vi.fn((key: string) => (key === "playlist" ? "pl1" : null)),
    });

    decodePlaylistUrlParamMock.mockReturnValue({
      songs: [
        { videoId: "vid2", start: 0 },
        { videoId: "vid1", start: 0 },
      ],
    });

    const originalLocation = window.location;
    delete (window as any).location;
    (window as any).location = {
      ...originalLocation,
      href: "http://localhost/?playlist=pl1",
      search: "?playlist=pl1",
    } as Location;

    const { result } = renderHook(() => useSearch(mockSongs));

    await waitFor(
      () => {
        expect(result.current.songs[0].video_id).toBe("vid2");
        expect(result.current.songs[1].video_id).toBe("vid1");
      },
      { timeout: 1000 },
    );

    window.location = originalLocation as any;
  });

  it("URL の original-songs 同期直後に全曲へ戻らない", async () => {
    const songs: Song[] = [
      {
        video_id: "cover1",
        title: "Cover 1",
        artist: "AZKi",
        album: "",
        sing: "AZKi",
        tags: ["カバー曲"],
        video_title: "",
        broadcast_at: "2024-01-02",
        start: 0,
        end: 100,
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
      {
        video_id: "orig1",
        title: "Original 1",
        artist: "AZKi",
        album: "",
        sing: "AZKi",
        tags: ["オリ曲"],
        video_title: "",
        broadcast_at: "2024-01-01",
        start: 0,
        end: 100,
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
    ];

    (useSearchParams as any).mockReturnValue({
      get: vi.fn((key: string) => (key === "q" ? "original-songs" : null)),
    });

    const { result } = renderHook(() => useSearch(songs));

    await waitFor(
      () => {
        expect(result.current.searchTerm).toBe("original-songs");
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_id).toBe("orig1");
      },
      { timeout: 1000 },
    );
  });

  it("URL の q を最初の描画から検索語に反映する", () => {
    (useSearchParams as any).mockReturnValue({
      get: vi.fn((key: string) => (key === "q" ? "original-songs" : null)),
    });

    const renderedTerms: string[] = [];
    renderHook(() => {
      const search = useSearch(mockSongs);
      renderedTerms.push(search.searchTerm);
      return search;
    });

    expect(new Set(renderedTerms)).toEqual(new Set(["original-songs"]));
  });

  it("ハイドレーション直後に曲データが届いても、URL の q より先に全曲の状態にならない", async () => {
    (useSearchParams as any).mockReturnValue({
      get: vi.fn((key: string) => (key === "q" ? "original-songs" : null)),
    });

    // /watch と同じく、ページ本体は loading の Suspense 境界の中で遅れて
    // ハイドレーションされ、曲データはその外側で先に取得済みになっている。
    const loadedSongs = Promise.resolve(mockSongs);
    const termsAfterLoad: string[] = [];
    const Page = () => {
      const [allSongs, setAllSongs] = useState<Song[]>([]);
      const { searchTerm } = useSearch(allSongs);
      useEffect(() => {
        void loadedSongs.then(setAllSongs);
      }, []);
      if (allSongs.length > 0) termsAfterLoad.push(searchTerm);
      return <p>{allSongs.length}</p>;
    };
    const app = (
      <Suspense fallback={null}>
        <Page />
      </Suspense>
    );

    const container = document.createElement("div");
    container.innerHTML = renderToString(app);

    // act は優先度の違う更新をまとめて流すため、実際の順序を見るここでは使わない
    const actGlobal = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
    const previousActEnvironment = actGlobal.IS_REACT_ACT_ENVIRONMENT;
    actGlobal.IS_REACT_ACT_ENVIRONMENT = false;
    let root: Root | null = null;
    try {
      root = hydrateRoot(container, app);
      await vi.waitFor(() => {
        expect(container.textContent).toBe(String(mockSongs.length));
      });
      await new Promise((resolve) => setTimeout(resolve, 400));
      expect(new Set(termsAfterLoad)).toEqual(new Set(["original-songs"]));
    } finally {
      root?.unmount();
      actGlobal.IS_REACT_ACT_ENVIRONMENT = previousActEnvironment;
    }
  });

  it("オリ曲モードが動作する", async () => {
    const songs: Song[] = [
      {
        video_id: "orig1",
        title: "Original 1",
        artist: "AZKi",
        album: "",
        sing: "AZKi",
        tags: ["オリ曲"],
        video_title: "",
        broadcast_at: "2024-01-01",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
      {
        video_id: "cover1",
        title: "Cover 1",
        artist: "AZKi",
        album: "",
        sing: "AZKi",
        tags: ["カバー"],
        video_title: "",
        broadcast_at: "2024-01-02",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
    ];

    const { result } = renderHook(() => useSearch(songs));

    result.current.setSearchTerm("original-songs");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_id).toBe("orig1");
      },
      { timeout: 1000 },
    );
  });

  it("カバー曲モードが動作する", async () => {
    const songs: Song[] = [
      {
        video_id: "orig1",
        title: "Original 1",
        artist: "AZKi",
        album: "",
        sing: "AZKi",
        tags: ["オリ曲"],
        video_title: "",
        broadcast_at: "2024-01-01",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
      {
        video_id: "cover1",
        title: "Cover 1",
        artist: "AZKi",
        album: "",
        sing: "AZKi",
        tags: ["カバー曲"],
        video_title: "",
        broadcast_at: "2024-01-02",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
    ];

    const { result } = renderHook(() => useSearch(songs));

    result.current.setSearchTerm("cover-songs");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_id).toBe("cover1");
      },
      { timeout: 1000 },
    );
  });

  it("コラボ曲モードが動作する", async () => {
    const songs: Song[] = [
      {
        video_id: "solo1",
        title: "Solo 1",
        artist: "AZKi",
        album: "",
        sing: "AZKi",
        tags: ["オリ曲"],
        video_title: "",
        broadcast_at: "2024-01-01",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
      {
        video_id: "collab1",
        title: "Collab 1 feat. AZKi",
        artist: "AZKi",
        album: "",
        sing: "AZKi、Someone",
        tags: ["オリ曲", "ユニット曲"],
        video_title: "",
        broadcast_at: "2024-01-02",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
    ];

    const { result } = renderHook(() => useSearch(songs));

    result.current.setSearchTerm("collaboration-songs");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_id).toBe("collab1");
      },
      { timeout: 1000 },
    );
  });

  it("歌枠モードが動作する", async () => {
    const songs: Song[] = [
      {
        video_id: "karaoke1",
        title: "Karaoke 1",
        artist: "AZKi",
        album: "",
        sing: "AZKi",
        tags: ["歌枠"],
        video_title: "",
        broadcast_at: "2024-01-01",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
      {
        video_id: "normal1",
        title: "Normal 1",
        artist: "AZKi",
        album: "",
        sing: "AZKi",
        tags: ["ライブ"],
        video_title: "",
        broadcast_at: "2024-01-02",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
    ];

    const { result } = renderHook(() => useSearch(songs));

    result.current.setSearchTerm("singing-stream");

    await waitFor(
      () => {
        expect(result.current.songs.length).toBe(1);
        expect(result.current.songs[0].video_id).toBe("karaoke1");
      },
      { timeout: 1000 },
    );
  });

  it("バラードの専用検索クエリでしっとり・バラードタグを検索する", async () => {
    const songs: Song[] = [
      {
        ...mockSongs[0],
        video_id: "mellow1",
        tags: ["しっとり"],
      },
      {
        ...mockSongs[0],
        video_id: "ballad1",
        tags: ["バラード"],
      },
      {
        ...mockSongs[0],
        video_id: "rock1",
        tags: ["ロック"],
      },
    ];

    const { result } = renderHook(() => useSearch(songs));

    result.current.setSearchTerm("ballad");

    await waitFor(
      () => {
        expect(result.current.searchTerm).toBe("ballad");
        expect(result.current.songs.map((song) => song.video_id)).toEqual([
          "mellow1",
          "ballad1",
        ]);
      },
      { timeout: 1000 },
    );
  });

  it("楽曲紹介shortsは日付昇順で並ぶ", async () => {
    const songs: Song[] = [
      {
        video_id: "shorts1",
        title: "Shorts 1",
        artist: "AZKi",
        album: "",
        sing: "AZKi",
        tags: ["楽曲紹介shorts"],
        video_title: "",
        broadcast_at: "2024-02-01",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
      {
        video_id: "shorts2",
        title: "Shorts 2",
        artist: "AZKi",
        album: "",
        sing: "AZKi",
        tags: ["楽曲紹介shorts"],
        video_title: "",
        broadcast_at: "2024-01-15",
        start: "0",
        end: "100",
        year: 2024,
        extra: "",
        lyricist: "",
        composer: "",
        arranger: "",
        album_list_uri: "",
        album_release_at: "",
        album_is_compilation: false,
        video_uri: "",
        milestones: [],
      },
    ];

    const { result } = renderHook(() => useSearch(songs));

    result.current.setSearchTerm("song-introduction-shorts");

    await waitFor(
      () => {
        expect(result.current.songs[0].video_id).toBe("shorts2");
        expect(result.current.songs[1].video_id).toBe("shorts1");
      },
      { timeout: 1000 },
    );
  });

  it("検索語変更でURLが更新される", async () => {
    const pushStateSpy = vi
      .spyOn(window.history, "pushState")
      .mockImplementation(() => undefined as any);
    const dispatchSpy = vi.spyOn(window, "dispatchEvent");

    window.history.replaceState(null, "", window.location.pathname);

    const { result } = renderHook(() =>
      useSearch(mockSongs, { syncUrl: true, urlUpdateMode: "push" }),
    );

    await act(async () => {
      result.current.setSearchTerm("artist:artist a");
    });

    await waitFor(
      () => {
        expect(pushStateSpy).toHaveBeenCalled();
        expect(dispatchSpy).toHaveBeenCalledWith(expect.any(Event));
      },
      { timeout: 1000 },
    );

    pushStateSpy.mockRestore();
    dispatchSpy.mockRestore();
  });
});
