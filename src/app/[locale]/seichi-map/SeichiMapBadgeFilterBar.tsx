"use client";

import type { ReactNode } from "react";
import {
  Box,
  Button,
  CloseButton,
  Group,
  Loader,
  Paper,
  Progress,
  Text,
} from "@mantine/core";
import { FiAward } from "react-icons/fi";
import type { SeichiMapAchievementRarityName } from "../../types/seichiMapAchievements";
import { SEICHI_MAP_RARITY_COLORS } from "./achievementText";
import { SeichiMapRarityTag } from "./SeichiMapPlayerCard";

type Props = {
  name: string;
  rarity: SeichiMapAchievementRarityName | null;
  /** 対象地点の取得中か */
  loading: boolean;
  done: number;
  total: number;
  /** 次のグレードに届く位置（0〜100）。目盛りを出さないときは null */
  nextTierPercent: number | null;
  /** 進捗（件数とバー）を出すか。訪問状況を見られないときは false にし、取得中の表示だけ残す */
  showProgress?: boolean;
  /** 未訪問だけに絞るトグル。訪問状況を見られないときは省略 */
  unvisited?: {
    label: string;
    pressed: boolean;
    onToggle: () => void;
  };
  clearLabel: string;
  onClear: () => void;
  /** 右端に並べる操作（レイヤーボタンなど） */
  trailing?: ReactNode;
};

/**
 * バッジの対象地点で絞り込んでいる間、進捗の行をこの表示に切り替える。
 * レア度の色の枠で絞り込み中だと分かるようにし、進捗バーの目盛りで次のグレードを示す。
 */
export function SeichiMapBadgeFilterBar({
  name,
  rarity,
  loading,
  done,
  total,
  nextTierPercent,
  showProgress = true,
  unvisited,
  clearLabel,
  onClear,
  trailing,
}: Props) {
  const color = rarity ? SEICHI_MAP_RARITY_COLORS[rarity] : "pink";
  const percent = total > 0 ? (done / total) * 100 : 0;

  return (
    <Paper
      radius="md"
      px="xs"
      py={4}
      role="group"
      aria-label={name}
      aria-busy={loading}
      data-loading={loading ? "true" : undefined}
      style={{
        border: `1px solid var(--mantine-color-${color}-light-color)`,
        background: `var(--mantine-color-${color}-light)`,
      }}
    >
      <Group gap={6} wrap="nowrap">
        <FiAward
          size={16}
          aria-hidden="true"
          color={`var(--mantine-color-${color}-light-color)`}
          style={{ flexShrink: 0 }}
        />
        {rarity ? <SeichiMapRarityTag rarity={rarity} /> : null}
        <Text size="sm" fw={700} lineClamp={1} className="min-w-0 flex-1">
          {name}
        </Text>
        {loading ? (
          <Loader size={14} color={color} />
        ) : showProgress ? (
          <Text size="xs" fw={700} style={{ whiteSpace: "nowrap" }}>
            {done} / {total}
          </Text>
        ) : null}
        {unvisited ? (
          <Button
            size="compact-xs"
            radius="xl"
            color="pink"
            variant={unvisited.pressed ? "filled" : "default"}
            aria-pressed={unvisited.pressed}
            onClick={unvisited.onToggle}
          >
            {unvisited.label}
          </Button>
        ) : null}
        {trailing}
        <CloseButton size="sm" aria-label={clearLabel} onClick={onClear} />
      </Group>
      {loading || showProgress ? (
        <Box pos="relative" mt={4}>
          <Progress
            value={loading ? 100 : percent}
            striped={loading}
            animated={loading}
            color={loading ? "gray" : "pink"}
            radius="xl"
            size={6}
            aria-hidden="true"
          />
          {!loading && nextTierPercent !== null ? (
            <Box
              data-testid="seichi-map-badge-next-tier"
              aria-hidden="true"
              pos="absolute"
              top={-3}
              h={12}
              w={3}
              style={{
                left: `calc(${Math.min(100, Math.max(0, nextTierPercent))}% - 1.5px)`,
                borderRadius: 2,
                background: `var(--mantine-color-${color}-filled)`,
                boxShadow: "0 0 0 1px var(--mantine-color-body)",
              }}
            />
          ) : null}
        </Box>
      ) : null}
    </Paper>
  );
}
