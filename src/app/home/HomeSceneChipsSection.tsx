"use client";

import { Button, Group } from "@mantine/core";
import { useTranslations } from "next-intl";
import { memo, useMemo } from "react";
import { Link } from "../../i18n/navigation";
import { getVisibleScenes } from "../lib/scenes";
import type { Song } from "../types/song";

type HomeSceneChipsSectionProps = {
  isLoading: boolean;
  songs: Song[];
};

/**
 * トップの「シーンで聴く」チップ。
 * 曲数がそろったシーンだけを出し、季節は今の季節だけを出す。
 */
export const HomeSceneChipsSection = memo(function HomeSceneChipsSection({
  isLoading,
  songs,
}: HomeSceneChipsSectionProps) {
  const t = useTranslations("Home");
  const tScenes = useTranslations("Scenes");
  const scenes = useMemo(() => getVisibleScenes(songs), [songs]);

  if (isLoading || scenes.length === 0) return null;

  return (
    <section className="mb-8" aria-label={t("scenesAria")}>
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gray-500 dark:text-gray-400">
        {t("scenesLabel")}
      </p>
      <h2 className="mt-1 mb-3 text-2xl font-bold text-gray-900 dark:text-white">
        {t("scenesTitle")}
      </h2>
      <Group gap="xs">
        {scenes.map(({ scene }) => (
          <Button
            key={scene.slug}
            component={Link}
            href={`/scenes/${scene.slug}`}
            radius="xl"
            size="sm"
            variant="light"
          >
            {tScenes(`names.${scene.slug}`)}
          </Button>
        ))}
      </Group>
    </section>
  );
});
