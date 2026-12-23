"use client";

import { Badge, Group, Loader } from "@mantine/core";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { Link } from "@/i18n/navigation";
import useSongs from "@/app/hook/useSongs";
import { countSceneSongs, SCENES } from "@/app/lib/scenes";

/** シーン一覧。曲がまだ少ないシーンも、件数つきで並べる。 */
export default function SceneIndexClient() {
  const t = useTranslations("Scenes");
  const { allSongs, isLoading } = useSongs();
  const counts = useMemo(() => countSceneSongs(allSongs), [allSongs]);

  if (isLoading) {
    return (
      <Group gap="xs" aria-live="polite">
        <Loader size="sm" />
        {t("loading")}
      </Group>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {SCENES.map((scene) => (
        <li key={scene.slug}>
          <Link
            href={`/scenes/${scene.slug}`}
            className="flex h-full flex-col gap-1 rounded-xl border border-gray-200 bg-white/80 p-4 hover:border-primary/40 dark:border-white/10 dark:bg-gray-900/60"
          >
            <span className="flex items-center justify-between gap-2 font-semibold">
              {t(`names.${scene.slug}`)}
              <Badge variant="light" size="sm">
                {t("songCount", { count: counts.get(scene.slug) ?? 0 })}
              </Badge>
            </span>
            <span className="text-sm text-gray-600 dark:text-gray-300">
              {t(`summaries.${scene.slug}`)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
