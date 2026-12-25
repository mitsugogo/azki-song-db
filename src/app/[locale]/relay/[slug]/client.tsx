"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Badge, Breadcrumbs, Button, Tooltip } from "@mantine/core";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { useLocale, useTranslations } from "next-intl";
import YouTube, { YouTubeEvent } from "react-youtube";
import type { Options } from "youtube-player/dist/types";
import { Link } from "@/i18n/navigation";
import PlayerControlsBar from "@/app/components/PlayerControlsBar";
import NowPlayingSongInfo from "@/app/components/NowPlayingSongInfo";
import useControlBar from "@/app/hook/useControlBar";
import { useOptionalGlobalPlayer } from "@/app/hook/useGlobalPlayer";
import useYoutubeVideoInfo from "@/app/hook/useYoutubeVideoInfo";
import useChannels from "@/app/hook/useChannels";
import ChannelAvatar from "@/app/components/ChannelAvatar";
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
import {
  buildMemberIconMap,
  findMemberIcon,
} from "@/app/lib/relays/memberIcons";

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

// スマホでは囲み枠をやめて小さな文字だけにし、見出しまでの余白を詰める
const mobileBreadcrumbClass =
  "mb-1 flex min-w-0 items-center gap-x-0 overflow-x-auto overflow-y-hidden whitespace-nowrap text-xs lg:mb-5 lg:rounded-md lg:bg-light-gray-100 lg:px-5 lg:py-3 lg:dark:bg-gray-800";
const crumbLinkClass =
  "flex items-center font-medium text-gray-500 dark:text-gray-200 lg:text-sm";
const crumbSeparatorClass =
  "mx-0.5 h-3.5 w-3.5 text-gray-400 lg:mx-1 lg:h-4 lg:w-4";

function SlotJumpButton({
  direction,
  label,
  member,
  iconUrl,
  disabled,
  onClick,
}: {
  direction: "previous" | "next";
  label: string;
  member?: string;
  iconUrl: string;
  disabled: boolean;
  onClick: () => void;
}) {
  const title = member ? `${label}：${member}` : label;
  const avatar = member ? (
    <ChannelAvatar name={member} iconUrl={iconUrl} size={26} resolution={88} />
  ) : null;
  return (
    <Tooltip label={title} disabled={disabled} withArrow>
      <Button
        variant="default"
        size="sm"
        radius="xl"
        disabled={disabled}
        onClick={onClick}
        aria-label={title}
        className="px-1.5"
        leftSection={
          direction === "previous" ? <HiChevronLeft size={16} /> : avatar
        }
        rightSection={
          direction === "next" ? <HiChevronRight size={16} /> : avatar
        }
        styles={{ section: { margin: 0 } }}
      />
    </Tooltip>
  );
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
  const { channels } = useChannels();
  const memberIcons = useMemo(() => buildMemberIconMap(channels), [channels]);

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
    <div className="grow overflow-auto pb-8 lg:p-6 lg:pb-10">
      {/* スマホでは /watch と同じく動画を画面幅いっぱいに出すため、余白は各ブロックで持つ */}
      <div className="px-4 pt-3 sm:px-6 lg:px-0 lg:pt-0">
        <Breadcrumbs
          className={mobileBreadcrumbClass}
          separator={<HiChevronRight className={crumbSeparatorClass} />}
        >
          <Link href="/" className={crumbLinkClass}>
            HOME
          </Link>
          <Link href="/relay" className={crumbLinkClass}>
            {t("breadcrumb")}
          </Link>
          <Link href={`/relay/${event.slug}`} className={crumbLinkClass}>
            {event.title}
          </Link>
        </Breadcrumbs>

        <h1 className="text-xl font-extrabold leading-tight text-gray-900 dark:text-gray-100 lg:mb-2 lg:text-2xl">
          {event.title}
        </h1>
        <p className="mb-3 mt-1 text-xs text-gray-600 dark:text-gray-300 lg:mb-6 lg:mt-0 lg:text-sm lg:leading-6">
          {t("summary", { slots: slots.length, songs: songCount })}
        </p>
      </div>

      <div className="grid gap-4 lg:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
        <div className="min-w-0">
          <div className="relative aspect-video w-full overflow-hidden bg-black lg:rounded-t-lg">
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
            <div className="mt-3 flex items-center gap-3 px-4 sm:px-6 lg:px-0">
              <div className="flex min-w-0 grow flex-wrap items-center gap-x-3 gap-y-1">
                <p className="min-w-0 max-w-full truncate text-sm text-gray-600 dark:text-gray-300">
                  #{slot.order} {formatClock(slot.scheduledAt, locale)}{" "}
                  <span className="font-bold text-gray-900 dark:text-gray-100">
                    {slot.member}
                  </span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <SlotJumpButton
                  direction="previous"
                  label={t("previous")}
                  member={slots[previousIndex]?.member}
                  iconUrl={findMemberIcon(
                    memberIcons,
                    slots[previousIndex]?.member,
                  )}
                  disabled={previousIndex < 0}
                  onClick={() => goToSlot(previousIndex)}
                />
                <SlotJumpButton
                  direction="next"
                  label={t("next")}
                  member={nextSlot?.member}
                  iconUrl={findMemberIcon(memberIcons, nextSlot?.member)}
                  disabled={nextIndex < 0}
                  onClick={() => goToSlot(nextIndex, { auto: true })}
                />
              </div>
            </div>
          ) : null}

          {skipped.length > 0 ? (
            <Alert
              className="mx-4 mt-3 sm:mx-6 lg:mx-0"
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
            <Alert
              className="mx-4 mt-3 sm:mx-6 lg:mx-0"
              variant="light"
              color="pink"
            >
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

          <div className="px-2 sm:px-4 lg:px-0">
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
        </div>

        <ol
          aria-label={t("timeline")}
          className="mx-4 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 sm:mx-6 lg:mx-0 lg:max-h-[70vh]"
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
