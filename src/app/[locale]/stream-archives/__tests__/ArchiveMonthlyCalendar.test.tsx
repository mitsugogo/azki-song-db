import { MantineProvider } from "@mantine/core";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import ArchiveMonthlyCalendar from "../ArchiveMonthlyCalendar";
import type { ArchiveCalendarDayStats } from "../archiveStats";
import type { EventItem } from "../../../types/eventItem";
import type { MilestoneItem } from "../../../hook/useMilestones";

const scheduledItems = vi.hoisted(() => ({
  events: [] as EventItem[],
  milestones: [] as MilestoneItem[],
}));

vi.mock("../../../hook/useArchives", () => ({
  default: () => ({ items: [], isLoading: false }),
}));

vi.mock("../../../hook/useReleaseViewCounts", () => ({
  default: () => ({ data: {}, loading: false }),
}));

vi.mock("../../../hook/useAnniversaries", () => ({
  default: () => ({ items: [], isLoading: false }),
}));

vi.mock("../../../hook/useEvents", () => ({
  default: () => ({ items: scheduledItems.events, isLoading: false }),
}));

vi.mock("../../../hook/useMilestones", () => ({
  default: () => ({ items: scheduledItems.milestones, isLoading: false }),
}));

const renderCalendar = () =>
  render(
    <MantineProvider>
      <ArchiveMonthlyCalendar
        days={
          new Map(
            ["2025-11-01", "2026-02-01"].map((dateKey) => [
              dateKey,
              {
                dateKey,
                streamCount: 0,
                totalDurationSeconds: 0,
                items: [],
              },
            ]),
          )
        }
        archives={[]}
        latestMonth="2026-02"
        locale="ja"
        songs={[]}
        channels={[]}
        labels={{
          title: "月間カレンダー",
          subtitle: "日ごとの配信",
          monthLabel: "表示月",
          previousMonth: "前月を表示",
          nextMonth: "次月を表示",
          scheduledTime: (time) => `配信予定 ${time}`,
          empty: "データなし",
          includeExternalChannels: "他のチャンネルも含む",
          showAllInCells: "すべて表示",
        }}
      />
    </MantineProvider>,
  );

