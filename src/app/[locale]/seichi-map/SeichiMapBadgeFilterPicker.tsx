"use client";

import {
  Drawer,
  Modal,
  NavLink,
  Progress,
  ScrollArea,
  Stack,
  Text,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useLocale } from "next-intl";
import type { SeichiMapAchievementView } from "../../types/seichiMapAchievements";
import {
  getNextSeichiMapAchievementTier,
  getSeichiMapAchievementDisplayTier,
} from "./achievementTargets";
import { pickSeichiMapLocalizedText } from "./achievementText";
import { SeichiMapRarityTag } from "./SeichiMapPlayerCard";

type Props = {
  opened: boolean;
  onClose: () => void;
  title: string;
  /** listSeichiMapFilterableAchievements で並べたバッジ */
  items: readonly SeichiMapAchievementView[];
  /** いま絞り込みに使っているバッジ */
  activeId: string | null;
  onPick: (achievement: SeichiMapAchievementView) => void;
};

function BadgeRow({
  achievement,
  active,
  onPick,
}: {
  achievement: SeichiMapAchievementView;
  active: boolean;
  onPick: (achievement: SeichiMapAchievementView) => void;
}) {
  const locale = useLocale();
  const displayTier = getSeichiMapAchievementDisplayTier(achievement);
  const next = getNextSeichiMapAchievementTier(achievement);
  const goal = next?.requiredCount ?? achievement.denominator;
  const value = goal > 0 ? (achievement.progressCount / goal) * 100 : 0;

  return (
    <NavLink
      component="button"
      type="button"
      variant="light"
      color="pink"
      active={active}
      aria-current={active ? "true" : undefined}
      onClick={() => onPick(achievement)}
      leftSection={
        displayTier ? <SeichiMapRarityTag rarity={displayTier.rarity} /> : null
      }
      label={
        <Text size="sm" fw={600} lineClamp={1}>
          {pickSeichiMapLocalizedText(achievement.name, locale)}
        </Text>
      }
      description={
        <Progress
          mt={4}
          size="xs"
          color={next ? "pink" : "teal"}
          value={Math.min(100, value)}
          aria-hidden="true"
        />
      }
      rightSection={
        <Text size="xs" c="dimmed" style={{ whiteSpace: "nowrap" }}>
          {achievement.progressCount} / {goal}
        </Text>
      }
    />
  );
}

/**
 * 地図の絞り込みに使うバッジを選ぶ。称号の設定画面とは分け、絞り込める
 * バッジだけを、次のグレードに近い順に並べる。押したらすぐに閉じて絞り込む。
 */
export function SeichiMapBadgeFilterPicker({
  opened,
  onClose,
  title,
  items,
  activeId,
  onPick,
}: Props) {
  const isSmallScreen = useMediaQuery("(max-width: 48em)");
  const list = (
    <Stack gap={2}>
      {items.map((achievement) => (
        <BadgeRow
          key={achievement.id}
          achievement={achievement}
          active={achievement.id === activeId}
          onPick={onPick}
        />
      ))}
    </Stack>
  );

  return isSmallScreen ? (
    <Drawer
      opened={opened}
      onClose={onClose}
      title={title}
      position="bottom"
      radius="lg"
      // 並ぶバッジの数だけの高さにし、多いときは画面の 8 割で止めてスクロールさせる
      styles={{ content: { height: "auto", maxHeight: "80dvh" } }}
    >
      {list}
    </Drawer>
  ) : (
    <Modal
      opened={opened}
      onClose={onClose}
      title={title}
      size="md"
      scrollAreaComponent={ScrollArea.Autosize}
    >
      {list}
    </Modal>
  );
}
