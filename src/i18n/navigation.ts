import { createElement, type ComponentProps } from "react";
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

const navigation = createNavigation(routing);

export const { redirect, usePathname, useRouter, getPathname } = navigation;

/**
 * Routes rendered on every request (pages with `dynamic = "force-dynamic"`).
 * Prefetching a link to one of them runs a server render for every visible
 * link, for example each song row linking to `/watch?v=...`, so these links
 * only fetch when they are followed. Static routes keep the default prefetch.
 */
const requestTimeRoutePatterns = [
  /^\/watch\/?$/,
  /^\/search\/?$/,
  /^\/lives(?:\/.*)?$/,
  /^\/seichi-map(?:\/.*)?$/,
  /^\/unlock-members\/?$/,
  /^\/playlist\/shared\/[^/]+\/?$/,
  /^\/share\/acrostic-setlist\/?$/,
  /^\/share\/my-best-9-songs\/?$/,
  /^\/share\/my-best-9-songs\/(?!topics\/?$)[^/]+(?:\/.*)?$/,
  /^\/units\/[^/]+\/?$/,
  /^\/activity\/[^/]+\/?$/,
  /^\/discography\/(?!album\/?$)[^/]+(?:\/[^/]+)?\/?$/,
];

type LinkProps = ComponentProps<typeof navigation.Link>;

const getHrefPathname = (href: LinkProps["href"]): string | null => {
  const raw = typeof href === "string" ? href : href.pathname;
  if (typeof raw !== "string" || !raw.startsWith("/")) return null;
  const pathname = raw.split(/[?#]/)[0] ?? "";
  const prefixed = pathname.match(
    new RegExp(`^/(?:${routing.locales.join("|")})(?=/|$)`),
  );
  return prefixed ? pathname.slice(prefixed[0].length) || "/" : pathname;
};

export function isRequestTimeHref(href: LinkProps["href"]): boolean {
  const pathname = getHrefPathname(href);
  if (!pathname) return false;
  return requestTimeRoutePatterns.some((pattern) => pattern.test(pathname));
}

/**
 * Localized `Link` that skips prefetching request-time routes unless the caller
 * sets `prefetch` explicitly.
 */
export function Link(props: LinkProps) {
  const prefetch =
    props.prefetch ?? (isRequestTimeHref(props.href) ? false : undefined);
  return createElement(navigation.Link, { ...props, prefetch });
}
