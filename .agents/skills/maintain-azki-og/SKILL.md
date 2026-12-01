---
name: maintain-azki-og
description: Maintain and audit Open Graph and X metadata and the `/api/og/*` image routes in azki-song-db. Use when adding or changing public pages, `generateMetadata`, canonical/social tags, OG image composition, video thumbnails, branding, fonts, or focused OG tests.
---

# AZKi OGメタデータ・画像保守

AZKi Song DatabaseのOG/XタグとOG画像を、ページ側のmetadata、画像生成ルート、翻訳文言の間で整合させる。監査だけを依頼された場合は原因と最小修正案を報告し、metadata本体は変更しない。

## 着手時の確認

1. ルートの`AGENTS.md`と、インストール済みNext.jsの関連ガイドを読む。OG画像は`node_modules/next/dist/docs/01-app/03-api-reference/04-functions/image-response.md`、metadataは`generate-metadata.md`を優先する。
2. `rg -n "generateMetadata|openGraph|twitter|/api/og|ImageResponse" src/app`で、ページ側のタグ生成と画像側の担当ルートを特定する。親layoutからの継承も含めて確認する。
3. 対応する翻訳、テスト、`git status --short`を確認し、依頼外の未コミット変更を保持する。

## 変更先の選び方

- 一般ページの文字主体画像は`src/app/api/og/route.tsx`を使う。
- 楽曲1件の詳細画像は`src/app/api/og/thumb/route.tsx`を使う。主な呼び出し元は`src/app/watch/page.tsx`とDiscographyの楽曲詳細ページ。
- 動画単位の画像は`src/app/api/og/videothumb/route.tsx`を使う。1動画に複数曲がある配信アーカイブと単発動画を区別する。
- URL埋め込みプレイリストの正方形画像は`src/app/api/og/playlist/route.tsx`、保存済みの好きな曲9選は`src/app/api/og/share/my-best-9-songs/route.tsx`で保守する。
- 配色、フォント、テキスト正規化、背景、キャッシュヘッダー、詳細サムネイル寸法など複数ルートに共通する変更だけを`src/app/api/og/ogDesign.tsx`へ入れる。単一ルートの見た目調整で共通デザインを変えない。
- TOPは`src/app/page.tsx`が`public/top_ogp_az.png`を`/top_ogp_az.png`として固定参照する。動的な`/api/og`と取り違えず、metadataの寸法には実ファイルの寸法を使う。

## ページ側のmetadata契約

- `generateMetadata`はServer Component側で実装し、`siteConfig`と`baseUrl`を使う。静的metadataで足りるページは`metadata`を使ってよい。
- 公開ページには`title`、`description`、`openGraph`、`twitter`、`alternates.canonical`を揃える。非公開・認証・404系では`robots`を含め、公開範囲に合うタグだけを出す。
- `openGraph`には`title`、`description`、`url`、`siteName`、現在の言語に対応する`locale`、`type: "website"`、画像の`url`・`width`・`height`・`alt`を設定する。
- Xカードは原則`summary_large_image`、画像は原則`1200×630`。URL埋め込みプレイリストの正方形画像だけは`400×400`と`summary`を使う。
- Open GraphとXには同じ画像URLを渡す。動的URLは`new URL(path, baseUrl)`と`searchParams.set`で構築し、文字列連結によるエンコード漏れを避ける。相対URLを使う場合はrootの`metadataBase`を維持する。
- 公開ページのページタイトル、`openGraph.title`、`twitter.title`には、原則としてサイト名を含む同じ`pageTitle`を使う。画像内タイトルは背景やバッジにあるサイト名を重ねず、短い見出しを使う。意図的に短いソーシャルタイトルを使う場合はテストでその差を固定する。
- `description`、`openGraph.description`、`twitter.description`は、専用文言が必要でない限り同じ`pageDescription`を共有する。一般`/api/og`のsubtitleも同じ説明を使い、タグと画像の意味をずらさない。
- 日本語の説明は、原則として「〜です」「〜します」「〜できます」を避け、実際に収録・集計・表示している内容を簡潔な体言止めで示す。自由記述をそのまま流用せず、翻訳ファイルの用途別定型文で管理する。
- localeを固定値にせず、`ja`なら`ja_JP`、`en`なら`en_US`を設定する。canonical、`openGraph.url`、画像URLは同じページ状態を表すようにする。
- Next.jsのmetadataは階層ごとに浅くマージされる。ページで`openGraph`や`twitter`を定義すると親のオブジェクト全体を置換するため、必要なフィールドを明示する。ページ固有metadataがない公開ページでは、TOPのcanonicalやOG画像を誤って継承していないか確認する。
- 画像ルートが直接`200`でも、ページHTMLの`og:image`が正しいとは限らない。タグ不具合では呼び出し元の`generateMetadata`、検索条件、キャッシュ経路も確認する。

