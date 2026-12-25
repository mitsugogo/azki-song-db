"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Badge, Breadcrumbs, Button } from "@mantine/core";
import { HiChevronRight } from "react-icons/hi";
import { useLocale, useTranslations } from "next-intl";
import YouTube, { YouTubeEvent } from "react-youtube";
import type { Options } from "youtube-player/dist/types";
import { Link } from "@/i18n/navigation";
import { breadcrumbClasses, pageClasses } from "@/app/theme";
import PlayerControlsBar from "@/app/components/PlayerControlsBar";
import NowPlayingSongInfo from "@/app/components/NowPlayingSongInfo";
import useControlBar from "@/app/hook/useControlBar";
import { useOptionalGlobalPlayer } from "@/app/hook/useGlobalPlayer";
import useYoutubeVideoInfo from "@/app/hook/useYoutubeVideoInfo";
import type { Song } from "@/app/types/song";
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
import { buildRelaySlotSongs } from "@/app/lib/relays/relaySongs";

type YouTubeTarget = {
  loadVideoById: (args: { videoId: string; startSeconds?: number }) => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getVolume: () => number;
  setVolume: (volume: number) => void;
  isMuted: () => boolean;
  mute: () => void;
  unMute: () => void;
  playVideo: () => void;
  pauseVideo: () => void;
};

const YT_ENDED = 0;
const YT_PLAYING = 1;
const YT_PAUSED = 2;

function formatClock(iso: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tokyo",
  }).format(new Date(iso));
}

