import "server-only";
import { cookies } from "next/headers";
import {
  hasMembersOnlyAccess,
  membersOnlyAccessCookieName,
} from "@/app/lib/membersOnlyAccess";

/**
 * Reads the httpOnly members-only cookie on the server so client views only
 * request `/api/songs?mo=true` when the viewer can actually use it. Requests
 * without access would otherwise cost an extra uncached function invocation
 * that just redirects to the public dataset.
 */
export async function hasMembersOnlyAccessFromCookies(): Promise<boolean> {
  const cookieStore = await cookies();
  return hasMembersOnlyAccess(
    cookieStore.get(membersOnlyAccessCookieName)?.value,
  );
}
