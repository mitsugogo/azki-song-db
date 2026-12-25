import type { Song } from "@/app/types/song";
import type { RelayEntry, RelaySlot } from "@/app/types/relay";

/** "曲名 / アーティスト" を分ける。区切りがなければアーティストは空。 */
export function splitRelayEntryTitle(entry: RelayEntry): {
  title: string;
  artist: string;
} {
  const separator = entry.title.indexOf(" / ");
  if (entry.kind !== "song" || separator < 0) {
    return { title: entry.title, artist: "" };
  }
  return {
    title: entry.title.slice(0, separator).trim(),
    artist: entry.title.slice(separator + 3).trim(),
  };
}

/**
 * 枠のセトリを、/watch の再生コントロールや動画情報の表示に渡せる Song の形にする。
 * 各項目の終わりは次の項目の始まり、最後の項目の終わりは枠の切り上げ位置（なければ 0）。
 */
export function buildRelaySlotSongs(
  slot: RelaySlot,
  options: { videoTitle?: string | null; endSeconds?: number | null } = {},
): Song[] {
  const entries = [...slot.entries].sort((a, b) => a.time - b.time);
  const broadcastAt = slot.scheduledAt;
  const year = new Date(broadcastAt).getFullYear();
  const videoTitle = options.videoTitle ?? "";

  return entries.map((entry, index) => {
    const { title, artist } = splitRelayEntryTitle(entry);
    const displayArtist = artist || slot.member;
    const next = entries[index + 1];
    const end = next ? next.time : (options.endSeconds ?? 0);
    return {
      title,
      artist: displayArtist,
      artists: [displayArtist],
      hl: {
        ja: {
          title,
          artist: displayArtist,
          artists: [displayArtist],
          sing: slot.member,
          sings: [slot.member],
        },
      },
      album: "",
      lyricist: "",
      composer: "",
      arranger: "",
      album_list_uri: "",
      album_release_at: "",
      album_is_compilation: false,
      sing: slot.member,
      sings: [slot.member],
      video_title: videoTitle,
      video_uri: `https://www.youtube.com/watch?v=${slot.videoId}`,
      video_id: slot.videoId,
      start: entry.time,
      end,
      broadcast_at: broadcastAt,
      year,
      tags: [],
      milestones: [],
    } satisfies Song;
  });
}
