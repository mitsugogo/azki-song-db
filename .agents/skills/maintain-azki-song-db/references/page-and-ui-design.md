# Page and UI design rules

## 新しいページの完了条件

新しい通常ページは、画面本体だけで完了としない。最も近い既存ページを参照し、次を同じ変更で整える。

- `pageClasses` の `shell` または `shellFlushBottom`、`heading`、`description` を使い、周囲のページと余白・見出し階層を揃える。
- TOP、埋め込み専用画面、フルスクリーン体験など設置が不適切な明確な例外を除き、ページ階層を示すパンくずを設置する。
- ユーザー向け文言は `src/messages/ja.json` と `src/messages/en.json` に追加し、既存 namespace と用語を再利用する。
- 公開ページには canonical と、[OG メタデータ契約](domain-contracts.md#shared-player-and-og-metadata)に従うページ固有の Open Graph / X カード画像を設定する。
- 通常の導線から見つけられるページなら `DrawerMenu` や `pagelists` など該当するナビゲーション面を更新する。共有専用・unlisted など意図的に一覧へ出さないページは追加しない。
- loading、empty、error、権限不足など、そのページで起こり得る状態を既存パターンに合わせて扱う。
- パンくず、メタデータ、主要操作を対象にした focused test を追加または更新する。

## パンくず

- Mantine の `Breadcrumbs`、`src/app/theme.tsx` の `breadcrumbClasses`、`HiChevronRight` を使う。HOME は既存標準の `HiHome` と `w-4 h-4 mr-1.5` を使う。
- 内部リンクは `@/i18n/navigation` の `Link` を使い、`HOME > 親ページ > 現在ページ` の実際の route 階層を表す。
- `aria-label="Breadcrumb"` を維持する。長い階層は `breadcrumbClasses.root` の横スクロールを使い、ページ独自の縮小表示や入れ子スクロールを増やさない。
- 同じ機能配下で繰り返す場合は、既存の `StatisticsBreadcrumb`、`SearchBreadcrumb`、`DiscographyBreadcrumbs` のように component 化する。類似 component がすでにあれば再利用する。
- route を改名するときはページ本体だけでなく、パンくずの href、canonical、メニュー、一覧、テストも追従させる。

## Mantine を優先する判断

実装前に `src/app/components`、対象ドメインの components、Mantine の現行 API を順に確認する。

- Button、ActionIcon、Modal、Drawer、Popover、Tooltip、Tabs、Select、SegmentedControl、Switch、Table、LoadingOverlay、通知など、Mantine に適合する component があれば独自の同等 UI を作らない。
- disclosure、media query、debounce、local/session storage、click outside、scroll、selection などは、既存挙動に適合する `@mantine/hooks` を優先する。
- 日付選択は `@mantine/dates`、グラフは `@mantine/charts`、通知は `@mantine/notifications` を先に検討する。Mantine で満たせる目的のために別の UI 依存を追加しない。
- 色、variant、size、disabled、loading は Mantine の props と `src/app/theme.tsx` の theme を使う。共通見た目は Styles API、theme、共有 class/component のいずれか一箇所で管理し、ページごとの強制上書きを重ねない。
- Tailwind class はページ構造、レスポンシブ配置、既存の共有 class と組み合わせてよい。単純な本文や意味のある HTML 要素まで Mantine に置き換える必要はない。
- Mantine component の既定 HTML を確認する。たとえば `Text` 内へ block 要素を置く場合は `component="div"` などで正しい DOM にし、hydration error を避ける。
- Mantine だけでは要求を満たせない場合は、理由を確認して最小の custom component / hook に閉じ込め、アクセシビリティと操作テストを持たせる。

## Component と状態の設計

- page / client の親 component はデータ接続と section の合成を中心にし、独立した表示・操作は対象ドメインの component または hook へ分ける。
- 同じ表示、計算、選択 UI を二箇所で実装しない。既存の共通 component、pure helper、hook を拡張できるか先に確認する。
- Server Component を維持できるページ全体を、Mantine hook を使うためだけに Client Component 化しない。対話部分を小さい client 境界へ分離する。
- Google Sheets や DB を client component から直接読まない。既存の API route、型、normalization hook、pure helper の境界を保つ。
- URL、共有状態、検索条件として意味を持つ値は既存 route/query contract を優先し、一時的な表示状態だけを component 内へ置く。

## レスポンシブ、操作性、アクセシビリティ

- mobile は通常のページスクロールを基本とし、短い画面へ固定高の入れ子スクロールや密集した操作列を増やさない。必要なら control を compact/collapsible にする。
- CSS だけで表現できるレイアウトは responsive class を使い、描画内容や操作が変わる場合だけ `useMediaQuery` を使う。SSR 時の初期値と hydration 後の切替を考慮する。
- icon-only action には accessible name と Tooltip を付け、keyboard、focus、disabled、loading の状態を既存 Mantine component で保つ。
- 色だけで状態を伝えず、文言、icon、形状のいずれかを併用する。light/dark の両 theme と狭い viewport で読めることを確認する。

## テスト

- 見た目の class 文字列だけでなく、リンク先、見出し、主要操作、状態遷移、accessible name など visible contract を検証する。
- Mantine component を mount するテストでは `MantineProvider` を使う。必要な `matchMedia`、`ResizeObserver` などは既存の共通 test setup を優先し、production code をテスト都合で変えない。
- レスポンシブ behavior を変えた場合は対象 breakpoint の component test または Playwright を追加する。ページ追加では `generateMetadata` の focused test も実行する。
