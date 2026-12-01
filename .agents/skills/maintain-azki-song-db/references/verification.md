# Verification guide

## Safe default ladder

Use the smallest checks that prove the touched behavior, then expand for higher-risk changes.

```sh
node_modules/.bin/vitest run <focused-test-files>
node_modules/.bin/prettier --check <touched-files>
git diff --check
git status --short
```

Run Prisma checks for schema or query work:

```sh
node_modules/.bin/prisma validate
node_modules/.bin/prisma generate
```

`prisma format` rewrites `prisma/schema.prisma`. Run it only as part of an intended schema edit, not as a check.

Run a production build when the risk warrants it. Browser-based E2E is opt-in:

```sh
pnpm build
```

Do not open a browser, start a dev server solely for visual checking, or run Playwright/E2E by default. The user performs routine display checks. Use a focused browser-based check only when the user requests it or the changed behavior cannot be verified otherwise; explain the reason and keep its scope minimal.

## Test routing

- TOP: `src/app/home/__tests__` and `SearchInput` tests. Add `e2e/home.spec.ts` only under the browser-check policy above when keyboard/render behavior requires it.
- Header/auth/library: `Header.test.tsx`, `legacyLibrary`/`userLibrary`/`playlistVisibility` tests, plus Prisma validation.
- Seichi map: `seichiMap.test.ts`, `seichiMapVisitorCounts.test.ts`, and affected client tests. Registry, admin API, and identity checks are described in [maintain-azki-seichi-identities](../../maintain-azki-seichi-identities/SKILL.md).
- Stream archives: `archiveSearch.test.ts`, timestamp/highlight tests, activity heatmap tests, and `/api/archives` route tests.
- Player: select transition and playback tests with [maintain-azki-player](../../maintain-azki-player/SKILL.md).
- Discography: `useDiscographyData.test.tsx` and affected routing/detail tests.
- Sheet schema propagation: select API and consumer tests with [change-azki-sheet-fields](../../change-azki-sheet-fields/SKILL.md).
- Stale data: select checks at the failing layer with [diagnose-azki-data-freshness](../../diagnose-azki-data-freshness/SKILL.md).

## Platform and environment caveats

- Prefer existing `node_modules/.bin/<tool>` binaries. Write them with forward slashes and no extension so the same command works in PowerShell on Windows and in POSIX shells on macOS. Do not run dependency operations merely to execute tests.
- `spawn EPERM` during Vitest, Playwright, Next, or esbuild startup is an environment/process-spawn failure. Retry with appropriate permission when needed before classifying it as a code regression.
- Repo-wide `tsc --noEmit` can include unrelated diagnostics. Never ignore an error in a touched path, but separate unrelated baseline failures from acceptance evidence.
- A build may fail on external font/network access before feature code executes. Report that boundary precisely.
- After Prisma schema or JSON import changes, stale dev/HMR state may require `prisma generate` and a process restart.
- Never print `.env` contents, database URLs, or credentials while diagnosing.
