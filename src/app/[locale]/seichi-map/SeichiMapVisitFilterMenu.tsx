"use client";

import { ActionIcon, Indicator, Menu } from "@mantine/core";
import { FiCheck, FiFilter } from "react-icons/fi";
import type { SeichiMapVisitFilter } from "./visitFilter";

export type SeichiMapVisitFilterOption = {
  value: SeichiMapVisitFilter;
  label: string;
};

type Props = {
  value: SeichiMapVisitFilter;
  onChange: (value: SeichiMapVisitFilter) => void;
  options: SeichiMapVisitFilterOption[];
  label: string;
};

/**
 * 訪問状況で絞り込むメニュー。リストの上に行を増やさないよう、検索欄の横のアイコンにまとめる。
 * 「すべて」以外を選んでいる間は、アイコンに印を付けて絞り込み中だと分かるようにする。
 */
export function SeichiMapVisitFilterMenu({
  value,
  onChange,
  options,
  label,
}: Props) {
  return (
    <Menu position="bottom-end" withArrow shadow="md">
      <Menu.Target>
        <Indicator color="pink" size={9} offset={4} disabled={value === "all"}>
          <ActionIcon
            variant="default"
            size={36}
            aria-label={label}
            title={label}
          >
            <FiFilter size={16} />
          </ActionIcon>
        </Indicator>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>{label}</Menu.Label>
        {options.map((option) => (
          <Menu.Item
            key={option.value}
            onClick={() => onChange(option.value)}
            rightSection={
              option.value === value ? <FiCheck size={14} /> : undefined
            }
            fw={option.value === value ? 700 : undefined}
          >
            {option.label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
