import { AnniversaryItem } from "../types/anniversaryItem";
import { EventItem } from "../types/eventItem";
import { Song } from "../types/song";
import {
  compareActivityImportanceDesc,
  getHigherActivityImportance,
  normalizeActivityImportance,
} from "./activityImportance";
import type { ActivityImportance } from "../types/activityImportance";

const dayInMs = 24 * 60 * 60 * 1000;
const hourInMs = 60 * 60 * 1000;

export const jstOffsetMs = 9 * hourInMs;

export type MilestoneHighlightItem = {
  date: string;
  content: string;
  note?: string;
  url?: string;
  place?: string;
  place_url?: string;
  is_external?: boolean;
  song?: Song;
  importance?: ActivityImportance;
};

export type TimelineMilestoneHighlight = {
  date: Date;
  text: string;
  note: string;
  url: string;
  place: string;
  place_url: string;
  is_external: boolean;
  song?: Song;
  importance: ActivityImportance;
};

export const parseToJstDayStart = (input: string) => {
  const dateOnlyMatch = input.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const utcMs = Date.UTC(year, month - 1, day, 0, 0, 0) - jstOffsetMs;
    return new Date(utcMs);
  }

  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const jst = new Date(parsed.getTime() + jstOffsetMs);
  const year = jst.getUTCFullYear();
  const month = jst.getUTCMonth();
  const day = jst.getUTCDate();
  const utcMs = Date.UTC(year, month, day, 0, 0, 0) - jstOffsetMs;
  return new Date(utcMs);
};

export const parseToTargetDateTime = (input: string) => {
  const dateOnlyMatch = input.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const utcMs = Date.UTC(year, month - 1, day, 0, 0, 0) - jstOffsetMs;
    return new Date(utcMs);
  }

  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
};

export const getDaysUntil = (nextDateAt: string, nowMsArg?: number) => {
  const target = parseToJstDayStart(nextDateAt);
  if (!target) {
    return null;
  }

  const nowMs = typeof nowMsArg === "number" ? nowMsArg : Date.now();
  const jstNowMs = nowMs + jstOffsetMs;
  const jstNow = new Date(jstNowMs);
  const year = jstNow.getUTCFullYear();
  const month = jstNow.getUTCMonth();
  const day = jstNow.getUTCDate();
  const todayStartUtcMs = Date.UTC(year, month, day, 0, 0, 0) - jstOffsetMs;
  const diffDays = Math.ceil((target.getTime() - todayStartUtcMs) / dayInMs);
  return Math.max(0, diffDays);
};

export const computeNextIsoForAnniversary = (
  item: AnniversaryItem,
  nowMsArg?: number,
) => {
  const nowMs = typeof nowMsArg === "number" ? nowMsArg : Date.now();
  const nowJst = new Date(nowMs + jstOffsetMs);
  const nowYear = nowJst.getUTCFullYear();
  const nowMonth = nowJst.getUTCMonth();
  const nowDay = nowJst.getUTCDate();

  const firstIso = item.first_date_at || "";
  if (firstIso) {
    const parsed = new Date(firstIso);
    if (!Number.isNaN(parsed.getTime())) {
      const jst = new Date(parsed.getTime() + jstOffsetMs);
      const month = jst.getUTCMonth();
      const day = jst.getUTCDate();
      const candidateUtc = Date.UTC(nowYear, month, day, 0, 0, 0) - jstOffsetMs;
      const isToday = month === nowMonth && day === nowDay;
      if (isToday || candidateUtc > nowMs) {
        return new Date(candidateUtc).toISOString();
      }

      const nextUtc = Date.UTC(nowYear + 1, month, day, 0, 0, 0) - jstOffsetMs;
      return new Date(nextUtc).toISOString();
    }
  }

  const mdMatch = (item.date || "").match(/^(\d{2})\/(\d{2})$/);
  if (mdMatch) {
    const month = Number(mdMatch[1]) - 1;
    const day = Number(mdMatch[2]);
    const candidateUtc = Date.UTC(nowYear, month, day, 0, 0, 0) - jstOffsetMs;
    const isToday = month === nowMonth && day === nowDay;
    if (isToday || candidateUtc > nowMs) {
      return new Date(candidateUtc).toISOString();
    }

    const nextUtc = Date.UTC(nowYear + 1, month, day, 0, 0, 0) - jstOffsetMs;
    return new Date(nextUtc).toISOString();
  }

  return "";
};

