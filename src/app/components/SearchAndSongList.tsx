import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Song } from "../types/song";
import { useTranslations } from "next-intl";
import SongsList from "./SongList";
import {
  LuArrowDownWideNarrow,
  LuArrowUpWideNarrow,
  LuX,
} from "react-icons/lu";
import { Button, Modal, ScrollArea, CopyButton, Tooltip } from "@mantine/core";
import SearchInput from "./SearchInput";
import usePlaylists, { Playlist } from "../hook/usePlaylists";
import useFavorites from "../hook/useFavorites";
import { FaStar } from "react-icons/fa6";
import {
  MdCheck,
  MdContentCopy,
  MdOutlineCreateNewFolder,
  MdPlayArrow,
  MdPlaylistPlay,
  MdPlaylistRemove,
} from "react-icons/md";
import CreatePlaylistModal from "./CreatePlaylistModal";
import { usePlaylistActions } from "../hook/usePlaylistActions";
import Loading from "../[locale]/loading";
import { getSongMode, type SongMode } from "./songModeMenu";
import SongModeControls from "./SongModeControls";
import {
  choosePreferredReleaseVariant,
  getReleasePlaybackQueue,
  getSongInstanceKey,
  groupReleaseVariants,
} from "../[locale]/discography/utils/releaseVariants";
import usePreferredReleaseVariant from "../hook/usePreferredReleaseVariant";
import {
  sortSongsByBroadcastOrder,
  type SongListOrder,
} from "../lib/songListOrder";
import {
  COMPACT_TABLETOP_TAB_HEIGHT,
  type TabletopPanes,
  type TabletopVariant,
  type TabletopView,
  type WatchLayoutMode,
} from "../hook/useWatchLayout";

// Propsの型定義
type SearchAndSongListProps = {
  songs: Song[];
  allSongs: Song[];
  currentSong: Song | null;
  searchTerm: string;
  hideFutureSongs: boolean;
  changeCurrentSong: (song: Song | null) => void;
  playRandomSong: (songList: Song[]) => void;
  setSearchTerm: (term: string) => void;
  setSongs: (songs: Song[]) => void;
  searchSongs: (songsToFilter: Song[], term: string) => Song[];
  showPlaylistSelector: boolean;
  setShowPlaylistSelector: (open: boolean) => void;
};

type SearchAndSongListPropsExt = {
  /** 一覧の並び順の変更を伝える。並べ替えのないプレイリスト再生中は null */
  onListOrderChange?: (order: SongListOrder | null) => void;
  isOverlayOpen?: boolean;
  setIsOverlayOpen?: (open: boolean) => void;
  isTheaterMode?: boolean;
  layoutMode?: WatchLayoutMode;
  tabletopPanes?: TabletopPanes;
  tabletopVariant?: TabletopVariant;
  tabletopView?: TabletopView;
};

const isSamePlaylistEntries = (
  leftPlaylist: Playlist,
  rightPlaylist: Playlist,
) => {
  return (
    leftPlaylist.songs.length === rightPlaylist.songs.length &&
    leftPlaylist.songs.every((entry, index) => {
      const rightEntry = rightPlaylist.songs[index];
      return (
        entry.videoId === rightEntry?.videoId &&
        String(entry.start) === String(rightEntry?.start)
      );
    })
  );
};

