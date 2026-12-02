import { describe, expect, it, vi } from "vitest";

// vitest.setup.ts replaces this module globally; test the real implementation.
vi.unmock("@/i18n/navigation");

const { baseLinkMock } = vi.hoisted(() => ({
  baseLinkMock: vi.fn((props: Record<string, unknown>) => props),
}));

vi.mock("next-intl/navigation", () => ({
  createNavigation: () => ({
    Link: baseLinkMock,
    redirect: vi.fn(),
    usePathname: vi.fn(),
    useRouter: vi.fn(),
    getPathname: vi.fn(),
  }),
}));

import { Link, isRequestTimeHref } from "../navigation";

describe("isRequestTimeHref", () => {
  it.each([
    "/watch?v=abc&t=10s",
    "/search?q=artist:AZKi",
    "/en/search?q=foo",
    "/lives",
    "/lives/shinkai-fes-2026-day2",
    "/seichi-map/ranking",
    "/units/aziro",
    "/activity/2022",
    "/discography/covers",
    "/discography/covers/some-song",
    "/discography/album/some-album",
    "/share/my-best-9-songs",
    "/share/my-best-9-songs/abcdefgh",
    "/share/my-best-9-songs/topics/abc/results",
    "/playlist/shared/abc",
  ])("%s は毎回描画するページ", (href) => {
    expect(isRequestTimeHref(href)).toBe(true);
  });

  it.each([
    "/",
    "/en",
    "/terms",
    "/activity",
    "/activity/2026/12",
    "/discography",
    "/discography/album",
    "/units",
    "/share/my-best-9-songs/topics",
    "/statistics",
    "https://www.youtube.com/watch?v=abc",
    "#section",
  ])("%s は静的ページか外部リンク", (href) => {
    expect(isRequestTimeHref(href)).toBe(false);
  });

  it("pathname 指定のオブジェクトも判定する", () => {
    expect(isRequestTimeHref({ pathname: "/watch", query: { v: "abc" } })).toBe(
      true,
    );
  });
});

describe("Link", () => {
  const render = (props: Record<string, unknown>) =>
    (
      Link as unknown as (p: Record<string, unknown>) => {
        props: Record<string, unknown>;
      }
    )(props).props;

  it("毎回描画するページへのリンクは既定で prefetch しない", () => {
    expect(render({ href: "/watch?v=abc" }).prefetch).toBe(false);
  });

  it("静的ページへのリンクは既定の prefetch のまま", () => {
    expect(render({ href: "/discography" }).prefetch).toBeUndefined();
  });

  it("明示した prefetch を優先する", () => {
    expect(render({ href: "/watch?v=abc", prefetch: true }).prefetch).toBe(
      true,
    );
    expect(render({ href: "/terms", prefetch: false }).prefetch).toBe(false);
  });
});
