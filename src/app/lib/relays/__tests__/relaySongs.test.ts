import { describe, expect, it } from "vitest";
import type { RelaySlot } from "@/app/types/relay";
import { buildRelaySlotSongs, splitRelayEntryTitle } from "../relaySongs";

const slot: RelaySlot = {
  order: 16,
  member: "AZKi",
  scheduledAt: "2026-12-24T20:40:00+09:00",
  videoId: "dF6gdgviYB4",
  archive: "available",
  entries: [
    { time: 71, title: "あいさつ", kind: "talk" },
    { time: 160, title: "WAO!! / 博衣こより", kind: "song" },
    { time: 1164, title: "おわりのあいさつ", kind: "talk" },
  ],
};

describe("splitRelayEntryTitle", () => {
  it("曲名とアーティストに分ける", () => {
    expect(splitRelayEntryTitle(slot.entries[1])).toEqual({
      title: "WAO!!",
      artist: "博衣こより",
    });
  });

  it("トークはそのまま", () => {
    expect(splitRelayEntryTitle(slot.entries[0])).toEqual({
      title: "あいさつ",
      artist: "",
    });
  });
});

describe("buildRelaySlotSongs", () => {
  it("項目の終わりを次の項目の始まりにし、最後は切り上げ位置にする", () => {
    const songs = buildRelaySlotSongs(slot, {
      videoTitle: "リレー枠",
      endSeconds: 1200,
    });
    expect(songs.map((song) => [song.start, song.end])).toEqual([
      [71, 160],
      [160, 1164],
      [1164, 1200],
    ]);
    expect(songs[1].title).toBe("WAO!!");
    expect(songs[1].artist).toBe("博衣こより");
    expect(songs[0].artist).toBe("AZKi");
    expect(songs[0].video_title).toBe("リレー枠");
    expect(songs[0].sings).toEqual(["AZKi"]);
  });

  it("切り上げ位置がなければ最後の項目の終わりは 0", () => {
    const songs = buildRelaySlotSongs(slot);
    expect(songs[songs.length - 1].end).toBe(0);
  });
});
