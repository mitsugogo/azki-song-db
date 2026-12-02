# Domain contracts

## TOP and search

- Keep `src/app/[locale]/client.tsx` primarily as orchestration and place section behavior in `src/app/home/*`.
- `HomeHeroBackground.tsx` owns playback error/timeout detection and hides failed videos. TOP prioritizes the latest original MV until `PLAYING` confirms success, stores its ID in localStorage, and tries one other MV on failure before revealing the normal background. Unit pages retain the normal-background fallback.
- TOP search uses a Mantine `TagsInput`. Preserve the two-step flow: confirm a token first, then empty Enter runs search. Guard Enter with `nativeEvent.isComposing` so IME conversion does not submit.
- Release view milestones use the purpose-built `/api/stat/views/releases` plus `useReleaseViewCounts`; do not rebuild client-side `videoIds` chunking for this fixed category set.

## Discography and song metadata

- `全体曲`, `fes全体曲`, and `公式ソング` belong to the `overall` category and are excluded from original/unit counts. Keep category tests synchronized.
- Preserve official names and casing in `src/app/config/collabUnits.ts`.
- `album_list_uri` remains the playlist-link field. `album_id` is additive metadata, not a replacement.
- Milestone estimated dates apply their display adjustment in `SongCountOverview.tsx`; do not silently move date semantics into the data layer.

## Authentication, playlists, and header

- Site-wide auth belongs in the normal header through `AccountMenu`. Keep `LanguageSwitcher` and `ThemeToggle` as separate traditional controls unless explicitly redesigned.
- On first sign-in, migrate legacy `playlists` and `system-favorites` from localStorage to TiDB. Preserve conflicting entries, resume pending actions after OAuth, and remove local data only after a successful migration.
- Legacy playlist `start` accepts string or number and is normalized in `src/app/lib/legacyLibrary.ts`.
- Playlist visibility is `PUBLIC` = indexable, `UNLISTED` = link-accessible/noindex, `PRIVATE` = owner-only. Preserve the legacy encoded playback URL unless replacement is requested.

## Seichi map

- For stable location IDs, historical aliases, and DB or bundled registry updates, use [maintain-azki-seichi-identities](../../maintain-azki-seichi-identities/SKILL.md).
- Unique visitors are computed at read time in TiDB with `COUNT(DISTINCT userId) ... GROUP BY locationId`; do not add Vercel revalidation for this flow unless requested.
- Show the green `{n}人が訪問済` line only for counts greater than zero. Preserve two-pane layout through `lg`.
- Layer filters persist hidden layer names under `azki-seichi-map:hidden-layers`. Keep the selector collapsed by default with an explicit collapse action, and apply filtering consistently to map, lists, and completion counts.

## Activity and places

- `/activity` is canonical; `/summary/*` only redirects to it. Monthly paths use zero-padded months and the shared range helpers.
- Month navigation uses the Mantine `MonthPicker`; keep date-range validation centralized.
- Spreadsheet `place`/`place_url` fields must flow through API, types, hooks, timeline merges, TOP, year, and month displays.
- Place links inherit subdued gray text, are not bold, and use underline on hover.

## Stream archives

- The public route is `/stream-archives`, not `/archives`. Update canonicals, breadcrumbs, menus, and tests for route changes.
- `配信開始日時` from the sheet is authoritative. Activity duration is credited wholly to the stream start day, even across midnight.
- The activity heatmap is hidden by default behind a toggle.
- Search normalization must align half/full-width kana and hiragana/katakana. Highlight ranges must map back to original text, and filtering must not drop focus from the search field.
- The virtualized table's header grid, row grid, and sticky sizing must change together. Channel metadata is joined by `ArchiveItem.channel_id` to `ChannelEntry.youtubeId`; omit subscriber count.

## Shared player

Use [maintain-azki-player](../../maintain-azki-player/SKILL.md) for shared iframe ownership, handoff, playback position, and volume contracts.

## OG metadata

Use [maintain-azki-og](../../maintain-azki-og/SKILL.md) for localized metadata, canonical URLs, OG/X images, and focused metadata tests. If a data update is missing from metadata, use [diagnose-azki-data-freshness](../../diagnose-azki-data-freshness/SKILL.md) to trace the lookup and cache path.
