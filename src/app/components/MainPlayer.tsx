"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useLocalStorage } from "@mantine/hooks";
import { motion } from "motion/react";

// Custom Hooks
import useSongs from "../hook/useSongs";
import useSearch from "../hook/useSearch";
import { useGlobalPlayer } from "../hook/useGlobalPlayer";
import useMainPlayerControls from "../hook/useMainPlayerControls";
import { usePathname } from "next/navigation";
import { isWatchPagePath } from "../lib/watchUrl";
import {
  sortSongsByBroadcastOrder,
  type SongListOrder,
} from "../lib/songListOrder";
import usePreferredReleaseVariant from "../hook/usePreferredReleaseVariant";
import { getReleasePlaybackQueue } from "../[locale]/discography/utils/releaseVariants";
import { getSongMode } from "./songModeMenu";

// Components
import PlayerSection from "./PlayerSection";
import SearchAndSongList from "./SearchAndSongList";
import NowPlayingSongInfo from "./NowPlayingSongInfo";
import ShareModal from "./ShareModal";
import Loading from "../[locale]/loading";
import type { TabletopView, WatchLayoutState } from "../hook/useWatchLayout";

/**
 * メインプレイヤー
 */
type MainPlayerProps = {
  layout?: WatchLayoutState;
};

const defaultWatchLayout: WatchLayoutState = {
  mode: "landscape-columns",
  supportsDevicePosture: false,
  posture: "continuous",
  orientation: "landscape",
  segments: [],
  tabletopPanes: null,
  tabletopVariant: null,
};

