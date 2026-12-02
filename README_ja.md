# AZKi Song Database

> [!NOTE]  
> English README -> [README.md](./README.md)

これは、ホロライブ所属の AZKi さん（Virtual DiVA）の歌唱楽曲、オリジナル楽曲、カバー楽曲、コラボ楽曲、歌枠セトリ、活動記録、記念日、統計情報をまとめるための非公式ファンサイトです。

https://azki-song-db.mitsugogo.tech/

## 概要

Google スプレッドシートで管理した楽曲データをもとに、YouTube の再生、検索、Discography、活動年表、統計、共有用画像生成などを提供する Web アプリケーションです。

## 特徴

- YouTube リンク、開始/終了タイムスタンプ、作詞/作曲/編曲、アルバム、タグ、マイルストーン、ライブノート、コーレス情報を含む楽曲データベース
- Google Sheets API を利用したデータ取得と、日本語/英語表示用のタイトル・アーティスト翻訳マップ
- 埋め込み YouTube プレイヤー、楽曲モード、ランダム再生、お気に入り、ローカル再生数、localStorage プレイリストを備えた視聴ページ
- キーワード検索、カテゴリフィルター、完全一致、AND/OR、除外条件、高度な検索クエリ生成に対応した検索ページ
- オリジナル楽曲、ユニット・ゲスト参加曲、カバー楽曲、アルバム、関連歌枠、YouTube 再生数統計を扱う Discography
- 年別の活動記録、記念日カウントダウン、イベント表示、直近更新、マイルストーン/再生数の概要表示
- 「究極の9曲」ジェネレーターと「あなたのあずきちはどこから？」画像生成などのシェア機能
- PWA、モバイル/デスクトップ対応、ライト/ダークテーマ、QRコード共有、OG画像生成

## データ管理

データは Google スプレッドシートで管理し、Google Sheets API 経由で読み込んでいます。楽曲データのほか、翻訳マップ、マイルストーン、記念日、イベント、チャンネル情報、再生数統計などのシートを利用します。

楽曲シートの基本構成：

| #   | Enabled | Song Title   | Artist | Vocalist | Video       | start   | end | Release Date | tags (comma-separated) | Notes        | Milestone |
| --- | ------- | ------------ | ------ | -------- | ----------- | ------- | --- | ------------ | ---------------------- | ------------ | --------- |
| 1   | TRUE    | Sample Music | Artist | Singer   | Video title | 0:00:00 |     | 2025/08/01   | tagA,tagB              | Any notes... | Debut MV  |

- Video 列は Google Sheets の `HYPERLINK` を使って YouTube へのリンクを埋め込んでください
  - 例: `=HYPERLINK("https://www.youtube.com/watch?v=aA1WjJfRQ3Q","Video title")`
- 追加列として `title_en`, `artist_en`, `album`, `album_en`, `album_release_at`, `album_is_compilation`, `lyricist`, `composer`, `arranger`, `live_call`, `live_note`, `view_count` などに対応しています
- 受け付けるヘッダー名の詳細は `src/app/api/songs/route.tsx` を参照してください


### サンプルシート
コピーしてご利用ください。
https://docs.google.com/spreadsheets/d/1ktXlGFx0xZaCjUxuSRaM6SqIX4_mz8Cm8GpzwqSasY8/edit?usp=sharing

## 動作要件

- Node.js: 24.x
- pnpm: 12.x

## 開発

