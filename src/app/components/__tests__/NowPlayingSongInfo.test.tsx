import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Song } from "../../types/song";
import NowPlayingSongInfo from "../NowPlayingSongInfo";

vi.mock("../NowPlayingSongInfoDetail", () => ({ default: () => null }));
vi.mock("../AdminTools", () => ({ default: () => null }));
vi.mock("../../hook/useChannels", () => ({
  default: () => ({ channels: [], isLoading: false }),
}));
vi.mock("../../[locale]/discography/components/ReleaseVariantSwitcher", () => ({
  default: ({ variants, onChange }: any) =>
    variants.map((variant: Song) => (
      <button
        key={variant.video_id}
        onClick={() => onChange(`source-order:${variant.source_order}`)}
      >
        {variant.video_id}
      </button>
    )),
}));

const musicVideo = {
  video_id: "mv",
  source_order: 1,
  start: 0,
  title: "Song",
  artist: "AZKi",
  album: "",
  sing: "AZKi",
  video_title: "Song",
  broadcast_at: "2025-01-01",
  sings: ["AZKi"],
  tags: ["オリ曲", "オリ曲MV"],
} as unknown as Song;
const animated = {
  ...musicVideo,
  video_id: "animated",
  source_order: 2,
  tags: ["オリ曲", "オリ曲MV", "アニAZ"],
} as Song;

describe("NowPlayingSongInfo", () => {
  beforeEach(() => localStorage.clear());

  it("動画バージョンを切り替えると、選んだ種類を次回のために保存する", () => {
    const changeCurrentSong = vi.fn();
    render(
      <NowPlayingSongInfo
        currentSong={musicVideo}
        allSongs={[musicVideo, animated]}
        searchTerm="original-songs"
        isPlaying
        hideFutureSongs={false}
        setHideFutureSongs={vi.fn()}
        setSearchTerm={vi.fn()}
        setOpenShereModal={vi.fn()}
        changeCurrentSong={changeCurrentSong}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "animated" }));

    expect(changeCurrentSong).toHaveBeenCalledWith(animated);
    expect(localStorage.getItem("preferred-release-variant")).toBe(
      JSON.stringify("animated"),
    );
  });
});
