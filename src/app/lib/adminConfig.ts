export const ADMIN_MODE_STORAGE_KEY = "azki-admin-mode";

/**
 * ADMIN_GOOGLE_ACCOUNT_ID に設定した管理者の Google アカウント ID を返す。
 * 複数人を登録するときはカンマ区切りで並べる（例: "111,222"）。
 */
const getAdminGoogleAccountIds = () =>
  (process.env.ADMIN_GOOGLE_ACCOUNT_ID ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

export const isAdminGoogleAccountId = (
  accountId: string | null | undefined,
) => {
  const normalizedId = accountId?.trim();
  if (!normalizedId) return false;

  return getAdminGoogleAccountIds().includes(normalizedId);
};
