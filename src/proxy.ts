import { NextRequest, NextResponse } from "next/server";
import { localeHintHeader } from "@/i18n/localeHint";
import { routing } from "@/i18n/routing";

const localePattern = new RegExp(`^/(${routing.locales.join("|")})(?=/|$)`);

/**
 * Pages live under `src/app/[locale]`. Locale-prefixed URLs (`/en/...`, and
 * `/ja/...` for compatibility) map to that segment directly, while unprefixed
 * URLs are served as the default locale through an internal rewrite.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const prefixedLocale = pathname.match(localePattern)?.[1];
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(localeHintHeader, prefixedLocale ?? routing.defaultLocale);

  if (prefixedLocale) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = `/${routing.defaultLocale}${pathname === "/" ? "" : pathname}`;

  return NextResponse.rewrite(rewriteUrl, {
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
