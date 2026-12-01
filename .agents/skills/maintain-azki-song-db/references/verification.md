# Verification guide

## Safe default ladder

Use the smallest checks that prove the touched behavior, then expand for higher-risk changes.

```powershell
.\node_modules\.bin\vitest.cmd run <focused-test-files>
.\node_modules\.bin\prettier.cmd --check <touched-files>
git diff --check
git status --short
```

Run Prisma checks for schema or query work:

```powershell
.\node_modules\.bin\prisma.cmd validate
.\node_modules\.bin\prisma.cmd format
.\node_modules\.bin\prisma.cmd generate
```

Run a production build when the risk warrants it. Browser-based E2E is opt-in:

```powershell
npm run build
```

Do not open a browser, start a dev server solely for visual checking, or run Playwright/E2E by default. The user performs routine display checks. Use a focused browser-based check only when the user requests it or the changed behavior cannot be verified otherwise; explain the reason and keep its scope minimal.

## Test routing

- TOP: `src/app/home/__tests__` and `SearchInput` tests. Add `e2e/home.spec.ts` only under the browser-check policy above when keyboard/render behavior requires it.
- Header/auth/library: `Header.test.tsx`, `legacyLibrary`/`userLibrary`/`playlistVisibility` tests, plus Prisma validation.
- Seichi map: `seichiMap.test.ts`, `seichiMapVisitorCounts.test.ts`, client tests, identity updater idempotence, then build for JSON import changes.
- Stream archives: `archiveSearch.test.ts`, timestamp/highlight tests, activity heatmap tests, and `/api/archives` route tests.
- Player: `SharedYouTubePlayer`, `MiniPlayer`, `MainPlayer`, `usePageTransition`, and player-hook tests.
- Discography: `useDiscographyData.test.tsx` and affected routing/detail tests.
- Sheet schema propagation: route test plus hook/helper/component tests for every consumer.

## Windows and environment caveats

- Prefer existing `node_modules/.bin/*.cmd` binaries. Do not run dependency operations merely to execute tests.
- `spawn EPERM` during Vitest, Playwright, Next, or esbuild startup is an environment/process-spawn failure. Retry with appropriate permission when needed before classifying it as a code regression.
- Repo-wide `tsc --noEmit` can include unrelated diagnostics. Never ignore an error in a touched path, but separate unrelated baseline failures from acceptance evidence.
- A build may fail on external font/network access before feature code executes. Report that boundary precisely.
- After Prisma schema or JSON import changes, stale dev/HMR state may require `prisma generate` and a process restart.
- Never print `.env` contents, database URLs, or credentials while diagnosing.
