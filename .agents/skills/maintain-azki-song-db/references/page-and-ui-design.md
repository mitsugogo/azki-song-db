# Page and UI design rules

## Completion criteria for new pages

A normal new page includes more than its screen content. Follow the nearest existing page and complete the following in the same change:

- Use `pageClasses.shell` or `shellFlushBottom`, `heading`, and `description` to align spacing and heading hierarchy.
- Include breadcrumbs reflecting the page hierarchy, except where inappropriate, such as home, embed-only screens, or fullscreen experiences.
- Add user-facing text to both `src/messages/ja.json` and `src/messages/en.json`, reusing existing namespaces and terminology.
- For public pages, provide canonical and page-specific OG/X images following [maintain-azki-og](../../maintain-azki-og/SKILL.md).
- Update relevant navigation such as the `pageList` array in `DrawerMenu.tsx` for normally discoverable pages. Keep intentionally unlisted or share-only pages out of indexes.
- Follow existing patterns for applicable loading, empty, error, and permission-denied states.
- Add or update focused tests for breadcrumbs, metadata, and main interactions.

## Breadcrumbs

- Use Mantine `Breadcrumbs`, `breadcrumbClasses` from `src/app/theme.tsx`, and `HiChevronRight`. Follow the existing HOME icon pattern: `HiHome` with `w-4 h-4 mr-1.5`.
- Use `Link` from `@/i18n/navigation` for internal links and reflect the actual hierarchy: `HOME > parent > current page`.
- Preserve `aria-label="Breadcrumb"`. Use horizontal scrolling from `breadcrumbClasses.root` for long paths rather than adding page-specific shrinking or nested scroll containers.
- Reuse existing breadcrumb components or extract repeated feature-level breadcrumbs, as with `StatisticsBreadcrumb`, `SearchBreadcrumb`, and `DiscographyBreadcrumbs`.
- When renaming routes, update breadcrumb hrefs, canonicals, menus, listings, and tests together.

## Prefer suitable Mantine APIs

Check `src/app/components`, feature-level components, and current Mantine APIs before implementation.

- Use suitable Mantine components for buttons, action icons, modals, drawers, popovers, tooltips, tabs, selects, segmented controls, switches, tables, loading overlays, and notifications instead of rebuilding equivalents.
- Prefer compatible `@mantine/hooks` for disclosure, media queries, debounce, local/session storage, click outside, scrolling, and selection.
- Check `@mantine/dates`, `@mantine/charts`, and `@mantine/notifications` before adding dependencies for dates, charts, or notifications that Mantine already supports.
- Use Mantine props and the theme in `src/app/theme.tsx` for color, variant, size, disabled, and loading states. Own shared appearance in one Styles API, theme, or shared class/component definition rather than stacking per-page overrides.
- Tailwind classes may handle page structure and responsive layout alongside shared classes. Plain text and semantic HTML do not need conversion to Mantine components.
- Check default HTML elements. For example, set `component="div"` on `Text` when it contains block elements to avoid invalid DOM and hydration errors.
- If Mantine cannot meet the requirement, establish why and isolate the smallest custom component/hook with accessibility and interaction tests.

## Component and state design

- Keep parent page/client components focused on data wiring and section composition. Extract independent presentation or interaction into feature components or hooks.
- Reuse or extend shared components, pure helpers, and hooks instead of implementing the same display, calculation, or selection UI twice.
- Do not convert an entire Server Component page to a Client Component solely to use a Mantine hook. Isolate interactive content behind a small client boundary.
- Do not access Sheets or databases directly from client components. Preserve the existing API, type, normalization-hook, and pure-helper boundaries.
- Use existing route/query contracts for URLs, shared state, and search criteria; keep only temporary presentation state local.

## Responsive behavior, interaction, and accessibility

- Prefer normal page scrolling on mobile. Avoid fixed-height nested scrolling or dense action rows on short screens; use compact/collapsible controls when needed.
- Use responsive CSS classes when layout alone changes. Use `useMediaQuery` when content or interaction changes, accounting for SSR defaults and hydration.
- Give icon-only actions an accessible name and Tooltip. Preserve keyboard, focus, disabled, and loading behavior through existing Mantine components.
- Do not communicate state through color alone: include text, icons, or shape. Check readability in light/dark themes and narrow viewports.

## Tests

- Test visible contracts such as destinations, headings, main actions, transitions, and accessible names rather than matching only class strings.
- Mount Mantine components with `MantineProvider`. Reuse existing setup for `matchMedia` and `ResizeObserver`; do not change production code merely to satisfy tests.
- For responsive behavior changes, add an appropriate breakpoint component test or Playwright case under the repository's browser-check policy. For new pages, also run focused `generateMetadata` tests.
