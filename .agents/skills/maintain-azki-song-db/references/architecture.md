# Repository architecture

## Runtime and commands

- Next.js App Router, React, TypeScript, Mantine, next-intl, Prisma/TiDB, Vitest, Playwright.
- Runtime contract: Node.js 24.x and pnpm 11.x. Treat `package.json` as the current source of truth.
- `src/app` contains pages, API routes, hooks, types, components, and domain helpers. `@/` resolves to `src/`.
- `src/messages` contains Japanese and English translations. Add both locales for user-facing text.
- `prisma/schema.prisma` and `prisma/migrations` own TiDB-backed state.
- `scripts/pre-build.js` runs before build; `scripts/update-seichi-map-location-identities.mts` maintains stable map identities.

## Data boundaries

- Google Sheets-backed datasets enter through App Router APIs such as `/api/songs`, `/api/archives`, `/api/milestones`, `/api/events`, `/api/anniversaries`, and `/api/yt/channels`.
- Client hooks normalize API payloads before page components consume them. Update route, type, hook, helper, and renderers together when a field changes.
- Prisma/TiDB owns authentication-adjacent user library data, playlist visibility, statistics, and seichi-map visits. Keep database aggregation on the server.
- Cache tags are centralized in `src/app/lib/cacheTags.ts`. Preserve existing `Vercel-Cache-Tag` and cache-control semantics when changing a cached API.

## Main feature map

- TOP: `src/app/client.tsx` orchestrates sections in `src/app/home`. Keep section logic out of the parent when practical.
- Search/watch/player: `src/app/search`, `src/app/watch`, `src/app/components/SearchInput.tsx`, `SharedYouTubePlayer.tsx`, `MainPlayer.tsx`, `MiniPlayer.tsx`, and player hooks.
- Discography: `src/app/discography`; category derivation is mainly in `hooks/useDiscographyData.ts` and song routing helpers.
- Activity: canonical routes are `/activity`, `/activity/[year]`, and `/activity/[year]/[month]`; month helpers live in `src/app/activity/monthActivity.ts`.
- Stream archives: public page is `/stream-archives`; API remains `/api/archives`.
- User library: `src/app/context/UserLibraryContext.tsx`, `/api/library/*`, `src/app/lib/server/userLibrary.ts`, and `/playlist/shared/[id]`.
- Seichi map: `src/app/seichi-map/client.tsx`, `/api/seichi-map/*`, `src/app/lib/seichiMap.ts`, and `seichiMapLocationIdentities.json`.
- Statistics: `/api/stat/views/*`, `src/app/api/stat/views/shared.ts`, and hooks such as `useReleaseViewCounts`.
- OG/share: `src/app/api/og/*` and `src/app/share/*`. Treat a named excluded OG route as a hard scope boundary.

## Schema change checklist

For a Google Sheets column, inspect the sheet range and header aliases in the route, the public type, hook normalization, merge helpers, every display surface, locale strings, and route tests.

For Prisma changes, update schema and migration together, run validation/generation, restart stale dev processes when delegates are missing, and verify fallback client objects include new required fields.
