"use client";

import { Anchor, Button, Group, Stack, Text } from "@mantine/core";
import { Link } from "@/i18n/navigation";
import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";
import { FaMedal } from "react-icons/fa";
import {
  FiArrowDown,
  FiArrowUp,
  FiCheck,
  FiChevronRight,
} from "react-icons/fi";
import {
  getSeichiMapLevelProgress,
  SEICHI_MAP_RARITY_ORDER,
} from "../../../lib/seichiMapAchievementLevel";
import type {
  SeichiMapAchievementRarityName,
  SeichiMapRankingBadge,
} from "../../../types/seichiMapAchievements";
import {
  SeichiMapLevelRing,
  SeichiMapRarityTag,
  SeichiMapTitlePlate,
} from "../SeichiMapPlayerCard";
import classes from "./SeichiMapRanking.module.css";
import { addCompetitionRanks, type RankingRow } from "./ranking";

/** 最初に表示する行数。残りは「さらに表示」で追加する */
export const RANKING_PAGE_SIZE = 20;

/** メダルの色。枠や背景には使わず、アイコンの色だけで順位を示す */
const MEDAL_COLORS = {
  1: "var(--mantine-color-yellow-5)",
  2: "var(--mantine-color-gray-5)",
  3: "var(--mantine-color-orange-8)",
} as const;

const isMedalRank = (rank: number): rank is 1 | 2 | 3 =>
  rank === 1 || rank === 2 || rank === 3;

/** 順位。1〜3位はメダルの色だけで区別し、枠や背景は付けない */
function RankMark({ rank }: { rank: number }) {
  return (
    <div className={classes.rankSlot}>
      {isMedalRank(rank) ? (
        <FaMedal
          size={22}
          color={MEDAL_COLORS[rank]}
          role="img"
          aria-label={String(rank)}
        />
      ) : (
        <Text fw={700} c="dimmed" className={classes.rankNumber}>
          {rank}
        </Text>
      )}
    </div>
  );
}

/** 行の右端の矢印。押せない行も同じ幅を空けて、件数の位置をそろえる */
function ChevronSlot({ visible }: { visible: boolean }) {
  return (
    <span className={classes.chevronSlot} aria-hidden="true">
      {visible ? <FiChevronRight size={16} /> : null}
    </span>
  );
}

/** 「訪問済」「獲得済」のような、本人の状態を示す小さな印 */
function CheckMark({ label }: { label: string }) {
  return (
    <Group gap={2} wrap="nowrap">
      <FiCheck
        size={12}
        color="var(--mantine-color-green-6)"
        aria-hidden="true"
      />
      <Text size="xs" c="green.7">
        {label}
      </Text>
    </Group>
  );
}

/** 押せる行を、Mantine の Group のままリンクとして描画する */
const linkRoot = (href: string | null | undefined) =>
  href
    ? (props: ComponentProps<"a">) => <Link {...props} href={href} />
    : undefined;

type Ranked<T> = T & { rank: number };

/**
 * 順位付きの一覧の枠。「さらに表示」と、自分の行への案内（画面外のときだけ出るボタン）を受け持つ。
 * 自分の行は id ではなく ref で探すので、同じ一覧が画面に複数あっても取り違えない。
 */
function RankedList<T extends RankingRow & { isSelf?: boolean }>({
  rows,
  empty,
  showMoreLabel,
  formatSelfRank,
  renderRow,
}: {
  rows: T[];
  empty: string;
  showMoreLabel: string;
  /** 「あなた: 3位」のような、自分の順位への案内。自分の行が画面外のときだけ出る */
  formatSelfRank?: (rank: number) => string;
  /** index は表示中の並び順。同じ名前・同じ値の行（匿名の人など）があっても key が重ならないように使う */
  renderRow: (
    row: Ranked<T>,
    selfRef: ((node: HTMLElement | null) => void) | undefined,
    index: number,
  ) => ReactNode;
}) {
  const [shown, setShown] = useState(RANKING_PAGE_SIZE);
  // 自分の行が画面内にあるか。画面外なら、どちら側にあるかを案内の矢印にする
  const [selfPosition, setSelfPosition] = useState<
    "visible" | "above" | "below"
  >("below");
  const selfNodeRef = useRef<HTMLElement | null>(null);
  const selfObserverRef = useRef<IntersectionObserver | null>(null);
  const selfRef = useCallback((node: HTMLElement | null) => {
    selfNodeRef.current = node;
    selfObserverRef.current?.disconnect();
    selfObserverRef.current = null;
    if (!node || typeof IntersectionObserver === "undefined") {
      setSelfPosition("below");
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setSelfPosition(
        entry.isIntersecting
          ? "visible"
          : entry.boundingClientRect.top < 0
            ? "above"
            : "below",
      );
    });
    observer.observe(node);
    selfObserverRef.current = observer;
  }, []);

  if (rows.length === 0) {
    return (
      <Text c="dimmed" size="sm">
        {empty}
      </Text>
    );
  }

  const ranked = addCompetitionRanks(rows);
  const selfIndex = formatSelfRank ? ranked.findIndex((row) => row.isSelf) : -1;
  const jumpToSelf = () => {
    if (selfIndex < 0) return;
    setShown((current) => Math.max(current, selfIndex + 1));
    // 行が描画されてからスクロールする
    requestAnimationFrame(() =>
      selfNodeRef.current?.scrollIntoView({
        block: "center",
        behavior: "smooth",
      }),
    );
  };

  return (
    <>
      <Stack gap={4}>
        {ranked
          .slice(0, shown)
          .map((row, index) =>
            renderRow(row, index === selfIndex ? selfRef : undefined, index),
          )}
      </Stack>
      {formatSelfRank && selfIndex >= 0 && selfPosition !== "visible" ? (
        <div className={classes.selfJump}>
          <Button
            size="compact-md"
            radius="xl"
            color="pink"
            leftSection={
              selfPosition === "above" ? (
                <FiArrowUp size={14} />
              ) : (
                <FiArrowDown size={14} />
              )
            }
            onClick={jumpToSelf}
          >
            {formatSelfRank(ranked[selfIndex].rank)}
          </Button>
        </div>
      ) : null}
      {shown < ranked.length ? (
        <Button
          variant="subtle"
          color="gray"
          fullWidth
          mt="sm"
          onClick={() => setShown((current) => current + RANKING_PAGE_SIZE)}
        >
          {showMoreLabel}
        </Button>
      ) : null}
    </>
  );
}

