import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@/auth";
import {
  isAdminGoogleAccountId,
  isSeichiMapAdminGoogleAccountId,
} from "./adminConfig";

export {
  isAdminGoogleAccountId,
  isSeichiMapAdminGoogleAccountId,
} from "./adminConfig";

export async function getAdminSession(): Promise<Session | null> {
  const session = await getServerSession(authOptions);
  return isAdminGoogleAccountId(session?.user?.id) ? session : null;
}

/** 聖地マップの管理APIを使えるセッションだけを返す。サイト全体の管理者も含む。 */
export async function getSeichiMapAdminSession(): Promise<Session | null> {
  const session = await getServerSession(authOptions);
  return isSeichiMapAdminGoogleAccountId(session?.user?.id) ? session : null;
}