const noop = () => {};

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
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(100);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hideFutureSongs, setHideFutureSongs] = useState(false);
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

  const videoTitle = currentInfo?.snippet?.title ?? null;
  const slotSongs = useMemo(
    () => (slot ? buildRelaySlotSongs(slot, { videoTitle, endSeconds }) : []),
    [slot, videoTitle, endSeconds],
  );
  const nextSlotFirstSong = useMemo(
    () => (nextSlot ? (buildRelaySlotSongs(nextSlot)[0] ?? null) : null),
    [nextSlot],
  );

  const currentEntryIndex = slot
    ? findCurrentEntryIndex(slot.entries, currentTime)
    : -1;
  const currentSong: Song | null =
    slotSongs[Math.max(currentEntryIndex, 0)] ?? null;
  const nextSong: Song | null =
    slotSongs[currentEntryIndex + 1] ?? nextSlotFirstSong;

  const goToSlot = useCallback(
    (index: number, options: { seconds?: number; auto?: boolean } = {}) => {
      const target = slots[index];
      if (!isPlayableSlot(target)) return;
      const seconds = options.seconds ?? getSlotStartSeconds(target);
      setSkipped(
        options.auto ? getSkippedSlots(slots, slotIndexRef.current, index) : [],
      );
      setFinished(false);
      setSlotIndex(index);
      slotIndexRef.current = index;
      setCurrentTime(seconds);
      playerRef.current?.loadVideoById({
        videoId: target.videoId,
        startSeconds: seconds,
      });
    },
    [slots],
  );

  const seekTo = useCallback((seconds: number) => {
    playerRef.current?.seekTo(seconds, true);
    setCurrentTime(seconds);
  }, []);

  const changeCurrentSong = useCallback(
    (song: Song | null, videoId?: string, startTime?: number) => {
      if (!song) return;
      const targetVideoId = videoId ?? song.video_id;
      const seconds = startTime ?? Number(song.start);
      if (targetVideoId === slots[slotIndexRef.current]?.videoId) {
        seekTo(seconds);
        return;
      }
      const index = slots.findIndex((item) => item.videoId === targetVideoId);
      if (index >= 0) goToSlot(index, { seconds, auto: true });
    },
    [slots, goToSlot, seekTo],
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
      if (Number.isFinite(time)) setCurrentTime(time);
      const length = player.getDuration?.();
      if (Number.isFinite(length)) setDuration(length);
      const level = player.getVolume?.();
      if (Number.isFinite(level)) setVolume(level);
      setIsMuted(Boolean(player.isMuted?.()));
      const end = endSecondsRef.current;
      if (end !== null && Number.isFinite(time) && time >= end) advance();
    }, 500);
    return () => window.clearInterval(timer);
  }, [advance]);

  const handleReady = useCallback((e: YouTubeEvent) => {
    playerRef.current = e.target as unknown as YouTubeTarget;
    setIsReady(true);
  }, []);

  const handleStateChange = useCallback(
    (e: YouTubeEvent<number>) => {
      if (e.data === YT_PLAYING) setIsPlaying(true);
      if (e.data === YT_PAUSED) setIsPlaying(false);
      if (e.data === YT_ENDED) {
        setIsPlaying(false);
        advance();
      }
    },
    [advance],
  );

  const playerControls = useMemo(
    () => ({
      isReady,
      play: () => playerRef.current?.playVideo(),
      pause: () => playerRef.current?.pauseVideo(),
      seekTo,
      setVolume: (value: number) => playerRef.current?.setVolume(value),
      mute: () => playerRef.current?.mute(),
      unMute: () => playerRef.current?.unMute(),
      currentTime,
      volume,
      duration,
      isMuted,
    }),
    [isReady, seekTo, currentTime, volume, duration, isMuted],
  );

  const controlBar = useControlBar({
    allSongs: slotSongs,
    currentSong,
    nextSong,
    isPlaying,
    playerControls,
    changeCurrentSong,
  });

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
        <Link href="/relay" className={breadcrumbClasses.link}>
          {t("breadcrumb")}
        </Link>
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
          <div className="relative aspect-video w-full overflow-hidden rounded-t-lg bg-black">
            {initialVideo ? (
              <YouTube
                videoId={initialVideo.videoId}
                className="absolute inset-0 h-full w-full"
                iframeClassName="h-full w-full"
                opts={playerOptions}
                onReady={handleReady}
                onStateChange={handleStateChange}
              />
            ) : null}
          </div>

          {controlBar.canUsePlayerControls ? (
            <PlayerControlsBar
              songsInVideo={controlBar.songsInVideo}
              allSongsHaveEnd={controlBar.allSongsHaveEnd}
              songCumulativeMap={controlBar.songCumulativeMap}
              totalSongsDuration={controlBar.totalSongsDuration}
              videoDuration={controlBar.videoDuration}
              videoStartTime={controlBar.videoStartTime}
              displayDuration={controlBar.displayDuration}
              tempSeekValue={controlBar.tempSeekValue}
              handleSeekChange={controlBar.handleSeekChange}
              onSeekStart={controlBar.handleSeekStart}
              onSeekEnd={controlBar.handleSeekEnd}
              hoveredChapter={controlBar.hoveredChapter}
              setHoveredChapter={controlBar.setHoveredChapter}
              isPlaying={isPlaying}
              onTogglePlay={controlBar.handleTogglePlay}
              disabled={!isReady}
              isMuted={controlBar.isMuted}
              onNext={nextSong ? controlBar.handleNext : undefined}
              nextDisabled={!nextSong}
              formattedCurrentTime={controlBar.formattedCurrentTime}
              formattedDuration={controlBar.formattedDuration}
              displaySongTitle={controlBar.displaySongTitle}
              displaySongArtist={controlBar.displaySongArtist}
              onOpenShareModal={noop}
              volumeValue={controlBar.volumeValue}
              tempVolumeValue={
                controlBar.isMuted ? 0 : controlBar.tempVolumeValue
              }
              onVolumeIconClick={controlBar.handleVolumeIconClick}
              isTouchDevice={controlBar.isTouchDevice}
              showVolumeSlider={controlBar.showVolumeSlider}
              onVolumeChange={(e) =>
                controlBar.handleVolumeChange(
                  e as import("react").ChangeEvent<HTMLInputElement>,
                )
              }
              currentSong={currentSong}
              hideFutureSongs={hideFutureSongs}
              setHideFutureSongs={setHideFutureSongs}
              isTheaterMode={false}
              onToggleTheaterMode={noop}
              showTheaterToggle={false}
              showSongActions={false}
            />
          ) : null}

          {slot ? (
            <div className="mt-3 flex flex-wrap items-center gap-3 px-2 lg:px-0">
              <p className="min-w-0 grow truncate text-sm text-gray-600 dark:text-gray-300">
                #{slot.order} {formatClock(slot.scheduledAt, locale)}{" "}
                <span className="font-bold text-gray-900 dark:text-gray-100">
                  {slot.member}
                </span>
              </p>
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
                  size="xs"
                  variant="default"
                  disabled={previousIndex < 0}
                  onClick={() => goToSlot(previousIndex)}
                >
                  {t("previous")}
                </Button>
                <Button
                  size="xs"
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

          <NowPlayingSongInfo
            currentSong={currentSong}
            allSongs={slotSongs}
            searchTerm=""
            isPlaying={isPlaying}
            hideFutureSongs={hideFutureSongs}
            setHideFutureSongs={setHideFutureSongs}
            setSearchTerm={noop}
            setOpenShereModal={noop}
            changeCurrentSong={changeCurrentSong}
            videoTitle={videoTitle}
            videoInfo={currentInfo}
            showSongDetail={false}
            showAdminTools={false}
          />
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
                          onClick={() => seekTo(entry.time)}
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
