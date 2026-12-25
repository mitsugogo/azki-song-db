"use client";

import { useState } from "react";
import { TextInput, type TextInputProps } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";

/** 入力が止まってから検索語を伝えるまでの待ち時間（ms） */
export const SEICHI_MAP_SEARCH_DEBOUNCE_MS = 200;

type Props = Omit<TextInputProps, "value" | "onChange" | "defaultValue"> & {
  /** 表示し直したときの初期値（タブを切り替えて戻ったときなど、いまの検索語） */
  initialQuery?: string;
  /** 入力が止まったときに呼ぶ */
  onSearch: (query: string) => void;
};

/**
 * 聖地マップの検索欄。入力中の値はこの部品の中だけで持ち、入力が止まってから検索語を伝える。
 * ページは地点の一覧が大きく、1文字ごとにページ全体を描き直すと入力が重くなるため。
 */
export function SeichiMapSearchInput({
  initialQuery = "",
  onSearch,
  ...props
}: Props) {
  const [value, setValue] = useState(initialQuery);
  const notify = useDebouncedCallback(onSearch, SEICHI_MAP_SEARCH_DEBOUNCE_MS);

  return (
    <TextInput
      {...props}
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        notify(event.target.value);
      }}
    />
  );
}