export default function MainPlayer({
  layout = defaultWatchLayout,
}: MainPlayerProps) {
  // グローバルプレイヤー
  const globalPlayer = useGlobalPlayer();
  const pathname = usePathname();

  // --- Hooks ---
  const { allSongs, isLoading: isSongDataLoading } = useSongs();

  const { songs, setSongs, searchTerm, setSearchTerm, searchSongs } =
    useSearch(allSongs);
  // 楽曲一覧の並び順。並べ替えのないプレイリスト再生中は null
  const [listOrder, setListOrder] = useState<SongListOrder | null>("asc");
  const { preferredKind } = usePreferredReleaseVariant();
  const isOriginalSongsMode =
    getSongMode(searchTerm) === "original-songs" && listOrder !== null;
  // オリ曲モードでは、一覧に見えている並びのまま次の曲へ進む
  const playbackSongs = useMemo(
    () =>
      isOriginalSongsMode && listOrder !== null
        ? sortSongsByBroadcastOrder(songs, listOrder)
        : songs,
    [isOriginalSongsMode, listOrder, songs],
  );

  const {
    currentSong,
    currentSongPlayCount,
    previousSong,
    nextSong,
    isPlaying,
    isMembersOnlyPlayerRecovering,
    playerKey,
    hideFutureSongs,
    videoId,
    videoTitle,
    videoData,
    videoInfo,
    startTime,
    timedLiveCallText,
    setHideFutureSongs,
    changeCurrentSong,
    playRandomSong,
    handlePlayerOnReady,
    handlePlayerStateChange,
    handlePlayerError,
    setPreviousAndNextSongs,
    setHasRestoredPosition,
    setPreviousVideoId,
    playerControls,
    syncCurrentTimeFromPlayer,
  } = useMainPlayerControls({
    songs: playbackSongs,
    allSongs,
    globalPlayer,
    isOriginalSongsMode,
  });

  const previousPathnameRef = useRef(pathname);
  const previousCurrentSongKeyRef = useRef<string | null>(null);

  // ホームページに戻ったらミニプレイヤーを非表示し、グローバルの曲を復元
  // ホームページから他ページへ遷移した瞬間だけ自動でミニプレイヤー化する
  useEffect(() => {
    const isWatchPage = isWatchPagePath(pathname);
    const previousPathname = previousPathnameRef.current;

    if (!isWatchPage && isWatchPagePath(previousPathname) && currentSong) {
      syncCurrentTimeFromPlayer();
      globalPlayer.setIsMinimized(true);
    } else if (isWatchPage) {
      globalPlayer.maximizePlayer();
      const urlParams = new URLSearchParams(window.location.search);

      // 検索クエリで遷移してきたらグローバルプレイヤーを初期化
      if (urlParams.has("q")) {
        globalPlayer.setCurrentSong(null);
        globalPlayer.setIsPlaying(false);
        globalPlayer.setIsMinimized(false);
        globalPlayer.setCurrentTime(0);
        setHasRestoredPosition(false);
        setPreviousVideoId(null);
      } else {
        // URLパラメータがない場合のみ、グローバルプレイヤーから曲を復元
        const hasUrlParams =
          urlParams.has("v") ||
          urlParams.has("videoId") ||
          urlParams.has("playlist");
        if (hasUrlParams) {
          // URLパラメータのvideoIdを取得
          const urlVideoId = urlParams.get("v") || urlParams.get("videoId");
          // 現在の動画と異なる場合のみ再生位置をリセット
          if (urlVideoId && globalPlayer.currentSong?.video_id !== urlVideoId) {
            globalPlayer.setCurrentTime(0);
          }
        } else if (globalPlayer.currentSong && !currentSong) {
          changeCurrentSong(globalPlayer.currentSong);
        }
      }
    }

    previousPathnameRef.current = pathname;
  }, [
    pathname,
    currentSong,
    globalPlayer,
    changeCurrentSong,
    syncCurrentTimeFromPlayer,
  ]);

  useEffect(() => {
    if (!currentSong) return;
    setPreviousAndNextSongs(currentSong, playbackSongs);
  }, [currentSong]);

  useEffect(() => {
    const currentSongKey = currentSong
      ? `${currentSong.video_id}-${currentSong.start}`
      : null;
    const hasSongChanged = previousCurrentSongKeyRef.current !== currentSongKey;

    previousCurrentSongKeyRef.current = currentSongKey;

    if (!hasSongChanged) return;
    if (!currentSong) return;
    if (!searchTerm.trim()) return;

    const isCurrentSongInFilteredResults = songs.some(
      (song) =>
        song.video_id === currentSong.video_id &&
        song.start === currentSong.start,
    );

    if (isCurrentSongInFilteredResults) {
      return;
    }

    // フィルタ結果に存在しない曲へ遷移した場合は全曲モードに戻す
    setSearchTerm("");
    setSongs(allSongs);
  }, [currentSong, searchTerm, songs, setSearchTerm, setSongs, allSongs]);

  // 曲を再生
  useEffect(() => {
    if (songs.length === 0) return;

    if (currentSong) return;

    const urlParams = new URLSearchParams(window.location.search);
    const playlist = urlParams.get("playlist");

    // URLパラメータがない場合のみ、グローバルプレイヤーに曲がある場合はそれを優先
    const hasUrlParams =
      urlParams.has("v") ||
      urlParams.has("videoId") ||
      urlParams.has("playlist");
    if (!hasUrlParams && globalPlayer.currentSong) {
      changeCurrentSong(globalPlayer.currentSong);
      return;
    }

    const videoId = urlParams.get("v");
    const startTime = Number(urlParams.get("t")?.replace("s", "")) || 0;

    if (videoId) {
      const song = songs.find(
        (s) => s.video_id === videoId && Number(s.start) === startTime,
      );
      // videoIdとstartTimeを直指定で再生する場合
      if (song) {
        changeCurrentSong(song, videoId, startTime);
        return;
      }
      if (!song) {
        if (startTime > 0) {
          changeCurrentSong(null, videoId, startTime);
          return;
        }

        // videoIdのみで曲を検索して再生する場合（startTimeは無視）
        const songByVideoId = songs.find((s) => s.video_id === videoId);
        if (songByVideoId) {
          changeCurrentSong(songByVideoId);
          return;
        }
      }
    }

    if (playlist) {
      // プレイリストモード → 先頭曲
      changeCurrentSong(songs[0]);
      return;
    }

    if (
      searchTerm.includes("sololive2025") ||
      searchTerm.includes("original-songs")
    ) {
      // オリ曲モード → 先頭曲
      changeCurrentSong(
        isOriginalSongsMode
          ? getReleasePlaybackQueue(playbackSongs, preferredKind)[0]
          : songs[0],
      );
      return;
    }

    // それ以外 → ランダム再生
    playRandomSong(songs);
  }, [
    songs,
    playbackSongs,
    isOriginalSongsMode,
    preferredKind,
    currentSong,
    searchTerm,
    changeCurrentSong,
    playRandomSong,
  ]);

  // URLにvとtが揃ったリクエストが新たに発生した場合
  useEffect(() => {
    if (!currentSong) return;
    const urlParams = new URLSearchParams(window.location.search);
    const videoId = urlParams.get("v");
    const startTime = Number(urlParams.get("t")?.replace("s", "")) || 0;
    // URL の `v` と `t` による外部リクエストは、現在選択中の動画と異なる動画を対象とする場合のみ処理
    // `song.start` を示し続けさせる
    if (videoId && (!currentSong || currentSong.video_id !== videoId)) {
      changeCurrentSong(null, videoId, startTime);
    }
  }, [currentSong]);

  // --- State for UI ---
  const [baseUrl, setBaseUrl] = useState("");
  // Mobile song list overlay state
  const [isSongListOverlayOpen, setIsSongListOverlayOpen] = useState(false);
  const [showPlaylistSelector, setShowPlaylistSelector] = useState(false);
  const [openShareModal, setOpenShareModal] = useState(false);
  const [tabletopView, setTabletopView] = useState<TabletopView>("details");
  const [isTheaterMode, setIsTheaterMode] = useLocalStorage<boolean>({
    key: "player-theater-mode",
    defaultValue: false,
  });
  const effectiveTheaterMode =
    layout.mode === "landscape-columns" && isTheaterMode;

  // --- Effects ---
  useEffect(() => {
    if (allSongs.length === 0) return;
    setBaseUrl(window.location.origin);
  }, [allSongs]);

  const setSongsToCurrentVideo = () => {
    if (!currentSong) return;
    const songsInVideo = allSongs.filter(
      (song) => song.video_id === currentSong.video_id,
    );
    setSearchTerm(`video_id:${currentSong.video_id}`);
    setSongs(songsInVideo);
    setPreviousAndNextSongs(currentSong, songsInVideo);
  };

  // --- Render ---
  if (isSongDataLoading) {
    return <Loading />;
  }

  return (
    <>
      <div
        className={`min-h-0 w-full ${
          layout.mode === "tabletop"
            ? "h-dvh overflow-hidden"
            : effectiveTheaterMode
              ? "flex flex-col overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              : layout.mode === "portrait-theater"
                ? "flex flex-col"
                : "flex h-full flex-row"
        }`}
      >
        <PlayerSection
          currentSong={currentSong}
          previousSong={previousSong}
          nextSong={nextSong}
          allSongs={allSongs}
          songs={songs}
          searchTerm={searchTerm}
          videoId={videoId}
          startTime={startTime}
          videoTitle={videoTitle}
          videoData={videoData}
          videoInfo={videoInfo}
          timedLiveCallText={timedLiveCallText ?? ""}
          isMembersOnlyPlayerRecovering={isMembersOnlyPlayerRecovering}
          setSongs={setSongs}
          searchSongs={searchSongs}
          handlePlayerOnReady={handlePlayerOnReady}
          handleStateChange={handlePlayerStateChange}
          handlePlayerError={handlePlayerError}
          changeCurrentSong={changeCurrentSong}
          playRandomSong={playRandomSong}
          setSongsToCurrentVideo={setSongsToCurrentVideo}
          setOpenShareModal={setOpenShareModal}
          setSearchTerm={setSearchTerm}
          setHideFutureSongs={setHideFutureSongs}
          setOpenSongListOverlay={setIsSongListOverlayOpen}
          setShowPlaylistSelector={setShowPlaylistSelector}
          isPlaying={isPlaying}
          currentSongPlayCount={currentSongPlayCount}
          playerKey={playerKey}
          hideFutureSongs={hideFutureSongs}
          playerControls={playerControls}
          isTheaterMode={effectiveTheaterMode}
          onToggleTheaterMode={() => setIsTheaterMode((prev) => !prev)}
          showNowPlayingInfo={!effectiveTheaterMode}
          layoutMode={layout.mode}
          tabletopPanes={layout.tabletopPanes}
          tabletopVariant={layout.tabletopVariant}
          tabletopView={tabletopView}
          onTabletopViewChange={setTabletopView}
        />

        {/* 通常モード: 右カラムに楽曲一覧 */}
        {!effectiveTheaterMode && (
          <SearchAndSongList
            songs={songs}
            allSongs={allSongs}
            currentSong={currentSong}
            searchTerm={searchTerm}
            hideFutureSongs={hideFutureSongs}
            changeCurrentSong={changeCurrentSong}
            playRandomSong={playRandomSong}
            setSearchTerm={setSearchTerm}
            setSongs={setSongs}
            searchSongs={searchSongs}
            showPlaylistSelector={showPlaylistSelector}
            setShowPlaylistSelector={setShowPlaylistSelector}
            onListOrderChange={setListOrder}
            isOverlayOpen={isSongListOverlayOpen}
            setIsOverlayOpen={setIsSongListOverlayOpen}
            isTheaterMode={false}
            layoutMode={layout.mode}
            tabletopPanes={layout.tabletopPanes}
            tabletopVariant={layout.tabletopVariant}
            tabletopView={tabletopView}
          />
        )}

        {/* シアターモード: プレイヤー下段に楽曲詳細(左)＋楽曲一覧(右) */}
        {effectiveTheaterMode && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex w-full flex-col mt-2 md:flex-row md:items-start md:gap-2 lg:gap-4"
          >
            <div className="hidden md:block md:w-2/3 xl:w-9/12 pr-0 lg:pr-3">
              <NowPlayingSongInfo
                currentSong={currentSong}
                currentSongPlayCount={currentSongPlayCount}
                allSongs={allSongs}
                searchTerm={searchTerm}
                isPlaying={isPlaying}
                hideFutureSongs={hideFutureSongs}
                setSearchTerm={setSearchTerm}
                setOpenShereModal={setOpenShareModal}
                changeCurrentSong={changeCurrentSong}
                videoTitle={videoTitle}
                videoData={videoData}
                videoInfo={videoInfo}
                setHideFutureSongs={setHideFutureSongs}
              />
            </div>

            <div className="w-full md:w-1/3 xl:w-5/12">
              <SearchAndSongList
                songs={songs}
                allSongs={allSongs}
                currentSong={currentSong}
                searchTerm={searchTerm}
                hideFutureSongs={hideFutureSongs}
                changeCurrentSong={changeCurrentSong}
                playRandomSong={playRandomSong}
                setSearchTerm={setSearchTerm}
                setSongs={setSongs}
                searchSongs={searchSongs}
                showPlaylistSelector={showPlaylistSelector}
                setShowPlaylistSelector={setShowPlaylistSelector}
                onListOrderChange={setListOrder}
                isOverlayOpen={isSongListOverlayOpen}
                setIsOverlayOpen={setIsSongListOverlayOpen}
                isTheaterMode={true}
                layoutMode={layout.mode}
                tabletopPanes={layout.tabletopPanes}
                tabletopVariant={layout.tabletopVariant}
                tabletopView={tabletopView}
              />
            </div>
          </motion.div>
        )}
      </div>

      <ShareModal
        openShareModal={openShareModal}
        currentSong={currentSong}
        baseUrl={baseUrl}
        onClose={() => setOpenShareModal(false)}
      />
    </>
  );
}
