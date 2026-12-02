---
name: change-azki-sheet-fields
description: Add or change Google Sheets columns and API fields in AZKi Song Database, propagating them through fetch ranges, header aliases, types, hooks, aggregation, UI, translations, and tests. Use when changing how the site consumes sheet fields.
---

# Change Sheets fields

Trace the affected field through every consumer and propagate the change. Use the relevant data-collection skill for researching songs or activities and entering records into Sheets.

## Investigation and implementation

1. Read the root `AGENTS.md`, inspect `git status --short`, and review the target API and its tests. Before changing Next.js code, read the relevant installed guide under `node_modules/next/dist/docs/`.
2. Identify the sheet, official column name, accepted aliases, value semantics, and empty-value behavior from the request and existing code. Search both old and new field names with `rg` and record the affected layers:
   - Sheets fetch ranges, `fields` selections, and column mapping such as `HEADER_SCHEMA`.
   - API response types, date/number/boolean/link conversion, and defaults.
   - Types in `src/app/types`, normalization in `src/app/hook`, and caching.
   - Aggregation, classification, search, and sorting helpers, plus home, list, and detail views.
   - `src/messages/ja.json`, `en.json`, and tests for each affected layer.
3. Update the affected path together. Preserve existing header-based column resolution instead of reverting to fixed indexes. Expanding a fetch range alone does not complete UI support.
4. Keep older rows, empty cells, and missing columns readable. Distinguish `0` from empty and `false` from unspecified when meaningful. Preserve the target API's date/time semantics rather than standardizing conversions across unrelated APIs.
5. Preserve public/member-only boundaries, Cache-Control, and `Vercel-Cache-Tag`. For changes missing from the UI, use [data freshness diagnosis](../diagnose-azki-data-freshness/SKILL.md) to locate the failing layer.

## Entry points

| Dataset               | Representative entry points and consumers                                                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Songs                 | `src/app/api/songs/route.tsx`, `src/app/types/song.tsx`, `src/app/hook/useSongs.tsx`, `src/app/[locale]/discography/hooks/useDiscographyData.ts`                                |
| Activities and events | `src/app/api/milestones/route.tsx`, `src/app/api/events/route.tsx`, `src/app/hook/useMilestones.tsx`, `src/app/hook/useEvents.tsx`, `src/app/[locale]/activity`, `src/app/home` |
| Stream archives       | `src/app/api/archives/route.tsx`, `src/app/[locale]/stream-archives`, archive hooks, and activity aggregation                                                                   |

These are entry points, not a complete consumer list. For example, search home, year, month, and timeline views for `place` and `place_url`. Check projected song responses such as `/api/songs/lookup` and update them only when the field belongs in that projection.

## Verification and completion

- Select the target API's `__tests__/route.test.ts` and affected hook, helper, and component tests. Cover changed behavior such as column order, legacy rows, and conversion boundaries.
- Run type checking when types change. Check formatting only for affected files; use `pnpm exec prettier --check --ignore-path .gitignore <files>` for Markdown.
- Report the changed columns, data path, consumers, verification, and unverified areas. Distinguish site implementation from the state of the actual spreadsheet update.