export default function SearchAndSongList({
  songs,
  allSongs,
  searchTerm,
  currentSong,
  hideFutureSongs,
  changeCurrentSong,
  playRandomSong,
  setSearchTerm,
  setSongs,
  searchSongs,
  showPlaylistSelector,
  setShowPlaylistSelector,
  onListOrderChange,
  isOverlayOpen,
  setIsOverlayOpen,
  isTheaterMode,
  layoutMode = "landscape-columns",
  tabletopPanes = null,
  tabletopVariant = null,
  tabletopView = "details",
}: SearchAndSongListProps & SearchAndSongListPropsExt) {
  const t = useTranslations("Watch.searchAndSongList");
  const overlayOpen = Boolean(isOverlayOpen);
  const currentSongMode = getSongMode(searchTerm);

  const [searchValue, setSearchValue] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<SongListOrder>(() =>
    currentSongMode === "original-songs" ? "asc" : "desc",
  );
  const previousSongModeRef = useRef<SongMode>(currentSongMode);
  const isTabletop = layoutMode === "tabletop";
  const isCompactTabletop = isTabletop && tabletopVariant === "compact";
  const isPortrait = layoutMode === "portrait-theater";
  const bottomPaneFallback = tabletopPanes?.bottom;
  const bottomPaneLeftFallback = `${bottomPaneFallback?.left ?? 0}px`;
  const bottomPaneWidthFallback = bottomPaneFallback
    ? `${bottomPaneFallback.width}px`
    : "100vw";
  const tabletopStyle: CSSProperties | undefined = isTabletop
    ? {
        position: "fixed",
        left: isCompactTabletop
          ? `env(viewport-segment-left 0 1, ${bottomPaneLeftFallback})`
          : `calc(env(viewport-segment-left 0 1, ${bottomPaneLeftFallback}) + env(viewport-segment-width 0 1, ${bottomPaneWidthFallback}) / 2)`,
        top: isCompactTabletop
          ? `calc(env(viewport-segment-top 0 1, ${
              bottomPaneFallback ? `${bottomPaneFallback.top}px` : "50dvh"
            }) + ${COMPACT_TABLETOP_TAB_HEIGHT}px)`
          : `env(viewport-segment-top 0 1, ${
              bottomPaneFallback ? `${bottomPaneFallback.top}px` : "50dvh"
            })`,
        width: isCompactTabletop
          ? `env(viewport-segment-width 0 1, ${bottomPaneWidthFallback})`
          : `calc(env(viewport-segment-width 0 1, ${bottomPaneWidthFallback}) / 2)`,
        height: isCompactTabletop
          ? `calc(env(viewport-segment-height 0 1, ${
              bottomPaneFallback ? `${bottomPaneFallback.height}px` : "50dvh"
            }) - ${COMPACT_TABLETOP_TAB_HEIGHT}px)`
          : `env(viewport-segment-height 0 1, ${
              bottomPaneFallback ? `${bottomPaneFallback.height}px` : "50dvh"
            })`,
        display:
          isCompactTabletop && tabletopView !== "songs" ? "none" : undefined,
      }
    : undefined;

  const { playlists, encodePlaylistUrlParam, savePlaylist, isDuplicate } =
    usePlaylists();
  const { favorites } = useFavorites();
  const [currentPlaylist, setCurrentPlaylist] = useState<Playlist | null>(null);
  const [openCreatePlaylistModal, setOpenCreatePlaylistModal] = useState(false);
  const hasPlaylistChoices = playlists.length > 0 || favorites.length > 0;
  const isCurrentPlaylistSaved = currentPlaylist
    ? playlists.some((playlist) =>
        isSamePlaylistEntries(playlist, currentPlaylist),
      )
    : false;
  const canSaveCurrentPlaylistCopy =
    currentPlaylist !== null && !isCurrentPlaylistSaved;
  const isPlaylistMode =
    currentPlaylist !== null ||
    (typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).has("playlist"));

  const sortedSongs = useMemo(() => {
    if (isPlaylistMode) {
      return songs;
    }

    return sortSongsByBroadcastOrder(songs, sortOrder);
  }, [isPlaylistMode, songs, sortOrder]);
  const { preferredKind } = usePreferredReleaseVariant();
  const releaseGroups = useMemo(
    () =>
      currentSongMode === "original-songs" && !isPlaylistMode
        ? groupReleaseVariants(sortedSongs)
        : null,
    [currentSongMode, isPlaylistMode, sortedSongs],
  );
  const displayedSongs = useMemo(
    () => releaseGroups?.map((group) => group.representative) ?? sortedSongs,
    [releaseGroups, sortedSongs],
  );
  // 一覧の各曲で実際に再生する版（displayedSongs と同じ並び）
  const playableSongs = useMemo(
    () =>
      releaseGroups?.map((group) =>
        choosePreferredReleaseVariant(group.variants, preferredKind),
      ) ?? sortedSongs,
    [preferredKind, releaseGroups, sortedSongs],
  );
  // 代表以外の版を再生していても、一覧ではその曲のカードを再生中として扱う
  const listedCurrentSong = useMemo(() => {
    if (!currentSong || !releaseGroups) return currentSong;
    const currentKey = getSongInstanceKey(currentSong);
    return (
      releaseGroups.find((group) =>
        group.variants.some(
          (variant) => getSongInstanceKey(variant) === currentKey,
        ),
      )?.representative ?? currentSong
    );
  }, [currentSong, releaseGroups]);
  const playListedSong = useCallback(
    (song: Song) => {
      changeCurrentSong(playableSongs[displayedSongs.indexOf(song)] ?? song);
    },
    [changeCurrentSong, displayedSongs, playableSongs],
  );

  const listOrder = isPlaylistMode ? null : sortOrder;
  useEffect(() => {
    onListOrderChange?.(listOrder);
  }, [listOrder, onListOrderChange]);

  const { playPlaylist, disablePlaylistMode, decodePlaylistFromUrl } =
    usePlaylistActions({
      allSongs,
      setSongs,
      changeCurrentSong,
      setSearchTerm,
    });
  // Handles playing a playlist
  const handlePlayPlaylist = useCallback(
    (playlist: Playlist) => {
      playPlaylist(playlist);
      setShowPlaylistSelector(false);
      setCurrentPlaylist(playlist);
    },
    [playPlaylist],
  );

  // Handles disabling playlist mode
  const handleDisablePlaylistMode = useCallback(() => {
    disablePlaylistMode();
    setShowPlaylistSelector(false);
    setCurrentPlaylist(null);
  }, [disablePlaylistMode]);

  const handleSaveCurrentPlaylistCopy = useCallback(() => {
    if (!currentPlaylist) return;

    const baseName = currentPlaylist.name || t("playlist");
    let copyName = baseName;

    if (isDuplicate(copyName)) {
      const copiedBaseName = t("playlistCopyName", { name: baseName });
      copyName = copiedBaseName;

      let copyIndex = 2;
      while (isDuplicate(copyName)) {
        copyName = t("playlistCopyNameWithIndex", {
          name: baseName,
          index: copyIndex,
        });
        copyIndex += 1;
      }
    }

    savePlaylist({
      name: copyName,
      songs: currentPlaylist.songs.map((entry) => ({
        videoId: entry.videoId,
        start: String(entry.start),
      })),
      author: currentPlaylist.author,
    });
  }, [currentPlaylist, isDuplicate, savePlaylist, t]);

  const baseUrl = window.location.origin;

  useEffect(() => {
    const s = searchTerm.split("|").filter((s) => s.trim() !== "");
    if (s.length > 0) {
      setSearchValue(s);
    } else {
      setSearchValue([]);
    }
  }, [searchTerm]);

  useEffect(() => {
    // URLでプレイリストの指定があったら反映（初回マウント時のみ）
    const decodedPlaylist = decodePlaylistFromUrl();

    if (decodedPlaylist) {
      setCurrentPlaylist(decodedPlaylist);
    }
  }, []); // 初回マウント時のみ実行

  useEffect(() => {
    const previousSongMode = previousSongModeRef.current;
    previousSongModeRef.current = currentSongMode;

    if (previousSongMode === currentSongMode) {
      return;
    }

    const nextSortOrder = currentSongMode === "original-songs" ? "asc" : "desc";

    if (currentSongMode === "") {
      setSortOrder(nextSortOrder);
      return;
    }

    const filteredSongs = searchSongs(allSongs, currentSongMode);
    const sortedModeSongs = sortSongsByBroadcastOrder(
      filteredSongs,
      nextSortOrder,
    );

    setSortOrder(nextSortOrder);
    setSongs(sortedModeSongs);

    if (sortedModeSongs.length > 0) {
      changeCurrentSong(
        currentSongMode === "original-songs" && !isPlaylistMode
          ? getReleasePlaybackQueue(sortedModeSongs, preferredKind)[0]
          : sortedModeSongs[0],
      );
    }
  }, [
    allSongs,
    changeCurrentSong,
    currentSongMode,
    isPlaylistMode,
    preferredKind,
    searchSongs,
    setSongs,
  ]);

  return (
    <section
      data-testid={isTabletop ? "watch-song-list-pane" : undefined}
      data-segment-layout={isTabletop ? "css-env" : undefined}
      aria-hidden={isCompactTabletop && tabletopView !== "songs"}
      style={tabletopStyle}
      className={`watch-song-list-section flex min-w-0 flex-col min-h-0 transition-[width] duration-300 ease-in-out ${
        isTabletop
          ? "z-10 overflow-hidden bg-background"
          : isTheaterMode || isPortrait
            ? "w-full h-auto"
            : "w-2/5 xl:w-5/12 h-full"
      }`}
    >
      <div
        className={`flex flex-col bg-background px-2 lg:px-0 lg:pl-2 py-0 ${
          isTheaterMode || isPortrait ? "h-auto min-h-fit" : "h-full min-h-0"
        }`}
      >
        {isPortrait ? null : (
          <>
            <div
              className={`watch-song-list-mode-controls mb-2 ${isTabletop ? "block" : "hidden lg:block"}`}
            >
              <SongModeControls
                currentSongMode={currentSongMode}
                onSelectSongMode={setSearchTerm}
                onSurprise={() => playRandomSong(playableSongs)}
                onPlaylist={() => setShowPlaylistSelector(true)}
                sizeClassName="text-sm"
              />
            </div>

            <div
              className={`watch-song-list-mode-controls ${isTabletop ? "hidden" : "hidden md:block lg:hidden"} mt-2`}
            >
              <SongModeControls
                currentSongMode={currentSongMode}
                onSelectSongMode={setSearchTerm}
                onSurprise={() => playRandomSong(playableSongs)}
                onPlaylist={() => setShowPlaylistSelector(true)}
                sizeClassName="text-xs"
              />
            </div>
          </>
        )}

        <div
          className={`${
            isTabletop ? "flex" : isPortrait ? "hidden" : "hidden md:flex"
          } flex-col ${isTheaterMode ? "min-h-fit" : "min-h-0 flex-1"}`}
        >
          <div className="watch-song-list-search mb-1 md:mb-4 md:mt-2 lg:mt-0 lg:hidden">
            {/* Search Bar */}
            <SearchInput
              allSongs={allSongs}
              searchValue={searchValue}
              onSearchChange={(values: string[]) => {
                setSearchValue(values);
                setSearchTerm(values.join("|"));
              }}
              placeholder={t("search")}
            />
          </div>
          <div className="watch-song-list-summary mb-2 flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground dark:text-white">
              {t("songList")} ({displayedSongs.length}
              {t("songsUnit_w/o_en")}/{allSongs.length}
              {t("songsUnit_w/o_en")})
            </p>
            <Button
              variant="outline"
              onClick={() =>
                setSortOrder((previousOrder) =>
                  previousOrder === "asc" ? "desc" : "asc",
                )
              }
              disabled={isPlaylistMode}
              aria-label={`${sortOrder === "asc" ? t("sortAscending") : t("sortDescending")}`}
              className={`h-6 rounded-md border border-light-gray-300 dark:border-gray-600 px-2 text-[11px] text-muted-foreground text-gray-300 dark:text-white hover:bg-light-gray-200 dark:hover:bg-gray-700 ${
                songs.length > 15 && !isPlaylistMode ? "mr-11" : ""
              }`}
            >
              {sortOrder === "asc" ? (
                <LuArrowUpWideNarrow className="h-4 w-4" />
              ) : (
                <LuArrowDownWideNarrow className="h-4 w-4" />
              )}
            </Button>
          </div>

          <div
            className={
              isTheaterMode && !isTabletop ? "h-[60vh]" : "flex-1 min-h-0"
            }
          >
            <Suspense fallback={<Loading />}>
              <SongsList
                songs={displayedSongs}
                currentSong={listedCurrentSong}
                changeCurrentSong={playListedSong}
                hideFutureSongs={hideFutureSongs}
                isPlaylistMode={isPlaylistMode}
              />
            </Suspense>
          </div>
        </div>
      </div>

      {/** Mobile: オーバーレイ検索 */}
      {!isTabletop && (
        <>
          <div
            aria-hidden={!overlayOpen}
            className={`fixed inset-0 bg-black/70 backdrop-blur-md z-50 ${
              isPortrait ? "" : "md:hidden"
            } transition-opacity duration-300 ${
              overlayOpen ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            onClick={() => setIsOverlayOpen?.(false)}
          />

          <div
            aria-hidden={!overlayOpen}
            className={`fixed inset-x-0 bottom-0 ${
              isPortrait ? "" : "md:hidden"
            } z-60 transform transition-transform duration-300 ${
              overlayOpen ? "translate-y-0" : "translate-y-full"
            } ${overlayOpen ? "" : "pointer-events-none"}`}
          >
            <div
              data-testid="mobile-song-list-sheet"
              className="h-[90dvh] max-h-[90dvh] bg-white dark:bg-gray-900 rounded-t-lg shadow-lg overflow-hidden flex flex-col"
            >
              <div className="px-3 pt-3 pb-2 bg-white dark:bg-gray-900">
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <SearchInput
                      allSongs={allSongs}
                      searchValue={searchValue}
                      onSearchChange={(values: string[]) => {
                        setSearchValue(values);
                        setSearchTerm(values.join("|"));
                      }}
                      placeholder={t("search")}
                    />
                  </div>
                  <Tooltip withArrow label={t("close")}>
                    <button
                      aria-label="Close song list"
                      onClick={() => setIsOverlayOpen?.(false)}
                      className="p-2 rounded-full bg-light-gray-200 dark:bg-gray-700"
                    >
                      {/* Close Icon */}
                      <LuX className="w-5 h-5" />
                    </button>
                  </Tooltip>
                </div>
                <SongModeControls
                  currentSongMode={currentSongMode}
                  onSelectSongMode={setSearchTerm}
                  onSurprise={() => playRandomSong(playableSongs)}
                  onPlaylist={() => setShowPlaylistSelector(true)}
                  sizeClassName="text-xs"
                />
              </div>

              <div className="px-3 py-0 flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground dark:text-white">
                  {t("songList")} ({displayedSongs.length}
                  {t("songsUnit")}/{allSongs.length}
                  {t("songsUnit")})
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setSortOrder((previousOrder) =>
                      previousOrder === "asc" ? "desc" : "asc",
                    )
                  }
                  disabled={isPlaylistMode}
                  aria-label={`${sortOrder === "asc" ? t("sortAscending") : t("sortDescending")}`}
                  className={`h-6 rounded-md border border-light-gray-300 dark:border-gray-600 px-2 text-[11px] text-muted-foreground dark:text-white hover:bg-light-gray-200 dark:hover:bg-gray-700`}
                >
                  {sortOrder === "asc" ? (
                    <LuArrowUpWideNarrow className="h-4 w-4" />
                  ) : (
                    <LuArrowDownWideNarrow className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="flex-1 overflow-hidden bg-white dark:bg-gray-900 mt-2 ml-3 mr-1">
                <div className="h-full">
                  <Suspense fallback={<Loading />}>
                    <SongsList
                      songs={displayedSongs}
                      currentSong={listedCurrentSong}
                      changeCurrentSong={playListedSong}
                      hideFutureSongs={hideFutureSongs}
                      isInOverlay={true}
                      isPlaylistMode={isPlaylistMode}
                      onSelectSong={() => setIsOverlayOpen?.(false)}
                    />
                  </Suspense>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <Modal
        opened={showPlaylistSelector}
        onClose={() => setShowPlaylistSelector(false)}
        title={t("playlist")}
      >
        <Modal.Body>
          {!currentPlaylist && !hasPlaylistChoices ? (
            <>
              <div>{t("createPlaylistLead")}</div>
              <Button
                onClick={() => setOpenCreatePlaylistModal(true)}
                className="mt-2"
              >
                <MdOutlineCreateNewFolder className="mr-2 inline w-5 h-5" />
                {t("createPlaylist")}
              </Button>
            </>
          ) : (
            <>
              {currentPlaylist && (
                <>
                  <div className="bg-green-100 dark:bg-gray-800 py-2 px-3 rounded text-sm">
                    {t("nowPlayingPlaylist", {
                      name: currentPlaylist?.name ?? "",
                      count: currentPlaylist?.songs.length ?? 0,
                    })}
                  </div>
                  {canSaveCurrentPlaylistCopy && (
                    <Button
                      className="mt-2"
                      color="green"
                      w={"100%"}
                      onClick={handleSaveCurrentPlaylistCopy}
                      leftSection={
                        <MdPlaylistPlay className="mr-2 inline w-5 h-5" />
                      }
                    >
                      {t("savePlaylistCopy")}
                    </Button>
                  )}
                  <div className="my-3 border-b border-gray-300"></div>
                </>
              )}

              {hasPlaylistChoices ? (
                <>
                  <div className="mb-2 mx-3 text-sm">{t("selectPlaylist")}</div>
                  <ScrollArea h={400}>
                    {/* お気に入りを最上段に表示 */}
                    {favorites.length > 0 &&
                      (() => {
                        const favoritesPlaylist: Playlist = {
                          id: "system-favorites",
                          name: t("favorites"),
                          songs: favorites,
                          createdAt: new Date().toISOString(),
                          updatedAt: new Date().toISOString(),
                        };
                        const isCurrent =
                          favoritesPlaylist.id === currentPlaylist?.id;
                        return (
                          <div
                            key="system-favorites"
                            className={`flex items-center gap-x-1 mb-1 py-2 px-1 ${
                              isCurrent
                                ? "bg-yellow-100 dark:bg-yellow-900/30"
                                : "bg-yellow-50 dark:bg-yellow-900/10"
                            } border-l-4 border-yellow-400`}
                          >
                            <div
                              className="flex grow items-center rounded cursor-pointer"
                              onClick={() => {
                                handlePlayPlaylist(favoritesPlaylist);
                              }}
                            >
                              {isCurrent ? (
                                <MdPlayArrow className="mr-2 inline w-5 h-5" />
                              ) : (
                                <FaStar className="mr-2 inline w-5 h-5 text-yellow-500" />
                              )}
                              <span className="font-semibold">
                                {favoritesPlaylist.name}
                              </span>
                              <span className="ml-2 text-xs text-gray-500 dark:text-light-gray-400">
                                ({favorites.length}
                                {t("songsUnit")})
                              </span>
                            </div>

                            <CopyButton
                              value={`${baseUrl}?playlist=${encodePlaylistUrlParam(
                                favoritesPlaylist,
                              )}`}
                              timeout={2000}
                            >
                              {({ copied, copy }) => (
                                <Tooltip withArrow label={t("copyPlaylistUrl")}>
                                  <Button
                                    onClick={copy}
                                    color={`${copied ? "green" : "gray"}`}
                                    size="xs"
                                  >
                                    {copied ? (
                                      <MdCheck className="inline w-5 h-5" />
                                    ) : (
                                      <MdContentCopy className="inline w-5 h-5" />
                                    )}
                                  </Button>
                                </Tooltip>
                              )}
                            </CopyButton>
                          </div>
                        );
                      })()}

                    {playlists.map((playlist, index) => (
                      <div
                        key={`${index}-${playlist.id}`}
                        className={`flex items-center gap-x-1 mb-1 py-2 px-1 ${
                          playlist.id === currentPlaylist?.id
                            ? "bg-green-100 dark:bg-gray-600"
                            : ""
                        }`}
                      >
                        <div
                          className="flex grow items-center rounded cursor-pointer"
                          onClick={() => {
                            handlePlayPlaylist(playlist);
                          }}
                        >
                          {playlist.id === currentPlaylist?.id ? (
                            <MdPlayArrow className="mr-2 inline w-5 h-5" />
                          ) : (
                            <MdPlaylistPlay className="mr-2 inline w-5 h-5" />
                          )}
                          <span className="font-semibold">{playlist.name}</span>
                          <span className="ml-2 text-xs text-gray-500 dark:text-light-gray-400">
                            ({playlist.songs.length}
                            {t("songsUnit")})
                          </span>
                        </div>

                        <CopyButton
                          value={`${baseUrl}?playlist=${encodePlaylistUrlParam(
                            playlist,
                          )}`}
                          timeout={2000}
                        >
                          {({ copied, copy }) => (
                            <Tooltip withArrow label={t("copyPlaylistUrl")}>
                              <Button
                                onClick={copy}
                                color={`${copied ? "green" : "gray"}`}
                                size="xs"
                              >
                                {copied ? (
                                  <MdCheck className="inline w-5 h-5" />
                                ) : (
                                  <MdContentCopy className="inline w-5 h-5" />
                                )}
                              </Button>
                            </Tooltip>
                          )}
                        </CopyButton>
                      </div>
                    ))}
                  </ScrollArea>
                </>
              ) : (
                <>
                  <div>{t("createPlaylistLead")}</div>
                  <Button
                    onClick={() => setOpenCreatePlaylistModal(true)}
                    className="mt-2"
                  >
                    <MdOutlineCreateNewFolder className="mr-2 inline w-5 h-5" />
                    {t("createPlaylist")}
                  </Button>
                </>
              )}

              {isPlaylistMode && (
                <div className="border-t border-light-gray-300 dark:border-gray-600 mt-2">
                  <Button
                    className="mt-2"
                    color={"gray"}
                    w={"100%"}
                    onClick={handleDisablePlaylistMode}
                    leftSection={
                      <MdPlaylistRemove className="mr-2 inline w-5 h-5" />
                    }
                  >
                    {t("disablePlaylistMode")}
                  </Button>
                </div>
              )}
            </>
          )}
        </Modal.Body>
        <Button
          variant="filled"
          color="dark"
          className="ml-3"
          onClick={() => setShowPlaylistSelector(false)}
        >
          {t("close")}
        </Button>
      </Modal>

      <CreatePlaylistModal
        onenModal={openCreatePlaylistModal}
        setOpenModal={setOpenCreatePlaylistModal}
      />
    </section>
  );
}
