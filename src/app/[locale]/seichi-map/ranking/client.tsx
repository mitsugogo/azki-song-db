"use client";

import {
  Alert,
  Box,
  Button,
  Group,
  Loader,
  Stack,
  Tabs,
  Text,
  Title,
} from "@mantine/core";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";
import {
  FiArrowLeft,
  FiAward,
  FiMap,
  FiMapPin,
  FiStar,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import historyHelper from "../../../lib/history";
import { pageClasses } from "../../../theme";
import type {
  SeichiMapBadgeRankingPlayer,
  SeichiMapBadgeRankingsResponse,
  SeichiMapRankingBadge,
} from "../../../types/seichiMapAchievements";
import {
  formatSeichiMapAchievementTier,
  formatSeichiMapHolderRate,
  pickSeichiMapLocalizedText,
} from "../achievementText";
import {
  LocationRanking,
  PlayerRanking,
  RareBadgeRanking,
} from "./SeichiMapRankingLists";
import classes from "./SeichiMapRanking.module.css";

type RankingResponse = {
  locations: {
    id: string;
    name: string;
    administrativeArea: string | null;
    seichiMapUrl: string;
    uniqueVisitorCount: number;
  }[];
  visitors: {
    nickname: string | null;
    visitCount: number;
    achievement?: SeichiMapRankingBadge | null;
    isSelf?: boolean;
    sharedMapUrl?: string | null;
  }[];
};

type VisitedResponse = {
  items?: { locationId?: string | null }[];
};

export const SEICHI_MAP_RANKING_TABS = [
  "visits",
  "level",
  "badges",
  "prefectures",
  "locations",
  "rare",
] as const;

export type SeichiMapRankingTab = (typeof SEICHI_MAP_RANKING_TABS)[number];

const DEFAULT_TAB: SeichiMapRankingTab = "visits";
/** バッジの集計から作るタブ。同期前は出さない */
const BADGE_TABS = new Set<SeichiMapRankingTab>([
  "level",
  "badges",
  "prefectures",
  "rare",
]);

const TAB_ICONS: Record<SeichiMapRankingTab, IconType> = {
  visits: FiUsers,
  level: FiTrendingUp,
  badges: FiAward,
  prefectures: FiMap,
  locations: FiMapPin,
  rare: FiStar,
};

/** URL の ?tab= から開くタブを決める。知らない値は既定のタブにする */
export const resolveSeichiMapRankingTab = (
  value: string | null,
): SeichiMapRankingTab =>
  (SEICHI_MAP_RANKING_TABS as readonly string[]).includes(value ?? "")
    ? (value as SeichiMapRankingTab)
    : DEFAULT_TAB;

const readTabFromUrl = () =>
  resolveSeichiMapRankingTab(
    new URL(window.location.href).searchParams.get("tab"),
  );

export default function SeichiMapRankingClient() {
  const t = useTranslations("SeichiMapRanking");
  const tAchievements = useTranslations("SeichiMapAchievements");
  const locale = useLocale();
  const [data, setData] = useState<RankingResponse | null>(null);
  const [error, setError] = useState(false);
  const [badgeData, setBadgeData] =
    useState<SeichiMapBadgeRankingsResponse | null>(null);
  const [badgeError, setBadgeError] = useState(false);
  const [visitedLocationIds, setVisitedLocationIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [tab, setTab] = useState<SeichiMapRankingTab>(DEFAULT_TAB);

  // 選んだタブを URL に残し、戻る・進むや共有したリンクでも同じタブを開く
  useEffect(() => {
    setTab(readTabFromUrl());
    const handlePopState = () => setTab(readTabFromUrl());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const changeTab = (value: string | null) => {
    const next = resolveSeichiMapRankingTab(value);
    setTab(next);
    const url = new URL(window.location.href);
    if (next === DEFAULT_TAB) url.searchParams.delete("tab");
    else url.searchParams.set("tab", next);
    historyHelper.replaceUrlIfDifferent(url.href);
  };

  useEffect(() => {
    let cancelled = false;

    void fetch("/api/seichi-map/ranking", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load rankings");
        return (await response.json()) as RankingResponse;
      })
      .then((payload) => {
        if (!cancelled) setData(payload);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    // バッジの集計は DB だけで済むので、KML を読む上のランキングを待たずに出す
    void fetch("/api/seichi-map/ranking/badges", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load badge rankings");
        return (await response.json()) as SeichiMapBadgeRankingsResponse;
      })
      .then((payload) => {
        if (!cancelled) setBadgeData(payload);
      })
      .catch(() => {
        if (!cancelled) setBadgeError(true);
      });

    void fetch("/api/seichi-map/visited", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return new Set<string>();
        const payload = (await response.json()) as VisitedResponse;
        return new Set(
          (payload.items ?? [])
            .map((item) => item.locationId?.trim())
            .filter((locationId): locationId is string => Boolean(locationId)),
        );
      })
      .then((locationIds) => {
        if (!cancelled) setVisitedLocationIds(locationIds);
      })
      .catch(() => {
        // Rankings remain available when the personal visit log is unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // 同期前と分かったときだけバッジのタブを消す。読み込み中や失敗のときは残す
  const badgeTabsAvailable = badgeData?.ready !== false;
  const tabs = SEICHI_MAP_RANKING_TABS.filter(
    (value) => badgeTabsAvailable || !BADGE_TABS.has(value),
  );
  const activeTab = tabs.includes(tab) ? tab : DEFAULT_TAB;

  // スマホでは選んだタブが横にはみ出すことがあるので、見える位置までタブの列を送る
  const tabListRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const list = tabListRef.current;
    const selected = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !selected) return;
    const left =
      selected.getBoundingClientRect().left -
      list.getBoundingClientRect().left +
      list.scrollLeft;
    const right = left + selected.offsetWidth;
    if (left < list.scrollLeft) {
      list.scrollLeft = left;
    } else if (right > list.scrollLeft + list.clientWidth) {
      list.scrollLeft = right - list.clientWidth;
    }
  }, [activeTab, tabs.length]);

  const loading = (
    <Stack align="center" py="xl">
      <Loader color="pink" />
      <Text c="dimmed">{t("loading")}</Text>
    </Stack>
  );
  const errorAlert = <Alert color="red">{t("error")}</Alert>;

  const formatSelfRank = (rank: number) => t("visitors.selfRank", { rank });
  const nicknameNotice = (
    <Text size="xs" c="dimmed">
      {t("visitors.nicknameNotice")}
    </Text>
  );

  const toPlayerRows = (
    players: SeichiMapBadgeRankingPlayer[],
    withRarityCounts = false,
  ) =>
    players.map((player) => ({
      name: player.nickname ?? t("anonymousVisitor"),
      count: player.value,
      badge: player.achievement,
      rarityCounts: withRarityCounts ? player.rarityCounts : null,
      isSelf: player.isSelf,
      sharedMapUrl: player.sharedMapUrl,
    }));

  const renderVisits = () => {
    if (error) return errorAlert;
    if (!data) return loading;
    return (
      <Stack gap="xs">
        <PlayerRanking
          rows={data.visitors.map((item) => ({
            name: item.nickname ?? t("anonymousVisitor"),
            count: item.visitCount,
            badge: item.achievement ?? null,
            isSelf: item.isSelf === true,
            sharedMapUrl: item.sharedMapUrl ?? null,
          }))}
          unit={t("visitors.unit")}
          empty={t("visitors.empty")}
          showMoreLabel={t("showMore")}
          formatSelfRank={formatSelfRank}
        />
        {nicknameNotice}
      </Stack>
    );
  };

  const renderLocations = () => {
    if (error) return errorAlert;
    if (!data) return loading;
    return (
      <LocationRanking
        rows={data.locations.map((item) => ({
          name: item.name,
          count: item.uniqueVisitorCount,
          isVisited: visitedLocationIds.has(item.id),
          administrativeArea: item.administrativeArea,
          seichiMapUrl: item.seichiMapUrl,
        }))}
        unit={t("locations.unit")}
        empty={t("locations.empty")}
        visitedLabel={t("locations.visited")}
        attribution={t("locations.attribution")}
        showMoreLabel={t("showMore")}
      />
    );
  };

  const renderBadgePlayers = (key: "level" | "badges" | "prefectures") => {
    if (badgeError) return errorAlert;
    if (!badgeData) return loading;
    return (
      <Stack gap="xs">
        <PlayerRanking
          rows={toPlayerRows(badgeData[key], key === "badges")}
          unit={t(`${key}.unit`)}
          empty={t(`${key}.empty`)}
          showMoreLabel={t("showMore")}
          formatSelfRank={formatSelfRank}
        />
        {nicknameNotice}
      </Stack>
    );
  };

  const renderRare = () => {
    if (badgeError) return errorAlert;
    if (!badgeData) return loading;
    return (
      <RareBadgeRanking
        rows={badgeData.rare.map((item) => ({
          name: pickSeichiMapLocalizedText(item.name, locale),
          tierLabel: formatSeichiMapAchievementTier(
            tAchievements,
            item,
            item.metric,
          ),
          rarity: item.rarity,
          count: item.holderCount,
          holderRateLabel:
            item.holderRate !== null
              ? formatSeichiMapHolderRate(item.holderRate)
              : null,
          isEarned: item.isEarned,
          seichiMapUrl: item.seichiMapUrl,
        }))}
        unit={t("rare.unit")}
        empty={t("rare.empty")}
        earnedLabel={t("rare.earned")}
        showMoreLabel={t("showMore")}
      />
    );
  };

  const renderPanel = (value: SeichiMapRankingTab): ReactNode => {
    switch (value) {
      case "visits":
        return renderVisits();
      case "locations":
        return renderLocations();
      case "rare":
        return renderRare();
      default:
        return renderBadgePlayers(value);
    }
  };

  return (
    <>
      {/* スマホではパンくずを出さないので、見出しの上に戻る導線を置く */}
      <Button
        component={Link}
        href="/seichi-map"
        hiddenFrom="sm"
        variant="subtle"
        color="pink"
        size="compact-sm"
        ml={-6}
        mb={4}
        leftSection={<FiArrowLeft size={14} />}
      >
        {t("backToMap")}
      </Button>
      <Group justify="space-between" align="flex-start" wrap="nowrap" mb="md">
        <Stack gap="xs" style={{ minWidth: 0 }}>
          <h1 className={pageClasses.heading}>{t("title")}</h1>
          <p className={`${pageClasses.description} hidden sm:block`}>
            {t("description")}
          </p>
        </Stack>
        <Button
          component={Link}
          href="/seichi-map"
          visibleFrom="sm"
          variant="light"
          color="pink"
          leftSection={<FiArrowLeft size={16} />}
          className="shrink-0"
        >
          {t("backToMap")}
        </Button>
      </Group>

      <Box className={classes.content}>
        <Tabs
          value={activeTab}
          onChange={changeTab}
          color="pink"
          keepMounted={false}
        >
          <Tabs.List
            ref={tabListRef}
            aria-label={t("title")}
            className={classes.tabList}
          >
            {tabs.map((value) => {
              const Icon = TAB_ICONS[value];
              return (
                <Tabs.Tab
                  key={value}
                  value={value}
                  leftSection={<Icon size={14} aria-hidden="true" />}
                >
                  {t(`tabs.${value}`)}
                </Tabs.Tab>
              );
            })}
          </Tabs.List>
          {tabs.map((value) => (
            <Tabs.Panel key={value} value={value} pt="md">
              <Stack gap="sm">
                <Title order={2} size="h4">
                  {t(`${value === "visits" ? "visitors" : value}.title`)}
                </Title>
                {renderPanel(value)}
              </Stack>
            </Tabs.Panel>
          ))}
        </Tabs>
      </Box>
    </>
  );
}