/** レア度ごとの獲得数。持っていないレア度は出さない */
function RarityCounts({
  counts,
}: {
  counts: Record<SeichiMapAchievementRarityName, number>;
}) {
  const rarities = [...SEICHI_MAP_RARITY_ORDER]
    .reverse()
    .filter((rarity) => counts[rarity] > 0);
  if (rarities.length === 0) return null;
  return (
    <Group gap={8} wrap="wrap" className={classes.rarityCounts}>
      {rarities.map((rarity) => (
        <span key={rarity} className={classes.rarityCount}>
          <SeichiMapRarityTag rarity={rarity} />
          {counts[rarity]}
        </span>
      ))}
    </Group>
  );
}

export type PlayerRow = {
  name: string;
  /** 並べる値（訪問数・ポイント・獲得数・都道府県数） */
  count: number;
  badge: SeichiMapRankingBadge | null;
  /** レア度ごとの獲得数。獲得数のランキングでだけ渡す */
  rarityCounts?: Record<SeichiMapAchievementRarityName, number> | null;
  /** ログイン中の自分の行 */
  isSelf?: boolean;
  /** 共有マップを開くリンク。ニックネームを公開して共有している人だけ */
  sharedMapUrl?: string | null;
};

/** 開拓者のランキング。訪問数・レベル・獲得数・都道府県で共用する */
export function PlayerRanking({
  rows,
  unit,
  empty,
  showMoreLabel,
  formatSelfRank,
}: {
  rows: PlayerRow[];
  unit: string;
  empty: string;
  showMoreLabel: string;
  formatSelfRank: (rank: number) => string;
}) {
  return (
    <RankedList
      rows={rows}
      empty={empty}
      showMoreLabel={showMoreLabel}
      formatSelfRank={formatSelfRank}
      renderRow={(row, selfRef, index) => {
        const medal = isMedalRank(row.rank);
        const sharedMapUrl = row.sharedMapUrl;
        return (
          <Group
            key={`${index}-${row.rank}-${row.name}`}
            gap="sm"
            wrap="nowrap"
            py={medal ? "sm" : "xs"}
            ref={selfRef}
            data-self={row.isSelf ? "true" : undefined}
            className={[
              row.isSelf ? classes.selfRow : null,
              sharedMapUrl ? classes.linkRow : classes.plainRow,
            ]
              .filter(Boolean)
              .join(" ")}
            renderRoot={linkRoot(sharedMapUrl)}
          >
            <RankMark rank={row.rank} />
            {row.badge ? (
              <div className={classes.ringSlot}>
                <SeichiMapLevelRing
                  profile={getSeichiMapLevelProgress(row.badge.points)}
                  size={medal ? 44 : 36}
                />
              </div>
            ) : null}
            <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
              <Group justify="space-between" gap="xs" wrap="nowrap">
                <Text
                  fw={medal ? 700 : 600}
                  size={medal ? "md" : "sm"}
                  lineClamp={1}
                >
                  {row.name}
                </Text>
                <Text
                  size="sm"
                  c={medal ? undefined : "dimmed"}
                  fw={medal ? 700 : undefined}
                  className={classes.count}
                >
                  {row.count.toLocaleString()}{" "}
                  <Text span inherit c="dimmed" fw={400}>
                    {unit}
                  </Text>
                </Text>
              </Group>
              {row.badge?.title ? (
                <div className="min-w-0">
                  <SeichiMapTitlePlate title={row.badge.title} />
                </div>
              ) : null}
              {row.rarityCounts ? (
                <RarityCounts counts={row.rarityCounts} />
              ) : null}
            </Stack>
            {/* 共有マップを開ける行だけ矢印を出す */}
            <ChevronSlot visible={Boolean(sharedMapUrl)} />
          </Group>
        );
      }}
    />
  );
}

