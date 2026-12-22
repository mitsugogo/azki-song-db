import { describe, expect, it } from "vitest";
import type { Song } from "@/app/types/song";
import { decodePlaylistUrlParam, encodePlaylistUrlParam } from "../playlistUrl";
import {
  buildScenePlaylist,
  countSceneSongs,
  getCurrentSeasonSlug,
  getSceneRecordings,
  getVisibleScenes,
  isSceneRecording,
  limitSceneRecordings,
  parseSceneSlugs,
  shuffleWithSeed,
} from "../scenes";

const song = (overrides: Partial<Song>): Song =>
  ({
    title: "曲",
    artist: "AZKi",
    hl: { ja: { title: overrides.title ?? "曲", artist: "AZKi", artists: [] } },
    sing: "AZKi",
    sings: ["AZKi"],
    video_id: "video00001",
    start: 0,
    tags: ["オリ曲MV"],
    scenes: ["drive"],
    broadcast_at: "2024-01-01T00:00:00.000Z",
    ...overrides,
  }) as Song;

describe("parseSceneSlugs", () => {
  it("日本語名とスラッグを区切り文字の違いを吸収して読み、未定義は捨てる", () => {
    expect(parseSceneSlugs("ドライブ、チル,drive, 作業用，未定義")).toEqual([
      "drive",
      "chill",
      "focus",
    ]);
    expect(parseSceneSlugs("")).toEqual([]);
  });
});

describe("isSceneRecording", () => {
  it("オリ曲・カバー曲の動画だけを対象にする", () => {
    expect(isSceneRecording(song({ tags: ["オリ曲MV"] }))).toBe(true);
    expect(isSceneRecording(song({ tags: ["オリ曲", "アートトラック"] }))).toBe(
      true,
    );
    expect(
      isSceneRecording(
        song({ tags: ["カバー曲", "カバー曲MV", "歌ってみた"] }),
      ),
    ).toBe(true);
  });

  it("歌枠、ライブ、shorts、耐久、コーラスのみ、メン限、動画なし、AZKiさんが歌っていない動画は外す", () => {
    expect(isSceneRecording(song({ tags: ["歌枠", "2026歌枠"] }))).toBe(false);
    expect(isSceneRecording(song({ tags: ["記念ライブ", "3Dライブ"] }))).toBe(
      false,
    );
    expect(
      isSceneRecording(song({ tags: ["カバー曲", "歌ってみた", "shorts"] })),
    ).toBe(false);
    expect(isSceneRecording(song({ tags: ["カバー曲", "耐久"] }))).toBe(false);
    expect(
      isSceneRecording(song({ tags: ["カバー曲MV", "コーラス参加"] })),
    ).toBe(false);
    expect(isSceneRecording(song({ is_members_only: true }))).toBe(false);
    expect(
      isSceneRecording(
        song({
          tags: ["カバー曲", "アートトラック"],
          sing: "さくらみこ",
          sings: ["さくらみこ"],
        }),
      ),
    ).toBe(false);
    expect(
      isSceneRecording(song({ sing: "AZKi、ときのそら", sings: [] })),
    ).toBe(true);
    expect(isSceneRecording(song({ video_id: "" }))).toBe(false);
  });
});

