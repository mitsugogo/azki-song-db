import type { Song } from "@/app/types/song";
import type { Playlist } from "@/app/lib/playlistUrl";
import {
  isArtTrack,
  isMusicVideo,
} from "@/app/[locale]/discography/utils/releaseVariants";

/**
 * シーン別プレイリストの語彙。
 * song_titles の「シーン」列には日本語名（ドライブ、チル…）かスラッグ（drive、chill…）を
 * カンマまたは読点区切りで入れる。並び順はチップの表示順。
 */
export const SCENES = [
  { slug: "drive", ja: "ドライブ", kind: "mood" },
  { slug: "chill", ja: "チル", kind: "mood" },
  { slug: "focus", ja: "作業用", kind: "mood" },
  { slug: "energize", ja: "元気を出したい", kind: "mood" },
  { slug: "emotional", ja: "しっとり・泣ける", kind: "mood" },
  { slug: "sleep", ja: "おやすみ", kind: "mood" },
  { slug: "spring", ja: "春", kind: "season", months: [3, 4, 5] },
  { slug: "summer", ja: "夏", kind: "season", months: [6, 7, 8] },
  { slug: "autumn", ja: "秋", kind: "season", months: [9, 10, 11] },
  { slug: "winter", ja: "冬", kind: "season", months: [12, 1, 2] },
] as const;

export type SceneDefinition = (typeof SCENES)[number];
export type SceneSlug = SceneDefinition["slug"];

/** トップにチップを出すのに必要な最低曲数（約1時間分）。 */
export const SCENE_MIN_SONGS = 15;

export const SCENE_COUNT_OPTIONS = ["10", "20", "all"] as const;
export type SceneCountOption = (typeof SCENE_COUNT_OPTIONS)[number];

export const SCENE_KIND_OPTIONS = ["all", "original", "cover"] as const;
export type SceneKindOption = (typeof SCENE_KIND_OPTIONS)[number];

const normalizeSceneName = (value: string) =>
  value.normalize("NFKC").trim().toLowerCase();

const SCENE_LOOKUP = new Map<string, SceneSlug>(
  SCENES.flatMap((scene) => [
    [normalizeSceneName(scene.slug), scene.slug],
    [normalizeSceneName(scene.ja), scene.slug],
  ]),
);

export const isSceneSlug = (value: string): value is SceneSlug =>
  SCENES.some((scene) => scene.slug === value);

export const getScene = (slug: string) =>
  SCENES.find((scene) => scene.slug === slug);

/** シーン列のセル値をスラッグの配列にする。知らない名前は無視する。 */
export function parseSceneSlugs(value: string): SceneSlug[] {
  const slugs = value
    .split(/[,，、]/)
    .map((part) => SCENE_LOOKUP.get(normalizeSceneName(part)))
    .filter((slug): slug is SceneSlug => !!slug);
  return [...new Set(slugs)];
}

const EXCLUDED_TAGS = new Set([
  "shorts",
  "耐久",
  "コーラス参加",
  "公式切り抜き",
]);
const SOURCE_TAGS = new Set([
  "オリ曲",
  "オリ曲MV",
  "カバー曲",
  "カバー曲MV",
  "アートトラック",
]);

/**
 * シーン再生に使える歌唱かどうか。
 * AZKiさんが歌っているオリ曲・カバー曲の動画（MV、アートトラック、歌ってみた）だけを対象にし、
 * 歌い終わりの時刻を持たない歌枠やライブの行は使わない。
 */
export function isSceneRecording(song: Song) {
  const tags = song.tags ?? [];
  const singers = song.sings?.length ? song.sings : [song.sing ?? ""];
  return (
    !song.is_members_only &&
    singers.some((singer) => singer.includes("AZKi")) &&
    !!song.video_id?.trim() &&
    tags.some((tag) => SOURCE_TAGS.has(tag)) &&
    !tags.some((tag) => EXCLUDED_TAGS.has(tag)) &&
    !tags.some((tag) => tag.includes("歌枠") || tag.includes("3Dライブ"))
  );
}

