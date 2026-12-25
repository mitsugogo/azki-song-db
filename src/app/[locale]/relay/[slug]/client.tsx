"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Badge, Breadcrumbs, Button } from "@mantine/core";
import { HiChevronRight } from "react-icons/hi";
import { useLocale, useTranslations } from "next-intl";
import YouTube, { YouTubeEvent } from "react-youtube";
import type { Options } from "youtube-player/dist/types";
import { Link } from "@/i18n/navigation";
import { breadcrumbClasses, pageClasses } from "@/app/theme";
import { useOptionalGlobalPlayer } from "@/app/hook/useGlobalPlayer";
import useYoutubeVideoInfo from "@/app/hook/useYoutubeVideoInfo";
import type { RelayEvent, RelaySlot } from "@/app/types/relay";
import {
  findCurrentEntryIndex,
  findNextPlayableIndex,
  findPreviousPlayableIndex,
  formatRelayTime,
  getSkippedSlots,
  getSlotStartSeconds,
  isPlayableSlot,
  resolveSlotEndSeconds,
  toRelayVideoTiming,
} from "@/app/lib/relays/relayPlayback";

type YouTubeTarget = {
  loadVideoById: (args: { videoId: string; startSeconds?: number }) => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  playVideo: () => void;
};

const YT_ENDED = 0;

function formatClock(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tokyo",
  }).format(new Date(iso));
}