export const isAnniversaryToday = (
  item: AnniversaryItem,
  nowMsArg?: number,
) => {
  const nowMs = typeof nowMsArg === "number" ? nowMsArg : Date.now();
  const target = parseToJstDayStart(computeNextIsoForAnniversary(item, nowMs));
  if (!target) {
    return false;
  }

  const targetJst = new Date(target.getTime() + jstOffsetMs);
  const nowJst = new Date(nowMs + jstOffsetMs);
  return (
    targetJst.getUTCMonth() === nowJst.getUTCMonth() &&
    targetJst.getUTCDate() === nowJst.getUTCDate()
  );
};

export const getFeaturedAnniversaries = (
  items: AnniversaryItem[],
  maxDays: number = 35,
  nowMsArg?: number,
) => {
  const nowMs = typeof nowMsArg === "number" ? nowMsArg : Date.now();
  const sortedItems = [...items].sort((a, b) => {
    const aNextIso = computeNextIsoForAnniversary(a, nowMs);
    const bNextIso = computeNextIsoForAnniversary(b, nowMs);
    const aDays = aNextIso ? getDaysUntil(aNextIso, nowMs) : null;
    const bDays = bNextIso ? getDaysUntil(bNextIso, nowMs) : null;
    const aKey = aDays === null ? Number.MAX_SAFE_INTEGER : aDays;
    const bKey = bDays === null ? Number.MAX_SAFE_INTEGER : bDays;

    if (aKey !== bKey) {
      return aKey - bKey;
    }

    const aTime = aNextIso
      ? new Date(aNextIso).getTime()
      : Number.MAX_SAFE_INTEGER;
    const bTime = bNextIso
      ? new Date(bNextIso).getTime()
      : Number.MAX_SAFE_INTEGER;
    return aTime - bTime;
  });

  return sortedItems.filter((item) => {
    const nextIso = computeNextIsoForAnniversary(item, nowMs);
    const days = nextIso ? getDaysUntil(nextIso, nowMs) : null;
    return days !== null && days >= 0 && days <= maxDays;
  });
};

const getYearFromDate = (dateStr?: string | null) => {
  if (!dateStr) {
    return null;
  }

  const dateOnlyMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    return Number(dateOnlyMatch[1]);
  }

  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const jst = new Date(parsed.getTime() + jstOffsetMs);
  return jst.getUTCFullYear();
};

export const getAnniversaryNumberForYear = (
  item: AnniversaryItem,
  occurrenceYear: number,
) => {
  const firstYear = getYearFromDate(item.first_date_at);
  if (!firstYear) {
    return null;
  }

  const anniversaryNumber = occurrenceYear - firstYear;
  return Number.isFinite(anniversaryNumber) ? anniversaryNumber : null;
};

export const formatAnniversaryNameForYear = (
  item: AnniversaryItem,
  locale: string,
  occurrenceYear: number,
) => {
  const template = item.name || "";
  if (!template) {
    return "";
  }

  let result = template.replace(/\{year\}/g, String(occurrenceYear));

  if (!result.includes("{n}")) {
    return result;
  }

  const anniversaryNumber = getAnniversaryNumberForYear(item, occurrenceYear);
  if (anniversaryNumber === null || anniversaryNumber <= 0) {
    return result;
  }

  const isEnLocale = locale.toLowerCase().startsWith("en");
  const ordinal = (value: number) => {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return `${value}st`;
    if (mod10 === 2 && mod100 !== 12) return `${value}nd`;
    if (mod10 === 3 && mod100 !== 13) return `${value}rd`;
    return `${value}th`;
  };

  return result.replace(
    /\{n\}/g,
    isEnLocale ? ordinal(anniversaryNumber) : String(anniversaryNumber),
  );
};

export const formatAnniversaryName = (
  item: AnniversaryItem,
  locale: string,
  nowMsArg?: number,
) => {
  const nextIso = computeNextIsoForAnniversary(item, nowMsArg);
  if (!nextIso) {
    return item.name || "";
  }

  const nextJst = new Date(new Date(nextIso).getTime() + jstOffsetMs);
  const occurrenceYear = nextJst.getUTCFullYear();
  return formatAnniversaryNameForYear(item, locale, occurrenceYear);
};