export type LocationRow = {
  name: string;
  count: number;
  isVisited: boolean;
  administrativeArea: string | null;
  /** 押すとこの地点を表示した聖地マップを開く */
  seichiMapUrl: string;
};

export function LocationRanking({
  rows,
  unit,
  empty,
  visitedLabel,
  attribution,
  showMoreLabel,
}: {
  rows: LocationRow[];
  unit: string;
  empty: string;
  visitedLabel: string;
  attribution: string;
  showMoreLabel: string;
}) {
  return (
    <>
      <RankedList
        rows={rows}
        empty={empty}
        showMoreLabel={showMoreLabel}
        renderRow={(row, _selfRef, index) => (
          <Group
            key={`${index}-${row.rank}-${row.name}`}
            renderRoot={linkRoot(row.seichiMapUrl)}
            gap="sm"
            wrap="nowrap"
            py="xs"
            align="center"
            className={classes.linkRow}
          >
            <RankMark rank={row.rank} />
            <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
              <Text
                fw={isMedalRank(row.rank) ? 700 : 600}
                size="sm"
                lineClamp={2}
                className={classes.name}
              >
                {row.name}
              </Text>
              <Group gap={8} wrap="wrap">
                {row.administrativeArea ? (
                  <Text size="xs" c="dimmed">
                    {row.administrativeArea}
                  </Text>
                ) : null}
                {row.isVisited ? <CheckMark label={visitedLabel} /> : null}
              </Group>
            </Stack>
            <Text size="sm" c="dimmed" className={classes.count}>
              {row.count.toLocaleString()} {unit}
            </Text>
            <ChevronSlot visible />
          </Group>
        )}
      />
      {rows.length > 0 ? (
        <Anchor
          href="https://maps.gsi.go.jp/help/termsofuse.html"
          target="_blank"
          rel="noopener noreferrer"
          size="xs"
          c="dimmed"
          display="block"
          mt="sm"
        >
          {attribution}
        </Anchor>
      ) : null}
    </>
  );
}

export type RareBadgeRow = {
  /** バッジ名 */
  name: string;
  /** グレードの表記（「10箇所」「全制覇」など） */
  tierLabel: string;
  rarity: SeichiMapAchievementRarityName;
  /** 獲得者の人数。少ないほど上に並ぶ */
  count: number;
  /** 取得率の表記（「1.2%」など）。分からなければ null */
  holderRateLabel: string | null;
  /** ログイン中の本人が持っているか */
  isEarned: boolean;
  /** 押すとこのバッジで絞り込んだ聖地マップを開く。絞り込めないバッジは null */
  seichiMapUrl: string | null;
};

/** 獲得者が少ないバッジ（グレード）のランキング */
export function RareBadgeRanking({
  rows,
  unit,
  empty,
  earnedLabel,
  showMoreLabel,
}: {
  rows: RareBadgeRow[];
  unit: string;
  empty: string;
  earnedLabel: string;
  showMoreLabel: string;
}) {
  return (
    <RankedList
      rows={rows}
      empty={empty}
      showMoreLabel={showMoreLabel}
      renderRow={(row, _selfRef, index) => (
        <Group
          key={`${index}-${row.rank}-${row.name}-${row.tierLabel}`}
          renderRoot={linkRoot(row.seichiMapUrl)}
          gap="sm"
          wrap="nowrap"
          py="xs"
          align="center"
          className={row.seichiMapUrl ? classes.linkRow : classes.plainRow}
        >
          <RankMark rank={row.rank} />
          <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
            <Group gap={6} wrap="nowrap" className="min-w-0">
              <SeichiMapRarityTag rarity={row.rarity} />
              <Text
                fw={isMedalRank(row.rank) ? 700 : 600}
                size="sm"
                lineClamp={1}
                className={classes.name}
              >
                {row.name}
              </Text>
            </Group>
            <Group gap={8} wrap="wrap">
              <Text size="xs" c="dimmed">
                {row.tierLabel}
              </Text>
              {row.isEarned ? <CheckMark label={earnedLabel} /> : null}
            </Group>
          </Stack>
          <Stack gap={0} align="flex-end" className={classes.count}>
            <Text size="sm" c="dimmed">
              {row.count.toLocaleString()} {unit}
            </Text>
            {row.holderRateLabel ? (
              <Text size="xs" c="dimmed">
                {row.holderRateLabel}
              </Text>
            ) : null}
          </Stack>
          <ChevronSlot visible={Boolean(row.seichiMapUrl)} />
        </Group>
      )}
    />
  );
}
