import { describe, expect, it } from "vitest";
import type { RelaySlot } from "@/app/types/relay";
import {
  findCurrentEntryIndex,
  findNextPlayableIndex,
  findPreviousPlayableIndex,
  formatRelayTime,
  getSkippedSlots,
  getSlotStartSeconds,
  parseIsoDurationSeconds,
  resolveSlotEndSeconds,
  toRelayVideoTiming,
} from "../relayPlayback";
import { getRelayEvent } from "..";

function makeSlot(overrides: Partial<RelaySlot> = {}): RelaySlot {
  return {
    order: 1,
    member: "テスト",
    scheduledAt: "2026-12-24T20:40:00+09:00",
    videoId: "video1",
    archive: "available",
    entries: [
      { time: 71, title: "あいさつ", kind: "talk" },
      { time: 160, title: "WAO!! / 博衣こより", kind: "song" },
    ],
    ...overrides,
  };
}

describe("getSlotStartSeconds", () => {
  it("セトリの最初の項目を歌い始めにする", () => {
    expect(getSlotStartSeconds(makeSlot())).toBe(71);
  });

  it("あいさつより前に曲があればその曲から始める", () => {
    const slot = makeSlot({
      entries: [
        { time: 286, title: "あいさつ", kind: "talk" },
        {
          time: 45,
          title: "気まぐれロマンティック / いきものがかり",
          kind: "song",
        },
      ],
    });
    expect(getSlotStartSeconds(slot)).toBe(45);
  });

  it("startSeconds の指定を優先し、セトリがなければ 0", () => {
    expect(getSlotStartSeconds(makeSlot({ startSeconds: 30 }))).toBe(30);
    expect(getSlotStartSeconds(makeSlot({ entries: [] }))).toBe(0);
  });
});

describe("アーカイブのない枠の扱い", () => {
  const slots = [
    makeSlot({ order: 1, videoId: "a" }),
    makeSlot({ order: 2, videoId: "b", archive: "unarchived" }),
    makeSlot({ order: 3, videoId: "c" }),
  ];

  it("次と前の再生できる枠を探すときに飛ばす", () => {
    expect(findNextPlayableIndex(slots, 0)).toBe(2);
    expect(findPreviousPlayableIndex(slots, 2)).toBe(0);
    expect(findNextPlayableIndex(slots, 2)).toBe(-1);
  });

  it("飛ばした枠を返す", () => {
    expect(getSkippedSlots(slots, 0, 2).map((slot) => slot.order)).toEqual([2]);
    expect(getSkippedSlots(slots, 2, 3)).toEqual([]);
  });
});

describe("resolveSlotEndSeconds", () => {
  it("次の枠の歌い始めが今のアーカイブの途中なら、その位置で切り上げる", () => {
    // 鷹嶺ルイ → 博衣こより（2026/12/24）
    expect(
      resolveSlotEndSeconds({
        current: {
          actualStartMs: Date.parse("2026-12-24T10:58:51Z"),
          durationSeconds: 21 * 60 + 3,
        },
        next: {
          actualStartMs: Date.parse("2026-12-24T11:19:30Z"),
          durationSeconds: 20 * 60 + 41,
        },
        nextStartSeconds: 4,
        currentStartSeconds: 108,
      }),
    ).toBe(20 * 60 + 43);
  });

  it("次の枠の歌い始めがアーカイブの終わりより後なら最後まで流す", () => {
    // 博衣こより → AZKi（2026/12/24）
    expect(
      resolveSlotEndSeconds({
        current: {
          actualStartMs: Date.parse("2026-12-24T11:19:30Z"),
          durationSeconds: 20 * 60 + 41,
        },
        next: {
          actualStartMs: Date.parse("2026-12-24T11:40:06Z"),
          durationSeconds: 19 * 60 + 48,
        },
        nextStartSeconds: 71,
        currentStartSeconds: 4,
      }),
    ).toBeNull();
  });

  it("時刻が分からなければ最後まで流す", () => {
    expect(
      resolveSlotEndSeconds({
        current: null,
        next: { actualStartMs: 1, durationSeconds: 10 },
        nextStartSeconds: 0,
        currentStartSeconds: 0,
      }),
    ).toBeNull();
  });

  it("歌い始めより前になる値は使わない", () => {
    expect(
      resolveSlotEndSeconds({
        current: { actualStartMs: 1_000_000, durationSeconds: 1200 },
        next: { actualStartMs: 1_000_000, durationSeconds: 1200 },
        nextStartSeconds: 10,
        currentStartSeconds: 60,
      }),
    ).toBeNull();
  });
});

describe("toRelayVideoTiming / parseIsoDurationSeconds", () => {
  it("/api/yt/video の結果から時刻を取り出す", () => {
    expect(
      toRelayVideoTiming({
        liveStreamingDetails: { actualStartTime: "2026-12-24T11:40:06Z" },
        contentDetails: { duration: "PT19M48S" },
      }),
    ).toEqual({
      actualStartMs: Date.parse("2026-12-24T11:40:06Z"),
      durationSeconds: 1188,
    });
    expect(toRelayVideoTiming(null)).toBeNull();
  });

  it("長さの書式を秒に直す", () => {
    expect(parseIsoDurationSeconds("PT1H2M3S")).toBe(3723);
    expect(parseIsoDurationSeconds("P0D")).toBeNull();
    expect(parseIsoDurationSeconds("abc")).toBeNull();
  });
});

describe("findCurrentEntryIndex / formatRelayTime", () => {
  it("再生位置のセトリ項目を返す", () => {
    const entries = makeSlot().entries;
    expect(findCurrentEntryIndex(entries, 10)).toBe(-1);
    expect(findCurrentEntryIndex(entries, 100)).toBe(0);
    expect(findCurrentEntryIndex(entries, 160)).toBe(1);
  });

  it("m:ss で表示する", () => {
    expect(formatRelayTime(71)).toBe("1:11");
    expect(formatRelayTime(1188)).toBe("19:48");
  });
});

describe("holo-xmas-2026 のデータ", () => {
  const event = getRelayEvent("holo-xmas-2026");

  it("29枠が予定時刻の順に並んでいる", () => {
    expect(event?.slots).toHaveLength(29);
    const times = event!.slots.map((slot) => Date.parse(slot.scheduledAt));
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });

  it("アーカイブのない枠は一伊那尓栖さんの枠だけ", () => {
    expect(
      event!.slots
        .filter((slot) => slot.archive === "unarchived")
        .map((slot) => slot.member),
    ).toEqual(["一伊那尓栖"]);
  });

  it("再生できる枠にはセトリがあり、項目は時刻順", () => {
    event!.slots
      .filter((slot) => slot.archive === "available")
      .forEach((slot) => {
        expect(slot.entries.length).toBeGreaterThan(0);
        const sorted = [...slot.entries].sort((a, b) => a.time - b.time);
        expect(slot.entries.map((entry) => entry.time)).toEqual(
          sorted.map((entry) => entry.time),
        );
      });
  });
});
