import { MantineProvider } from "@mantine/core";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  SEICHI_MAP_SEARCH_DEBOUNCE_MS,
  SeichiMapSearchInput,
} from "../SeichiMapSearchInput";

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as typeof window.matchMedia;
});

afterEach(() => {
  vi.useRealTimers();
});

describe("SeichiMapSearchInput", () => {
  it("入力はすぐ表示し、検索語は入力が止まってから1回だけ伝える", () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    render(
      <MantineProvider>
        <SeichiMapSearchInput aria-label="場所検索" onSearch={onSearch} />
      </MantineProvider>,
    );
    const input = screen.getByRole("textbox", { name: "場所検索" });

    fireEvent.change(input, { target: { value: "幕" } });
    fireEvent.change(input, { target: { value: "幕張" } });
    expect(input).toHaveValue("幕張");
    expect(onSearch).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(SEICHI_MAP_SEARCH_DEBOUNCE_MS);
    });
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("幕張");
  });

  it("表示し直したときは、いまの検索語から始める", () => {
    render(
      <MantineProvider>
        <SeichiMapSearchInput
          aria-label="場所検索"
          initialQuery="横浜"
          onSearch={vi.fn()}
        />
      </MantineProvider>,
    );

    expect(screen.getByRole("textbox", { name: "場所検索" })).toHaveValue(
      "横浜",
    );
  });
});