describe("getSceneRecordings", () => {
  const mv = song({ title: "A", video_id: "mv00000000a", tags: ["オリ曲MV"] });
  const art = song({
    title: "A",
    video_id: "art0000000a",
    tags: ["オリ曲", "アートトラック"],
  });
  const utawaku = song({ title: "A", video_id: "uta0000000a", tags: ["歌枠"] });
  const cover = song({
    title: "B",
    artist: "Other",
    hl: { ja: { title: "B", artist: "Other", artists: [] } },
    video_id: "cover00000b",
    tags: ["カバー曲", "カバー曲MV"],
  });
  const otherScene = song({
    title: "C",
    video_id: "chill00000c",
    scenes: ["chill"],
  });
  const songs = [art, utawaku, mv, cover, otherScene];

  it("同じ曲は1回だけ入れ、既定ではMVを選ぶ", () => {
    const result = getSceneRecordings(songs, "drive");
    expect(result.map((item) => item.video_id)).toEqual([
      "mv00000000a",
      "cover00000b",
    ]);
  });

  it("MVを優先しないときはアートトラックを選ぶ", () => {
    const result = getSceneRecordings(songs, "drive", { preferMv: false });
    expect(result.map((item) => item.video_id)).toContain("art0000000a");
    expect(result.map((item) => item.video_id)).not.toContain("mv00000000a");
  });

  it("オリ曲だけ・カバー曲だけに絞れる", () => {
    expect(
      getSceneRecordings(songs, "drive", { kind: "original" }).map(
        (item) => item.video_id,
      ),
    ).toEqual(["mv00000000a"]);
    expect(
      getSceneRecordings(songs, "drive", { kind: "cover" }).map(
        (item) => item.video_id,
      ),
    ).toEqual(["cover00000b"]);
  });

  it("シーンごとの曲数を数える", () => {
    const counts = countSceneSongs(songs);
    expect(counts.get("drive")).toBe(2);
    expect(counts.get("chill")).toBe(1);
    expect(counts.get("sleep")).toBe(0);
  });
});

describe("getVisibleScenes", () => {
  const many = (slug: string, n: number) =>
    Array.from({ length: n }, (_, index) =>
      song({
        title: `${slug}-${index}`,
        video_id: `${slug}-${index}`.padEnd(11, "0"),
        scenes: [slug],
      }),
    );

  it("曲数が足りないシーンと、今の季節以外の季節は出さない", () => {
    const songs = [
      ...many("drive", 15),
      ...many("chill", 3),
      ...many("winter", 15),
      ...many("summer", 15),
    ];
    const december = new Date("2026-12-21T15:00:00Z");
    expect(
      getVisibleScenes(songs, december).map(({ scene }) => scene.slug),
    ).toEqual(["drive", "winter"]);
  });

  it("季節は日本時間の月で決める", () => {
    // UTC では 8月31日だが、日本時間では 9月1日
    expect(getCurrentSeasonSlug(new Date("2026-08-31T16:00:00Z"))).toBe(
      "autumn",
    );
    expect(getCurrentSeasonSlug(new Date("2026-03-01T00:00:00+09:00"))).toBe(
      "spring",
    );
    expect(getCurrentSeasonSlug(new Date("2027-02-15T00:00:00+09:00"))).toBe(
      "winter",
    );
  });
});

describe("並べ替えとプレイリスト", () => {
  it("同じ seed なら同じ順番になり、要素は失われない", () => {
    const items = Array.from({ length: 30 }, (_, index) => index);
    const first = shuffleWithSeed(items, 42);
    expect(shuffleWithSeed(items, 42)).toEqual(first);
    expect([...first].sort((a, b) => a - b)).toEqual(items);
    expect(first).not.toEqual(items);
  });

  it("曲数を絞り、URLで共有できるプレイリストにする", () => {
    const items = Array.from({ length: 25 }, (_, index) =>
      song({ video_id: `v${index}`.padEnd(11, "0"), start: index }),
    );
    expect(limitSceneRecordings(items, "10")).toHaveLength(10);
    expect(limitSceneRecordings(items, "all")).toHaveLength(25);

    const playlist = buildScenePlaylist(
      "シーン：ドライブ",
      limitSceneRecordings(items, "20"),
    );
    expect(playlist.songs).toHaveLength(20);
    expect(playlist.songs[3]).toEqual({
      videoId: items[3].video_id,
      start: "3",
    });
    expect(decodePlaylistUrlParam(encodePlaylistUrlParam(playlist))).toEqual(
      expect.objectContaining({ name: "シーン：ドライブ" }),
    );
  });
});
