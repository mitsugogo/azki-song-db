import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@mantine/core", () => ({
  Stack: ({ children }: any) => <div>{children}</div>,
  Text: ({ children }: any) => <p>{children}</p>,
  TextInput: ({ label, onChange, ...props }: any) => (
    <label>
      {label}
      <input onChange={onChange} {...props} />
    </label>
  ),
  Switch: ({ label, description, onChange, ...props }: any) => (
    <label>
      {label}
      <input type="checkbox" onChange={onChange} {...props} />
      <span>{description}</span>
    </label>
  ),
}));

import {
  resolveSeichiMapNicknameDraft,
  SeichiMapNicknameSettingsFields,
} from "../SeichiMapNicknameSettingsFields";

describe("SeichiMapNicknameSettingsFields", () => {
  it("未登録時はアカウント情報で補完せず空欄にする", () => {
    expect(resolveSeichiMapNicknameDraft(null, null)).toBe("");
    expect(resolveSeichiMapNicknameDraft()).toBe("");
  });

  it("登録済みプロフィールまたは既存共有のニックネームは維持する", () => {
    expect(resolveSeichiMapNicknameDraft("プロフィール名", "共有名")).toBe(
      "プロフィール名",
    );
    expect(resolveSeichiMapNicknameDraft(null, "共有名")).toBe("共有名");
  });

  it("初期公開オンのニックネーム設定を編集できる", () => {
    const onNicknameChange = vi.fn();
    const onVisibilityChange = vi.fn();
    render(
      <SeichiMapNicknameSettingsFields
        nickname="開拓者A"
        onNicknameChange={onNicknameChange}
        showNicknameInRanking
        onShowNicknameInRankingChange={onVisibilityChange}
        showShareNotice
      />,
    );

    fireEvent.change(screen.getByLabelText("nicknameLabel"), {
      target: { value: "開拓者B" },
    });
    fireEvent.click(
      screen.getByRole("checkbox", { name: /rankingVisibilityLabel/ }),
    );

    expect(onNicknameChange).toHaveBeenCalledWith("開拓者B");
    expect(onVisibilityChange).toHaveBeenCalledWith(false);
    expect(screen.getByText("shareVisibilityNotice")).toBeVisible();
  });

  it("入力中の値は呼び出し元が描き直さなくても表示され、初期値が変わったら置き換わる", () => {
    const props = {
      onNicknameChange: vi.fn(),
      showNicknameInRanking: true,
      onShowNicknameInRankingChange: vi.fn(),
    };
    const { rerender } = render(
      <SeichiMapNicknameSettingsFields nickname="開拓者A" {...props} />,
    );
    const input = screen.getByLabelText("nicknameLabel");

    // 呼び出し元は nickname を変えずに値だけ受け取る（ページ全体を描き直さない）
    fireEvent.change(input, { target: { value: "開拓者AB" } });
    expect(input).toHaveValue("開拓者AB");
    rerender(<SeichiMapNicknameSettingsFields nickname="開拓者A" {...props} />);
    expect(input).toHaveValue("開拓者AB");

    // 保存などで初期値が変わったら、その値に置き換える
    rerender(<SeichiMapNicknameSettingsFields nickname="開拓者C" {...props} />);
    expect(input).toHaveValue("開拓者C");
  });
});
