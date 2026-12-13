"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSession } from "next-auth/react";
import { ADMIN_MODE_STORAGE_KEY } from "../lib/adminConfig";

type AdminModeContextValue = {
  /** サイト全体の管理者か。 */
  isAdmin: boolean;
  /** サイト全体の管理用機能が有効か（サイト全体の管理者だけ）。 */
  enabled: boolean;
  /** 聖地マップの管理機能を使えるか。サイト全体の管理者も含む。 */
  isSeichiMapAdmin: boolean;
  /** 聖地マップの管理機能が有効か。 */
  seichiMapEnabled: boolean;
  /** 管理モードの切り替えを表示するか（いずれかの管理権限がある）。 */
  canUseAdminMode: boolean;
  /** 管理モードの切り替え状態。 */
  modeEnabled: boolean;
  setEnabled: (enabled: boolean) => void;
};

const AdminModeContext = createContext<AdminModeContextValue>({
  isAdmin: false,
  enabled: false,
  isSeichiMapAdmin: false,
  seichiMapEnabled: false,
  canUseAdminMode: false,
  modeEnabled: false,
  setEnabled: () => undefined,
});

export function AdminModeProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [storedEnabled, setStoredEnabled] = useState(false);
  const isAuthenticated = status === "authenticated";
  const isAdmin = isAuthenticated && Boolean(session?.user?.isAdmin);
  const isSeichiMapAdmin =
    isAuthenticated &&
    Boolean(session?.user?.isAdmin || session?.user?.isSeichiMapAdmin);
  const canUseAdminMode = isAdmin || isSeichiMapAdmin;

  useEffect(() => {
    try {
      setStoredEnabled(
        window.localStorage.getItem(ADMIN_MODE_STORAGE_KEY) === "true",
      );
    } catch {
      setStoredEnabled(false);
    }
  }, []);

  useEffect(() => {
    if (status === "loading" || canUseAdminMode) return;
    setStoredEnabled(false);
    try {
      window.localStorage.removeItem(ADMIN_MODE_STORAGE_KEY);
    } catch {
      // localStorage が使えない環境ではメモリ上の状態だけを使う。
    }
  }, [canUseAdminMode, status]);

  const setEnabled = useCallback((enabled: boolean) => {
    setStoredEnabled(enabled);
    try {
      window.localStorage.setItem(
        ADMIN_MODE_STORAGE_KEY,
        enabled ? "true" : "false",
      );
    } catch {
      // localStorage が使えない環境でもUI操作は継続する。
    }
  }, []);

  const value = useMemo(
    () => ({
      isAdmin,
      enabled: isAdmin && storedEnabled,
      isSeichiMapAdmin,
      seichiMapEnabled: isSeichiMapAdmin && storedEnabled,
      canUseAdminMode,
      modeEnabled: canUseAdminMode && storedEnabled,
      setEnabled,
    }),
    [canUseAdminMode, isAdmin, isSeichiMapAdmin, setEnabled, storedEnabled],
  );

  return (
    <AdminModeContext.Provider value={value}>
      {children}
    </AdminModeContext.Provider>
  );
}

export function useAdminMode() {
  return useContext(AdminModeContext);
}