describe("ArchiveMonthlyCalendar", () => {
  afterEach(() => vi.useRealTimers());
  beforeEach(() => {
    window.history.replaceState(null, "", "/stream-archives");
    scheduledItems.events = [];
    scheduledItems.milestones = [];
  });
  beforeAll(() => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it("reuses the activity calendar and filters without rendering a timeline", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-02T03:00:00.000Z"));

    const day: ArchiveCalendarDayStats = {
      dateKey: "2026-01-02",
      streamCount: 1,
      totalDurationSeconds: 3_600,
      items: [
        {
          sequence: 1,
          topic: "雑談",
          title: "新年配信",
          video_id: "video-1",
          channel_id: "channel-1",
          video_url: "https://www.youtube.com/watch?v=video-1",
          video_duration: "PT1H",
          description: "",
          published_at: "2026-01-01T15:00:00.000Z",
          stream_started_at: "2026-01-01T15:00:00.000Z",
          timestamp_comment: "",
          member_only: true,
          participants: ["AZKi", "星街すいせい"],
          participantEntries: [],
        },
      ],
    };
    const previousDay: ArchiveCalendarDayStats = {
      dateKey: "2025-12-31",
      streamCount: 0,
      totalDurationSeconds: 0,
      items: [],
    };

    const { container } = render(
      <MantineProvider>
        <ArchiveMonthlyCalendar
          days={
            new Map([
              [previousDay.dateKey, previousDay],
              [day.dateKey, day],
            ])
          }
          archives={day.items}
          latestMonth="2026-01"
          locale="ja"
          songs={[]}
          channels={[
            {
              branch: "hololive",
              generation: "0期生",
              talentName: "AZKi",
              artistName: "AZKi",
              youtubeId: "UC-azki",
              channelName: "AZKi Channel",
              handle: "@azki",
              subscriberCount: 0,
              iconUrl: "https://example.com/azki.png",
            },
            {
              branch: "hololive",
              generation: "0期生",
              talentName: "星街すいせい",
              artistName: "星街すいせい",
              youtubeId: "UC-suisei",
              channelName: "Suisei Channel",
              handle: "@hoshimachisuisei",
              subscriberCount: 0,
              iconUrl: "https://example.com/suisei.png",
            },
          ]}
          labels={{
            title: "月間カレンダー",
            subtitle: "日ごとの配信",
            monthLabel: "表示月",
            previousMonth: "前月を表示",
            nextMonth: "次月を表示",
            scheduledTime: (time) => `配信予定 ${time}`,
            empty: "データなし",
            includeExternalChannels: "他のチャンネルも含む",
            showAllInCells: "すべて表示",
          }}
        />
      </MantineProvider>,
    );
    vi.useRealTimers();

    expect(screen.getByTestId("activity-calendar")).toBeInTheDocument();
    expect(
      container.querySelector('button[data-date="2026-01-02"]'),
    ).toBeInTheDocument();
    expect(screen.getByAltText("新年配信")).toBeInTheDocument();
    expect(screen.queryByText("timelineView")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("activity-selected-day-details"),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("activity-calendar-thumbnail"));
    expect(
      await screen.findByTestId("activity-detail-content"),
    ).toHaveAttribute(
      "data-activity-id",
      "archive-video-1-2026-01-01T15:00:00.000Z",
    );
    expect(screen.getByText("memberOnlyBadge")).toBeInTheDocument();
    const participants = screen.getByTestId("activity-detail-participants");
    expect(
      within(participants).getByRole("img", { name: "AZKi" }),
    ).toBeInTheDocument();
    expect(
      within(participants).getByRole("img", { name: "星街すいせい" }),
    ).toBeInTheDocument();
    expect(
      within(participants).getByTestId("activity-detail-participant-unit-name"),
    ).toHaveTextContent("AS_tar");
    const drawerOverlay = document.querySelector(".mantine-Drawer-overlay");
    expect(drawerOverlay).toBeInTheDocument();
    fireEvent.click(drawerOverlay!);
    await waitFor(() =>
      expect(
        screen.queryByTestId("activity-detail-content"),
      ).not.toBeInTheDocument(),
    );

    const previousMonthButton = screen.getByRole("button", {
      name: "前月を表示",
    });
    const nextMonthButton = screen.getByRole("button", {
      name: "次月を表示",
    });
    expect(previousMonthButton).toBeEnabled();
    expect(nextMonthButton).toBeDisabled();

    fireEvent.click(previousMonthButton);
    expect(window.location.search).toBe("?month=2025-12");
    expect(
      container.querySelector('button[data-date="2025-12-31"]'),
    ).toBeInTheDocument();
    expect(screen.queryByAltText("新年配信")).not.toBeInTheDocument();
    expect(nextMonthButton).toBeEnabled();

    fireEvent.click(nextMonthButton);
    expect(window.location.search).toBe("?month=2026-01");
    expect(
      container.querySelector('button[data-date="2026-01-02"]'),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "activityFilterLabel" }),
    );
    fireEvent.click(
      await screen.findByRole("checkbox", {
        name: "activityFilterArchives",
        hidden: true,
      }),
    );
    expect(screen.queryByAltText("新年配信")).not.toBeInTheDocument();
  });

  it("defaults to today and shows future streams with their scheduled JST time", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T03:00:00.000Z"));

    const futureArchive = {
      sequence: 2,
      topic: "ライブ",
      title: "配信予定ライブ",
      video_id: "upcoming-video",
      channel_id: "channel-1",
      video_url: "https://www.youtube.com/watch?v=upcoming-video",
      video_duration: "",
      description: "",
      published_at: "2026-02-01T12:00:00.000Z",
      stream_started_at: "2026-02-01T12:00:00.000Z",
      timestamp_comment: "",
      member_only: false,
      participantEntries: [],
    };

    try {
      const { container } = render(
        <MantineProvider>
          <ArchiveMonthlyCalendar
            days={
              new Map([
                [
                  "2026-02-01",
                  {
                    dateKey: "2026-02-01",
                    streamCount: 1,
                    totalDurationSeconds: 0,
                    items: [futureArchive],
                  },
                ],
              ])
            }
            archives={[futureArchive]}
            latestMonth="2026-02"
            locale="ja"
            songs={[]}
            channels={[]}
            labels={{
              title: "月間カレンダー",
              subtitle: "日ごとの配信",
              monthLabel: "表示月",
              previousMonth: "前月を表示",
              nextMonth: "次月を表示",
              scheduledTime: (time) => `配信予定 ${time}`,
              empty: "データなし",
              includeExternalChannels: "他のチャンネルも含む",
              showAllInCells: "すべて表示",
            }}
          />
        </MantineProvider>,
      );

      expect(
        container.querySelector('button[data-date="2026-01-15"]'),
      ).toHaveAttribute("aria-pressed", "true");
      expect(screen.queryByAltText("配信予定ライブ")).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "次月を表示" }));

      expect(screen.getByAltText("配信予定ライブ")).toBeInTheDocument();
      expect(
        screen.getByTestId("activity-calendar-scheduled-time"),
      ).toHaveTextContent("配信予定 21:00");
    } finally {
      vi.useRealTimers();
    }
  });

  it("shows future events and milestones without archives and extends month navigation", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-01-15T03:00:00.000Z"));
    scheduledItems.events = [
      {
        start_at: "2026-01-31T15:00:00.000Z",
        end_at: "",
        content: "翌月のイベント",
        place: "",
        note: "",
        url: "",
      },
    ];
    scheduledItems.milestones = [
      { date: "2026-01-20T00:00:00.000Z", content: "当月の予定" },
      { date: "2026-02-02T00:00:00.000Z", content: "翌月の予定" },
    ];
    const { container } = render(
      <MantineProvider>
        <ArchiveMonthlyCalendar
          days={new Map()}
          archives={[]}
          latestMonth={null}
          locale="ja"
          songs={[]}
          channels={[]}
          labels={{
            title: "月間カレンダー",
            subtitle: "日ごとの配信",
            monthLabel: "表示月",
            previousMonth: "前月を表示",
            nextMonth: "次月を表示",
            scheduledTime: (time) => `配信予定 ${time}`,
            empty: "データなし",
            includeExternalChannels: "他のチャンネルも含む",
            showAllInCells: "すべて表示",
          }}
        />
      </MantineProvider>,
    );
    expect(screen.getByText("当月の予定")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "次月を表示" }));
    expect(screen.getByText("翌月のイベント")).toBeInTheDocument();
    expect(screen.getByText("翌月の予定")).toBeInTheDocument();
    expect(screen.queryByText("当月の予定")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "次月を表示" })).toBeDisabled();
    expect(
      container.querySelector('button[data-date="2026-02-01"]'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText("翌月の予定"));
    expect(
      await screen.findByTestId("activity-detail-content"),
    ).toHaveTextContent("翌月の予定");
    fireEvent.click(document.querySelector(".mantine-Drawer-overlay")!);
    await waitFor(() =>
      expect(
        screen.queryByTestId("activity-detail-content"),
      ).not.toBeInTheDocument(),
    );
  });

  it("restores the URL month and preserves other parameters, locale and hash on changes", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-01-15T03:00:00.000Z"));
    window.history.replaceState(
      null,
      "",
      "/en/stream-archives?month=2025-12&other=keep#calendar",
    );
    const { container, unmount } = renderCalendar();
    expect(
      container.querySelector('button[data-date="2025-12-01"]'),
    ).toBeInTheDocument();
    const initialHistoryLength = window.history.length;

    fireEvent.click(screen.getByRole("button", { name: "次月を表示" }));
    expect(window.location.pathname).toBe("/en/stream-archives");
    expect(window.location.search).toBe("?month=2026-01&other=keep");
    expect(window.location.hash).toBe("#calendar");
    expect(window.history.length).toBe(initialHistoryLength);

    unmount();
    const restored = renderCalendar();
    expect(
      restored.container.querySelector('button[data-date="2026-01-15"]'),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("writes the selected month from the month picker to the URL", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-01-15T03:00:00.000Z"));
    const { container } = renderCalendar();

    fireEvent.click(screen.getByLabelText("表示月"));
    fireEvent.click(
      await screen.findByRole("button", { name: "2月", exact: true }),
    );

    expect(window.location.search).toBe("?month=2026-02");
    expect(
      container.querySelector('button[data-date="2026-02-01"]'),
    ).toBeInTheDocument();
  });

  it.each(["2026-13", "2026-00", "2018-10", "2026-2", "invalid", ""])(
    "falls back to today for an invalid month parameter: %s",
    (month) => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2026-01-15T03:00:00.000Z"));
      window.history.replaceState(null, "", `/stream-archives?month=${month}`);
      const { container } = renderCalendar();

      expect(
        container.querySelector('button[data-date="2026-01-15"]'),
      ).toHaveAttribute("aria-pressed", "true");
    },
  );

  it("restores the month on browser history navigation and resets to today without a parameter", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-01-15T03:00:00.000Z"));
    const { container } = renderCalendar();

    act(() => {
      window.history.replaceState(null, "", "/stream-archives?month=2025-12");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(
      container.querySelector('button[data-date="2025-12-01"]'),
    ).toBeInTheDocument();

    act(() => {
      window.history.replaceState(null, "", "/stream-archives");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(
      container.querySelector('button[data-date="2026-01-15"]'),
    ).toHaveAttribute("aria-pressed", "true");
    expect(window.location.search).toBe("");
  });

  describe("busy days", () => {
    const busyArchives = Array.from({ length: 5 }, (_, index) => ({
      sequence: index + 1,
      topic: "雑談",
      title: `混雑日の配信${index + 1}`,
      video_id: `busy-video-${index + 1}`,
      channel_id: "channel-1",
      video_url: `https://www.youtube.com/watch?v=busy-video-${index + 1}`,
      video_duration: "PT1H",
      description: "",
      published_at: `2026-01-10T0${index}:00:00.000Z`,
      stream_started_at: `2026-01-10T0${index}:00:00.000Z`,
      timestamp_comment: "",
      member_only: false,
      participantEntries: [],
    }));
    const renderBusyCalendar = () =>
      render(
        <MantineProvider>
          <ArchiveMonthlyCalendar
            days={
              new Map([
                [
                  "2026-01-10",
                  {
                    dateKey: "2026-01-10",
                    streamCount: busyArchives.length,
                    totalDurationSeconds: 0,
                    items: busyArchives,
                  },
                ],
              ])
            }
            archives={busyArchives}
            latestMonth="2026-01"
            locale="ja"
            songs={[]}
            channels={[]}
            labels={{
              title: "月間カレンダー",
              subtitle: "日ごとの配信",
              monthLabel: "表示月",
              previousMonth: "前月を表示",
              nextMonth: "次月を表示",
              scheduledTime: (time) => `配信予定 ${time}`,
              empty: "データなし",
              includeExternalChannels: "他のチャンネルも含む",
              showAllInCells: "すべて表示",
            }}
          />
        </MantineProvider>,
      );

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2026-01-15T03:00:00.000Z"));
    });

    it("opens every activity of the day in a drawer and returns from details", async () => {
      const { container } = renderBusyCalendar();
      const cell = container.querySelector(
        '[data-date-cell="2026-01-10"]',
      ) as HTMLElement;
      expect(
        within(cell).getAllByTestId("activity-calendar-thumbnail"),
      ).toHaveLength(2);

      fireEvent.click(within(cell).getByTestId("activity-calendar-more"));
      const dayList = await screen.findByTestId("activity-day-list");
      for (const archive of busyArchives) {
        expect(within(dayList).getByText(archive.title)).toBeInTheDocument();
      }

      fireEvent.click(within(dayList).getByText("混雑日の配信5"));
      expect(
        await screen.findByTestId("activity-detail-content"),
      ).toHaveAttribute(
        "data-activity-id",
        "archive-busy-video-5-2026-01-10T04:00:00.000Z",
      );

      fireEvent.click(screen.getByTestId("activity-day-list-back"));
      expect(await screen.findByTestId("activity-day-list")).toHaveAttribute(
        "data-date",
        "2026-01-10",
      );
      expect(
        screen.queryByTestId("activity-detail-content"),
      ).not.toBeInTheDocument();
    });

    it("opens the day list when the date cell is clicked", async () => {
      const { container } = renderBusyCalendar();
      fireEvent.click(
        container.querySelector('button[data-date="2026-01-10"]')!,
      );
      const dayList = await screen.findByTestId("activity-day-list");
      expect(within(dayList).getByText("混雑日の配信1")).toBeInTheDocument();
    });

    it("shows every activity inside the cell when the switch is on", () => {
      const { container } = renderBusyCalendar();
      fireEvent.click(screen.getByRole("switch", { name: "すべて表示" }));
      const cell = container.querySelector(
        '[data-date-cell="2026-01-10"]',
      ) as HTMLElement;
      const thumbnails = within(cell).getAllByTestId(
        "activity-calendar-thumbnail",
      );
      expect(thumbnails).toHaveLength(busyArchives.length);
      for (const thumbnail of thumbnails) {
        expect(thumbnail.className).not.toContain("hidden");
      }
      expect(
        within(cell).queryByTestId("activity-calendar-more"),
      ).not.toBeInTheDocument();
    });
  });
});
