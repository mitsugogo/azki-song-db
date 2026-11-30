import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MantineProvider } from "@mantine/core";
import LiveCallV2SyncPanel from "../LiveCallV2SyncPanel";
import type { Song } from "../../types/song";

if (typeof window !== "undefined" && !window.matchMedia) {
  // @ts-ignore
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

// Mantine の Textarea（autosize）が document.fonts と ResizeObserver を使う
Object.defineProperty(document, "fonts", {
  configurable: true,
  value: { addEventListener: () => {}, removeEventListener: () => {} },
});
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const song = {
  title: "Song",
  artist: "AZKi",
  video_id: "abcdefghijk",
  start: 0,
  live_call_v2: "[00:57.00]{でっかい！}\n[00:58.00]",
  hl: { ja: {}, en: {} },
} as unknown as Song;

const renderPanel = (onPreviewChange = vi.fn()) => {
  render(
    <MantineProvider>
      <LiveCallV2SyncPanel
        song={song}
        onSaved={() => {}}
        getPlayer={() => null}
        seekTo={() => {}}
        onPreviewChange={onPreviewChange}
      />
    </MantineProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "開く" }));
  return onPreviewChange;
};

describe("LiveCallV2SyncPanel", () => {
  it("テキスト欄を直接編集でき、一覧と表示のプレビューに反映される", () => {
    const onPreviewChange = renderPanel();
    const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;
    expect(textarea.readOnly).toBe(false);

    const edited = "[00:57.40]{でっかい！}\n[00:59.00]{生かした！}\n[01:00.00]";
    fireEvent.change(textarea, { target: { value: edited } });

    expect(textarea.value).toBe(edited);
    expect(onPreviewChange).toHaveBeenLastCalledWith(edited);
    expect(screen.getByText("生かした！")).toBeTruthy();
    expect(screen.getByText("00:57.40")).toBeTruthy();
  });

  it("書式が読めないときはエラーを出し、保存できない", () => {
    renderPanel();
    const textarea = screen.getByRole("textbox");
    fireEvent.change(textarea, { target: { value: "タイムスタンプなし" } });

    expect(screen.getByText("v2 の書式として読み取れません")).toBeTruthy();
    expect(
      (
        screen.getByRole("button", {
          name: "シートに保存",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
  });
});
