import { describe, expect, it } from "vitest";
import type { ChannelEntry } from "@/app/types/api/yt/channels";
import {
  buildMemberIconMap,
  findMemberIcon,
  normalizeMemberName,
} from "./memberIcons";

const entry = (over: Partial<ChannelEntry>): ChannelEntry => ({
  branch: "",
  generation: "",
  talentName: "",
  artistName: "",
  youtubeId: "",
  channelName: "",
  handle: "",
  subscriberCount: 0,
  iconUrl: "",
  ...over,
});

describe("memberIcons", () => {
  const map = buildMemberIconMap([
    entry({ talentName: "フワワアビスガード", iconUrl: "https://a" }),
    entry({
      talentName: "小鳥遊キアラ",
      artistName: "Takanashi Kiara",
      iconUrl: "https://b",
    }),
    entry({ talentName: "アイコンなし", iconUrl: "" }),
  ]);

  it("中黒や空白の有無を無視して名前を照合する", () => {
    expect(normalizeMemberName("フワワ・アビスガード")).toBe(
      "フワワアビスガード",
    );
    expect(findMemberIcon(map, "フワワ・アビスガード")).toBe("https://a");
  });

  it("タレント名とアーティスト名のどちらでも引ける", () => {
    expect(findMemberIcon(map, "小鳥遊キアラ")).toBe("https://b");
    expect(findMemberIcon(map, "Takanashi Kiara")).toBe("https://b");
  });

  it("見つからない・アイコンがない・名前がないときは空文字", () => {
    expect(findMemberIcon(map, "だれか")).toBe("");
    expect(findMemberIcon(map, "アイコンなし")).toBe("");
    expect(findMemberIcon(map, undefined)).toBe("");
  });
});
