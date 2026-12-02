---
name: maintain-azki-seichi-identities
description: Maintain stable location IDs and registry history for the AZKi seichi map. Use for additions, renames, pin or layer moves, identity inconsistencies, admin preview/apply operations, and bundled JSON updates.
---

# Maintain seichi map identities

`locationId` is the historical join key for visits, list rendering, and aggregation. Preserve the ID of the same place across display-name, coordinate, and layer changes.

## Implementation entry points

- `src/app/lib/seichiMap.ts`: KML parsing, ID resolution, compatibility aliases, and `updateSeichiMapLocationIdentityRegistry`.
- `src/app/lib/server/seichiMapIdentityRegistry.ts`: DB-first loading, KML validation, diff generation, and version/hash-checked saves.
- `src/app/api/admin/seichi-map/identities/route.ts`: admin `preview` and `apply`.
- `src/app/[locale]/seichi-map/SeichiMapIdentityAdmin.tsx`: diff review, apply, and post-save reload.
- `src/app/api/seichi-map/locations/route.ts` and `ranking/route.ts`: public data using the current registry.
- `scripts/update-seichi-map-location-identities.mts` and `src/app/lib/seichiMapLocationIdentities.json`: bundled registry updates in the repository.

Read the root `AGENTS.md`, worktree state, and target code first. Before Next.js code changes, also read the relevant installed guides.

## Live registry versus bundled JSON

The loader uses the DB record when present and bundled JSON only before DB initialization. Do not treat a DB failure or invalid record as an uninitialized registry and fall back to old JSON.

Use the admin diff-review/apply path for live registry updates. The local script rewrites bundled JSON and does not update the live DB. Establish which target the request concerns; do not report a bundled JSON change as a production update.

## Review and apply

1. Compare the place's old/new name, coordinates, layer, source ID, and stored history. A layer is display grouping; moving between layers alone does not create a new identity. Scope compatibility aliases to the relevant layer rather than stripping arbitrary parenthetical suffixes.
2. Admin `preview` does not write to the DB. Review location counts, new entries/history changes, `baseVersion`, and `candidateHash`. Preserve historical entries for places removed from the current KML.
3. For a requested update, call `apply` with the reviewed `baseVersion` and `candidateHash`. The API requires admin authorization and same-origin requests. Do not expose credentials or bypass authentication.
4. The server refetches KML and validates the candidate, rejecting changed versions or hashes with 409. On conflict, generate and review a fresh preview instead of retrying stale input. Do not retry persistent conflicts indefinitely.
5. Reload the map after a successful save and check ID consistency with visits and rankings. Distinguish a reload failure from a save failure; retry only the reload when the save succeeded.

An audit or implementation-fix request alone does not authorize production apply. If the operations path is unavailable, report the observed diff and unapplied state.

## Bundled JSON and parser changes

For requested bundled JSON updates, run `pnpm run update:seichi-map-identities` and inspect the diff. Verify idempotence with the same KML and input conditions: consecutive script runs may fetch different KML.

For parser/resolver changes, cover ID preservation across rename, coordinate and layer changes, legacy aliases, historical places, duplicate IDs, and regeneration idempotence. Keep JSON formatting changes separate from identity changes.

## Verification

- Parsing and history: `src/app/lib/__tests__/seichiMap.test.ts`.
- DB loading, diffs, conflicts, invalid KML: `src/app/lib/__tests__/seichiMapIdentityRegistry.test.ts`.
- Authorization and requests: `src/app/api/admin/seichi-map/identities/__tests__/route.test.ts`.
- Review, apply, and reload: `src/app/[locale]/seichi-map/__tests__/SeichiMapIdentityAdmin.test.tsx`.
- Consumers: nearby locations/ranking API tests and `seichiMapVisitorCounts.test.ts` when affected.

Check focused tests, formatting, and the diff. Report the meaning of identity/history changes, whether the DB or bundled JSON changed, verification results, and unapplied or unverified work.
