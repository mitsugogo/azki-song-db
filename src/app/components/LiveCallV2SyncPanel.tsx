"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Checkbox, Textarea } from "@mantine/core";
import type { Song } from "../types/song";
import { acquireAutoAdvanceLock } from "../lib/autoAdvanceLock";
import {
  parseLiveCallV2,
  parseLiveCallV2Entries,
  type LiveCallV2Entry,
} from "../lib/liveCallV2";
import {
  applyLiveCallV2Tap,
  convertLiveCallV1ToV2,
  formatLrcTime,
  getLiveCallV2SyncTargets,
  serializeLiveCallV2Entries,
  shiftLiveCallV2Entries,
} from "../lib/liveCallV2Sync";

/** getCurrentTime() の値が更新されない間に先読み補間する上限（秒） */
const MAX_EXTRAPOLATION_SECONDS = 0.5;
/** 行をクリックしたとき、何秒前から再生するか */
const SEEK_PREROLL_SECONDS = 3;

type YouTubeLikePlayer = {
  getCurrentTime?: () => number;
  getPlayerState?: () => number;
};

/**
 * YouTube プレイヤーの時刻を、タップした瞬間の値として推定する。
 * iframe API の getCurrentTime() は飛び飛びに更新されるので、
 * 値が変わった瞬間を基準にして経過時間を足す。
 */
