---
name: maintain-azki-og
description: Maintain and audit Open Graph and X metadata and the `/api/og/*` image routes in azki-song-db. Use when adding or changing public pages, `generateMetadata`, canonical/social tags, OG image composition, video thumbnails, branding, fonts, or focused OG tests.
---

# Maintain AZKi OG metadata and images

Keep OG/X tags and images aligned across page metadata, image-generation routes, and translations. For audit-only requests, report causes and minimal fixes without modifying metadata.

## Initial inspection

1. Read the root `AGENTS.md` and relevant installed Next.js guides. Prioritize `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/image-response.md` for images and `generate-metadata.md` for metadata.
2. Use `rg -n "generateMetadata|openGraph|twitter|/api/og|ImageResponse" src/app` to locate page tags and image routes. Include parent-layout inheritance.
3. Review related translations, tests, and `git status --short`, preserving unrelated uncommitted work.

## Choose the owning implementation

- General text-based page images: `src/app/api/og/route.tsx`.
- Single-song detail images: `src/app/api/og/thumb/route.tsx`, primarily used by `src/app/[locale]/watch/page.tsx` and Discography song details.
- Video-level images: `src/app/api/og/videothumb/route.tsx`. Distinguish multi-song stream archives from single-song videos.
- Square images for URL-encoded playlists: `src/app/api/og/playlist/route.tsx`. Saved My Best 9 selections: `src/app/api/og/share/my-best-9-songs/route.tsx`.
- Put changes shared by multiple routes, such as colors, fonts, normalization, backgrounds, cache headers, and detail-thumbnail dimensions, in `src/app/api/og/ogDesign.tsx`. Do not change shared design for a single-route adjustment.
- Home metadata in `src/app/[locale]/page.tsx` statically references `public/top_ogp_az.png` as `/top_ogp_az.png`. Distinguish it from dynamic `/api/og` and use actual file dimensions in metadata.

## Page metadata contracts

- Implement `generateMetadata` in Server Components using `siteConfig` and `baseUrl`. Static `metadata` is sufficient when dynamic generation is unnecessary.
- Public pages need `title`, `description`, `openGraph`, `twitter`, and `alternates.canonical`. For private, authentication, or 404 pages, include only appropriate tags and `robots` settings.
- Set Open Graph `title`, `description`, `url`, `siteName`, locale, `type: "website"`, and image URL, width, height, and alt text.
- Default to `summary_large_image` and `1200×630`. The square URL-encoded playlist image uses `400×400` and `summary`.
- Give Open Graph and X the same image URL. Construct dynamic URLs with `new URL(path, baseUrl)` and `searchParams.set` to avoid encoding errors. Preserve root `metadataBase` when using relative URLs.
- Normally use the same site-name-inclusive `pageTitle` for the page, Open Graph, and X. Keep image headings short without repeating a site name already present in the background or badge. Test intentional shorter social titles explicitly.
- Share `pageDescription` across page, Open Graph, and X descriptions unless dedicated wording is needed. Use the same description for the general `/api/og` subtitle and align tag/image meaning.
- Japanese descriptions should normally use concise noun phrases describing actual content rather than endings such as “〜です”, “〜します”, or “〜できます”. Manage purpose-specific wording in translations rather than copying free-form text directly.
- Use `ja_JP` for `ja` and `en_US` for `en` rather than a fixed locale. Canonical, `openGraph.url`, and image URLs should represent the same page state.
- Next.js merges metadata shallowly at each level. A page-level `openGraph` or `twitter` replaces the parent's object, so specify all required fields. Check that pages without their own metadata do not inherit home canonicals or images incorrectly.
- An image route returning `200` does not prove the page emits the correct `og:image`. Trace the caller's `generateMetadata`, query state, and cache path.
- Page metadata determines the final `/watch` OG URL. For lookup misses and recent fallback, use [data freshness diagnosis](../diagnose-azki-data-freshness/SKILL.md) rather than unconditional cache busting.

## Shared image-generation rules

- Import `ImageResponse` from `next/og` and preserve existing route runtimes unless the task requires a change.
- Apply `normalizeOgText` and include all displayed strings in the `fetchOgFonts` seed. Preserve character deduplication and font-fetch `cache: "force-cache"`.
- Current shared colors are `ogColors.primary = "#be185d"` and `primaryDeep = "#831844"`. Preserve their distinct role from the site theme color `#b81e8a`; revisit both only for branding changes.
- The common background is `public/default_ogp_bg_az.png`. Establish whether background, color, or shadow changes apply globally or to a single route.
- Remove empty tags and duplicates; detail routes show at most the first three.
- Omit absent elements entirely rather than leaving empty strings or separators.

## Song detail: `/api/og/thumb`

- Select the song by `v` and `t`, matching `video_id` and normalized start time in `fetchSongMetadataLookup`. Determine image shape with `isArtTrack`.
- Normal video thumbnails: `480×270`, `objectFit: "contain"`, content top spacing `192`. Art tracks: `410×410`, `objectFit: "cover"`, content top spacing `152`.
- Test square and landscape branches independently; a positioning change for one must not affect the other.

## Video images: `/api/og/videothumb`

- Use `songsByVideoId.length > 1` to identify stream archives. Single-song videos show the song title; archives show the video title and the localized archive label, such as `○曲収録の配信アーカイブ`.
- Use square art-track thumbnails only for a single-song video where `isArtTrack(song)` is true. Keep archive thumbnails landscape.
- `thumb` and `videothumb` have different roles. Check both for a shared shape or semantic change without automatically synchronizing route-specific spacing or labels.

## Satori / ImageResponse constraints

- Use inline CSS and Flexbox with Satori-supported properties. Do not use `display: grid`.
- Omit conditional style keys rather than leaving `undefined` or `null` values; spread only applicable branches.
- Mocked `ImageResponse` tests inspect JSX structure but do not verify Satori's CSS interpretation. For CSS changes, check a real HTTP render only when a dev server is already running.

## Metadata audits

- Enumerate public pages/layouts and compare each final route's title, three descriptions, canonical, `openGraph.url`, locale, OG/X images, and card type in a table.
- Check whitespace/newlines, missing or duplicate site names, description style and accuracy, query encoding, and image dimensions.
- Check both locales for fixed `ja_JP` or Japanese free-form text leaking into English metadata.
- For sharing, playlists, and authentication pages, check visibility alongside `robots`, canonical, and image presence.
- Report findings by impact with target files, observations, minimal fixes, and unverified scope. Keep audit-only requests separate from implementation.

## Verification

Select checks for the changed scope.

1. Start image-route checks with relevant cases in `src/app/api/og/__tests__/routes.test.tsx` and `src/app/api/og/__tests__/ogDesign.test.ts`.
2. For tag changes, also test calling-page metadata: canonical, locale, shared descriptions, OG image parameters/dimensions/alt text, and X card/title/image. Entry points include `src/app/[locale]/__tests__/page.test.tsx`, `src/app/[locale]/watch/__tests__/page.test.tsx`, `src/app/[locale]/stream-archives/__tests__/archivePageMetadata.test.ts`, and nearby metadata tests.
3. Run formatting and diff checks only for affected files.

```sh
node_modules/.bin/vitest run <target-tests>
node_modules/.bin/prettier --check <changed-files>
git diff --check -- <changed-files>
```

4. If layout or Satori CSS changes and a dev server is already running, GET representative URLs and verify `200` with `image/png`. Do not start a browser or dev server solely for verification unless requested.
5. When useful, provide localhost image URLs for the user's visual judgment. Do not describe passing tests as completed visual review.
