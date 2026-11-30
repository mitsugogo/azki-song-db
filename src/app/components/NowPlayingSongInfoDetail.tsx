import { Badge } from "@mantine/core";
import { Song } from "../types/song";
import {
  FaBook,
  FaCalendar,
  FaCompactDisc,
  FaHeadphones,
  FaRepeat,
  FaTag,
  FaUser,
  FaUsers,
  FaYoutube,
  FaStar,
  FaChartBar,
} from "react-icons/fa6";
import { PiMicrophoneStageFill } from "react-icons/pi";
import { IoAlbums, IoTime } from "react-icons/io5";
import { Link } from "@/i18n/navigation";
import { useState } from "react";
import { HiChevronDown } from "react-icons/hi";
import { useLocale, useTranslations } from "next-intl";
import { formatDate } from "../lib/formatDate";
import MilestoneBadge from "./MilestoneBadge";
import { MdSpeakerNotes } from "react-icons/md";
import { Tooltip } from "@mantine/core";
import { FaInfoCircle } from "react-icons/fa";
import { getCollabUnitName } from "../config/collabUnits";
import { renderLinkedText } from "../lib/textLinkify";
import { getDiscographyLink } from "../lib/song";
import {
  formatLiveCallV2Time,
  getLiveCallV2FirstCallStart,
  parseLiveCallV2,
} from "../lib/liveCallV2";

interface NowPlayingSongInfoDetailProps {
  currentSong: Song;
  currentSongPlayCount?: number;
  allSongs: Song[];
  searchTerm: string;
  isPlaying: boolean;
  hideFutureSongs: boolean;
  setSearchTerm: (value: string) => void;
  changeCurrentSong: (
    song: Song | null,
    videoId?: string,
    startTime?: number,
  ) => void;
}

