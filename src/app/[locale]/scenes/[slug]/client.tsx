"use client";

import {
  Button,
  Group,
  Loader,
  SegmentedControl,
  Stack,
  Switch,
  Text,
} from "@mantine/core";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { FaPlay } from "react-icons/fa6";
import { LuBookmarkPlus, LuShuffle } from "react-icons/lu";
import { Link } from "@/i18n/navigation";
import { useUserLibrary } from "@/app/context/UserLibraryContext";
import useSongs from "@/app/hook/useSongs";
import usePlaylists from "@/app/hook/usePlaylists";
import { showAppNotification } from "@/app/lib/notifications";
import { encodePlaylistUrlParam } from "@/app/lib/playlistUrl";
import {
  isArtTrack,
  isMusicVideo,
} from "@/app/[locale]/discography/utils/releaseVariants";
import {
  buildScenePlaylist,
  getSceneRecordings,
  limitSceneRecordings,
  SCENE_COUNT_OPTIONS,
  SCENE_KIND_OPTIONS,
  SCENES,
  shuffleWithSeed,
  type SceneCountOption,
  type SceneKindOption,
  type SceneSlug,
} from "@/app/lib/scenes";
import type { Song } from "@/app/types/song";

const sourceKey = (song: Song) =>
  isMusicVideo(song)
    ? "sourceMv"
    : isArtTrack(song)
      ? "sourceArtTrack"
      : "sourceOther";

export default function SceneDetailClient({ slug }: { slug: SceneSlug }) {
  const t = useTranslations("Scenes");
  const { allSongs, isLoading } = useSongs();
  const { authenticated } = useUserLibrary();
  const { savePlaylist, isDuplicate } = usePlaylists();
  const [count, setCount] = useState<SceneCountOption>("20");
  const [kind, setKind] = useState<SceneKindOption>("all");
  const [preferMv, setPreferMv] = useState(true);
  // 初回描画はシャッフルせず、ブラウザ側で seed を決めてから並べ替える
  const [seed, setSeed] = useState<number | null>(null);
  useEffect(() => setSeed(Date.now()), []);

  const name = t(`names.${slug}`);
  const recordings = useMemo(
    () => getSceneRecordings(allSongs, slug, { kind, preferMv }),
    [allSongs, slug, kind, preferMv],
  );
  const queue = useMemo(() => {
    const ordered =
      seed === null ? recordings : shuffleWithSeed(recordings, seed);
    return limitSceneRecordings(ordered, count);
  }, [recordings, seed, count]);
  const playlist = useMemo(
    () => buildScenePlaylist(t("playlistName", { name }), queue),
    [queue, name, t],
  );

  const handleSave = () => {
    let playlistName = playlist.name;
    for (let index = 2; isDuplicate(playlistName); index += 1) {
      playlistName = `${playlist.name} (${index})`;
    }
    savePlaylist({ ...playlist, name: playlistName });
    if (authenticated) {
      showAppNotification({
        title: t("saved"),
        message: playlistName,
        type: "success",
      });
    }
  };

  if (isLoading) {
    return (
      <Group gap="xs" aria-live="polite">
        <Loader size="sm" />
        {t("loading")}
      </Group>
    );
  }

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Group gap="sm" wrap="wrap">
          <Text size="sm" fw={600} component="span">
            {t("countLabel")}
          </Text>
          <SegmentedControl
            aria-label={t("countLabel")}
            value={count}
            onChange={(value) => setCount(value as SceneCountOption)}
            data={SCENE_COUNT_OPTIONS.map((value) => ({
              value,
              label: t(`count.${value}`),
            }))}
          />
        </Group>
        <Group gap="sm" wrap="wrap">
          <Text size="sm" fw={600} component="span">
            {t("kindLabel")}
          </Text>
          <SegmentedControl
            aria-label={t("kindLabel")}
            value={kind}
            onChange={(value) => setKind(value as SceneKindOption)}
            data={SCENE_KIND_OPTIONS.map((value) => ({
              value,
              label: t(`kind.${value}`),
            }))}
          />
          <Switch
            label={t("preferMv")}
            checked={preferMv}
            onChange={(event) => setPreferMv(event.currentTarget.checked)}
          />
        </Group>
      </Stack>

      <Group gap="sm" wrap="wrap">
        {queue.length === 0 ? (
          <Button leftSection={<FaPlay />} disabled>
            {t("shufflePlay")}
          </Button>
        ) : (
          <Button
            component={Link}
            href={{
              pathname: "/watch",
              query: { playlist: encodePlaylistUrlParam(playlist) },
            }}
            leftSection={<FaPlay />}
          >
            {t("shufflePlay")}
          </Button>
        )}
        <Button
          variant="default"
          leftSection={<LuShuffle />}
          disabled={recordings.length < 2}
          onClick={() => setSeed(Date.now())}
        >
          {t("reshuffle")}
        </Button>
        <Button
          variant="default"
          leftSection={<LuBookmarkPlus />}
          disabled={queue.length === 0}
          onClick={handleSave}
        >
          {t("saveToLibrary")}
        </Button>
        <Text size="sm" c="dimmed" component="span">
          {t("songCount", { count: queue.length })}
        </Text>
      </Group>

      {queue.length === 0 ? (
        <Text c="dimmed">{t("empty")}</Text>
      ) : (
        <ol className="divide-y divide-gray-200 dark:divide-white/10">
          {queue.map((song, index) => (
            <li
              key={`${song.video_id}-${song.start}`}
              className="flex items-baseline gap-3 py-2"
            >
              <span className="w-6 shrink-0 text-right text-sm text-gray-500 tabular-nums">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{song.title}</span>
                <span className="block truncate text-xs text-gray-600 dark:text-gray-300">
                  {song.artist}
                </span>
              </span>
              <span className="shrink-0 text-xs text-gray-500">
                {t(sourceKey(song))}
              </span>
            </li>
          ))}
        </ol>
      )}

      <Stack gap="xs">
        <Text size="sm" fw={600}>
          {t("otherScenes")}
        </Text>
        <Group gap="xs">
          {SCENES.filter((scene) => scene.slug !== slug).map((scene) => (
            <Button
              key={scene.slug}
              component={Link}
              href={`/scenes/${scene.slug}`}
              radius="xl"
              size="xs"
              variant="light"
            >
              {t(`names.${scene.slug}`)}
            </Button>
          ))}
        </Group>
      </Stack>
    </Stack>
  );
}