export const toJstMonthDayKey = (date: Date) => {
  const jstDate = new Date(date.getTime() + jstOffsetMs);
  const month = String(jstDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(jstDate.getUTCDate()).padStart(2, "0");
  return `${month}-${day}`;
};

export const toJstDateKey = (date: Date) => {
  const jstDate = new Date(date.getTime() + jstOffsetMs);
  const year = jstDate.getUTCFullYear();
  const month = String(jstDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(jstDate.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const toDateKey = toJstDateKey;

export const buildTimelineMilestones = (
  songs: Song[],
  externalMilestones: MilestoneHighlightItem[],
) => {
  const songMilestones = songs
    .filter(
      (song) =>
        song.milestones && song.milestones.length > 0 && song.broadcast_at,
    )
    .flatMap((song) =>
      (song.milestones || []).map((milestone) => ({
        date: new Date(song.broadcast_at),
        text: milestone.trim(),
        note: "",
        url: "",
        place: "",
        place_url: "",
        is_external: false,
        song: song,
        importance: "normal" as const,
      })),
    );

  const dedupedSongMilestones = Array.from(
    songMilestones
      .reduce((map, milestone) => {
        const existing = map.get(milestone.text);
        if (!existing || milestone.date.getTime() < existing.date.getTime()) {
          map.set(milestone.text, milestone);
        }
        return map;
      }, new Map<string, TimelineMilestoneHighlight>())
      .values(),
  );

  const apiMilestones: TimelineMilestoneHighlight[] = (
    externalMilestones || []
  ).flatMap((milestone) => {
    const date = milestone.date ? new Date(milestone.date) : null;
    const text = milestone.content?.trim() || "";
    if (!date || Number.isNaN(date.getTime()) || !text) {
      return [];
    }

    return [
      {
        date,
        text,
        note: milestone.note || "",
        url: milestone.url || "",
        place: milestone.place || "",
        place_url: milestone.place_url || "",
        is_external: true,
        song: milestone.song,
        importance: normalizeActivityImportance(milestone.importance),
      },
    ];
  });

  const songByText = new Map(
    dedupedSongMilestones.map(
      (milestone) => [milestone.text, milestone] as const,
    ),
  );
  const apiByText = apiMilestones.reduce((map, milestone) => {
    const list = map.get(milestone.text);
    if (list) {
      list.push(milestone);
    } else {
      map.set(milestone.text, [milestone]);
    }
    return map;
  }, new Map<string, TimelineMilestoneHighlight[]>());

  const mergedCrossSourceMilestones: TimelineMilestoneHighlight[] = [];

  for (const songMilestone of dedupedSongMilestones) {
    const apiGroup = apiByText.get(songMilestone.text);
    if (!apiGroup || apiGroup.length === 0) {
      mergedCrossSourceMilestones.push(songMilestone);
      continue;
    }

    const oldestApi = apiGroup.reduce((oldest, current) =>
      current.date.getTime() < oldest.date.getTime() ? current : oldest,
    );
    const mergedDate =
      oldestApi.date.getTime() < songMilestone.date.getTime()
        ? oldestApi.date
        : songMilestone.date;
    const mergedNote =
      songMilestone.note ||
      apiGroup.find((milestone) => Boolean(milestone.note))?.note ||
      "";
    const mergedUrl =
      apiGroup.find((milestone) => Boolean(milestone.url))?.url || "";
    const mergedPlace =
      apiGroup.find((milestone) => Boolean(milestone.place))?.place || "";
    const mergedPlaceUrl =
      apiGroup.find((milestone) => Boolean(milestone.place_url))?.place_url ||
      "";
    const mergedImportance = apiGroup.reduce(
      (importance, milestone) =>
        getHigherActivityImportance(importance, milestone.importance),
      songMilestone.importance,
    );

    mergedCrossSourceMilestones.push({
      ...songMilestone,
      date: mergedDate,
      note: mergedNote,
      url: mergedUrl,
      place: mergedPlace,
      place_url: mergedPlaceUrl,
      is_external: songMilestone.is_external || apiGroup.length > 0,
      importance: mergedImportance,
    });
  }

  const allMilestones: TimelineMilestoneHighlight[] = [
    ...mergedCrossSourceMilestones,
    ...apiMilestones.filter((milestone) => !songByText.has(milestone.text)),
  ].sort((a, b) => {
    const dateDiff = a.date.getTime() - b.date.getTime();
    if (dateDiff === 0 || toDateKey(a.date) === toDateKey(b.date)) {
      const importanceDiff = compareActivityImportanceDesc(
        a.importance,
        b.importance,
      );
      if (importanceDiff !== 0) {
        return importanceDiff;
      }
    }
    return dateDiff;
  });

  const uniqueMilestones = new Map<string, TimelineMilestoneHighlight>();
  for (const milestone of allMilestones) {
    const key = `${toDateKey(milestone.date)}::${milestone.text}`;
    const previous = uniqueMilestones.get(key);
    if (!previous) {
      uniqueMilestones.set(key, milestone);
      continue;
    }

    uniqueMilestones.set(key, {
      ...previous,
      note: previous.note || milestone.note,
      url: previous.url || milestone.url,
      place: previous.place || milestone.place,
      place_url: previous.place_url || milestone.place_url,
      is_external: previous.is_external || milestone.is_external,
      song: previous.song || milestone.song,
      importance: getHigherActivityImportance(
        previous.importance,
        milestone.importance,
      ),
    });
  }

  return Array.from(uniqueMilestones.values()).sort((a, b) => {
    const dateDiff = a.date.getTime() - b.date.getTime();
    if (dateDiff === 0 || toDateKey(a.date) === toDateKey(b.date)) {
      const importanceDiff = compareActivityImportanceDesc(
        a.importance,
        b.importance,
      );
      if (importanceDiff !== 0) {
        return importanceDiff;
      }
    }
    return dateDiff;
  });
};

export const getTodayMilestones = <T extends MilestoneHighlightItem>(
  items: T[],
  nowArg?: Date,
) => {
  const todayKey = toJstMonthDayKey(nowArg ?? new Date());
  return items.filter((item) => {
    if (!item.date) {
      return false;
    }

    const parsed = new Date(item.date);
    if (Number.isNaN(parsed.getTime())) {
      return false;
    }

    return toJstMonthDayKey(parsed) === todayKey;
  });
};

export const buildMilestoneSearchHref = (text: string) => {
  return `/search?q=${encodeURIComponent(`milestone:${text}`)}`;
};

export const getTodayTimelineMilestones = (
  songs: Song[],
  externalMilestones: MilestoneHighlightItem[],
  nowArg?: Date,
) => {
  return buildTimelineMilestones(songs, externalMilestones).filter(
    (milestone) =>
      toJstMonthDayKey(milestone.date) ===
      toJstMonthDayKey(nowArg ?? new Date()),
  );
};

const resolveEventStart = (item: EventItem) =>
  parseToJstDayStart(item.start_at);

const resolveEventEnd = (item: EventItem) =>
  parseToJstDayStart(item.end_at || item.start_at);

const getTodayJstDayStart = (nowMsArg?: number) => {
  const nowMs = typeof nowMsArg === "number" ? nowMsArg : Date.now();
  const jstNowMs = nowMs + jstOffsetMs;
  const jstNow = new Date(jstNowMs);
  const year = jstNow.getUTCFullYear();
  const month = jstNow.getUTCMonth();
  const day = jstNow.getUTCDate();
  return new Date(Date.UTC(year, month, day, 0, 0, 0) - jstOffsetMs);
};

export const isEventActive = (item: EventItem, nowMsArg?: number) => {
  const start = resolveEventStart(item);
  const end = resolveEventEnd(item);
  const today = getTodayJstDayStart(nowMsArg);

  if (!start || !end) {
    return false;
  }

  return start.getTime() <= today.getTime() && today.getTime() <= end.getTime();
};

export const getFeaturedEvents = (
  items: EventItem[],
  limit: number = 3,
  nowMsArg?: number,
) => {
  const today = getTodayJstDayStart(nowMsArg).getTime();

  return items
    .flatMap((item) => {
      const start = resolveEventStart(item);
      const end = resolveEventEnd(item);
      if (!start || !end || !item.content) {
        return [];
      }

      const startMs = start.getTime();
      const endMs = end.getTime();
      const active = startMs <= today && today <= endMs;
      const upcoming = startMs > today;

      if (!active && !upcoming) {
        return [];
      }

      return [
        {
          ...item,
          start_at: start.toISOString(),
          end_at: end.toISOString(),
          is_active: active,
        },
      ];
    })
    .sort((a, b) => {
      if (a.is_active !== b.is_active) {
        return a.is_active ? -1 : 1;
      }

      if (a.is_active && b.is_active) {
        const endDiff =
          new Date(a.end_at).getTime() - new Date(b.end_at).getTime();
        if (endDiff !== 0) {
          return endDiff;
        }
      }

      const aStartDay = toJstDateKey(new Date(a.start_at));
      const bStartDay = toJstDateKey(new Date(b.start_at));
      if (aStartDay === bStartDay) {
        const importanceDiff = compareActivityImportanceDesc(
          a.importance,
          b.importance,
        );
        if (importanceDiff !== 0) {
          return importanceDiff;
        }
      }

      const startDiff =
        new Date(a.start_at).getTime() - new Date(b.start_at).getTime();
      if (startDiff !== 0) {
        return startDiff;
      }

      return a.content.localeCompare(b.content);
    })
    .slice(0, limit);
};