const usePlayerClock = (
  getPlayer: () => YouTubeLikePlayer | null,
  active: boolean,
) => {
  const anchorRef = useRef({ value: -1, at: 0 });

  useEffect(() => {
    if (!active) return;
    let frameId = 0;
    const tick = () => {
      const player = getPlayer();
      const value = Number(player?.getCurrentTime?.());
      if (Number.isFinite(value) && value !== anchorRef.current.value) {
        anchorRef.current = { value, at: performance.now() };
      }
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [active, getPlayer]);

  return useCallback((): number | null => {
    const player = getPlayer();
    const raw = Number(player?.getCurrentTime?.());
    if (!Number.isFinite(raw)) return null;
    const isPlaying = player?.getPlayerState?.() === 1;
    const { value, at } = anchorRef.current;
    if (!isPlaying || value !== raw) return raw;
    const elapsed = (performance.now() - at) / 1000;
    return raw + Math.min(Math.max(0, elapsed), MAX_EXTRAPOLATION_SECONDS);
  }, [getPlayer]);
};

const getInitialText = (song: Song, savedText?: string | null) =>
  savedText?.trim()
    ? savedText
    : song.live_call_v2?.trim()
      ? song.live_call_v2
      : convertLiveCallV1ToV2(song.live_call);

type SaveStatus = "idle" | "saving" | "saved" | "error";

type LiveCallV2SyncPanelProps = {
  song: Song;
  /** このページで保存済みのテキスト（再読み込みまでの間、シートの値より優先する） */
  savedText?: string | null;
  /** シートへの保存に成功したとき */
  onSaved: (text: string) => void;
  getPlayer: () => YouTubeLikePlayer | null;
  seekTo: (seconds: number) => void;
  /** 調整中のテキストを表示に反映する。null で元に戻す */
  onPreviewChange: (text: string | null) => void;
};

/**
 * 管理者向け：曲を聞きながらタップしてコールのタイミングを記録する
 */
export default function LiveCallV2SyncPanel({
  song,
  savedText,
  onSaved,
  getPlayer,
  seekTo,
  onPreviewChange,
}: LiveCallV2SyncPanelProps) {
  const [open, setOpen] = useState(false);
  const [armed, setArmed] = useState(false);
  const [entries, setEntries] = useState<LiveCallV2Entry[]>(() =>
    parseLiveCallV2Entries(getInitialText(song, savedText)),
  );
  const [includeClears, setIncludeClears] = useState(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState("");
  const [history, setHistory] = useState<
    { entries: LiveCallV2Entry[]; cursor: number }[]
  >([]);
  const [cursor, setCursor] = useState(0);
  const [copied, setCopied] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);

  const getTime = usePlayerClock(getPlayer, open);
  const targets = useMemo(
    () => getLiveCallV2SyncTargets(entries, { includeClears }),
    [entries, includeClears],
  );
  // テキスト欄の内容。タップなどで entries が変わったときは書き直し、
  // テキスト欄を直接編集したときは入力をそのまま残す（カーソルが飛ばないように）
  const [text, setText] = useState(() => serializeLiveCallV2Entries(entries));
  const isTextValid = !text.trim() || parseLiveCallV2(text) !== null;

  const applyEntries = useCallback((next: LiveCallV2Entry[]) => {
    setEntries(next);
    setText(serializeLiveCallV2Entries(next));
  }, []);

  const handleTextChange = (value: string) => {
    setText(value);
    setEntries(parseLiveCallV2Entries(value));
  };

  useEffect(() => {
    onPreviewChange(open ? text : null);
  }, [open, text, onPreviewChange]);

  useEffect(() => () => onPreviewChange(null), [onPreviewChange]);

  // パネルを開いている間は、次の曲へ自動で進まない
  useEffect(() => {
    if (!open) return;
    return acquireAutoAdvanceLock();
  }, [open]);

  const pushHistory = useCallback(() => {
    setHistory((prev) => [...prev.slice(-99), { entries, cursor }]);
  }, [entries, cursor]);

  const tap = useCallback(() => {
    const target = targets[cursor];
    const time = getTime();
    if (!target || time === null) return;
    pushHistory();
    applyEntries(applyLiveCallV2Tap(entries, target, time));
    setCursor((prev) => prev + 1);
  }, [targets, cursor, getTime, pushHistory, applyEntries, entries]);

  const undo = useCallback(() => {
    const last = history[history.length - 1];
    if (!last) return;
    applyEntries(last.entries);
    setCursor(last.cursor);
    setHistory((prev) => prev.slice(0, -1));
  }, [history, applyEntries]);

  const shift = (delta: number) => {
    pushHistory();
    applyEntries(shiftLiveCallV2Entries(entries, delta));
  };

  const reset = () => {
    pushHistory();
    applyEntries(parseLiveCallV2Entries(getInitialText(song, savedText)));
    setCursor(0);
  };

  const toggleIncludeClears = (checked: boolean) => {
    // 対象の並びが変わるので、今の対象と同じ時刻以降の最初の対象に合わせる
    const currentTime = targets[cursor]?.time ?? Infinity;
    const nextTargets = getLiveCallV2SyncTargets(entries, {
      includeClears: checked,
    });
    const nextCursor = nextTargets.findIndex(
      (target) => target.time >= currentTime,
    );
    setIncludeClears(checked);
    setCursor(nextCursor < 0 ? nextTargets.length : nextCursor);
  };

  const save = async () => {
    setSaveStatus("saving");
    setSaveError("");
    try {
      const response = await fetch("/api/admin/google-sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-song-live-call-v2",
          videoId: song.video_id,
          start: song.start,
          matchTitle: song.hl?.ja?.title || song.title,
          matchArtist: song.hl?.ja?.artist || song.artist,
          matchAlbum: song.hl?.ja?.album || song.album,
          liveCallV2: text,
        }),
      });
      if (!response.ok) {
        let message = "保存に失敗しました";
        try {
          const body = (await response.json()) as { error?: unknown };
          if (typeof body.error === "string") message = body.error;
        } catch {
          // JSON でなければ既定のメッセージを使う
        }
        throw new Error(message);
      }
      const result = (await response.json()) as {
        sheetName?: string;
        rowNumber?: number;
      };
      onSaved(text);
      setSaveStatus("saved");
      setSaveError(
        result.sheetName && result.rowNumber
          ? `${result.sheetName} ${result.rowNumber}行目に保存しました`
          : "保存しました",
      );
    } catch (error) {
      setSaveStatus("error");
      setSaveError(
        error instanceof Error ? error.message : "保存に失敗しました",
      );
    }
  };

  const jumpTo = (index: number) => {
    const target = targets[index];
    if (!target) return;
    setCursor(index);
    seekTo(Math.max(0, target.time - SEEK_PREROLL_SECONDS));
  };

  // 記録モード中は Space でタップ、Backspace で1つ戻す
  useEffect(() => {
    if (!open || !armed) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const element = event.target as HTMLElement | null;
      if (
        element &&
        (element.tagName === "INPUT" ||
          element.tagName === "TEXTAREA" ||
          element.isContentEditable)
      ) {
        return;
      }
      if (event.code === "Space") {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (!event.repeat) tap();
      } else if (event.code === "Backspace") {
        event.preventDefault();
        event.stopImmediatePropagation();
        undo();
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [open, armed, tap, undo]);

  // 次にタップする行を見える位置に保つ
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${cursor}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  if (!song.live_call_v2 && !song.live_call) return null;

  return (
    <div
      className="mt-2 rounded border border-dashed border-pink-300 p-2 text-xs dark:border-pink-700"
      data-testid="live-call-v2-sync-panel"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-pink-600 dark:text-pink-300">
          コールv2 タイミング調整（管理者）
        </span>
        <Button
          size="compact-xs"
          variant="light"
          color="pink"
          onClick={() => {
            setOpen((prev) => !prev);
            setArmed(false);
          }}
        >
          {open ? "閉じる" : "開く"}
        </Button>
      </div>

      {open && (
        <div className="mt-2 flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <Button
              size="compact-sm"
              color={armed ? "red" : "gray"}
              variant={armed ? "filled" : "outline"}
              onClick={() => setArmed((prev) => !prev)}
            >
              {armed ? "● 記録中（Space でタップ）" : "記録モード OFF"}
            </Button>
            <Button
              size="compact-sm"
              color="pink"
              onMouseDown={(event) => {
                event.preventDefault();
                tap();
              }}
              disabled={cursor >= targets.length}
            >
              TAP
            </Button>
            <Button
              size="compact-sm"
              variant="default"
              onClick={undo}
              disabled={history.length === 0}
            >
              1つ戻す
            </Button>
            <Button
              size="compact-sm"
              variant="default"
              onClick={() => shift(-0.1)}
            >
              全体 −0.1s
            </Button>
            <Button
              size="compact-sm"
              variant="default"
              onClick={() => shift(0.1)}
            >
              全体 +0.1s
            </Button>
            <Button size="compact-sm" variant="default" onClick={reset}>
              最初から
            </Button>
          </div>
          <Checkbox
            size="xs"
            color="pink"
            checked={includeClears}
            onChange={(event) =>
              toggleIncludeClears(event.currentTarget.checked)
            }
            label="コールを消すタイミングもタップする（一覧の「（コールを消す）」行）"
          />
          <p className="text-muted-foreground">
            記録モード中は Space でタップ、Backspace で1つ戻します。
            動画の上をクリックするとキーが動画側に取られるので、このパネルをクリックしてから押してください。
            行をクリックすると、その{SEEK_PREROLL_SECONDS}
            秒前から再生して、そこから記録し直せます。調整中の内容は上のコール表示にすぐ反映されます。
          </p>

          <ol
            ref={listRef}
            className="max-h-60 overflow-y-auto rounded bg-light-gray-100 dark:bg-gray-800"
          >
            {targets.map((target, index) => (
              <li
                key={`${target.kind}-${target.entryIndex}-${target.segmentIndex}`}
              >
                <button
                  type="button"
                  data-index={index}
                  onClick={() => jumpTo(index)}
                  className={`flex w-full gap-2 px-2 py-0.5 text-left ${
                    index === cursor
                      ? "bg-pink-500 text-white"
                      : index < cursor
                        ? "text-muted-foreground"
                        : ""
                  } ${target.kind === "clear" ? "italic opacity-80" : ""}`}
                >
                  <span className="w-6 shrink-0 text-right tabular-nums">
                    {index + 1}
                  </span>
                  <span className="w-16 shrink-0 tabular-nums">
                    {formatLrcTime(target.time)}
                  </span>
                  <span className="truncate">{target.label}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="text-muted-foreground">
            {cursor < targets.length
              ? `次: ${cursor + 1} / ${targets.length}「${targets[cursor].label}」`
              : "すべて記録しました"}
          </div>

          <Textarea
            value={text}
            onChange={(event) => handleTextChange(event.currentTarget.value)}
            onFocus={pushHistory}
            error={isTextValid ? undefined : "v2 の書式として読み取れません"}
            spellCheck={false}
            autosize
            minRows={3}
            maxRows={10}
            styles={{ input: { fontFamily: "monospace", fontSize: 11 } }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="compact-sm"
              color="pink"
              onClick={save}
              loading={saveStatus === "saving"}
              disabled={!isTextValid}
            >
              シートに保存
            </Button>
            <Button size="compact-sm" variant="default" onClick={copy}>
              {copied ? "コピーしました" : "v2 テキストをコピー"}
            </Button>
            {saveError && (
              <span
                className={
                  saveStatus === "error"
                    ? "text-red-600 dark:text-red-400"
                    : "text-green-700 dark:text-green-400"
                }
                role="status"
              >
                {saveError}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