1. リポジトリをクローン: `git clone`
2. 依存関係をインストール: `pnpm install`
3. `.env.example` を `.env.local` にコピーし、必要な環境変数を設定
4. ローカル DB を起動してマイグレーションを適用（[ローカル DB](#ローカル-db) を参照）
5. 開発サーバーを起動: `pnpm dev`
6. ブラウザで `http://localhost:3000` を開く

### ローカル DB

ユーザーデータ（ライブラリ、プレイリスト、聖地マップの訪問記録、「究極の9曲」のお題など）は Prisma 経由で TiDB に保存します。ローカル開発では本番の DB に接続せず、Docker で起動したシングルノードの TiDB を使います。手順は Windows と macOS（Apple Silicon を含む）の Docker Desktop で共通です。

1. TiDB（`compose.yaml`）を起動し、利用できる状態になるまで待ちます。

   ```bash
   pnpm db:up
   ```

2. データベースを作成し、マイグレーションを適用します。

   ```bash
   pnpm db:migrate
   ```

   `scripts/local-db.mjs` が `mysql://root@127.0.0.1:4000/azki_song_db` に接続します。`.env*` の `DATABASE_URL` は使わないため、本番の DB には接続しません。先に `prisma/local/bootstrap.sql` で `prisma/migrations` より前からあるテーブルを作り、そのあと `prisma migrate deploy` を実行します。新しいマイグレーションを取り込んだときも、このコマンドを再実行してください。

3. `.env.development.local` に次の行を追加して、アプリの接続先をローカル DB にします。

   ```bash
   DATABASE_URL=mysql://root@127.0.0.1:4000/azki_song_db
   ```

   `pnpm dev` では `.env.development.local` が `.env.local` より優先されるため、`.env.local` のほかの値はそのままで構いません。Prisma CLI（`prisma.config.ts`）も同じ順序で読み込みます（シェルの環境変数 > `.env.development.local` > `.env.local` > `.env`）。

4. `pnpm dev` で開発サーバーを起動します。

補足:

- ホスト側のポートを変える場合は、`pnpm db:up` と `pnpm db:migrate` の両方で、シェルの環境変数 `LOCAL_DB_PORT`（例: `5000`）を設定してください。`DATABASE_URL` のポートも合わせて変更します。PowerShell では `$env:LOCAL_DB_PORT="5000"`、macOS（zsh/bash）では `export LOCAL_DB_PORT=5000` です。
- `localhost`、`127.0.0.1`、`::1` への接続では TLS を使いません。それ以外のホストへの接続では TLS が必須です。
- `pnpm db:down` で停止します。データは Docker ボリューム `tidb-data` に残ります。初期化する場合は `docker compose down -v` のあと、もう一度 `pnpm db:migrate` を実行してください。
- `.env.development.local` がある状態では、`node_modules/.bin/prisma migrate deploy` などの Prisma CLI もローカル DB に接続します。別の DB に対して実行する場合は、そのコマンドのシェルで `DATABASE_URL` を設定してください。

### 本番のマイグレーション

本番 DB へのマイグレーションは `pnpm db:migrate:prod` で適用します。接続先は `DATABASE_URL_PRD` だけで、`DATABASE_URL` は使わないため、ローカル DB の設定と取り違えません。`DATABASE_URL_PRD` はシェルの環境変数、`.env.local`、`.env` の順に探します。表示するのはホスト名と DB 名だけで、接続文字列は出力しません。

```bash
# 適用済み・適用待ちのマイグレーションを表示する
pnpm db:migrate:prod --status

# 状況を表示し、「deploy」と入力すると適用待ちのマイグレーションを適用する
pnpm db:migrate:prod
```

GitHub Actions の画面から、**Migrate production database** ワークフロー（`.github/workflows/db-migrate-prod.yml`）を手動で実行することもできます。

- `mode: status` は適用状況を表示します。`prisma migrate status` は適用待ちがあるとエラーで終わるため、その場合は実行結果が失敗になります。
- `mode: deploy` は確認なしで適用待ちのマイグレーションを適用します。
- ジョブは `production` Environment を使います。**Settings > Environments** で作成して `DATABASE_URL_PRD` を secret に登録してください。承認者（Required reviewers）の設定や、実行できるブランチの制限もおすすめです。

いまのコードのままでも動く変更（テーブルや列の追加、NULL 許可など）は、そのコードを使うアプリをデプロイする前に適用してください。列の削除や `NOT NULL` の追加は、新しいコードが本番に反映されてから、別のマイグレーションで行います。

## テスト

このプロジェクトには Vitest（ユニット）と Playwright（E2E）のテストが含まれます。

### 単体テスト（Vitest）

```bash
pnpm test
pnpm test:watch
pnpm test:coverage
```

### E2E テスト（Playwright）

```bash
pnpm test:e2e
pnpm test:e2e:ui
pnpm test:e2e:headed
```


## 環境変数

| 変数名 | 説明 |
|---|---|
| `GOOGLE_API_KEY` | Google Sheets API（データ読み取り）|
| `SPREADSHEET_ID` | 使用するスプレッドシートの ID |
| `YOUTUBE_DATA_API_KEY` | YouTube Data API（動画メタデータ取得） |
| `SAVE_SPREADSHEET_ID` | 「究極の9曲」の旧共有データを読み取るスプレッドシート ID（新規保存は TiDB） |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Google Sheets のデータ取得に使うサービスアカウントメール |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | Google Sheets のデータ取得に使うサービスアカウント秘密鍵 |
| `NEXT_PUBLIC_BASE_URL` | 共有URLや内部URL生成に使う公開ベース URL |
| `PUBLIC_BASE_URL` | サーバー側URL生成に使うフォールバックのベース URL |
| `DATABASE_URL` | ユーザーデータを保存する DB（TiDB）の MySQL 形式の接続 URL。開発時は [ローカル DB](#ローカル-db) を使う |

`.env.local` にこれらを設定してください。

Vercelにデプロイする場合は、該当の環境変数をコンソールから設定してください。

本番URLは `https://azki-song-db.mitsugogo.tech/` です。本番環境で
`NEXT_PUBLIC_BASE_URL` または `PUBLIC_BASE_URL` を設定する場合は、共有リンク・canonical・
OGP画像が新ドメインになるよう、どちらにもこのURLを指定してください。
ローカル開発では `http://localhost:3000` を使用してください。

## Vercel CDNキャッシュ運用（タグ指定削除）

このプロジェクトの主要データAPIは `Vercel-Cache-Tag` ヘッダを返します。

- `/api/songs`: `dataset:core,songs,songs:list`
- `/api/milestones`: `dataset:core,milestones,milestones:list`
- `/api/yt/channels`: `dataset:core,channels,channels:list`
- `/api/yt/info`: `yt:info,yt:video`
- `/api/yt/video/[video_id]`: `yt:video,yt:video:{video_id}`
- `/api/events`: `dataset:core,events,events:list`
- `/api/anniversaries`: `dataset:core,milestones,milestones:list`
- `/api/stat/views`: `stat:views,stat:views:list`
- `/api/stat/views/releases`: `stat:views,stat:views:releases`
- `/api/stat/views/[video_id]`: `stat:views,stat:views:single`

## ライセンス

このプロジェクトは MIT ライセンスの下で公開されています。詳細は `LICENSE` を参照してください。