const isOriginalRecording = (song: Song) =>
  (song.tags ?? []).some((tag) => tag === "オリ曲" || tag === "オリ曲MV");

const isCoverRecording = (song: Song) =>
  (song.tags ?? []).some((tag) => tag === "カバー曲" || tag === "カバー曲MV");

const songKey = (song: Song) =>
  JSON.stringify([
    normalizeSceneName(song.hl?.ja?.title || song.title),
    normalizeSceneName(song.hl?.ja?.artist || song.artist),
  ]);

const recordingRank = (song: Song, preferMv: boolean) => {
  const mv = isMusicVideo(song) ? 0 : isArtTrack(song) ? 1 : 2;
  if (preferMv) return mv;
  return mv === 1 ? 0 : mv === 0 ? 1 : 2;
};

const releaseTime = (song: Song) =>
  new Date(song.broadcast_at || song.album_release_at || 0).getTime() || 0;

/**
 * シーンに合う曲を1曲1回ずつ返す。
 * 同じ曲の動画が複数あるときは、preferMv なら MV、そうでなければアートトラックを先に選ぶ。
 */
export function getSceneRecordings(
  songs: Song[],
  slug: SceneSlug,
  {
    kind = "all",
    preferMv = true,
  }: { kind?: SceneKindOption; preferMv?: boolean } = {},
) {
  const picked = new Map<string, Song>();
  for (const song of songs) {
    if (!song.scenes?.includes(slug) || !isSceneRecording(song)) continue;
    if (kind === "original" && !isOriginalRecording(song)) continue;
    if (kind === "cover" && !isCoverRecording(song)) continue;
    const key = songKey(song);
    const current = picked.get(key);
    if (
      !current ||
      recordingRank(song, preferMv) < recordingRank(current, preferMv) ||
      (recordingRank(song, preferMv) === recordingRank(current, preferMv) &&
        releaseTime(song) > releaseTime(current))
    ) {
      picked.set(key, song);
    }
  }
  return [...picked.values()];
}

/** シーンごとの曲数（重複を除く）。 */
export function countSceneSongs(songs: Song[]) {
  const counts = new Map<SceneSlug, number>();
  for (const scene of SCENES) {
    counts.set(scene.slug, getSceneRecordings(songs, scene.slug).length);
  }
  return counts;
}

/** 日本時間の月から今の季節のシーンを返す。 */
export function getCurrentSeasonSlug(date = new Date()): SceneSlug {
  const month = Number(
    new Intl.DateTimeFormat("en-US", {
      month: "numeric",
      timeZone: "Asia/Tokyo",
    }).format(date),
  );
  const season = SCENES.find(
    (scene) =>
      scene.kind === "season" &&
      (scene.months as readonly number[]).includes(month),
  );
  return season?.slug ?? "winter";
}

/**
 * トップに出すシーン。曲数が足りないシーンと、今の季節以外の季節は出さない。
 */
export function getVisibleScenes(
  songs: Song[],
  date = new Date(),
  minSongs = SCENE_MIN_SONGS,
) {
  const counts = countSceneSongs(songs);
  const season = getCurrentSeasonSlug(date);
  return SCENES.filter(
    (scene) =>
      (scene.kind === "mood" || scene.slug === season) &&
      (counts.get(scene.slug) ?? 0) >= minSongs,
  ).map((scene) => ({ scene, count: counts.get(scene.slug) ?? 0 }));
}

/** 同じ seed なら同じ順番になるシャッフル（mulberry32）。 */
export function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function limitSceneRecordings<T>(items: T[], count: SceneCountOption) {
  return count === "all" ? items : items.slice(0, Number(count));
}

export function buildScenePlaylist(name: string, songs: Song[]): Playlist {
  return {
    name,
    songs: songs.map((song) => ({
      videoId: song.video_id,
      start: String(song.start ?? 0),
    })),
  };
}
