---
name: maintain-azki-song-db
description: Maintain the AZKi Song Database Next.js repository while preserving its route, data, UI, playback, authentication, playlist, archive, discography, and seichi-map contracts. Use for implementation, refactoring, debugging, schema or Google Sheets field propagation, tests, and reviews in this repository.
---

# Maintain AZKi Song DB

## Approach

Start from the user's URL, screen, wording, column name, screenshot, or target file. Preserve public contracts and data compatibility, and complete the work with checks closest to the affected behavior.

## Workflow

1. Inspect `git status --short` and target code, preserving existing user changes.
2. Read references relevant to the task:
   - Structure, data paths, and main routes: [references/architecture.md](references/architecture.md).
   - Pages, UI, breadcrumbs, and Mantine: [references/page-and-ui-design.md](references/page-and-ui-design.md).
   - Existing behavior and UX contracts: [references/domain-contracts.md](references/domain-contracts.md).
   - Sheets columns and API fields: [change-azki-sheet-fields](../change-azki-sheet-fields/SKILL.md).
   - Shared player implementation and transitions: [maintain-azki-player](../maintain-azki-player/SKILL.md).
   - Data updates missing from pages or OG: [diagnose-azki-data-freshness](../diagnose-azki-data-freshness/SKILL.md).
   - Seichi location IDs and registry updates: [maintain-azki-seichi-identities](../maintain-azki-seichi-identities/SKILL.md).
   - Public pages and metadata changes: [maintain-azki-og](../maintain-azki-og/SKILL.md).
   - Verification commands and Windows caveats: [references/verification.md](references/verification.md).
3. Trace the data path through types, APIs, hooks, pure helpers, translations, tests, and UI.
4. Implement changes in the smallest useful responsibility boundary. Reuse existing pure functions and shared components rather than duplicating calculations across layers.
5. Run focused tests, formatting, and relevant schema checks. Use browser-based checks or E2E only when requested or when other checks cannot verify the behavior.
6. Inspect `git diff --check` and the final diff for unrelated changes or generated output.

## Implementation decisions

- Preserve public routes, official names and casing, date semantics, and spreadsheet column names rather than generalizing them by assumption.
- For a normal new page, include breadcrumbs, the shared layout, both locales, relevant navigation, and tests. Public pages also require canonical and OG/X metadata.
- Look for shared components first, then prefer suitable Mantine components or `@mantine/hooks` over custom equivalents.
- Propagate new sheet columns through fetch ranges, header aliases, types, hooks, merge helpers, all display surfaces, and tests.
- For Prisma schema changes, check migrations, fallback objects, pure validation, and the effects of `prisma validate` and `prisma generate`.
- Preserve compact/collapsed UX for dense controls. Do not change explicitly requested responsive breakpoints.
- Keep maximize/minimize and route handoff free of unintended player reloads, rewinds, or disappearance.
- Preserve pending actions after OAuth and initial localStorage migration for authenticated operations.
- Do not print `.env*`, connection strings, API keys, private keys, or full database URLs.
- Avoid dependency changes and rebuilding `node_modules` unless the task requires them.
- The user performs routine visual checks. Do not open a browser, start a dev server solely for display checks, or run Playwright/E2E by default. Explain the reason and scope when a browser check is essential, and keep it minimal.

## Completion

- Implement the requested visible behavior or data contract.
- Preserve related behavior and pass the relevant tests.
- Distinguish code failures from environment limitations when checks cannot run.
- Report changed files, key decisions, and verification results concisely in Japanese.
