"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  getLiveCallV2Countdown,
  getLiveCallV2View,
  isLiveCallV2Continuous,
  LIVE_CALL_V2_LEAD_SECONDS,
  type LiveCallV2Line,
} from "../lib/liveCallV2";

/** プレイヤーの currentTime は粗く更新されるので、これ以上は先読み補間しない */
const MAX_INTERPOLATION_SECONDS = 1;

/**
 * 再生中は requestAnimationFrame で currentTime を補間し、なめらかな時刻を返す
 */
export const useInterpolatedPlaybackTime = (
  currentTime: number,
  isPlaying: boolean,
): number => {
  const anchorRef = useRef({ time: currentTime, at: 0 });
  const [time, setTime] = useState(currentTime);

  useEffect(() => {
    anchorRef.current = { time: currentTime, at: performance.now() };
    setTime(currentTime);
  }, [currentTime]);

  useEffect(() => {
    if (!isPlaying) return;
    anchorRef.current = {
      time: anchorRef.current.time,
      at: performance.now(),
    };
    let frameId = 0;
    const tick = () => {
      const { time: anchorTime, at } = anchorRef.current;
      const elapsed = Math.min(
        Math.max(0, (performance.now() - at) / 1000),
        MAX_INTERPOLATION_SECONDS,
      );
      setTime(anchorTime + elapsed);
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying]);

  return time;
};

type LineRole = "previous" | "focus" | "next";

const renderText = (text: string) => (
  <span className="whitespace-pre-line">{text}</span>
);

const CallSegment = ({
  text,
  start,
  lineEnd,
  time,
  role,
  leadSeconds,
}: {
  text: string;
  start: number;
  lineEnd: number;
  time: number;
  role: LineRole;
  leadSeconds: number;
}) => {
  const state = time < start ? "pending" : time < lineEnd ? "on" : "done";
  const countdown =
    role === "previous"
      ? null
      : getLiveCallV2Countdown(start, time, leadSeconds);
  const textClass =
    state === "on"
      ? "text-pink-400 [text-shadow:0_0_10px_rgba(244,114,182,0.85)]"
      : state === "done"
        ? "text-pink-300/70"
        : "text-white";

  return (
    <span
      className="inline-flex flex-col items-stretch mx-1 align-top"
      data-testid="live-call-v2-call"
      data-state={state}
    >
      <span className={`transition-colors duration-100 ${textClass}`}>
        {renderText(text)}
      </span>
      {role !== "previous" && <CountdownBar countdown={countdown} />}
    </span>
  );
};

/** カウントダウンバー。countdown は残り割合（1 → 0）、null なら空 */
const CountdownBar = ({ countdown }: { countdown: number | null }) => (
  <span
    aria-hidden
    className="mt-1 block h-1 w-full overflow-hidden rounded-full bg-white/15"
  >
    <span
      data-testid="live-call-v2-countdown"
      className={`block h-full rounded-full ${
        countdown !== null && countdown < 0.25 ? "bg-pink-400" : "bg-white"
      }`}
      style={{ width: `${(countdown ?? 0) * 100}%` }}
    />
  </span>
);

const LiveCallV2LineView = ({
  line,
  time,
  role,
  leadSeconds,
}: {
  line: LiveCallV2Line;
  time: number;
  role: LineRole;
  leadSeconds: number;
}) => {
  const sizeClass =
    role === "focus" ? "text-base lg:text-lg font-bold" : "text-xs opacity-50";
  const textClass =
    role === "focus" ? "text-gray-100 font-bold" : "text-gray-300";
  const hasCall = line.segments.some((segment) => segment.type === "call");

  // コールのない行（「（クラップ）」など）は、行の時刻に向けてバーを出す
  if (!hasCall) {
    const countdown =
      role === "previous"
        ? null
        : getLiveCallV2Countdown(line.time, time, leadSeconds);
    return (
      <div
        className={`leading-snug ${sizeClass}`}
        data-testid={`live-call-v2-line-${role}`}
      >
        <span
          className="inline-flex flex-col items-stretch mx-1 align-top"
          data-testid="live-call-v2-note"
        >
          <span className={textClass}>
            {renderText(line.segments.map((segment) => segment.text).join(" "))}
          </span>
          {role !== "previous" && <CountdownBar countdown={countdown} />}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`leading-snug ${sizeClass}`}
      data-testid={`live-call-v2-line-${role}`}
    >
      {line.segments.map((segment, index) =>
        segment.type === "call" ? (
          <CallSegment
            key={index}
            text={segment.text}
            start={segment.start}
            lineEnd={line.end}
            time={time}
            role={role}
            leadSeconds={leadSeconds}
          />
        ) : (
          <span key={index} className={`mx-1 align-top ${textClass}`}>
            {renderText(segment.text)}
          </span>
        ),
      )}
    </div>
  );
};

type LiveCallV2DisplayProps = {
  lines: LiveCallV2Line[];
  currentTime: number;
  isPlaying: boolean;
  label: ReactNode;
  leadSeconds?: number;
};

/**
 * ライブコール v2 表示。リアルタイム歌詞のように前後の行を並べ、
 * コールは開始時刻で白 → ピンクに変わり、直前はカウントダウンバーが減っていく。
 */
export default function LiveCallV2Display({
  lines,
  currentTime,
  isPlaying,
  label,
  leadSeconds = LIVE_CALL_V2_LEAD_SECONDS,
}: LiveCallV2DisplayProps) {
  const time = useInterpolatedPlaybackTime(currentTime, isPlaying);
  const { focusIndex } = getLiveCallV2View(lines, time, leadSeconds);
  const focusLine = focusIndex >= 0 ? lines[focusIndex] : null;
  const previousCandidate = focusIndex > 0 ? lines[focusIndex - 1] : null;
  // 消去行で一度消えた行は、次のカウントダウン中も出さない
  const previousLine =
    focusLine &&
    previousCandidate &&
    isLiveCallV2Continuous(previousCandidate, focusLine)
      ? previousCandidate
      : null;
  const nextCandidate =
    focusIndex >= 0 && focusIndex + 1 < lines.length
      ? lines[focusIndex + 1]
      : null;
  // 消去行で一度消える場合は、次の行を先に見せない
  const nextLine =
    focusLine &&
    nextCandidate &&
    isLiveCallV2Continuous(focusLine, nextCandidate)
      ? nextCandidate
      : null;

  return (
    <div
      className="flex flex-row items-center gap-1 mt-2 p-2 text-sm rounded px-2 bg-gray-900 text-white"
      data-testid="live-call-v2"
    >
      <div className="flex items-center shrink-0 border-r pr-3 border-gray-600 text-gray-300">
        {label}
      </div>
      <div className="relative flex-1 min-w-0 ml-1 h-[5.5rem] overflow-hidden">
        <AnimatePresence initial={false}>
          {focusLine && (
            <motion.div
              key={focusIndex}
              className="absolute inset-0 flex flex-col justify-center gap-0.5"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16, transition: { duration: 0.15 } }}
              transition={{ type: "spring", damping: 24, stiffness: 220 }}
            >
              <div className="min-h-[1rem] truncate">
                {previousLine && (
                  <LiveCallV2LineView
                    line={previousLine}
                    time={time}
                    role="previous"
                    leadSeconds={leadSeconds}
                  />
                )}
              </div>
              <LiveCallV2LineView
                line={focusLine}
                time={time}
                role="focus"
                leadSeconds={leadSeconds}
              />
              <div className="min-h-[1rem]">
                {nextLine && (
                  <LiveCallV2LineView
                    line={nextLine}
                    time={time}
                    role="next"
                    leadSeconds={leadSeconds}
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
