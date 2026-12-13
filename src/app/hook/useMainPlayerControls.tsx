"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocalStorage } from "@mantine/hooks";
import usePlayerControls from "./usePlayerControls";
import { GlobalPlayerContextType } from "./useGlobalPlayer";
import type { Song } from "../types/song";
import type { YouTubeEvent, YouTubePlayer } from "react-youtube";
import type { YouTubeVideoData } from "../types/youtube";

// YouTubePlayer に getVideoData メソッドを追加した拡張型
type YouTubePlayerWithVideoData = YouTubePlayer & {
  getVideoData: () => YouTubeVideoData;
};

const PLAYER_STATE_PLAYING = 1;
const PLAYER_STATE_PAUSED = 2;

// 再生が一度始まっているか。未開始・バッファリング・頭出しの間は
// getCurrentTime() が予約中のシーク先を返すことがあり、実際の位置とは限らない。
const hasPlaybackStarted = (player: any) => {
  if (typeof player?.getPlayerState !== "function") return false;
  try {
    const state = Number(player.getPlayerState());
    return state === PLAYER_STATE_PLAYING || state === PLAYER_STATE_PAUSED;
  } catch (_) {
    return false;
  }
};

type UseMainPlayerControlsOptions = {
  songs: Song[];
  allSongs: Song[];
  globalPlayer: GlobalPlayerContextType;
  isOriginalSongsMode?: boolean;
};

/**
 * メインプレイヤーの再生制御ロジックをまとめたカスタムフック
 * - プレイヤーの準備状態管理
 * - 再生位置の復元
 * - 音量管理（ローカルストレージに保存）
 * - グローバルプレイヤーとの連携
 */
