import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Song } from "@/app/types/song";

const { fetchSongsMock, fetchVersionMock } = vi.hoisted(() => ({
  fetchSongsMock: vi.fn(),
  fetchVersionMock: vi.fn(),
}));

vi.mock("@/app/lib/server/fetchSongs", () => ({
  fetchSongsFromApiCached: fetchSongsMock,
  fetchSongsVersionFromApi: fetchVersionMock,
}));

import { fetchSongMetadataLookup } from "../songMetadataLookup";

const makeSong = (title: string, videoId: string, start = 10): Song => ({
  title,
  artist: "AZKi",
  hl: {
    en: { title, artist: "AZKi", artists: ["AZKi"] },
  },
  album: "",
  lyricist: "",
  composer: "",
  arranger: "",
  album_list_uri: "",
  album_release_at: "",
  album_is_compilation: false,
  sing: "AZKi",
  sings: ["AZKi"],
  video_title: `${title} Video`,
  video_uri: `https://youtu.be/${videoId}`,
  video_id: videoId,
  start,
  end: 0,
  broadcast_at: "2026-01-01T00:00:00.000Z",
  year: 2026,
  tags: [],
  milestones: [],
});

describe("fetchSongMetadataLookup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lookup APIを経由せず、同じ世代の索引を使い回す", async () => {
    fetchVersionMock.mockResolvedValue("version-in-process");
    fetchSongsMock.mockResolvedValue([
      makeSong("Song A", "video-a", 10),
      makeSong("Song B", "video-a", 20),
      makeSong("Song C", "video-c", 10),
    ]);
    const options = {
      locale: "en",
      videoId: "video-a",
      start: 20,
      baseUrlOverride: "https://example.test",
    };

    await expect(fetchSongMetadataLookup(options)).resolves.toEqual([
      expect.objectContaining({ title: "Song B", video_id: "video-a" }),
    ]);
    await expect(
      fetchSongMetadataLookup({ ...options, videoId: "video-c", start: 10 }),
    ).resolves.toEqual([expect.objectContaining({ title: "Song C" })]);

    expect(fetchVersionMock).toHaveBeenCalledTimes(2);
    expect(fetchVersionMock).toHaveBeenCalledWith({
      locale: "en",
      baseUrlOverride: "https://example.test",
    });
    expect(fetchSongsMock).toHaveBeenCalledTimes(1);
    expect(fetchSongsMock).toHaveBeenCalledWith(
      expect.objectContaining({
        locale: "en",
        version: "version-in-process",
        baseUrlOverride: "https://example.test",
      }),
    );
  });
});
