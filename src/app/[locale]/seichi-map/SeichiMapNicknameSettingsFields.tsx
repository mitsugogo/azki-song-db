"use client";

import { useState } from "react";
import { Stack, Switch, Text, TextInput } from "@mantine/core";
import { useTranslations } from "next-intl";

type Props = {
  /** 入力欄の初期値。変わったとき（ダイアログを開き直した・保存した）は入力中の値を置き換える */
  nickname: string;
  /** 入力のたびに呼ぶ。呼び出し元は state ではなく ref に持ち、ページ全体を描き直さないようにする */
  onNicknameChange: (nickname: string) => void;
  showNicknameInRanking: boolean;
  onShowNicknameInRankingChange: (visible: boolean) => void;
  showShareNotice?: boolean;
};

export const resolveSeichiMapNicknameDraft = (
  profileNickname?: string | null,
  shareNickname?: string | null,
) => profileNickname || shareNickname || "";

export function SeichiMapNicknameSettingsFields({
  nickname,
  onNicknameChange,
  showNicknameInRanking,
  onShowNicknameInRankingChange,
  showShareNotice = false,
}: Props) {
  const t = useTranslations("SeichiMapComplete.profile");
  // 入力中の値はこの部品の中だけで持つ。聖地マップのページは地点の一覧が大きく、
  // 1文字ごとにページ全体を描き直すと入力が重くなるため
  const [draft, setDraft] = useState(nickname);
  const [syncedNickname, setSyncedNickname] = useState(nickname);
  if (nickname !== syncedNickname) {
    setSyncedNickname(nickname);
    setDraft(nickname);
  }

  return (
    <Stack gap="sm">
      <TextInput
        label={t("nicknameLabel")}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          onNicknameChange(event.target.value);
        }}
        maxLength={40}
        required
      />
      <Switch
        label={t("rankingVisibilityLabel")}
        description={t("rankingVisibilityDescription")}
        withThumbIndicator={false}
        checked={showNicknameInRanking}
        onChange={(event) =>
          onShowNicknameInRankingChange(event.currentTarget.checked)
        }
      />
      {showShareNotice ? (
        <Text size="xs" c="dimmed">
          {t("shareVisibilityNotice")}
        </Text>
      ) : null}
    </Stack>
  );
}
