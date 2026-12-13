"use client";

import { useImperativeHandle, useState, type Ref } from "react";
import { Box } from "@mantine/core";

export type SeichiMapHoveredLocation = {
  name: string;
  /** 地図の枠の左上からの位置（px） */
  x: number;
  y: number;
};

export type SeichiMapHoverTooltipHandle = {
  set: (location: SeichiMapHoveredLocation | null) => void;
};

/**
 * 地図のピンにマウスを乗せたときの地点名。表示の状態はこの部品の中だけで持ち、
 * ピンをなぞるたびに聖地マップのページ全体を描き直さないようにする。
 */
export function SeichiMapHoverTooltip({
  ref,
}: {
  ref: Ref<SeichiMapHoverTooltipHandle>;
}) {
  const [location, setLocation] = useState<SeichiMapHoveredLocation | null>(
    null,
  );
  useImperativeHandle(ref, () => ({ set: setLocation }), []);

  if (!location) return null;
  return (
    <Box
      className="pointer-events-none absolute z-2 max-w-65 -translate-x-1/2 -translate-y-full rounded-md bg-gray-900/92 px-2.5 py-1.5 text-xs font-semibold leading-tight text-white shadow-lg"
      style={{
        left: location.x,
        top: location.y - 12,
        zIndex: 1000,
      }}
    >
      {location.name}
    </Box>
  );
}