## 画像生成の共通ルール

- `ImageResponse`は`next/og`から使い、既存ルートのruntimeを理由なく変更しない。
- `normalizeOgText`を通し、表示に必要な文字列を`fetchOgFonts`のseedへ含める。文字重複除去とフォント取得の`cache: "force-cache"`を維持する。
- 現行の共通配色は`ogColors.primary = "#be185d"`、`primaryDeep = "#831844"`。サイトのテーマ色`#b81e8a`との役割差を保ち、ブランド色を変えるときだけ両者の整合を再検討する。
- 共通背景は`public/default_ogp_bg_az.png`。背景、配色、影の変更は、依頼が共通デザインか特定ルートだけかを先に区別する。
- タグは空文字を除外して重複排除し、詳細系ルートでは先頭3件まで表示する。
- 値がない表示要素は、空文字や不要な区切りを残さず要素ごと省略する。

## 楽曲詳細 `/api/og/thumb` の契約

- `v`と`t`で楽曲を選び、`fetchSongMetadataLookup`の同一`video_id`・開始秒に一致する楽曲を使う。画像形状は`isArtTrack`で判定する。
- 通常動画は`480×270`、`objectFit: "contain"`、コンテンツ上余白は`192`。アートトラックは`410×410`、`objectFit: "cover"`、コンテンツ上余白は`152`。
- 正方形と横長は独立した分岐としてテストし、一方の位置調整を他方へ波及させない。

## 動画単位 `/api/og/videothumb` の契約

- `songsByVideoId.length > 1`を配信アーカイブ判定に使う。単発動画は楽曲タイトルだけ、配信アーカイブは動画タイトルと`○曲収録の配信アーカイブ`を表示する。
- アートトラックの正方形表示は「単発動画かつ`isArtTrack(song)`」の場合だけ使う。配信アーカイブは横長表示を維持する。
- `thumb`と`videothumb`は役割が異なる。形状や意味を揃える依頼では両方を確認するが、ルート固有の余白やラベルまで自動的に同期しない。

## Satori / ImageResponseの制約

- インラインCSSとFlexboxを基本にし、Satoriが対応するプロパティだけを使う。`display: grid`は使わない。
- 条件付きスタイルで`undefined`や`null`を値として残さない。必要な分岐だけスプレッドし、不要なキー自体を省略する。
- モックした`ImageResponse`の単体テストはJSX構造を確認できるが、SatoriのCSS解釈までは検証しない。CSS変更では、すでに開発サーバーが起動している場合に限り実レンダーのHTTP応答も確認する。

## metadata監査

- 公開page/layoutを列挙し、各最終ルートで`title`、3種のdescription、canonical、`openGraph.url`、`openGraph.locale`、OG/X画像、カード種別を表形式で比較する。
- タイトルの前後空白・改行、サイト名の重複や欠落、descriptionの文体・事実性、URLパラメータのエンコード、画像寸法を確認する。
- locale別に確認し、英語ページへ`ja_JP`が固定されていないか、日本語の自由記述が英語metadataへ混入しないかを見る。
- 共有・プレイリスト・認証ページでは、公開範囲と`robots`、canonical、OG画像の有無を一緒に確認する。
- findingsは影響の大きい順に、対象ファイル、観測内容、最小修正案、未検証範囲を示す。監査依頼だけなら修正を混ぜない。

## 検証

変更範囲に応じて次を行う。

1. 画像ルートは`src/app/api/og/__tests__/routes.test.tsx`と`src/app/api/og/__tests__/ogDesign.test.ts`から対象ケースを実行する。
2. タグ変更では呼び出し元のmetadataテストも実行する。現行の主な対象は`src/app/__tests__/page.test.tsx`、`src/app/watch/__tests__/page.test.tsx`、`src/app/stream-archives/__tests__/archivePageMetadata.test.ts`、各ページ配下のmetadataテスト。
3. 変更ファイルだけPrettierと差分チェックを行う。

```powershell
.\node_modules\.bin\vitest.cmd run <対象テスト>
.\node_modules\.bin\prettier.cmd --check <変更ファイル>
git diff --check -- <変更ファイル>
```

4. レイアウトやSatori向けCSSを変え、開発サーバーがすでに起動している場合は、代表URLへGETして`200`かつ`image/png`を確認する。依頼がない限り、検証のためだけにブラウザや開発サーバーを起動しない。
5. 見た目の最終判断はユーザーが行えるよう、必要なら対象のlocalhost画像URLを渡す。テスト成功を視覚確認済みとは表現しない。
