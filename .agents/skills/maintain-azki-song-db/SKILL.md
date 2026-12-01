---
name: maintain-azki-song-db
description: Maintain the AZKi Song Database Next.js repository while preserving its route, data, UI, playback, authentication, playlist, archive, discography, and seichi-map contracts. Use for implementation, refactoring, debugging, schema or Google Sheets field propagation, tests, and reviews in this repository.
---

# Maintain AZKi Song DB

## 基本方針

ユーザーが示した URL、画面、文言、列名、スクリーンショット、対象ファイルを起点にする。既存の公開契約とデータ互換性を保ち、対象範囲に最も近いテストまで実行して完了させる。

## 作業フロー

1. `git status --short` と対象コードを確認し、既存のユーザー変更を保護する。
2. 作業領域に応じて参照資料を読む。
   - 構成、データ経路、主要ルート: [references/architecture.md](references/architecture.md)
   - ページ追加、UI 実装、パンくず、Mantine の利用: [references/page-and-ui-design.md](references/page-and-ui-design.md)
   - 壊してはいけない仕様と UX 契約: [references/domain-contracts.md](references/domain-contracts.md)
   - 年表・ユニットの活動史: [references/unit-history-policy.md](references/unit-history-policy.md)
   - 公開ページの新設・メタデータ変更: [references/domain-contracts.md#shared-player-and-og-metadata](references/domain-contracts.md#shared-player-and-og-metadata)
   - 検証コマンドと Windows 固有の注意: [references/verification.md](references/verification.md)
3. UI だけでなく、型、API、hook、pure helper、翻訳、テストまでデータ経路を追う。
4. 変更を最小の責務単位で実装する。既存の純粋関数や共通 component を優先し、同じ計算を別レイヤーへ複製しない。
5. 変更箇所に最も近いテスト、formatter、schema 検証を実行する。ブラウザを起動する表示確認や E2E は、ユーザーが指示した場合、または他の検証では確認できない場合だけ行う。
6. `git diff --check` と最終 diff を確認し、依頼外の変更や生成物がないことを確認する。

## 変更時の判断規則

- 公開ルート、公式名称・大文字小文字、日付意味、スプレッドシート列名を推測で一般化しない。
- 通常のページを追加するときは、パンくず、共通ページレイアウト、日英翻訳、必要な導線とテストを同じ変更で確認する。公開ページでは canonical と OG/X 画像も必須とする。
- UI は既存の共通 component を最初に探し、適合する Mantine component または `@mantine/hooks` がある場合は独自実装より優先する。
- 新しいシート列は API の取得範囲、header alias、型、hook、merge helper、全表示面、テストまで伝播させる。
- Prisma schema を変えたら migration、fallback object、pure validation、`prisma validate`、`prisma generate` の影響を確認する。
- dense control は既存の compact/collapsed UX を保つ。レスポンシブ breakpoint の明示要求を勝手に変えない。
- YouTube player の maximize/minimize や route handoff では再読み込み、巻き戻り、意図しない非表示を回帰させない。
- 認証必須操作では既存の OAuth 後の操作再開と初回 localStorage migration を壊さない。
- `.env*`、接続文字列、API key、private key を出力しない。DB 調査で URL 全体を表示しない。
- 依存関係の再生成を依頼されていない限り、`pnpm install/remove` や `node_modules` を作り直す操作を避ける。
- ブラウザでの表示確認はユーザーが担う。通常はブラウザを開かず、表示だけを理由に dev server を起動したり Playwright/E2E を実行したりしない。ブラウザ確認が不可欠なときは、その理由と確認範囲を明示して最小限に行う。

## 完了条件

- 依頼された visible behavior またはデータ契約が実装されている。
- 関連する既存仕様が維持され、対象テストが通っている。
- 実行できなかった検証は、コード不具合と環境制約を分けて報告する。
- 変更ファイル、主な判断、検証結果を日本語で簡潔に返す。
