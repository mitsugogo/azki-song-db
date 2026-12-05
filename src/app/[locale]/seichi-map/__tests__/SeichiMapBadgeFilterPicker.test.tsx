import { MantineProvider } from "@mantine/core";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { SeichiMapAchievementView } from "../../../types/seichiMapAchievements";
import { SeichiMapBadgeFilterPicker } from "../SeichiMapBadgeFilterPicker";

vi.mock("next-intl", () => ({
  useLocale: () => "ja",
  useTranslations: () => (key: string) => key,
}));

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

const achievement = (
  id: string,
  name: string,
  progressCount: number,
): SeichiMapAchievementView => ({
  id,
  name: { ja: name, en: null },
  description: null,
  metric: "LOCATION_COUNT",
  progressCount,
  denominator: 20,
  targetsAll: false,
  tiers: [
    {
      level: 1,
      thresholdType: "COUNT",
      thresholdValue: 10,
      rarity: "SR",
      requiredCount: 10,
      achievedAt: null,
      holderRate: null,
    },
  ],
});

describe("SeichiMapBadgeFilterPicker", () => {
  it("バッジを渡された順に、次のグレードまでの進捗つきで並べ、押すと選んだバッジを伝える", () => {
    const onPick = vi.fn();
    const near = achievement("near", "関東制覇", 8);
    const far = achievement("far", "海の聖地", 2);
    render(
      <MantineProvider>
        <SeichiMapBadgeFilterPicker
          opened
          onClose={vi.fn()}
          title="バッジで絞り込む"
          items={[near, far]}
          activeId="far"
          onPick={onPick}
        />
      </MantineProvider>,
    );

    const rows = screen.getAllByRole("button", { name: /関東制覇|海の聖地/ });
    expect(rows.map((row) => row.textContent)).toEqual([
      "SR関東制覇8 / 10",
      "SR海の聖地2 / 10",
    ]);
    // いま使っているバッジは選択中として示す
    expect(rows[1]).toHaveAttribute("aria-current", "true");
    expect(rows[0]).not.toHaveAttribute("aria-current");

    fireEvent.click(rows[0]);
    expect(onPick).toHaveBeenCalledWith(near);
  });
});