export default function useMainPlayerControls({
  songs,
  allSongs,
  globalPlayer,
  isOriginalSongsMode = false,
}: UseMainPlayerControlsOptions) {
  const initialCurrentTime = Number.isFinite(globalPlayer.currentTime)
    ? Math.max(globalPlayer.currentTime, 0)
    : 0;
  const playerRef = useRef<any>(null);
  const globalPlayerRef = useRef(globalPlayer);
  const lastKnownCurrentTimeRef = useRef(initialCurrentTime);
  const playerRefVideoIdRef = useRef<string | null>(null);
  const lastPlayerReadyAtRef = useRef<number | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const initialStartSeekRef = useRef<number | null>(null);
  const initialPlaybackTargetRef = useRef<number | null>(null);
  const initialStartSeekRetryCountRef = useRef(0);
  const membersOnlyReloadAttemptedSongKeyRef = useRef<string | null>(null);
  const membersOnlyLoadVideoByIdAttemptedSongKeyRef = useRef<string | null>(
    null,
  );
  const membersOnlyRecoveryTimeoutRef = useRef<number | null>(null);
  const zeroStartSeekRetryAttemptedSongKeyRef = useRef<string | null>(null);
  // seek-in-flight tracking
  const seekInFlightRef = useRef<number | null>(null);
  const [seekInFlight, setSeekInFlight] = useState<number | null>(null);

  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [playerDuration, setPlayerDuration] = useState(0);
  const [playerCurrentTime, setPlayerCurrentTime] =
    useState(initialCurrentTime);
  const [hasRestoredPosition, setHasRestoredPosition] = useState(false);
  const [isMembersOnlyPlayerRecovering, setIsMembersOnlyPlayerRecovering] =
    useState(false);
  const [previousVideoId, setPreviousVideoId] = useState<string | null>(null);
  const previousVideoIdRef = useRef<string | null>(null);

  const {
    currentSong,
    currentSongPlayCount,
    previousSong,
    nextSong,
    isPlaying,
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
    resetPlayer,
    playRandomSong,
    handlePlayerOnReady: originalHandlePlayerOnReady,
    handleStateChange: originalHandleStateChange,
    setPreviousAndNextSongs,
  } = usePlayerControls(songs, allSongs, globalPlayer, isOriginalSongsMode);

  // keep a mutable ref with the latest videoId so callbacks can read it
  const latestVideoIdRef = useRef<string | null>(videoId ?? null);
  latestVideoIdRef.current = videoId ?? null;
  const latestStartTimeRef = useRef(startTime);
  latestStartTimeRef.current = startTime;
  const currentSongKeyRef = useRef<string | null>(
    currentSong ? `${currentSong.video_id}-${currentSong.start}` : null,
  );
  currentSongKeyRef.current = currentSong
    ? `${currentSong.video_id}-${currentSong.start}`
    : null;
  // track previous videoId across renders so effects can reason about transitions
  previousVideoIdRef.current = previousVideoId;
  globalPlayerRef.current = globalPlayer;

  const [playerVolume, setPlayerVolume] = useLocalStorage<number>({
    key: "player-volume",
    defaultValue: 100,
  });
  const [isMuted, setIsMuted] = useLocalStorage<boolean>({
    key: "player-muted",
    defaultValue: false,
  });

  /**
   * プレイヤーの状態のスナップショットを更新
   */
  const updatePlayerSnapshot = useCallback((playerInstance: any) => {
    if (!playerInstance) return;
    if (typeof playerInstance.getDuration === "function") {
      const duration = playerInstance.getDuration();
      if (Number.isFinite(duration)) {
        setPlayerDuration(duration);
      }
    }
    if (typeof playerInstance.getCurrentTime === "function") {
      const currentTime = playerInstance.getCurrentTime();
      if (Number.isFinite(currentTime)) {
        const globalCurrentTime = Number(globalPlayerRef.current.currentTime);
        const knownCurrentTime = Math.max(
          lastKnownCurrentTimeRef.current,
          Number.isFinite(globalCurrentTime) ? globalCurrentTime : 0,
        );
        // 共有 iframe をスロット間で移動した直後、YouTube API が一時的に
        // 0 を返しても、ミニプレイヤーで確定した再生位置を表示し続ける。
        const nextCurrentTime =
          currentTime <= 0 && knownCurrentTime > 0.25
            ? knownCurrentTime
            : currentTime;
        lastKnownCurrentTimeRef.current = nextCurrentTime;
        setPlayerCurrentTime(nextCurrentTime);
      }
    }
  }, []);

  const syncCurrentTimeFromPlayer = useCallback(() => {
    const player = playerRef.current;
    if (!player || typeof player.getCurrentTime !== "function") {
      return null;
    }

    try {
      const currentTime = Number(player.getCurrentTime());
      if (!Number.isFinite(currentTime)) {
        return null;
      }

      const lastKnownTime = lastKnownCurrentTimeRef.current;
      const nextCurrentTime =
        currentTime <= 0 && lastKnownTime > 0.25 ? lastKnownTime : currentTime;

      lastKnownCurrentTimeRef.current = nextCurrentTime;
      setPlayerCurrentTime(nextCurrentTime);
      globalPlayerRef.current.setCurrentTime(nextCurrentTime);
      return nextCurrentTime;
    } catch (_) {
      return null;
    }
  }, []);

  /**
   * 音量をプレイヤーに適用
   */
  const applyPersistedVolume = useCallback(
    (playerInstance: any) => {
      if (!playerInstance || typeof playerInstance.setVolume !== "function") {
        return;
      }

      try {
        playerInstance.setVolume(playerVolume);
        if (isMuted) {
          try {
            if (typeof playerInstance.mute === "function") {
              playerInstance.mute();
            }
          } catch (_) {}
        } else {
          try {
            if (typeof playerInstance.unMute === "function") {
              playerInstance.unMute();
            }
          } catch (_) {}
        }
      } catch (_) {
        // ignore
      }
    },
    [playerVolume, isMuted],
  );

  /**
   * 限定動画のローディングに1回目は失敗するので
   * 一部ブラウザでは onReady 後に loadVideoById で同一動画を再読込する
   */
  const retryMembersOnlyLoadVideoById = useCallback(
    (
      playerInstance: any,
      songKey: string,
      targetVideoId: string,
      requestedStartTime: number,
    ) => {
      if (!currentSong?.is_members_only) {
        return false;
      }

      if (typeof navigator === "undefined") {
        return false;
      }

      const userAgent = navigator.userAgent || "";
      const isAndroidChrome =
        /Android/i.test(userAgent) &&
        /Chrome/i.test(userAgent) &&
        /Safari/i.test(userAgent);
      const isDesktopChrome =
        /Chrome/i.test(userAgent) &&
        /Safari/i.test(userAgent) &&
        !/Android|CriOS|Edg|OPR|OPiOS|FxiOS|Firefox/i.test(userAgent);
      const isSafari =
        /Safari/i.test(userAgent) &&
        !/Chrome|Chromium|CriOS|Edg|OPR|OPiOS|FxiOS|Firefox/i.test(userAgent);

      if (!isAndroidChrome && !isDesktopChrome && !isSafari) {
        return false;
      }

      if (
        membersOnlyLoadVideoByIdAttemptedSongKeyRef.current === songKey ||
        !playerInstance ||
        (typeof playerInstance.loadVideoById !== "function" &&
          typeof playerInstance.cueVideoById !== "function")
      ) {
        return false;
      }

      membersOnlyLoadVideoByIdAttemptedSongKeyRef.current = songKey;
      setIsMembersOnlyPlayerRecovering(true);
      if (membersOnlyRecoveryTimeoutRef.current !== null) {
        window.clearTimeout(membersOnlyRecoveryTimeoutRef.current);
      }
      membersOnlyRecoveryTimeoutRef.current = window.setTimeout(() => {
        if (currentSongKeyRef.current === songKey) {
          setIsMembersOnlyPlayerRecovering(false);
        }
        membersOnlyRecoveryTimeoutRef.current = null;
      }, 6000);

      setTimeout(() => {
        const activePlayer = playerRef.current;
        if (!activePlayer || currentSongKeyRef.current !== songKey) {
          return;
        }

        const activeVideoId =
          playerRefVideoIdRef.current ??
          (typeof activePlayer.getVideoData === "function"
            ? (activePlayer.getVideoData()?.video_id ?? null)
            : null);
        if (activeVideoId && activeVideoId !== targetVideoId) {
          return;
        }

        const targetSeconds = Math.max(requestedStartTime, 0);

        try {
          const loadOptions = {
            videoId: targetVideoId,
            startSeconds: targetSeconds,
          };

          if (typeof activePlayer.loadVideoById === "function") {
            activePlayer.loadVideoById(loadOptions);
          } else if (typeof activePlayer.cueVideoById === "function") {
            activePlayer.cueVideoById(loadOptions);
          }

          setPlayerCurrentTime(targetSeconds);
          lastKnownCurrentTimeRef.current = targetSeconds;
          globalPlayer.setCurrentTime(targetSeconds);
        } catch (_) {
          membersOnlyLoadVideoByIdAttemptedSongKeyRef.current = null;
        }
      }, 250);

      return true;
    },
    [currentSong?.is_members_only, globalPlayer],
  );

  /**
   * プレイヤーが準備できたとき
   */
  const handlePlayerOnReady = useCallback(
    (
      event: YouTubeEvent<number> & {
        target: YouTubePlayerWithVideoData;
        isSharedPlayerHandoff?: boolean;
      },
    ) => {
      const videoIdFromPlayer =
        typeof event.target.getVideoData === "function"
          ? (event.target.getVideoData()?.video_id ?? null)
          : null;
      const expectedVideoId =
        currentSong?.video_id ?? latestVideoIdRef.current ?? videoId ?? null;

      if (
        videoIdFromPlayer &&
        expectedVideoId &&
        videoIdFromPlayer !== expectedVideoId
      ) {
        // ミニプレイヤーからの復帰直後は、メイン側の曲情報が更新される前に
        // 共有 iframe の ready が届くことがある。この通知は再配送してもらう。
        return false;
      }

      originalHandlePlayerOnReady(event);
      playerRef.current = event.target;

      playerRefVideoIdRef.current =
        videoIdFromPlayer ??
        currentSong?.video_id ??
        latestVideoIdRef.current ??
        null;
      updatePlayerSnapshot(event.target);
      setIsPlayerReady(true);
      lastPlayerReadyAtRef.current = Date.now();
      try {
        applyPersistedVolume(event.target);
      } catch (_) {}

      if (event.isSharedPlayerHandoff) {
        // MiniPlayer から同じ iframe を受け取っただけなので、初期ロード用の
        // seek / loadVideoById は行わない。再生位置と再生意図はそのまま使う。
        initialPlaybackTargetRef.current = null;
        initialStartSeekRef.current = null;
        initialStartSeekRetryCountRef.current = 0;
        setHasRestoredPosition(true);
        return true;
      }

      const currentVideoId = currentSong?.video_id;
      const readyVideoId =
        currentVideoId ?? latestVideoIdRef.current ?? videoId ?? null;
      const requestedStartTime = Number(startTime ?? currentSong?.start ?? 0);
      const currentSongKey = currentSong
        ? `${currentSong.video_id}-${currentSong.start}`
        : null;
      const shouldRestorePosition =
        currentVideoId === previousVideoId &&
        globalPlayer.currentTime > 0 &&
        !hasRestoredPosition;
      // 復元でも曲の開始位置でも、合わせ方は同じ（再生開始後に PLAYING で補正）。
      // TOP の Surprise me から /watch を開いた直後もここで復元扱いになるが、
      // グローバルの再生位置には曲の開始秒が入っているので結果は変わらない。
      const playbackTarget = shouldRestorePosition
        ? Number(globalPlayer.currentTime)
        : requestedStartTime;
      const shouldSeekToPlaybackTarget =
        (shouldRestorePosition || pendingSeekRef.current === null) &&
        Number.isFinite(playbackTarget) &&
        playbackTarget > 0;

      initialPlaybackTargetRef.current = shouldSeekToPlaybackTarget
        ? playbackTarget
        : null;

      // 上の workaround が有効なケースでは、従来の初期 seek と競合すると
      // 0:00 へ落ちたりプレイヤーがチカつくため、初期位置合わせは loadVideoById 側に一本化する。
      let shouldUseLoadVideoByIdWorkaround = false;

      if (currentSongKey && readyVideoId) {
        shouldUseLoadVideoByIdWorkaround = retryMembersOnlyLoadVideoById(
          event.target,
          currentSongKey,
          readyVideoId,
          requestedStartTime,
        );
      }

      if (shouldRestorePosition) {
        setHasRestoredPosition(true);
      }

      if (shouldSeekToPlaybackTarget && !shouldUseLoadVideoByIdWorkaround) {
        initialStartSeekRef.current = playbackTarget;
        initialStartSeekRetryCountRef.current = 0;

        // 再生開始前の seekTo は、スマホでは再生開始時に捨てられて 0 秒付近から
        // 再生される（iframe の start 指定も効かなくなる）。再生前の位置合わせは
        // iframe の start に任せ、すでに再生・一時停止している場合だけここで合わせる。
        // 再生開始後のずれは handlePlayerStateChange が PLAYING で補正する。
        setTimeout(() => {
          const player = playerRef.current;
          const activeVideoId =
            playerRefVideoIdRef.current ??
            (typeof player?.getVideoData === "function"
              ? (player.getVideoData()?.video_id ?? null)
              : null);
          if (!player || activeVideoId !== readyVideoId) {
            return;
          }
          if (!hasPlaybackStarted(player)) {
            return;
          }
          const playerTime = Number(player.getCurrentTime?.());
          if (Number.isFinite(playerTime) && playerTime >= playbackTarget - 1) {
            return;
          }
          if (typeof player.seekTo === "function") {
            player.seekTo(playbackTarget, true);
            lastKnownCurrentTimeRef.current = playbackTarget;
            setPlayerCurrentTime(playbackTarget);
            globalPlayer.setCurrentTime(playbackTarget);
            initialStartSeekRetryCountRef.current += 1;
          }
        }, 100);
      } else {
        initialStartSeekRef.current = null;
        initialStartSeekRetryCountRef.current = 0;
        if (!shouldRestorePosition && currentVideoId !== previousVideoId) {
          setHasRestoredPosition(false);
        }
      }

      // if any seek was requested before the player was ready, perform it now
      if (pendingSeekRef.current !== null) {
        try {
          const s = pendingSeekRef.current;
          pendingSeekRef.current = null;
          if (typeof event.target.seekTo === "function") {
            event.target.seekTo(s, true);
            lastKnownCurrentTimeRef.current = s;
            globalPlayer.setCurrentTime(s);
          }
        } catch (err) {
          // ignore
        }
      }

      return true;
    },
    [
      originalHandlePlayerOnReady,
      updatePlayerSnapshot,
      applyPersistedVolume,
      currentSong?.video_id,
      currentSong?.start,
      startTime,
      videoId,
      previousVideoId,
      globalPlayer.currentTime,
      hasRestoredPosition,
    ],
  );

  /**
   * プレイヤーの状態が変化したとき
   */
  const handlePlayerStateChange = useCallback(
    (event: YouTubeEvent<number> & { target: YouTubePlayerWithVideoData }) => {
      const playingVideoId = event.target.getVideoData?.()?.video_id;
      if (
        playingVideoId &&
        currentSong?.video_id &&
        playingVideoId !== currentSong.video_id
      ) {
        // 別動画への切替中に届いた旧動画の通知で、新しい曲のシークを消費しない。
        return;
      }

      const currentTime =
        typeof event.target.getCurrentTime === "function"
          ? event.target.getCurrentTime()
          : NaN;
      const duration =
        typeof event.target.getDuration === "function"
          ? Number(event.target.getDuration())
          : NaN;
      const initialPlaybackTarget = initialPlaybackTargetRef.current;
      const isBeforeInitialPlaybackTarget =
        initialPlaybackTarget !== null &&
        Number.isFinite(initialPlaybackTarget) &&
        initialPlaybackTarget > 0 &&
        typeof currentTime === "number" &&
        Number.isFinite(currentTime) &&
        currentTime < initialPlaybackTarget - 1;
      const isUnloadedVideo = !Number.isFinite(duration) || duration <= 0;
      const isEndedBeforeVideoEnd =
        event.data === 0 &&
        Number.isFinite(duration) &&
        duration > 0 &&
        typeof currentTime === "number" &&
        Number.isFinite(currentTime) &&
        currentTime < duration - 2;
      const shouldDeferPlaybackState =
        (isBeforeInitialPlaybackTarget &&
          (event.data === 1 || event.data === 0)) ||
        (event.data === 0 && (isUnloadedVideo || isEndedBeforeVideoEnd));

      // 開始位置へ到達する前、または動画未ロード時の PLAYING / ENDED を
      // 通常の再生監視へ渡すと、読み込み中の 0:00 を再生終了とみなして
      // 次曲へ進んでしまうため、シーク完了・本再生開始まで保留する。
      if (!shouldDeferPlaybackState) {
        originalHandleStateChange(event);
      }
      updatePlayerSnapshot(event.target);

      const requestedStartTime = initialStartSeekRef.current;
      const currentSongKey = currentSong
        ? `${currentSong.video_id}-${currentSong.start}`
        : null;
      if (
        requestedStartTime !== null &&
        Number.isFinite(requestedStartTime) &&
        requestedStartTime > 0
      ) {
        if (
          typeof currentTime === "number" &&
          Number.isFinite(currentTime) &&
          currentTime >= requestedStartTime - 1
        ) {
          setIsMembersOnlyPlayerRecovering(false);
          if (membersOnlyRecoveryTimeoutRef.current !== null) {
            window.clearTimeout(membersOnlyRecoveryTimeoutRef.current);
            membersOnlyRecoveryTimeoutRef.current = null;
          }
        }

        // 未開始・バッファリング中は getCurrentTime() が予約中のシーク先を返し、
        // 実際には 0 秒付近から再生が始まることがある（スマホで確認）。
        // 開始位置への到達判定と補正シークは、再生中の時刻だけで行う。
        const isPlayingState = event.data === PLAYER_STATE_PLAYING;
        const hasPlayingTime =
          isPlayingState &&
          typeof currentTime === "number" &&
          Number.isFinite(currentTime);

        if (hasPlayingTime && currentTime >= requestedStartTime - 1) {
          initialStartSeekRef.current = null;
          initialPlaybackTargetRef.current = null;
          initialStartSeekRetryCountRef.current = 0;
          zeroStartSeekRetryAttemptedSongKeyRef.current = null;
        } else if (
          hasPlayingTime &&
          currentTime <= 1 &&
          currentSongKey &&
          zeroStartSeekRetryAttemptedSongKeyRef.current !== currentSongKey &&
          typeof event.target.seekTo === "function"
        ) {
          zeroStartSeekRetryAttemptedSongKeyRef.current = currentSongKey;
          setTimeout(() => {
            try {
              const latestCurrentTime =
                typeof event.target.getCurrentTime === "function"
                  ? event.target.getCurrentTime()
                  : NaN;
              if (
                typeof latestCurrentTime === "number" &&
                Number.isFinite(latestCurrentTime) &&
                latestCurrentTime > 1
              ) {
                return;
              }
              event.target.seekTo(requestedStartTime, true);
              lastKnownCurrentTimeRef.current = requestedStartTime;
              setPlayerCurrentTime(requestedStartTime);
              globalPlayer.setCurrentTime(requestedStartTime);
              initialStartSeekRetryCountRef.current += 1;
            } catch (_) {}
          }, 250);
        } else if (
          hasPlayingTime &&
          currentTime > 1 &&
          initialStartSeekRetryCountRef.current < 2 &&
          typeof event.target.seekTo === "function"
        ) {
          event.target.seekTo(requestedStartTime, true);
          lastKnownCurrentTimeRef.current = requestedStartTime;
          setPlayerCurrentTime(requestedStartTime);
          globalPlayer.setCurrentTime(requestedStartTime);
          initialStartSeekRetryCountRef.current += 1;
        }
      }

      if (event.data === 1) {
        setIsMembersOnlyPlayerRecovering(false);
        if (membersOnlyRecoveryTimeoutRef.current !== null) {
          window.clearTimeout(membersOnlyRecoveryTimeoutRef.current);
          membersOnlyRecoveryTimeoutRef.current = null;
        }
      }
    },
    [
      currentSong,
      globalPlayer,
      originalHandleStateChange,
      updatePlayerSnapshot,
    ],
  );

  const handlePlayerError = useCallback(
    (event: YouTubeEvent<number>) => {
      const errorCode = Number(event.data);
      const currentSongKey = currentSong
        ? `${currentSong.video_id}-${currentSong.start}`
        : null;

      if (!currentSong?.is_members_only || !currentSongKey) {
        return;
      }

      if (errorCode !== 101 && errorCode !== 150) {
        return;
      }

      if (membersOnlyReloadAttemptedSongKeyRef.current === currentSongKey) {
        return;
      }

      membersOnlyReloadAttemptedSongKeyRef.current = currentSongKey;
      membersOnlyLoadVideoByIdAttemptedSongKeyRef.current = null;
      setIsMembersOnlyPlayerRecovering(false);
      if (membersOnlyRecoveryTimeoutRef.current !== null) {
        window.clearTimeout(membersOnlyRecoveryTimeoutRef.current);
        membersOnlyRecoveryTimeoutRef.current = null;
      }
      playerRef.current = null;
      playerRefVideoIdRef.current = null;
      setIsPlayerReady(false);
      pendingSeekRef.current = null;
      initialStartSeekRef.current = null;
      initialStartSeekRetryCountRef.current = 0;
      zeroStartSeekRetryAttemptedSongKeyRef.current = null;
      resetPlayer();
    },
    [currentSong, resetPlayer],
  );

  const changeVolume = useCallback(
    (volume: number) => {
      if (!isPlayerReady || !playerRef.current) return;
      try {
        const clampedVolume = Math.min(Math.max(Math.round(volume), 0), 100);
        if (typeof playerRef.current.setVolume === "function") {
          playerRef.current.setVolume(clampedVolume);
        }
        setPlayerVolume(clampedVolume);
        if (clampedVolume > 0 && isMuted) {
          try {
            if (typeof playerRef.current.unMute === "function") {
              playerRef.current.unMute();
            }
          } catch (_) {}
          setIsMuted(false);
        } else if (clampedVolume === 0 && !isMuted) {
          // 音量が0になったらミュート扱いにする
          try {
            if (typeof playerRef.current.mute === "function") {
              playerRef.current.mute();
            }
          } catch (_) {}
          setIsMuted(true);
        }
      } catch (_) {
        // ignore
      }
    },
    [isPlayerReady, isMuted, setPlayerVolume, setIsMuted],
  );

  const setMuted = useCallback(
    (muted: boolean) => {
      try {
        if (playerRef.current) {
          if (muted) {
            if (typeof playerRef.current.mute === "function") {
              playerRef.current.mute();
            }
          } else {
            if (typeof playerRef.current.unMute === "function") {
              playerRef.current.unMute();
            }
          }
        }
      } catch (_) {}
      setIsMuted(muted);
    },
    [setIsMuted],
  );

  const playVideo = useCallback(() => {
    if (
      !playerRef.current ||
      typeof playerRef.current.playVideo !== "function"
    ) {
      return;
    }
    try {
      playerRef.current.playVideo();
    } catch (error) {
      console.error("Failed to play video:", error);
    }
  }, []);

  const pauseVideo = useCallback(() => {
    if (
      !playerRef.current ||
      typeof playerRef.current.pauseVideo !== "function"
    ) {
      return;
    }
    try {
      playerRef.current.pauseVideo();
    } catch (error) {
      console.error("Failed to pause video:", error);
    }
  }, []);

  // 重複/同時の同一絶対時間へのシークを避ける
  // - UIや合成イベントが重複したplayer.seekTo呼び出しを引き起こすのを防ぐ
  const lastRequestedSeekRef = useRef<{ value: number; ts: number } | null>(
    null,
  );

  /**
   * プレイヤーを絶対時間（秒）にシークする。プレイヤーがまだ準備できていない場合は、準備完了後にシークをキューに入れる
   * @param absoluteSeconds シーク先の絶対時間=YouTubeプレイヤー上の時間（秒）
   */
  const seekToAbsolute = useCallback(
    (absoluteSeconds: number) => {
      if (
        !playerRef.current ||
        typeof playerRef.current.seekTo !== "function"
      ) {
        pendingSeekRef.current = absoluteSeconds;
        return;
      }

      try {
        const boundedAbsolute =
          playerDuration > 0
            ? Math.min(Math.max(absoluteSeconds, 0), playerDuration)
            : Math.max(absoluteSeconds, 0);

        // DEDUP: もし現在同一の絶対時間へのシークが進行中であれば、重複して同じシークを送らない
        if (
          seekInFlightRef.current !== null &&
          Math.abs((seekInFlightRef.current || 0) - boundedAbsolute) < 0.25
        ) {
          return;
        }

        // DEDUP: 短時間内に同一のリクエストが繰り返されるのを無視
        const now = Date.now();
        const last = lastRequestedSeekRef.current;
        if (
          last &&
          Math.abs(last.value - boundedAbsolute) < 0.25 &&
          now - last.ts < 500
        ) {
          return;
        }
        lastRequestedSeekRef.current = { value: boundedAbsolute, ts: now };

        // 進行中のシークを更新
        seekInFlightRef.current = boundedAbsolute;
        setSeekInFlight(boundedAbsolute);

        // シーク実行
        playerRef.current.seekTo(boundedAbsolute, true);

        // 進行中のシークを更新
        try {
          lastKnownCurrentTimeRef.current = boundedAbsolute;
          setPlayerCurrentTime(boundedAbsolute);
        } catch (_) {}
        globalPlayer.setCurrentTime(boundedAbsolute);

        // ガード処理: もし何らかの理由でシーク完了イベントが来ない場合、3秒後にシーク中状態をクリアする
        setTimeout(() => {
          if (seekInFlightRef.current === boundedAbsolute) {
            seekInFlightRef.current = null;
            setSeekInFlight(null);
          }
        }, 3000);
      } catch (error) {
        console.error("Failed to seek:", error);
      }
    },
    [playerDuration, globalPlayer],
  );

  useEffect(() => {
    globalPlayer.setSeekTo(seekToAbsolute);
    return () => {
      globalPlayer.setSeekTo(null);
    };
  }, [seekToAbsolute, globalPlayer]);

  useEffect(() => {
    if (!isPlayerReady || !playerRef.current) return;
    if (globalPlayer.isMinimized) return;
    try {
      applyPersistedVolume(playerRef.current);
    } catch (_) {}
  }, [isPlayerReady, globalPlayer.isMinimized, applyPersistedVolume]);

  useEffect(() => {
    if (!isPlayerReady || !playerRef.current || !isPlaying) return;

    let lastTime =
      typeof playerRef.current.getCurrentTime === "function"
        ? playerRef.current.getCurrentTime()
        : 0;

    const interval = setInterval(() => {
      if (
        playerRef.current &&
        typeof playerRef.current.getCurrentTime === "function"
      ) {
        const currentTime = playerRef.current.getCurrentTime();
        if (Number.isFinite(currentTime)) {
          // detect seek-in-flight completion
          const inFlight = seekInFlightRef.current;
          if (inFlight !== null && Math.abs(currentTime - inFlight) <= 1.0) {
            // consider seek completed
            seekInFlightRef.current = null;
            setSeekInFlight(null);
            // ensure UI reflects the final settled time
            lastKnownCurrentTimeRef.current = currentTime;
            setPlayerCurrentTime(currentTime);
            try {
              globalPlayer.setCurrentTime(currentTime);
            } catch (_) {}
          }

          if (Math.abs(currentTime - lastTime) >= 0.25) {
            lastTime = currentTime;
            lastKnownCurrentTimeRef.current = currentTime;
            setPlayerCurrentTime(currentTime);
          }
        }
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isPlayerReady, isPlaying]);

  useEffect(() => {
    return () => {
      syncCurrentTimeFromPlayer();
    };
  }, [syncCurrentTimeFromPlayer]);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      if (
        playerRef.current &&
        typeof playerRef.current.getCurrentTime === "function"
      ) {
        const time = Number(playerRef.current.getCurrentTime());
        if (!Number.isFinite(time)) return;
        if (time <= 0 && lastKnownCurrentTimeRef.current > 0.25) return;
        lastKnownCurrentTimeRef.current = time;
        globalPlayer.setCurrentTime(time);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, globalPlayer]);

  useEffect(() => {
    if (!currentSong) {
      membersOnlyReloadAttemptedSongKeyRef.current = null;
      membersOnlyLoadVideoByIdAttemptedSongKeyRef.current = null;
      zeroStartSeekRetryAttemptedSongKeyRef.current = null;
      setIsMembersOnlyPlayerRecovering(false);
      if (membersOnlyRecoveryTimeoutRef.current !== null) {
        window.clearTimeout(membersOnlyRecoveryTimeoutRef.current);
        membersOnlyRecoveryTimeoutRef.current = null;
      }
      globalPlayer.setCurrentSong(null);
      setPreviousVideoId(null);
      return;
    }

    const currentSongKey = `${currentSong.video_id}-${currentSong.start}`;
    if (membersOnlyReloadAttemptedSongKeyRef.current !== currentSongKey) {
      membersOnlyReloadAttemptedSongKeyRef.current = null;
    }
    if (
      membersOnlyLoadVideoByIdAttemptedSongKeyRef.current !== currentSongKey
    ) {
      membersOnlyLoadVideoByIdAttemptedSongKeyRef.current = null;
    }
    if (zeroStartSeekRetryAttemptedSongKeyRef.current !== currentSongKey) {
      zeroStartSeekRetryAttemptedSongKeyRef.current = null;
    }

    const currentVideoId = currentSong.video_id;

    if (currentVideoId !== previousVideoId) {
      if (previousVideoId !== null) {
        globalPlayer.setCurrentTime(0);
        lastKnownCurrentTimeRef.current = 0;
        setHasRestoredPosition(false);
      }
      setPreviousVideoId(currentVideoId);
    }

    globalPlayer.setCurrentSong(currentSong);
  }, [currentSong, globalPlayer, previousVideoId]);

  // videoId が変わったら古い player 参照をクリアして、
  // iframe 差し替え中に stale な player を呼ばないようにする（YouTube 側の PlayerProxy エラー対策）
  //
  // NOTE:
  // - テストやプレイヤーの onReady が同一フレーム内で発生した場合、
  //   既に `playerRef` が新しい videoId を指していることがある。
  // - そのため、既存の player が既に new `videoId` を表している場合は
  //   参照をクリアしない（誤って ready 状態を消してしまうのを防ぐ）。
  useEffect(() => {
    const requestedStartTime = Number(latestStartTimeRef.current ?? 0);
    const initialStartTime =
      videoId && Number.isFinite(requestedStartTime) && requestedStartTime > 0
        ? requestedStartTime
        : null;
    const resetInitialSeekStateForVideo = () => {
      initialStartSeekRef.current = initialStartTime;
      initialPlaybackTargetRef.current = initialStartTime;
      initialStartSeekRetryCountRef.current = 0;
      zeroStartSeekRetryAttemptedSongKeyRef.current = null;
    };

    let shouldClear = true;
    try {
      const now = Date.now();
      const recentReady =
        !!lastPlayerReadyAtRef.current &&
        now - lastPlayerReadyAtRef.current < 200;
      if (
        recentReady &&
        !previousVideoIdRef.current &&
        !playerRefVideoIdRef.current
      ) {
        shouldClear = false;
      } else if (playerRefVideoIdRef.current) {
        shouldClear = playerRefVideoIdRef.current !== videoId;
      } else if (!playerRef.current) {
        shouldClear = true;
      } else if (typeof playerRef.current.getVideoData === "function") {
        const vid = playerRef.current.getVideoData()?.video_id ?? null;
        shouldClear = vid !== videoId;
      } else {
        const initialLoadRace =
          !previousVideoIdRef.current &&
          !!lastPlayerReadyAtRef.current &&
          Date.now() - lastPlayerReadyAtRef.current < 200;
        shouldClear = !initialLoadRace;
      }
    } catch (_) {
      shouldClear = true;
    }

    if (shouldClear) {
      playerRef.current = null;
      playerRefVideoIdRef.current = null;
      membersOnlyLoadVideoByIdAttemptedSongKeyRef.current = null;
      setIsMembersOnlyPlayerRecovering(false);
      if (membersOnlyRecoveryTimeoutRef.current !== null) {
        window.clearTimeout(membersOnlyRecoveryTimeoutRef.current);
        membersOnlyRecoveryTimeoutRef.current = null;
      }
      setIsPlayerReady(false);
      pendingSeekRef.current = null;
      // 共有 iframe は videoId の変更では再マウントされず、新しい onReady が
      // 来ないことがあるため、動画切替時点で初期シーク待ちを再設定する。
      resetInitialSeekStateForVideo();
    } else {
      // もし getVideoDataが利用できないためにクリアを遅延していた場合、マイクロタスクをスケジュールして、何も設定されなければ playerRefVideoIdRef を再確認してクリアする
      const recentlyReady =
        !!lastPlayerReadyAtRef.current &&
        Date.now() - lastPlayerReadyAtRef.current < 200;
      if (playerRef.current && !playerRefVideoIdRef.current && !recentlyReady) {
        setTimeout(() => {
          try {
            if (!playerRefVideoIdRef.current && playerRef.current) {
              playerRef.current = null;
              playerRefVideoIdRef.current = null;
              setIsPlayerReady(false);
              pendingSeekRef.current = null;
              resetInitialSeekStateForVideo();
            }
          } catch (_) {}
        }, 0);
      }
    }
  }, [videoId]);

  useEffect(() => {
    if (!playerRef.current) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        try {
          if (
            playerRef.current &&
            typeof playerRef.current.getCurrentTime === "function" &&
            typeof playerRef.current.seekTo === "function"
          ) {
            const currentTime = playerRef.current.getCurrentTime();
            const delta = event.key === "ArrowLeft" ? -10 : 10;
            let newTime = Math.max(0, currentTime + delta);
            if (typeof playerRef.current.getDuration === "function") {
              const dur = playerRef.current.getDuration();
              if (Number.isFinite(dur)) newTime = Math.min(newTime, dur);
            } else if (playerDuration > 0) {
              newTime = Math.min(newTime, playerDuration);
            }
            playerRef.current.seekTo(newTime, true);
            try {
              lastKnownCurrentTimeRef.current = newTime;
              globalPlayer.setCurrentTime(newTime);
            } catch (_) {}
          }
        } catch (_) {}
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [playerDuration, globalPlayer]);

  useEffect(() => {
    globalPlayer.setIsPlaying(isPlaying);
  }, [isPlaying, globalPlayer]);

  const playerControls = {
    isReady: isPlayerReady && Boolean(playerRef.current),
    play: playVideo,
    pause: pauseVideo,
    seekTo: seekToAbsolute,
    setVolume: changeVolume,
    mute: () => setMuted(true),
    unMute: () => setMuted(false),
    currentTime: playerCurrentTime,
    /** currently requested seek (seconds) or null */
    seekInFlight: seekInFlight,
    volume: playerVolume,
    isMuted,
    duration: playerDuration,
  };

  return {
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
    hasRestoredPosition,
    setHasRestoredPosition,
    previousVideoId,
    setPreviousVideoId,
    playerControls,
    syncCurrentTimeFromPlayer,
  } as const;
}