export default function RelayPlayerClient({ event }: { event: RelayEvent }) {
  const t = useTranslations("Relay");
  const locale = useLocale();
  const slots = event.slots;

  const firstPlayable = useMemo(
    () => findNextPlayableIndex(slots, -1),
    [slots],
  );
  const [slotIndex, setSlotIndex] = useState(firstPlayable);
  const [currentTime, setCurrentTime] = useState(0);
  const [skipped, setSkipped] = useState<RelaySlot[]>([]);
  const [finished, setFinished] = useState(false);
  const [initialVideo] = useState(() => {
    const slot = slots[firstPlayable];
    return slot
      ? { videoId: slot.videoId, start: getSlotStartSeconds(slot) }
      : null;
  });

  const playerRef = useRef<YouTubeTarget | null>(null);
  const slotIndexRef = useRef(slotIndex);
  const advancingRef = useRef(false);
  slotIndexRef.current = slotIndex;

  // 共有プレイヤーと二重に鳴らないよう、リレー再生中は止めておく。
  const globalPlayer = useOptionalGlobalPlayer();
  const stopGlobalPlayer = globalPlayer?.setIsPlaying;
  const clearGlobalSong = globalPlayer?.setCurrentSong;
  useEffect(() => {
    stopGlobalPlayer?.(false);
    clearGlobalSong?.(null);
  }, [stopGlobalPlayer, clearGlobalSong]);

  const slot = slots[slotIndex];
  const nextIndex = findNextPlayableIndex(slots, slotIndex);
  const nextSlot = nextIndex >= 0 ? slots[nextIndex] : undefined;
  const { videoInfo: currentInfo } = useYoutubeVideoInfo(slot?.videoId);
  const { videoInfo: nextInfo } = useYoutubeVideoInfo(nextSlot?.videoId);

  const endSeconds = useMemo(() => {
    if (!slot || !nextSlot) return null;
    return resolveSlotEndSeconds({
      current: toRelayVideoTiming(currentInfo),
      next: toRelayVideoTiming(nextInfo),
      nextStartSeconds: getSlotStartSeconds(nextSlot),
      currentStartSeconds: getSlotStartSeconds(slot),
    });
  }, [slot, nextSlot, currentInfo, nextInfo]);
  const endSecondsRef = useRef(endSeconds);
  endSecondsRef.current = endSeconds;

  const goToSlot = useCallback(
    (index: number, options: { seconds?: number; auto?: boolean } = {}) => {
      const target = slots[index];
      if (!isPlayableSlot(target)) return;
      setSkipped(
        options.auto ? getSkippedSlots(slots, slotIndexRef.current, index) : [],
      );
      setFinished(false);
      setSlotIndex(index);
      slotIndexRef.current = index;
      setCurrentTime(options.seconds ?? getSlotStartSeconds(target));
      playerRef.current?.loadVideoById({
        videoId: target.videoId,
        startSeconds: options.seconds ?? getSlotStartSeconds(target),
      });
    },
    [slots],
  );

  const advance = useCallback(() => {
    if (advancingRef.current) return;
    const next = findNextPlayableIndex(slots, slotIndexRef.current);
    if (next < 0) {
      setFinished(true);
      return;
    }
    advancingRef.current = true;
    goToSlot(next, { auto: true });
    window.setTimeout(() => {
      advancingRef.current = false;
    }, 1500);
  }, [slots, goToSlot]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const player = playerRef.current;
      if (!player || typeof player.getCurrentTime !== "function") return;
      const time = player.getCurrentTime();
      if (!Number.isFinite(time)) return;
      setCurrentTime(time);
      const end = endSecondsRef.current;
      if (end !== null && time >= end) advance();
    }, 500);
    return () => window.clearInterval(timer);
  }, [advance]);

  const handleReady = useCallback((e: YouTubeEvent) => {
    playerRef.current = e.target as unknown as YouTubeTarget;
  }, []);

  const handleStateChange = useCallback(
    (e: YouTubeEvent<number>) => {
      if (e.data === YT_ENDED) advance();
    },
    [advance],
  );

  const playerOptions: Options = useMemo(
    () =>
      ({
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 1,
          playsinline: 1,
          rel: 0,
          start: initialVideo?.start,
          hl: locale,
        },
      }) as Options,
    [initialVideo, locale],
  );

  const songCount = useMemo(
    () =>
      slots.reduce(
        (sum, item) =>
          sum + item.entries.filter((entry) => entry.kind === "song").length,
        0,
      ),
    [slots],
  );
  const currentEntryIndex = slot
    ? findCurrentEntryIndex(slot.entries, currentTime)
    : -1;
  const currentEntry = slot?.entries[currentEntryIndex];
  const previousIndex = findPreviousPlayableIndex(slots, slotIndex);

  return (
    <div className={pageClasses.shell}>
      <Breadcrumbs
        className={breadcrumbClasses.root}
        separator={<HiChevronRight className={breadcrumbClasses.separator} />}
      >
        <Link href="/" className={breadcrumbClasses.link}>
          HOME
        </Link>
        <span className={breadcrumbClasses.link}>{t("breadcrumb")}</span>
        <Link href={`/relay/${event.slug}`} className={breadcrumbClasses.link}>
          {event.title}
        </Link>
      </Breadcrumbs>

      <h1 className={pageClasses.heading}>{event.title}</h1>
      <p className={pageClasses.description}>
        {t("summary", { slots: slots.length, songs: songCount })}
      </p>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
        <div className="min-w-0">
          <div className="aspect-video overflow-hidden rounded-xl bg-black">
            {initialVideo ? (
              <YouTube
                videoId={initialVideo.videoId}
                className="h-full w-full"
                iframeClassName="h-full w-full"
                opts={playerOptions}
                onReady={handleReady}
                onStateChange={handleStateChange}
              />
            ) : null}
          </div>

          {slot ? (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="min-w-0 grow">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  #{slot.order} {formatClock(slot.scheduledAt, locale)}
                </p>
                <p className="truncate text-lg font-bold text-gray-900 dark:text-gray-100">
                  {slot.member}
                </p>
                <p className="truncate text-sm text-gray-600 dark:text-gray-300">
                  {currentEntry?.title ?? "\u00a0"}
                </p>
              </div>
              <Badge
                variant="light"
                color={endSeconds === null ? "gray" : "pink"}
              >
                {endSeconds === null
                  ? t("handoffAtEnd")
                  : t("handoffAt", { time: formatRelayTime(endSeconds) })}
              </Badge>
              <Button.Group>
                <Button
                  variant="default"
                  disabled={previousIndex < 0}
                  onClick={() => goToSlot(previousIndex)}
                >
                  {t("previous")}
                </Button>
                <Button
                  variant="default"
                  disabled={nextIndex < 0}
                  onClick={() => goToSlot(nextIndex, { auto: true })}
                >
                  {t("next")}
                </Button>
              </Button.Group>
            </div>
          ) : null}

          {skipped.length > 0 ? (
            <Alert
              className="mt-3"
              variant="light"
              color="gray"
              withCloseButton
              onClose={() => setSkipped([])}
            >
              {t("skipped", {
                members: skipped.map((item) => item.member).join("、"),
              })}
            </Alert>
          ) : null}

          {finished ? (
            <Alert className="mt-3" variant="light" color="pink">
              <div className="flex flex-wrap items-center gap-3">
                <span>{t("finished")}</span>
                <Button
                  size="xs"
                  variant="light"
                  onClick={() => goToSlot(firstPlayable)}
                >
                  {t("restart")}
                </Button>
              </div>
            </Alert>
          ) : null}
        </div>

        <ol
          aria-label={t("timeline")}
          className="max-h-[70vh] overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700"
        >
          {slots.map((item, index) => {
            const playable = isPlayableSlot(item);
            const isCurrent = index === slotIndex;
            const songs = item.entries.filter((entry) => entry.kind === "song");
            return (
              <li
                key={item.order}
                className="border-b border-gray-100 last:border-b-0 dark:border-gray-800"
              >
                <button
                  type="button"
                  disabled={!playable}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => goToSlot(index)}
                  className={`flex w-full items-center gap-3 px-3 py-2 text-left transition ${
                    isCurrent
                      ? "bg-primary/8 dark:bg-pink-300/12"
                      : "hover:bg-gray-50 dark:hover:bg-gray-800/60"
                  } disabled:cursor-default disabled:opacity-60`}
                >
                  <span className="w-12 shrink-0 text-xs tabular-nums text-gray-500 dark:text-gray-400">
                    {formatClock(item.scheduledAt, locale)}
                  </span>
                  <span className="min-w-0 grow truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                    {item.member}
                  </span>
                  {playable ? (
                    <span className="shrink-0 text-xs text-gray-500 dark:text-gray-400">
                      {t("songs", { count: songs.length })}
                    </span>
                  ) : (
                    <Badge size="xs" variant="outline" color="gray">
                      {t("unarchived")}
                    </Badge>
                  )}
                </button>
                {isCurrent ? (
                  <ul className="pb-2">
                    {item.entries.map((entry, entryIndex) => (
                      <li key={`${entry.time}-${entry.title}`}>
                        <button
                          type="button"
                          onClick={() => {
                            playerRef.current?.seekTo(entry.time, true);
                            setCurrentTime(entry.time);
                          }}
                          className={`flex w-full gap-3 px-3 py-1 pl-6 text-left text-xs ${
                            entryIndex === currentEntryIndex
                              ? "font-bold text-primary dark:text-pink-200"
                              : entry.kind === "talk"
                                ? "text-gray-400"
                                : "text-gray-700 dark:text-gray-300"
                          }`}
                        >
                          <span className="w-10 shrink-0 tabular-nums">
                            {formatRelayTime(entry.time)}
                          </span>
                          <span className="min-w-0 truncate">
                            {entry.title}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
