export const ADMIN_MODE_STORAGE_KEY = "azki-admin-mode";

/**
 * 環境変数に設定した Google アカウント ID の一覧を返す。
 * 複数人を登録するときはカンマ区切りで並べる（例: "111,222"）。
 */
const parseGoogleAccountIds = (value: string | undefined) =>
  (value ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

const includesGoogleAccountId = (
  configured: string | undefined,
  accountId: string | null | undefined,
) => {
  const normalizedId = accountId?.trim();
  if (!normalizedId) return false;

  return parseGoogleAccountIds(configured).includes(normalizedId);
};

/** サイト全体の管理者（ADMIN_GOOGLE_ACCOUNT_ID）かどうか。 */
export const isAdminGoogleAccountId = (accountId: string | null | undefined) =>
  includesGoogleAccountId(process.env.ADMIN_GOOGLE_ACCOUNT_ID, accountId);

/**
 * 聖地マップの管理機能を使えるかどうか。
 * SEICHI_MAP_ADMIN_GOOGLE_ACCOUNT_ID に登録した人に加えて、サイト全体の管理者も含む。
 */
export const isSeichiMapAdminGoogleAccountId = (
  accountId: string | null | undefined,
) =>
  isAdminGoogleAccountId(accountId) ||
  includesGoogleAccountId(
    process.env.SEICHI_MAP_ADMIN_GOOGLE_ACCOUNT_ID,
    accountId,
  );
