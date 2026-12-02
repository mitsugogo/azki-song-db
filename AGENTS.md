<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Repository Maintenance Guidelines

AZKi Song Database is a Next.js App Router application backed by Google Sheets for song and activity data and Prisma/TiDB for user data.

## Toolchain and Dependencies

- Use the Node.js version declared in `package.json` under `engines.node` and the pnpm version declared in `packageManager`. Keep `package.json` as the source of truth rather than duplicating version numbers here.
- Prefer `corepack pnpm ...` when the globally installed pnpm differs from the declared version.
- Install dependencies with `pnpm install --frozen-lockfile`. Avoid regenerating dependencies or `node_modules` solely to run checks. `pnpm exec` and `pnpm run` may install automatically when `node_modules` is out of date; syncing to the existing lockfile is acceptable, but do not change `pnpm-lock.yaml` unless the task requires it.
- In GitHub Actions, omit the `version` input from `pnpm/action-setup` so it reads `packageManager`. Pin Actions to full commit SHAs.
- See [README.md](README.md) and [README_ja.md](README_ja.md) for environment variables and data-source setup. Never expose `.env*` values, connection strings, API keys, or private keys in code, logs, or test output.

## Repository Structure

| Area                                   | Location                                                              |
| -------------------------------------- | --------------------------------------------------------------------- |
| Pages, layouts, and client views       | `src/app/[locale]` (root layout and all pages)                        |
| HTTP Route Handlers                    | `src/app/api`                                                         |
| Client data fetching and normalization | `src/app/hook` (singular)                                             |
| Shared UI, state, and helpers          | `src/app/components`, `src/app/context`, `src/app/lib`                |
| Server-only helpers                    | `src/app/lib/server`                                                  |
| Translations and locale handling       | `src/messages/ja.json`, `src/messages/en.json`, `src/i18n`            |
| Database schema and migrations         | `prisma/schema.prisma`, `prisma/migrations`, `prisma.config.ts`       |
| Unit and component tests               | Nearby `__tests__` directories, `vitest.config.ts`, `vitest.setup.ts` |
| End-to-end tests                       | `e2e`, `playwright.config.ts`                                         |

The `@/` alias resolves to `src/`. Follow nearby code for file placement and implementation conventions.

## Architecture and Compatibility

- Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` as required by the generated instructions above. Check APIs and deprecations against the installed version.
- Keep Google Sheets access on the server and consume it through API routes and client hooks. Representative examples are `src/app/api/songs/route.tsx` and `src/app/hook/useSongs.tsx`. Keep database authorization and aggregation on the server as well.
- When changing sheet columns or API fields, trace the fetch range, header aliases, types, hook normalization, merge helpers, all display surfaces, and related tests. Preserve official names, column names, and date semantics.
- For cached APIs, check `src/app/lib/cacheTags.ts` and preserve existing Cache-Control and `Vercel-Cache-Tag` behavior, including consistency after data updates.
- Supported locales are `ja` (default) and `en`, with locale prefixes used only when needed. Use `src/i18n/navigation.ts` for localized links, routers, and pathnames rather than importing them from `next/navigation`. Review `src/proxy.ts`, `src/i18n/routing.ts`, and `src/i18n/request.ts` together when changing routing.
- Keep user-facing translations aligned across both locales. New pages should follow existing layouts, breadcrumbs, and navigation patterns. Public pages also need canonical URLs, OG/X metadata, and related metadata tests.
- Reuse shared UI components and prefer suitable Mantine components and hooks. Preserve existing responsive behavior and collapsed states.
- For playback changes, review `SharedYouTubePlayer` and related hooks. Preserve playback across route changes and main/mini player transitions without unintended reloads, rewinds, or duplicate playback.
- For authentication and library changes, review `src/app/context/UserLibraryContext.tsx` and `src/app/lib/server/userLibrary.ts`. Preserve pending actions after OAuth, legacy localStorage migration, and visibility rules.
- For Prisma changes, update the schema, migrations, and affected types, queries, and fallback objects together. Do not edit `src/generated/prisma/` directly; regenerate it from the schema.

## Validation

Start with checks closest to the changed behavior and expand according to the affected scope. Documentation-only changes do not require application builds, unit tests, or E2E tests.

| Purpose                          | Command and notes                                                                                                            |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Focused unit tests               | `pnpm exec vitest run <test-files>`                                                                                          |
| CI unit tests                    | `pnpm test -- --run`; see `.github/workflows/test.yml`                                                                       |
| Focused formatting check         | `pnpm exec prettier --check <files>`                                                                                         |
| Repository formatting check      | `pnpm lint`; this runs Prettier, not ESLint or type checking                                                                 |
| Markdown formatting check        | `pnpm exec prettier --check --ignore-path .gitignore <file.md>`; `.prettierignore` normally excludes Markdown                |
| Type checking                    | `pnpm exec tsc --noEmit` when relevant                                                                                       |
| Prisma validation and generation | `pnpm exec prisma validate` and `pnpm exec prisma generate` for schema changes                                               |
| Production build                 | `pnpm build` when relevant; also updates `public/build-info.json` through `scripts/pre-build.js` and generates Prisma output |
| End-to-end tests                 | `pnpm test:e2e`; review the target URL and web-server settings in `playwright.config.ts` before running                      |
| Final diff review                | `git diff --check`, `git diff`, `git status --short`                                                                         |

- `pnpm format` rewrites the entire repository. Run Prettier only on affected files for scoped changes.
- Inspect generated files after validation and keep unrelated changes out of the patch.
- Distinguish environment failures and unrelated pre-existing failures from regressions introduced by the change.

## Maintaining This Guide

- Preserve the `next dev` generated block at the top of this file without rewriting it; Next.js may regenerate it automatically.
- Keep commands and paths aligned with `package.json`, configuration files, and existing code. Reference the owning source instead of duplicating changing versions or detailed feature specifications.
- `CLAUDE.md` imports this file. Keep shared repository maintenance rules here; personal preferences and machine-specific agent settings belong outside this document.
- Shared agent skills live in `.agents/skills`. `.claude/skills` is a committed relative symlink to it, so edit skills only under `.agents/skills`. On Windows, enable Developer Mode and `git config core.symlinks true` before checkout so the symlink is not checked out as a plain file.
- Write skill instructions, supporting references, and agent UI metadata in English. Preserve literal Japanese sheet names, field names, official labels, and examples where needed.
