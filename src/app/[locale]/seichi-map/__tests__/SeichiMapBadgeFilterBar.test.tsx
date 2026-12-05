import { MantineProvider } from "@mantine/core";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { SeichiMapBadgeFilterBar } from "../SeichiMapBadgeFilterBar";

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

const renderBar = (
  props: Partial<Parameters<typeof SeichiMapBadgeFilterBar>[0]> = {},
) => {
  const handlers = { onClear: vi.fn(), onToggle: vi.fn() };
  render(
    <MantineProvider>
      <SeichiMapBadgeFilterBar
        name="関東制覇"
        rarity="SR"
        loading={false}
        done={3}
        total={12}
        nextTierPercent={50}
        unvisited={{
          label: "未訪問",
          pressed: false,
          onToggle: handlers.onToggle,
        }}
        clearLabel="バッジの絞り込みを解除"
        onClear={handlers.onClear}
        {...props}
      />
    </MantineProvider>,
  );
  return handlers;
};

describe("SeichiMapBadgeFilterBar", () => {
  it("バッジ名と対象地点の訪問数を出し、次のグレードの位置に目盛りを置く", () => {
    renderBar();

    const group = screen.getByRole("group", { name: "関東制覇" });
    expect(group).toHaveTextContent("3 / 12");
    expect(group).toHaveAttribute("aria-busy", "false");
    expect(screen.getByTestId("seichi-map-badge-next-tier").style.left).toBe(
      "calc(50% - 1.5px)",
    );
  });

  it("訪問状況を見られないときは、件数と進捗バーを出さない", () => {
    renderBar({ showProgress: false, unvisited: undefined });

    const group = screen.getByRole("group", { name: "関東制覇" });
    expect(group).not.toHaveTextContent("3 / 12");
    expect(screen.queryByTestId("seichi-map-badge-next-tier")).toBeNull();
    expect(group.querySelector(".mantine-Progress-root")).toBeNull();
  });

  it("取得中は件数と目盛りを出さない", () => {
    renderBar({ loading: true });

    const group = screen.getByRole("group", { name: "関東制覇" });
    expect(group).toHaveAttribute("aria-busy", "true");
    expect(group).not.toHaveTextContent("3 / 12");
    expect(
      screen.queryByTestId("seichi-map-badge-next-tier"),
    ).not.toBeInTheDocument();
  });

  it("未訪問のトグルは押下状態を示し、解除ボタンで絞り込みをやめる", () => {
    const handlers = renderBar({
      unvisited: { label: "未訪問", pressed: true, onToggle: vi.fn() },
    });

    expect(screen.getByRole("button", { name: "未訪問" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(
      screen.getByRole("button", { name: "バッジの絞り込みを解除" }),
    );
    expect(handlers.onClear).toHaveBeenCalledTimes(1);
  });
});
