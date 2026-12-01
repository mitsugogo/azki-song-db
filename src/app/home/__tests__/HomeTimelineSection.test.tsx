import { MantineProvider } from "@mantine/core";
import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import jaMessages from "@/messages/ja.json";
import type { MilestoneItem } from "../../hook/useMilestones";
import {
  getFeaturedAnniversaries,
  getTodayTimelineMilestones,
} from "../../lib/highlights";
import type { AnniversaryItem } from "../../types/anniversaryItem";
import { HomeTimelineSection } from "../HomeTimelineSection";

vi.mock("next-intl", async (importOriginal) => {
  const original = await importOriginal<typeof import("next-intl")>();
  return {
    ...original,
    useLocale: () => "ja",
    useTranslations: (namespace: "Home" | "Anniversaries" | "Summary") =>
      original.createTranslator({
        locale: "ja",
        messages: jaMessages,
        namespace,
      }),
  };
});

vi.mock("../../lib/highlights", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("../../lib/highlights")>();
  return {
    ...original,
    getFeaturedAnniversaries: vi.fn(() => []),
    getTodayTimelineMilestones: vi.fn(() => []),
  };
});

const renderSection = (
  props: Partial<Parameters<typeof HomeTimelineSection>[0]> = {},
) =>
  render(
    <MantineProvider>
      <HomeTimelineSection
        anniversaries={[]}
        isAnniversariesLoading={false}
        isMilestonesLoading={false}
        isSongsLoading={false}
        milestones={[]}
        songs={[]}
        {...props}
      />
    </MantineProvider>,
  );

describe("HomeTimelineSection", () => {
  beforeAll(() => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it("記念日も今日は何の日もない場合はエリアごと表示しない", () => {
    renderSection();

    expect(screen.queryByText("記念日 & できごと")).not.toBeInTheDocument();
    expect(screen.queryByText("記念日")).not.toBeInTheDocument();
    expect(screen.queryByText("今日は何の日？")).not.toBeInTheDocument();
  });

  it("読み込み中はエリアを表示する", () => {
    renderSection({ isAnniversariesLoading: true });

    expect(screen.getByText("記念日 & できごと")).toBeInTheDocument();
  });

  it("今日は何の日があれば記念日が空でもエリアを表示する", () => {
    vi.mocked(getTodayTimelineMilestones).mockReturnValueOnce([
      {
        date: new Date("2020-12-01T00:00:00.000Z"),
        text: "2nd アルバムリリース",
        is_external: true,
      } as ReturnType<typeof getTodayTimelineMilestones>[number],
    ]);

    renderSection({ milestones: [] as MilestoneItem[] });

    expect(screen.getByText("記念日 & できごと")).toBeInTheDocument();
    expect(screen.getByText("2nd アルバムリリース")).toBeInTheDocument();
  });

  it("記念日があれば今日は何の日が空でもエリアを表示する", () => {
    vi.mocked(getFeaturedAnniversaries).mockReturnValueOnce([
      { name: "デビュー記念日" } as AnniversaryItem,
    ]);

    renderSection();

    expect(screen.getByText("記念日 & できごと")).toBeInTheDocument();
  });
});
