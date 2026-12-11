import { createRef } from "react";
import { MantineProvider } from "@mantine/core";
import { act, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import {
  SeichiMapHoverTooltip,
  type SeichiMapHoverTooltipHandle,
} from "../SeichiMapHoverTooltip";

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

describe("SeichiMapHoverTooltip", () => {
  it("呼び出し元から渡された地点名を、その位置に出し入れする", () => {
    const ref = createRef<SeichiMapHoverTooltipHandle>();
    render(
      <MantineProvider>
        <SeichiMapHoverTooltip ref={ref} />
      </MantineProvider>,
    );
    expect(screen.queryByText("幕張メッセ")).not.toBeInTheDocument();

    act(() => ref.current?.set({ name: "幕張メッセ", x: 40, y: 60 }));
    const tooltip = screen.getByText("幕張メッセ");
    expect(tooltip.style.left).toBe("40px");
    expect(tooltip.style.top).toBe("48px");

    act(() => ref.current?.set(null));
    expect(screen.queryByText("幕張メッセ")).not.toBeInTheDocument();
  });
});
