import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ADMIN_MODE_STORAGE_KEY } from "../../lib/adminConfig";
import { AdminModeProvider, useAdminMode } from "../AdminModeContext";

let status = "authenticated";
let user: { id: string; isAdmin?: boolean; isSeichiMapAdmin?: boolean } = {
  id: "user",
};
vi.mock("next-auth/react", () => ({
  useSession: () => ({ status, data: { user } }),
}));

let current: ReturnType<typeof useAdminMode>;
function Probe() {
  current = useAdminMode();
  return <span data-testid="mode">{String(current.modeEnabled)}</span>;
}

const renderProvider = () =>
  render(
    <AdminModeProvider>
      <Probe />
    </AdminModeProvider>,
  );

describe("AdminModeProvider", () => {
  beforeEach(() => {
    status = "authenticated";
    user = { id: "user" };
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("聖地マップの管理者は聖地マップの管理機能だけを有効にできる", () => {
    user = { id: "seichi", isAdmin: false, isSeichiMapAdmin: true };
    renderProvider();

    expect(current.canUseAdminMode).toBe(true);
    expect(current.seichiMapEnabled).toBe(false);

    act(() => current.setEnabled(true));

    expect(screen.getByTestId("mode").textContent).toBe("true");
    expect(current.seichiMapEnabled).toBe(true);
    expect(current.isAdmin).toBe(false);
    expect(current.enabled).toBe(false);
  });

  it("サイト全体の管理者は聖地マップの管理機能も有効にできる", () => {
    user = { id: "admin", isAdmin: true };
    window.localStorage.setItem(ADMIN_MODE_STORAGE_KEY, "true");
    renderProvider();

    expect(current.enabled).toBe(true);
    expect(current.isSeichiMapAdmin).toBe(true);
    expect(current.seichiMapEnabled).toBe(true);
  });

  it("管理権限がない利用者は保存済みの管理モードを消す", () => {
    window.localStorage.setItem(ADMIN_MODE_STORAGE_KEY, "true");
    renderProvider();

    expect(current.canUseAdminMode).toBe(false);
    expect(current.modeEnabled).toBe(false);
    expect(current.seichiMapEnabled).toBe(false);
    expect(window.localStorage.getItem(ADMIN_MODE_STORAGE_KEY)).toBeNull();
  });

  it("聖地マップの管理者が保存した管理モードは消さない", () => {
    user = { id: "seichi", isSeichiMapAdmin: true };
    window.localStorage.setItem(ADMIN_MODE_STORAGE_KEY, "true");
    renderProvider();

    expect(current.seichiMapEnabled).toBe(true);
    expect(window.localStorage.getItem(ADMIN_MODE_STORAGE_KEY)).toBe("true");
  });
});
