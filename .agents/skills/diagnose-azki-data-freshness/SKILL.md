---
name: diagnose-azki-data-freshness
description: Diagnose sheet updates or new records missing from AZKi Song Database pages or OG metadata. Use to isolate source data, API conversion, CDN caching, server fetches, client retention, and display filters.
---

# Diagnose missing data updates

Compare the same record across its data path and locate the first layer that differs from the expected value. A diagnosis request calls for evidence and remedies; it does not itself authorize cache purges or production updates.

## Investigation

1. Read the root `AGENTS.md` and check the worktree, target environment, and ref. Do not infer production behavior solely from local code; check the deployed commit when needed.
2. Align the target URL, locale, record identifier, expected value, and update time. For songs, include video ID, start time, and public/member-only scope. Do not print cookie or token values.
3. Locate the first differing layer in the following path. Retrieve only what the investigation needs and avoid repeated full-dataset requests.

| Layer                     | Evidence to inspect                                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Source and API conversion | Correct sheet and row, fetch range, header aliases, Enabled/publication conditions, date conversion, target value in the response      |
| CDN and HTTP              | Actual URL and query, Cache-Control, `Vercel-Cache-Tag`, and Age or `x-vercel-cache` when available; no single header proves the cause |
| Server fetches            | API host, locale, version/freshness options, lookup indexes and fallback, internal API reachability                                    |
| Client retention          | Hook Maps, shared in-flight requests, `fetchDedup`, and whether navigation triggers another fetch                                      |
| Display and aggregation   | Search, category, date and permission filters, aggregation helpers, and the dataset actually used by the visible view                  |

4. If the normal API response includes the expected value, follow downstream fetching and display conditions. Otherwise compare source data, API conversion, and CDN responses. Distinguish authentication or Firewall failures from stale data.
5. Narrow the remedy to the affected code, client refetch, or cache tags. When a cache purge is requested, identify the environment and tags and use available operations tools. Do not purge all caches or redeploy solely as a diagnostic step.

## Repository-specific details

- `src/app/lib/cacheTags.ts` and the target API own cache tags. Check actual response headers even when the README omits an endpoint.
- `src/app/lib/songsApi.ts` owns song Cache-Control, version headers, and freshness query keys. Do not duplicate changing TTLs or parameter names in another reference.
- `src/app/lib/server/fetchSongs.ts` fetches internal APIs. A function named `Cached` does not necessarily use the Next.js Data Cache. Inspect current fetch options, URLs, and CDN behavior separately.
- `src/app/api/songs/lookup/route.ts` uses locale/version indexes and falls back to recent data on a missing result. Do not replace that behavior with unconditional cache busting for `/watch` or OG requests.
- Maps in `src/app/hook/useSongs.tsx` are separate from retention in `src/app/lib/fetchDedup.ts`. Calling `clearFetchCache` alone does not clear the hook Maps.
- Read where `x-data-updated` and Last-Modified are generated. A fetch or response-generation timestamp is not necessarily the spreadsheet edit time.
- Keep member-only `private, no-store` responses separate from public caching. Cookie presence alone does not establish viewing permission.

## Verification and reporting

Before fixes, read the relevant installed Next.js caching/fetch guides and select tests for the changed layer. Entry points include `src/app/lib/server/__tests__/fetchSongs.test.ts`, `src/app/api/songs/lookup/__tests__/route.test.ts`, `src/app/api/songs/__tests__/route.test.ts`, and `src/app/hook/__tests__/useSongs.test.tsx`.

Report the environment and URL, compared values and headers, confirmed failing layer, remedy, and remaining uncertainty. Prefer code, HTTP, and focused tests; use a browser only when those cannot verify the behavior, with minimal scope.