const NowPlayingSongInfoDetail = ({
  currentSong,
  currentSongPlayCount = 0,
  allSongs,
  searchTerm,
  isPlaying,
  hideFutureSongs,
  setSearchTerm,
  changeCurrentSong,
}: NowPlayingSongInfoDetailProps) => {
  const locale = useLocale();
  const t = useTranslations("Watch.nowPlayingSongInfoDetail");
  const statsHref = getDiscographyLink(currentSong);
  const [isTimestampExpand, setIsTimestampExpand] = useState(false);
  const [isSangFrameExpand, setIsSangFrameExpand] = useState(false);

  // タイムスタンプ
  const videoTimestamps = allSongs
    .filter((song) => song.video_id === currentSong?.video_id)
    .sort((a, b) => (a.start || 0) - (b.start || 0));

  const sameTitleSongs = allSongs
    .filter((song) => song.title === currentSong?.title)
    .sort(
      (a, b) =>
        new Date(b.broadcast_at).getTime() - new Date(a.broadcast_at).getTime(),
    );
  const hasMoreSangFrames = sameTitleSongs.length > 3;
  const visibleSangFrames = isSangFrameExpand
    ? sameTitleSongs
    : sameTitleSongs.slice(0, 3);

  function timeToSeconds(timeString: string): number {
    const parts = timeString.split(":");
    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
    const seconds = parseInt(parts[2], 10);

    return hours * 3600 + minutes * 60 + seconds;
  }

  const liveCallV2Lines = parseLiveCallV2(currentSong?.live_call_v2);

  return (
    <>
      {currentSong && (
        <div className="grow mb-5 bg-gray-50/20 dark:bg-gray-800 rounded-sm p-4 inset-shadow-sm dark:text-gray-50">
          <dl className="flex flex-col gap-3 lg:gap-1">
            {currentSong.title && (
              <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
                <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                  <span className="inline-flex items-center">
                    <FaCompactDisc className="text-base" />
                    <span className="ml-1">{t("title")}</span>
                  </span>
                </dt>
                <dd className="flex flex-wrap gap-1">
                  <Badge
                    onClick={() => {
                      setSearchTerm(`title:${currentSong.title}`);
                    }}
                    color={
                      searchTerm.includes(`title:${currentSong.title}`)
                        ? "blue"
                        : "gray"
                    }
                    radius="sm"
                    style={{ cursor: "pointer" }}
                  >
                    {currentSong.title}
                  </Badge>
                </dd>
              </div>
            )}

            {currentSong.artist && (
              <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
                <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                  <span className="inline-flex items-center">
                    <FaUser className="text-base" />
                    <span className="ml-1">{t("artist")}</span>
                  </span>
                </dt>
                <dd className="flex flex-wrap gap-1">
                  {currentSong.artist.split("、").map((artist, index) => {
                    const existsSameArtist = searchTerm.includes(
                      `artist:${artist}`,
                    );
                    return (
                      <Badge
                        key={index}
                        onClick={() => {
                          if (existsSameArtist) {
                            setSearchTerm(
                              searchTerm.replace(`artist:${artist}`, "").trim(),
                            );
                          } else {
                            setSearchTerm(
                              `${searchTerm ? `${searchTerm}|` : ""}artist:${artist}`,
                            );
                          }
                        }}
                        color={`${existsSameArtist ? "blue" : "gray"}`}
                        radius="sm"
                        style={{ cursor: "pointer" }}
                      >
                        {artist}
                      </Badge>
                    );
                  })}
                </dd>
              </div>
            )}

            {(currentSong.lyricist ||
              currentSong.composer ||
              currentSong.arranger) && (
              <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
                <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                  <span className="inline-flex items-center">
                    <FaUser className="text-base" />
                    <span className="ml-1">{t("credits")}</span>
                  </span>
                </dt>
                <dd className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:gap-3">
                  {currentSong.lyricist && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-muted-foreground text-sm">
                        {t("lyricist")}
                      </span>
                      {currentSong.lyricist
                        .split("、")
                        .map((lyricist, index) => {
                          const existsSameLyricist = searchTerm.includes(
                            `lyricist:${lyricist}`,
                          );
                          return (
                            <Badge
                              key={index}
                              onClick={() => {
                                if (existsSameLyricist) {
                                  setSearchTerm(
                                    searchTerm
                                      .replace(`lyricist:${lyricist}`, "")
                                      .trim(),
                                  );
                                } else {
                                  setSearchTerm(
                                    `${searchTerm ? `${searchTerm}|` : ""}lyricist:${lyricist}`,
                                  );
                                }
                              }}
                              color={`${existsSameLyricist ? "blue" : "gray"}`}
                              radius="sm"
                              style={{ cursor: "pointer" }}
                            >
                              {lyricist}
                            </Badge>
                          );
                        })}
                    </div>
                  )}

                  {currentSong.composer && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-muted-foreground text-sm">
                        {t("composer")}
                      </span>
                      {currentSong.composer
                        .split("、")
                        .map((composer, index) => {
                          const existsSameComposer = searchTerm.includes(
                            `composer:${composer}`,
                          );
                          return (
                            <Badge
                              key={index}
                              color={`${existsSameComposer ? "blue" : "gray"}`}
                              radius="sm"
                              style={{ cursor: "pointer" }}
                              onClick={() => {
                                if (existsSameComposer) {
                                  setSearchTerm(
                                    searchTerm
                                      .replace(`composer:${composer}`, "")
                                      .trim(),
                                  );
                                } else {
                                  setSearchTerm(
                                    `${searchTerm ? `${searchTerm}|` : ""}composer:${composer}`,
                                  );
                                }
                              }}
                            >
                              {composer}
                            </Badge>
                          );
                        })}
                    </div>
                  )}

                  {currentSong.arranger && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-muted-foreground text-sm">
                        {t("arranger")}
                      </span>
                      {currentSong.arranger
                        .split("、")
                        .map((arranger, index) => {
                          const existsSameArranger = searchTerm.includes(
                            `arranger:${arranger}`,
                          );
                          return (
                            <Badge
                              key={index}
                              color={`${existsSameArranger ? "blue" : "gray"}`}
                              radius="sm"
                              style={{ cursor: "pointer" }}
                              onClick={() => {
                                if (existsSameArranger) {
                                  setSearchTerm(
                                    searchTerm
                                      .replace(`arranger:${arranger}`, "")
                                      .trim(),
                                  );
                                } else {
                                  setSearchTerm(
                                    `${searchTerm ? `${searchTerm}|` : ""}arranger:${arranger}`,
                                  );
                                }
                              }}
                            >
                              {arranger}
                            </Badge>
                          );
                        })}
                    </div>
                  )}
                </dd>
              </div>
            )}

            {currentSong.album && (
              <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
                <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                  <span className="inline-flex items-center">
                    <IoAlbums className="text-base" />
                    <span className="ml-1">{t("album")}</span>
                  </span>
                </dt>
                <dd className="flex flex-wrap gap-1">
                  {currentSong.album.split("、").map((album, index) => {
                    const existsSameAlbum = searchTerm.includes(
                      `album:${album}`,
                    );
                    return (
                      <Badge
                        key={index}
                        color={`${existsSameAlbum ? "blue" : "gray"}`}
                        radius="sm"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          if (existsSameAlbum) {
                            setSearchTerm(
                              searchTerm.replace(`album:${album}`, "").trim(),
                            );
                          } else {
                            setSearchTerm(
                              `${searchTerm ? `${searchTerm}|` : ""}album:${album}`,
                            );
                          }
                        }}
                      >
                        {album}
                      </Badge>
                    );
                  })}
                </dd>
              </div>
            )}

            <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
              <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                <span className="inline-flex items-center">
                  <PiMicrophoneStageFill className="text-base" />
                  <span className="ml-1">{t("singers")}</span>
                </span>
              </dt>
              <dd className="flex flex-wrap gap-1">
                {currentSong.sings.map((sing, index) => {
                  const existsSameSing = searchTerm.includes(`sing:${sing}`);
                  return (
                    <Badge
                      key={index}
                      color={`${existsSameSing ? "blue" : "gray"}`}
                      radius="sm"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        if (existsSameSing) {
                          setSearchTerm(
                            searchTerm.replace(`sing:${sing}`, "").trim(),
                          );
                        } else {
                          setSearchTerm(
                            `${searchTerm ? `${searchTerm}|` : ""}sing:${sing}`,
                          );
                        }
                      }}
                    >
                      {sing}
                    </Badge>
                  );
                })}
                {(() => {
                  const members = currentSong.sings;
                  const unitName = getCollabUnitName(members, locale);
                  if (!unitName) return null;

                  const existsSameUnit = searchTerm.includes(
                    `unit:${unitName}`,
                  );
                  return (
                    <>
                      {" - "}
                      <Badge
                        key={unitName}
                        leftSection={<FaUsers className="mt-0.5" />}
                        color={`${existsSameUnit ? "blue" : "indigo"}`}
                        radius="sm"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          if (existsSameUnit) {
                            setSearchTerm(
                              searchTerm.replace(`unit:${unitName}`, "").trim(),
                            );
                          } else {
                            setSearchTerm(
                              `${searchTerm ? `${searchTerm}|` : ""}unit:${unitName}`,
                            );
                          }
                        }}
                      >
                        {unitName}
                      </Badge>
                    </>
                  );
                })()}
              </dd>
            </div>

            <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
              <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                <span className="inline-flex items-center">
                  <FaYoutube className="text-base" />
                  <span className="ml-1">{t("videoTitle")}</span>
                </span>
              </dt>
              <dd>
                <a
                  href={`${currentSong.video_uri}${Number(currentSong.start) > 0 ? `&t=${currentSong.start}s` : ""}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline justify-self-start font-semibold dark:text-primary-300 text-sm"
                >
                  {currentSong.video_title}
                </a>
                &nbsp;
                <Badge
                  radius="sm"
                  size="xs"
                  color="red"
                  style={{ cursor: "pointer" }}
                  target="_blank"
                  component={Link}
                  href={`${currentSong.video_uri}${Number(currentSong.start) > 0 ? `&t=${currentSong.start}s` : ""}`}
                  leftSection={<FaYoutube />}
                >
                  YouTube
                </Badge>
                {statsHref && (
                  <>
                    &nbsp;
                    <Badge
                      color="gray"
                      component={Link}
                      href={statsHref}
                      prefetch={false}
                      leftSection={<FaChartBar className="h-3 w-3" />}
                      radius="xs"
                      size="xs"
                      variant="light"
                      className="cursor-pointer"
                    >
                      {t("viewStats")}
                    </Badge>
                  </>
                )}
              </dd>
            </div>

            <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
              <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                <span className="inline-flex items-center">
                  <FaCalendar className="text-base" />
                  <span className="ml-1">{t("broadcastDate")}</span>
                </span>
              </dt>
              <dd className="flex flex-wrap gap-1">
                <Badge
                  radius="sm"
                  color={`${
                    searchTerm.includes(
                      `date:${formatDate(currentSong.broadcast_at, locale)}`,
                    )
                      ? "blue"
                      : "gray"
                  }`}
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    const broadcastDate = formatDate(
                      currentSong.broadcast_at,
                      locale,
                    );
                    const existsSameDate = searchTerm.includes(
                      `date:${broadcastDate}`,
                    );
                    if (existsSameDate) {
                      setSearchTerm(
                        searchTerm.replace(`date:${broadcastDate}`, "").trim(),
                      );
                    } else {
                      setSearchTerm(
                        `${searchTerm ? `${searchTerm}|` : ""}date:${broadcastDate}`,
                      );
                    }
                  }}
                >
                  {formatDate(currentSong.broadcast_at, locale)}
                </Badge>
              </dd>
            </div>

            <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
              <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                <span className="inline-flex items-center">
                  <FaTag className="text-base" />
                  <span className="ml-1">{t("tags")}</span>
                </span>
              </dt>
              <dd className="flex flex-wrap gap-1">
                {currentSong.tags.map((tag) => {
                  const existsSameTag = searchTerm.includes(`tag:${tag}`);
                  return (
                    <Badge
                      key={tag}
                      radius="sm"
                      color={`${existsSameTag ? "blue" : "gray"}`}
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        if (existsSameTag) {
                          setSearchTerm(
                            searchTerm.replace(`tag:${tag}`, "").trim(),
                          );
                        } else {
                          setSearchTerm(
                            `${searchTerm ? `${searchTerm}|` : ""}tag:${tag}`,
                          );
                        }
                      }}
                    >
                      {tag}
                    </Badge>
                  );
                })}
                {(currentSong.song_tags ?? []).map((tag) => {
                  const existsSameTag = searchTerm.includes(`tag:${tag}`);
                  return (
                    <Badge
                      key={`song-tag-${tag}`}
                      radius="sm"
                      color={existsSameTag ? "blue" : "brown"}
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        if (existsSameTag) {
                          setSearchTerm(
                            searchTerm.replace(`tag:${tag}`, "").trim(),
                          );
                        } else {
                          setSearchTerm(
                            `${searchTerm ? `${searchTerm}|` : ""}tag:${tag}`,
                          );
                        }
                      }}
                    >
                      {tag}
                    </Badge>
                  );
                })}
              </dd>
            </div>

            {/** マイルストーン */}
            {currentSong.milestones && currentSong.milestones.length > 0 && (
              <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
                <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                  <span className="inline-flex items-center">
                    <FaBook className="text-base" />
                    <span className="ml-1">{t("milestones")}</span>
                  </span>
                </dt>
                <dd className="flex flex-wrap gap-1">
                  {currentSong.milestones.map((milestone) => (
                    <Badge
                      key={milestone}
                      radius="sm"
                      color={`${searchTerm.includes(`milestone:${milestone}`) ? "pink" : "gray"}`}
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        const existsSameMilestone = searchTerm.includes(
                          `milestone:${milestone}`,
                        );
                        if (existsSameMilestone) {
                          setSearchTerm(
                            searchTerm
                              .replace(`milestone:${milestone}`, "")
                              .trim(),
                          );
                        } else {
                          setSearchTerm(
                            `${searchTerm ? `${searchTerm}|` : ""}milestone:${milestone}`,
                          );
                        }
                      }}
                      title={milestone}
                      aria-label={milestone}
                    >
                      {milestone}
                    </Badge>
                  ))}
                </dd>
              </div>
            )}

            {videoTimestamps.length > 1 && (
              <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
                <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                  <span className="inline-flex items-center">
                    <IoTime className="text-base" />
                    <span className="ml-1">{t("setlist")}</span>
                  </span>
                </dt>
                <dd className="grow flex flex-col gap-1 text-xs lg:text-sm relative">
                  {!isTimestampExpand && (
                    <button
                      type="button"
                      className="w-full text-center bg-gray-50/50 dark:bg-gray-900 text-xs py-1 px-2 cursor-pointer rounded"
                      onClick={() => setIsTimestampExpand(!isTimestampExpand)}
                    >
                      {t("clickToExpand")}&nbsp;
                      <HiChevronDown className="inline" />
                    </button>
                  )}
                  {isTimestampExpand && (
                    <div className="pb-2">
                      {videoTimestamps.map((song, index) => {
                        const isHide =
                          hideFutureSongs &&
                          index >
                            videoTimestamps.findIndex(
                              (song) =>
                                currentSong?.title === song.title &&
                                currentSong.video_id === song.video_id &&
                                currentSong.start === song.start,
                            );

                        // 今再生中の曲かどうか
                        const isCurrentSong = song === currentSong;

                        return (
                          <div
                            key={song.start}
                            className={`w-full flex rounded px-1 border  text-xs ${
                              isCurrentSong
                                ? "bg-blue-50 dark:bg-blue-950/30 border-blue-300/30 dark:border-blue-900/300 py-0.5"
                                : "border-transparent"
                            }`}
                          >
                            <span
                              className="mr-2 shrink-0 text-right tabular-nums"
                              style={{
                                minWidth: `${String(videoTimestamps.length).length + 1}ch`,
                              }}
                            >
                              {index + 1}.
                            </span>
                            <div className="flex tabular-nums">
                              <Link
                                href={`?v=${song.video_id}&t=${song.start}`}
                                className="text-primary hover:underline dark:text-primary-300"
                                onClick={(e) => {
                                  e.preventDefault();
                                  changeCurrentSong(song);
                                }}
                              >
                                {new Date(Number(song.start) * 1000)
                                  .toISOString()
                                  .substring(11, 19)}
                              </Link>
                            </div>
                            <div className="flex ml-3">
                              <span
                                className={`${
                                  isHide
                                    ? "h-4 bg-gray-300 rounded-sm dark:bg-gray-700"
                                    : ""
                                }`}
                              >
                                <span
                                  className={`${isHide ? "opacity-0" : ""}`}
                                >
                                  {song.title}
                                  &nbsp;-&nbsp;
                                  <span className="text-gray-500 dark:text-gray-300">
                                    {song.artist}
                                  </span>
                                </span>
                              </span>
                              {song.milestones && (
                                <>
                                  <MilestoneBadge
                                    song={song}
                                    outClassName="ml-1"
                                    inline
                                    onClick={(event, song, milestone) => {
                                      setSearchTerm(`milestone:${milestone}`);
                                    }}
                                  />
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </dd>
              </div>
            )}

            {currentSong && (currentSong.live_call || liveCallV2Lines) && (
              <div className="flex flex-col lg:flex-row gap-0 lg:gap-1 mt-2 pt-2 border-t border-gray-300/70 select-none">
                <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                  <span className="inline-flex items-center">
                    <MdSpeakerNotes className="text-base" />
                    <span className="ml-1">{t("callResponse")}</span>
                    <Tooltip
                      label={t("callResponseHelp")}
                      w={300}
                      multiline
                      withArrow
                    >
                      <FaInfoCircle className="inline ml-1 text-light-gray-200 dark:text-gray-300" />
                    </Tooltip>
                  </span>
                </dt>
                <dd className="text-xs lg:text-sm">
                  {liveCallV2Lines
                    ? liveCallV2Lines.map((line, index) => {
                        const callStart = getLiveCallV2FirstCallStart(line);
                        const seekTo = Math.max(0, Math.floor(callStart) - 2);
                        return (
                          <div
                            key={index}
                            className="flex flex-row gap-2"
                            data-testid="live-call-v2-list-item"
                          >
                            <Link
                              href={`?v=${currentSong.video_id}&t=${seekTo}`}
                              className="text-primary hover:underline dark:text-primary-300 text-nowrap tabular-nums"
                              onClick={(e) => {
                                e.preventDefault();
                                changeCurrentSong(
                                  currentSong,
                                  currentSong.video_id,
                                  seekTo,
                                );
                              }}
                            >
                              {formatLiveCallV2Time(callStart)}
                            </Link>
                            <span className="wrap-break-word break-all whitespace-pre-line">
                              {line.segments.map((segment, segmentIndex) => (
                                <span
                                  key={segmentIndex}
                                  className={
                                    segment.type === "call"
                                      ? "mr-1"
                                      : "mr-1 text-muted-foreground"
                                  }
                                >
                                  {segment.text}
                                </span>
                              ))}
                            </span>
                          </div>
                        );
                      })
                    : null}
                  {!liveCallV2Lines &&
                    (currentSong.live_call ?? "")
                      .split(/\r?\n/)
                      .map((call, index) => {
                        const match = call.match(
                          /^(\d{1,2}:\d{2}:\d{2})\s*-\s*(\d{1,2}:\d{2}:\d{2})(.*)$/,
                        );

                        let callstart = "";
                        let callend = "";
                        let calltext = "";

                        if (match) {
                          callstart = match[1];
                          callend = match[2];
                          calltext = match[3];
                        } else {
                          return (
                            <div
                              key={index}
                              className="flex flex-col lg:flex-row border-t border-light-gray-200 dark:border-gray-600 my-2"
                            ></div>
                          );
                        }
                        return (
                          <div
                            key={index}
                            className="flex flex-col lg:flex-row gap-0 lg:gap-1"
                          >
                            <span className="text-nowrap inline">
                              <Link
                                href={`?v=${currentSong.video_id}&t=${Math.max(0, timeToSeconds(callstart) - 2)}`}
                                className="text-primary hover:underline dark:text-primary-300"
                                onClick={(e) => {
                                  e.preventDefault();
                                  changeCurrentSong(
                                    currentSong,
                                    currentSong.video_id,
                                    Math.max(0, timeToSeconds(callstart) - 2),
                                  );
                                }}
                              >
                                {callstart}
                              </Link>{" "}
                              -{" "}
                              <Link
                                href={`?v=${currentSong.video_id}&t=${timeToSeconds(callend)}`}
                                className="text-primary hover:underline dark:text-primary-300"
                                onClick={(e) => {
                                  e.preventDefault();
                                  changeCurrentSong(
                                    currentSong,
                                    currentSong.video_id,
                                    timeToSeconds(callend),
                                  );
                                }}
                              >
                                {callend}
                              </Link>
                            </span>
                            <span
                              className="wrap-break-word break-all"
                              dangerouslySetInnerHTML={{
                                __html: calltext.replace(/\\n/g, "<br>"),
                              }}
                            ></span>
                          </div>
                        );
                      })}
                </dd>
              </div>
            )}

            {currentSong && currentSong.live_note && (
              <div className="flex flex-col lg:flex-row gap-0 lg:gap-1 mt-2 pt-2">
                <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                  <span className="inline-flex items-center">
                    <MdSpeakerNotes className="text-base" />
                    <span className="ml-1">{t("liveNote")}</span>
                  </span>
                </dt>
                <dd>
                  <div className="wrap-break-word break-all">
                    {renderLinkedText(currentSong.live_note)}
                  </div>
                </dd>
              </div>
            )}

            {currentSong && currentSong.extra && (
              <div className="flex flex-col lg:flex-row gap-0 lg:gap-1 mt-2 pt-2 border-t border-gray-300/70">
                <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                  <span className="inline-flex items-center">
                    <FaBook className="text-base" />
                    <span className="ml-1">{t("additionalInfo")}</span>
                  </span>
                </dt>
                <dd
                  className="wrap-break-word break-all"
                  onClick={(e) => {
                    const target = e.target as HTMLElement;
                    const a = target.closest(
                      "a[data-t]",
                    ) as HTMLAnchorElement | null;
                    if (a && currentSong) {
                      e.preventDefault();
                      const t = parseInt(a.getAttribute("data-t") || "0", 10);
                      changeCurrentSong(currentSong, currentSong.video_id, t);
                    }
                  }}
                >
                  {renderLinkedText(currentSong.extra, {
                    timestampToSeconds: timeToSeconds,
                  })}
                </dd>
              </div>
            )}

            <hr className="my-2 border-gray-300/70" />

            <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
              <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                <span className="inline-flex items-center">
                  <FaHeadphones className="text-base" />
                  <span className="ml-1">{t("localPlayCount")}</span>
                </span>
              </dt>
              <dd className="flex flex-wrap gap-1">
                <Badge radius="sm" color="gray">
                  {currentSongPlayCount.toLocaleString()} {t("times")}
                </Badge>
              </dd>
            </div>

            {/* 歌った回数 */}
            <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
              <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                <span className="inline-flex items-center">
                  <FaRepeat className="text-base" />
                  <span className="ml-1">{t("timesSung")}</span>
                </span>
              </dt>
              <dd className="flex flex-wrap gap-1">
                <Badge radius="sm">
                  {
                    allSongs.filter((song) => song.title === currentSong.title)
                      .length
                  }{" "}
                  {t("times")}
                </Badge>
              </dd>
            </div>

            {/* 歌った歌枠の動画リンク */}
            <div className="flex flex-col lg:flex-row gap-0 lg:gap-1">
              <dt className="text-muted-foreground flex items-start w-full lg:w-48 shrink-0">
                <span className="inline-flex items-center">
                  <FaYoutube className="text-base" />
                  <span className="ml-1">{t("videosWithSong")}</span>
                </span>
              </dt>
              <dd className="flex flex-col gap-1">
                {visibleSangFrames.map((song, index) => {
                  const isCurrentSangFrame =
                    song.video_id === currentSong.video_id &&
                    song.start === currentSong.start;

                  return (
                    <div key={`${song.video_id}-${song.start}-${index}`}>
                      <span
                        className={`text-xs inline-flex flex-wrap items-center gap-1 rounded px-1 py-0.5 border ${
                          isCurrentSangFrame
                            ? "bg-blue-50 dark:bg-blue-950/30 border-blue-300/30 dark:border-blue-900/300"
                            : "border-transparent"
                        }`}
                      >
                        {formatDate(song.broadcast_at, locale, {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                        })}{" "}
                        -{" "}
                        <Link
                          key={index}
                          href={`/watch?v=${song.video_id}&t=${song.start}`}
                          rel="noopener noreferrer"
                          className="text-primary hover:underline justify-self-start font-semibold dark:text-primary-300"
                          onClick={(e) => {
                            e.preventDefault();
                            changeCurrentSong(song);
                          }}
                        >
                          {song.video_title}
                        </Link>
                        {song.is_members_only && (
                          <Badge
                            color="green"
                            size="xs"
                            radius="sm"
                            leftSection={<FaStar />}
                            variant="light"
                          >
                            {t("membersOnly")}
                          </Badge>
                        )}
                        <Badge
                          color="gray"
                          size="xs"
                          radius="sm"
                          leftSection={<FaYoutube />}
                          style={{ cursor: "pointer" }}
                          component={Link}
                          href={`${song.video_uri}&t=${song.start}s`}
                          target="_blank"
                        >
                          YouTube
                        </Badge>
                      </span>
                    </div>
                  );
                })}
                {!isSangFrameExpand && hasMoreSangFrames && (
                  <button
                    type="button"
                    className="w-full text-center bg-gray-50/50 dark:bg-gray-900 text-xs py-1 px-2 cursor-pointer rounded"
                    onClick={() => setIsSangFrameExpand(true)}
                  >
                    {t("clickToExpand")}&nbsp;
                    <HiChevronDown className="inline" />
                  </button>
                )}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </>
  );
};

export default NowPlayingSongInfoDetail;
