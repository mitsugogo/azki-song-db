# Changelog

## [2.57.0](https://github.com/mitsugogo/azki-song-db/compare/v2.56.1...v2.57.0) (2027-01-01)

### Features

* 聖地マップのUIの見直しを先行して取り込む ([b9f0b1c](https://github.com/mitsugogo/azki-song-db/commit/b9f0b1cbe2e3027a81fe501c997a54c613441180)), references [#556](https://github.com/mitsugogo/azki-song-db/issues/556)
* 聖地マップの訪問済の操作欄から投稿のリンクを付けられるようにする ([314e309](https://github.com/mitsugogo/azki-song-db/commit/314e3095dc8a7b74476072455526b96b2c3bcbaf))
* 聖地マップの訪問記録から X の投稿を開くボタンを付ける ([3a0bf1f](https://github.com/mitsugogo/azki-song-db/commit/3a0bf1f9b297189da3394d65bbefe4a1162ef227))

### Bug Fixes

* スマホの曲リストでスクロールが二重になる問題を直す ([83135c1](https://github.com/mitsugogo/azki-song-db/commit/83135c10a5087a0229c62f87b9cf03eaf96d1bd4))
* 再生中の曲が曲リストの画面外に隠れる問題を直す ([55d7c28](https://github.com/mitsugogo/azki-song-db/commit/55d7c2815cc9da3eaf0ca84fb6030406a1ab5d94))

## [2.56.1](https://github.com/mitsugogo/azki-song-db/compare/v2.56.0...v2.56.1) (2026-12-30)

### Bug Fixes

* vite・mysql2・semver・@tinyhttp/send の脆弱性を override で解消する ([660585f](https://github.com/mitsugogo/azki-song-db/commit/660585f8e115f84cf36a915cf026538909ab0f36))
* オリ曲モードの次の曲を一覧の並びに合わせ、選んだ動画バージョンを優先する ([11a7efa](https://github.com/mitsugogo/azki-song-db/commit/11a7efa1365791cb9b0942a7f13ceb86b87a34a5))
* 曲を指定したモードのURLで先頭の曲に置き換わらないようにする ([44fd4a3](https://github.com/mitsugogo/azki-song-db/commit/44fd4a3dc2eef5fc61417ae0fd26f0c7dfec48ee))
* 通常検索と除外検索で楽曲タグも対象にする ([f889c3a](https://github.com/mitsugogo/azki-song-db/commit/f889c3a9e1867b49ce5aec235df69c6d4df76fa3)), references [#589](https://github.com/mitsugogo/azki-song-db/issues/589)

## [2.56.0](https://github.com/mitsugogo/azki-song-db/compare/v2.55.2...v2.56.0) (2026-12-25)

### Features

* **relay:** 前後の枠ボタンをホロメンのアイコン付きにし、切り替えのバッジを外す ([6436108](https://github.com/mitsugogo/azki-song-db/commit/6436108368f776aa60ae8edd40958038fcda03b9))
* リレー再生の操作バーと動画情報を /watch と同じ表示にし、メニューに追加する ([cf76d0e](https://github.com/mitsugogo/azki-song-db/commit/cf76d0eb1ae5683c67b79636195d973d418a3fa0))
* リレー歌枠を配信順に続けて再生する試作ページを追加 ([8c32755](https://github.com/mitsugogo/azki-song-db/commit/8c32755511f54e411bffe5f82c045d0900b0a146))

### Bug Fixes

* **relay:** YouTubeのタイムスタンプコメントでセトリ時刻を補正 ([3b3bff1](https://github.com/mitsugogo/azki-song-db/commit/3b3bff1cac4b1fa23a97d27ae02fd792a4840a28))
* **relay:** いろは・フレアの枠のセトリ時刻をYouTubeコメントに合わせる ([e2b1e04](https://github.com/mitsugogo/azki-song-db/commit/e2b1e04eb43af31e166851f9b7a533302c41484d))

## [2.55.2](https://github.com/mitsugogo/azki-song-db/compare/v2.55.1...v2.55.2) (2026-12-13)

### Bug Fixes

* スマホで Surprise me が動画の先頭から再生される問題を直す ([58cb32b](https://github.com/mitsugogo/azki-song-db/commit/58cb32b5ea7ab8c916ee431c9b94fff19008fae6))

## [2.55.1](https://github.com/mitsugogo/azki-song-db/compare/v2.55.0...v2.55.1) (2026-12-11)

### Bug Fixes

* Search Console の確認用ファイルを旧ドメインで返す ([2aaeed1](https://github.com/mitsugogo/azki-song-db/commit/2aaeed1c4c9fdaee9e8f14d6b7ca4cdb1c690ea7))

## [2.55.0](https://github.com/mitsugogo/azki-song-db/compare/v2.54.0...v2.55.0) (2026-12-11)

### Features

* robots.txt を追加して GPTBot の巡回を断る ([729c235](https://github.com/mitsugogo/azki-song-db/commit/729c2359f2fb69c69d977700e5f04bc2a66739ee))

### Bug Fixes

* effect と minimatch の脆弱性を override で解消する ([11e7352](https://github.com/mitsugogo/azki-song-db/commit/11e7352536a8662073a0c6feb590a65644a80793))

### Performance Improvements

* /watch と OG 画像の曲情報を lookup API を経由せずに引く ([e1df133](https://github.com/mitsugogo/azki-song-db/commit/e1df133e98994a8891c4f1c3e63fd9989e47fdfe))
* public ファイルと build-info.json の取り直しを減らす ([2342220](https://github.com/mitsugogo/azki-song-db/commit/2342220962593c392af2d40d9ec1108975cec9b7))
* Speed Insights の送信とセッションの取り直しを減らす ([1de0e50](https://github.com/mitsugogo/azki-song-db/commit/1de0e502d5f61d25fd0f0f2825253df2c6b7c9c1))
* TOP のタイムラインは最新のアーカイブだけを近づいてから読む ([49103cc](https://github.com/mitsugogo/azki-song-db/commit/49103ccbdf2f3d5242e1712cc8e0b9954efe950e))
* フォントを Google Fonts から直接読む ([6c1b3d7](https://github.com/mitsugogo/azki-song-db/commit/6c1b3d786e2f9ea889ca6c3938cb374f19ffa690))
* 一覧系の API に本文から計算した ETag を付ける ([8367f0b](https://github.com/mitsugogo/azki-song-db/commit/8367f0b20d9b2427320e59c7cd7d8907891bc6d9))
* 聖地マップはアーカイブの動画情報だけを読む ([f56ff19](https://github.com/mitsugogo/azki-song-db/commit/f56ff195300ee1cf4f58947b9257c3f598f20214))

## [2.54.0](https://github.com/mitsugogo/azki-song-db/compare/v2.53.1...v2.54.0) (2026-12-03)

### Features

* 配信アーカイブのカレンダーで1日の全件を確認できるようにする ([d80760e](https://github.com/mitsugogo/azki-song-db/commit/d80760ed88a5c4469795eb21bffa9b478d79ccbd))

## [2.53.1](https://github.com/mitsugogo/azki-song-db/compare/v2.53.0...v2.53.1) (2026-12-02)

### Bug Fixes

* デプロイ後に始まった活動の月ページが 404 になる問題を直す ([a85ec63](https://github.com/mitsugogo/azki-song-db/commit/a85ec6355425c209abe0931195446e7e57f8b28a))
* プレイリストの再生リンクを /watch?playlist= に直す ([9771b4e](https://github.com/mitsugogo/azki-song-db/commit/9771b4e355d1787361532f83ec061ad18966efa6))
* 検索への内部リンクを /search?q= に直す ([5437a9e](https://github.com/mitsugogo/azki-song-db/commit/5437a9e1e320cb57e828026a2f32ba357720a5cb))

### Performance Improvements

* 曲データに依存しないページを静的生成する ([5880ea9](https://github.com/mitsugogo/azki-song-db/commit/5880ea97c9979186fb64964aada3355a5dd95c02))
* 毎回描画するページへのリンクを既定で prefetch しない ([8ce83c2](https://github.com/mitsugogo/azki-song-db/commit/8ce83c28a6d23b4072cd538e9d12a7c6d2b98f20))
* 関数呼び出しとフォント読み込みを削減する ([ffbec7d](https://github.com/mitsugogo/azki-song-db/commit/ffbec7d861d6482af9f5b1c96eb61b883d471580))

## [2.53.0](https://github.com/mitsugogo/azki-song-db/compare/v2.52.1...v2.53.0) (2026-12-02)

### Features

* **db:** ローカル開発用の TiDB を Docker で起動できるようにする ([22265fb](https://github.com/mitsugogo/azki-song-db/commit/22265fbd6099ab334e7708b1c8cc7811faf5896e))
* **db:** 本番 DB のマイグレーション用スクリプトとワークフローを追加 ([3cb27f2](https://github.com/mitsugogo/azki-song-db/commit/3cb27f2717a604a8b49766a42978cb7cea4fa099))

## [2.52.1](https://github.com/mitsugogo/azki-song-db/compare/v2.52.0...v2.52.1) (2026-12-01)

### Bug Fixes

* **activity:** 再生数お祝いをAZKi歌唱曲を含む動画に限定 ([d8f5e18](https://github.com/mitsugogo/azki-song-db/commit/d8f5e185af189562855526723518ea274abc72d7))
* **activity:** 配信アーカイブのバッジ表記を「配信アーカイブ」に変更 ([18229a5](https://github.com/mitsugogo/azki-song-db/commit/18229a5f5dbf5e9d91c097a73599d74237c2470e))
* **home:** 再生数の達成表示をAZKi歌唱曲を含む動画に限定 ([8385c75](https://github.com/mitsugogo/azki-song-db/commit/8385c750c1125f200c83c2604e489552c05cb0dc))
* **home:** 記念日と今日は何の日が両方空ならエリアごと非表示 ([c5f8c16](https://github.com/mitsugogo/azki-song-db/commit/c5f8c16ef35dc35b50b0b0d025acd04869ad6b45))
* **live-call-v2:** スマホ表示でコールをモードセレクトパネルより上に表示 ([9470c77](https://github.com/mitsugogo/azki-song-db/commit/9470c77a77a0ddbc85a67066aaeac11c60f93350))
* **statistics:** 再生数の達成表示をAZKi歌唱曲を含む動画に限定 ([71eacbc](https://github.com/mitsugogo/azki-song-db/commit/71eacbcd15b4d02a75ef9415ced6f6c15ce1ff52))

## [2.52.0](https://github.com/mitsugogo/azki-song-db/compare/v2.51.2...v2.52.0) (2026-11-30)

### Features

* **timeline:** ルートγの終了日をDepartureの開催日(2025-11-19)に変更 ([7300acc](https://github.com/mitsugogo/azki-song-db/commit/7300acc62d881ea6754e72f66f80f17feef4d3bc))
* **watch:** ライブコールv2（リアルタイム歌詞形式のコール表示）を追加 ([89f132e](https://github.com/mitsugogo/azki-song-db/commit/89f132ebff9545fc8d07ea6a22ed8982349ca78a))

### Bug Fixes

* **live-call-v2:** v1→v2 変換のルールを実データに合わせて改善 ([dcd77a8](https://github.com/mitsugogo/azki-song-db/commit/dcd77a8cc31f7c1a223e03b12c4aa5cc5d88ea98))
* **live-call-v2:** コールが詰まっているときに中央の行が行ったり来たりする問題を修正 ([cc1a92b](https://github.com/mitsugogo/azki-song-db/commit/cc1a92b88fe5036a27dc219304a46bfb8dd09cb3))

## [2.51.2](https://github.com/mitsugogo/azki-song-db/compare/v2.51.1...v2.51.2) (2026-11-23)

### Bug Fixes

* watchページのメタデータ取得を堅牢化 ([67cde74](https://github.com/mitsugogo/azki-song-db/commit/67cde74a67c78e60b857c50f464b2bf6f4d672a8))

## [2.51.1](https://github.com/mitsugogo/azki-song-db/compare/v2.51.0...v2.51.1) (2026-11-21)

### Bug Fixes

* 内部APIのFirewall例外を限定 ([4043097](https://github.com/mitsugogo/azki-song-db/commit/404309717d3a874cf99b7b0cef1de0cbc97c90c4))

## [2.51.0](https://github.com/mitsugogo/azki-song-db/compare/v2.50.0...v2.51.0) (2026-11-17)

### Features

* 究極の9曲ジェネレータの拡張 ([1c046af](https://github.com/mitsugogo/azki-song-db/commit/1c046af5e411de91b25cb1951139ef5cb334c75a))

## [2.50.0](https://github.com/mitsugogo/azki-song-db/compare/v2.49.1...v2.50.0) (2026-11-16)

### Features

* 通常検索で作詞・作曲・編曲者を検索可能にする ([ab67ced](https://github.com/mitsugogo/azki-song-db/commit/ab67ced7c9905e2a8869de1834b15c75782cb12f))

### Bug Fixes

* **discography:** 動画未収録データにはplaceholderを表示 ([0b0341f](https://github.com/mitsugogo/azki-song-db/commit/0b0341fb158b053c3c1bd817c3c5548c2bbdaa58))

## [2.49.1](https://github.com/mitsugogo/azki-song-db/compare/v2.49.0...v2.49.1) (2026-11-15)

### Bug Fixes

* 音量同期による書き戻しループを防止 ([72ac1b5](https://github.com/mitsugogo/azki-song-db/commit/72ac1b51da467496939ce2289edf9665107f4bc2))

## [2.49.0](https://github.com/mitsugogo/azki-song-db/compare/v2.48.0...v2.49.0) (2026-10-29)

### Features

* **units:** エルセさんとのページを作成 ([15df37c](https://github.com/mitsugogo/azki-song-db/commit/15df37c63c73e3e2007a5a1bcc81af18af1ef035))

### Bug Fixes

* **units:** AS_tarの記念日周りの表記を調整 ([ea3c4a0](https://github.com/mitsugogo/azki-song-db/commit/ea3c4a092780585f0c37d530b3d80fc4374d41c7))

## [2.48.0](https://github.com/mitsugogo/azki-song-db/compare/v2.47.0...v2.48.0) (2026-10-22)

### Features

* 聖地マップの地点IDマッピング管理を追加 ([dfb80e5](https://github.com/mitsugogo/azki-song-db/commit/dfb80e5bdc4645336668112889d86a4c99eb8043))

## [2.47.0](https://github.com/mitsugogo/azki-song-db/compare/v2.46.0...v2.47.0) (2026-10-17)

### Features

* 3000日達成時にクラッカーを表示する ([51327a3](https://github.com/mitsugogo/azki-song-db/commit/51327a36c21289d75898f97cd2b6f095db195793))
* TOPヘッダーにアカウントメニューを追加 ([3346d15](https://github.com/mitsugogo/azki-song-db/commit/3346d15b446d860fe727ca6d164c592a0f673ee1))
* ヘッダーのちびキャラ画像をランダム表示 ([f2da954](https://github.com/mitsugogo/azki-song-db/commit/f2da954527535891cfd593d06c55bf2f3667e29b))
* 記念日ページをカード形式に刷新する ([dab2b4f](https://github.com/mitsugogo/azki-song-db/commit/dab2b4f6cfde0be04e1c3f177bba2a69e8c04fb4))

### Bug Fixes

* PC初回表示でナビゲーションボタンを非表示にする ([164e9c9](https://github.com/mitsugogo/azki-song-db/commit/164e9c90f562c99592886bf1d42cab37292432a2))

### Performance Improvements

* ディスコグラフィの表示とタブ遷移を最適化する ([f946cea](https://github.com/mitsugogo/azki-song-db/commit/f946ceabc8080bbe2447d3b74b17c02153b7917f))

## [2.46.0](https://github.com/mitsugogo/azki-song-db/compare/v2.45.0...v2.46.0) (2026-10-15)

### Features

* ヘッダーに活動日数バッジを追加 ([174af30](https://github.com/mitsugogo/azki-song-db/commit/174af30df19794a8f1442d09ebddc57c6d6270fc))

### Bug Fixes

* ミニプレイヤーの最小サイズを確保する ([2db8390](https://github.com/mitsugogo/azki-song-db/commit/2db839088994350476eff552bd5d21f05f795294))

## [2.45.0](https://github.com/mitsugogo/azki-song-db/compare/v2.44.1...v2.45.0) (2026-10-12)

### Features

* 「AZKiさんってどんな人？」を追加 ([b9a279f](https://github.com/mitsugogo/azki-song-db/commit/b9a279f6b29a659ff1b1e1ffe415579258b535c5))
* 3D Live版をディスコグラフィに追加 ([88ee55b](https://github.com/mitsugogo/azki-song-db/commit/88ee55be6acd04a55a41e5478f80446cad3f4672))
* **repertoire:** 歌唱レパートリー一覧と検索・ソートを追加 ([bf5d10d](https://github.com/mitsugogo/azki-song-db/commit/bf5d10da19104b0994bcd3cb007c50c5b12cdd0b))
* アーカイブカレンダーの月をURLに保存する ([00976ac](https://github.com/mitsugogo/azki-song-db/commit/00976ac47f196283e0afa56f28d68acd8543249f))
* アクティビティに楽曲統計リンクを追加 ([398263a](https://github.com/mitsugogo/azki-song-db/commit/398263aeb304481709c572d00a764e974781dedd))
* ナビゲーションレイアウトを共通化する ([b46a497](https://github.com/mitsugogo/azki-song-db/commit/b46a497076957349ed9595b50dc106e2704c9a90))
* ホーム画面にデスクトップ用サイドバーを追加 ([927636c](https://github.com/mitsugogo/azki-song-db/commit/927636cf9d4af6345df8bf220ba7ac5bd56a7e08))
* レパートリーにJOYSOUND検索リンクを追加 ([c44e8a6](https://github.com/mitsugogo/azki-song-db/commit/c44e8a6c28ab167b4d44163619c686de24c68259))
* 再生中の楽曲情報に統計リンクを追加 ([6e1e8ad](https://github.com/mitsugogo/azki-song-db/commit/6e1e8ad3ba944c8dcca28f80ba83893b40815799))
* 最新動画セクションをトップページに追加 ([f071626](https://github.com/mitsugogo/azki-song-db/commit/f0716269f6ea228b31645c502104baedbaf72c47))
* 楽曲一覧に参加者アバターを表示 ([ac7bafb](https://github.com/mitsugogo/azki-song-db/commit/ac7bafb3fab7b432451339608d80a08f1be2ab6a))
* 開催中イベントの一覧表示を追加する ([15feb17](https://github.com/mitsugogo/azki-song-db/commit/15feb172a2637f46fda611c351f86b4e28a3325b))
* 集約レイアウトとページ内ローディング表示を導入 ([4b0f35b](https://github.com/mitsugogo/azki-song-db/commit/4b0f35b77e0e4bccb3c3aa9cb46e9093dae0a1e0))

### Bug Fixes

* OG画像の背景を埋め込みPNGで読み込む ([488bffd](https://github.com/mitsugogo/azki-song-db/commit/488bffdb25d9fb211eaa3b5e854cb4e2581bbaed))
* OG画像ルートをNode.jsランタイムに戻す ([c9a948f](https://github.com/mitsugogo/azki-song-db/commit/c9a948f83b2be7af389e167cfd6345927cce94c7))
* TOPのスクロール領域を独立させる ([9f1f126](https://github.com/mitsugogo/azki-song-db/commit/9f1f1267441af211f7eec2c6611aa2f244c6c2e5))
* アーカイブ出演者名を公式表記に統一する ([a57d4f6](https://github.com/mitsugogo/azki-song-db/commit/a57d4f6d7e094f5780efb331eda85d611d8b304e))
* データ一覧の横スクロールと見出しを固定する ([83960ae](https://github.com/mitsugogo/azki-song-db/commit/83960ae60d24b02b045878fe7e291edd744968ae))
* テーブル見出しを統一し表示モードの初期値をリストに変更 ([a2d9ef0](https://github.com/mitsugogo/azki-song-db/commit/a2d9ef0826d6633a1a182dd50fc1c73bcf3081e0))
* デスクトップ見出しに横スクロールバーを追加 ([2b52fc0](https://github.com/mitsugogo/azki-song-db/commit/2b52fc043db8be2a0526bbd614368e5d4fd4fc69))
* ホームヘッダーにナビゲーションを常時表示 ([d3389b2](https://github.com/mitsugogo/azki-song-db/commit/d3389b2f554d398a8859003a0c2b524409dd5a38))
* レパートリー画面の表示とテストを調整 ([9d1c0b8](https://github.com/mitsugogo/azki-song-db/commit/9d1c0b8579b695cfe0affa67b3ae7f86c7644b13))
* 再生アイコンを変更 ([7e48d3d](https://github.com/mitsugogo/azki-song-db/commit/7e48d3d3c444e745a501801d4003adcd9d4fd288))
* 地図ポップアップの説明文をスクロール可能にする ([8ca14e4](https://github.com/mitsugogo/azki-song-db/commit/8ca14e418965608ce607ca5e8ed34021016b8518))
* 年別サマリーの固定バー表示を安定化 ([31e27a8](https://github.com/mitsugogo/azki-song-db/commit/31e27a85281e1e33e07ae3f8bc0fb536663655bc))
* 歌唱レパートリーの表記を変更する ([c22f258](https://github.com/mitsugogo/azki-song-db/commit/c22f25810e7eda1930e279db33a1acf9fa23b61b))

## [2.44.1](https://github.com/mitsugogo/azki-song-db/compare/v2.44.0...v2.44.1) (2026-10-06)

### Bug Fixes

* **lives:** ダークモード対応が不完全だったのを修正 ([fc21d7d](https://github.com/mitsugogo/azki-song-db/commit/fc21d7d6794e3f9becf4f11017f9c94f457d06fa))

## [2.44.0](https://github.com/mitsugogo/azki-song-db/compare/v2.43.1...v2.44.0) (2026-10-03)

### Features

* カレンダーに未来の予定を表示 ([e29c08d](https://github.com/mitsugogo/azki-song-db/commit/e29c08d895a4737fbae7d808d61938a90d6614f3))

### Bug Fixes

* ロックファイルを整形対象から除外 ([82d84ce](https://github.com/mitsugogo/azki-song-db/commit/82d84ce63070c81137528b44c6560a77bb642a0d))

## [2.43.1](https://github.com/mitsugogo/azki-song-db/compare/v2.43.0...v2.43.1) (2026-10-02)

### Bug Fixes

* 配信検索に出ない場合があったのを修正 ([a50943b](https://github.com/mitsugogo/azki-song-db/commit/a50943b7c0efce3ff2cb3a934fe414df6d72e4fe))

## [2.43.0](https://github.com/mitsugogo/azki-song-db/compare/v2.42.0...v2.43.0) (2026-10-01)

### Features

* 配信カテゴリを複数いけるように拡張 ([259e02d](https://github.com/mitsugogo/azki-song-db/commit/259e02d36c6e24a00476fcf503c57e4a0718e38e))

### Bug Fixes

* 引用符内の配信カテゴリ名を正しく分割する ([5174e2e](https://github.com/mitsugogo/azki-song-db/commit/5174e2e3f177a72eff592f457a1cf0e59f475193))

## [2.42.0](https://github.com/mitsugogo/azki-song-db/compare/v2.41.0...v2.42.0) (2026-09-29)

### Features

* チャンネル登録者数履歴モデルを追加 ([a419cf7](https://github.com/mitsugogo/azki-song-db/commit/a419cf76ee162b295d8e3f824897992631874386))
* 聖地マップにGeoGuessrへのリンクを追加 ([b0d13e1](https://github.com/mitsugogo/azki-song-db/commit/b0d13e1fb9c1f9502ee07c4018b3319eb1f9813e))

### Bug Fixes

* 旧動画の通知による開始位置補正の消費を防ぐ (fixed [#515](https://github.com/mitsugogo/azki-song-db/issues/515)) ([0451c50](https://github.com/mitsugogo/azki-song-db/commit/0451c504de5bdf439dd812f29f2c0e97d3644887))

## [2.41.0](https://github.com/mitsugogo/azki-song-db/compare/v2.40.0...v2.41.0) (2026-09-23)

### Features

* **lives:** 英語対応 ([a358b7d](https://github.com/mitsugogo/azki-song-db/commit/a358b7d00de6df3a46809ab52ade7342144b1cbc))
* **streams:** 外部チャンネルを含めるオプション追加 ([f55efb3](https://github.com/mitsugogo/azki-song-db/commit/f55efb3ecc26e044178c2241fc3f4d66d61310f9))
* ゲストライブカテゴリを追加 ([4093a5c](https://github.com/mitsugogo/azki-song-db/commit/4093a5c0a3d75b921feafcc5e070b028993180db))
* ライブセットリスト機能 ([7a37d21](https://github.com/mitsugogo/azki-song-db/commit/7a37d21869fd574a24e25e4b6e832f3fe39c38f2))

### Bug Fixes

* ミニプレイヤーUIで動画フレームがUIに追従しないバグを修正 ([ae19eab](https://github.com/mitsugogo/azki-song-db/commit/ae19eaba3870f39a060faf13b450faebca4dd95c))

## [2.40.0](https://github.com/mitsugogo/azki-song-db/compare/v2.39.0...v2.40.0) (2026-09-20)

### Features

* Going My Way初披露の楽曲情報を追加 ([fa8f2c3](https://github.com/mitsugogo/azki-song-db/commit/fa8f2c3d2edc51091dd07eadb1af4ba4751d4a4c))

## [2.39.0](https://github.com/mitsugogo/azki-song-db/compare/v2.38.0...v2.39.0) (2026-09-19)

### Features

* **units:** AS_tar、KoZMy、SorAZを追加 ([784641c](https://github.com/mitsugogo/azki-song-db/commit/784641c06fdfb69037f83002ec94632fb3a9f157))
* **units:** RosaMiAを追加 ([0183bf4](https://github.com/mitsugogo/azki-song-db/commit/0183bf41fbc639d8710474013b6c6b1c9c41a5af))

### Bug Fixes

* **seo:** /watch の canonical URL を正規化 ([f559623](https://github.com/mitsugogo/azki-song-db/commit/f5596230fd578ca13508eb1636d5920bf8e82723))
* **units:** ヒーロー枠CSS変数の型エラーを解消 ([0ae7370](https://github.com/mitsugogo/azki-song-db/commit/0ae737006449559306b1b5f62816d20cd83fe0a5))
* **units:** 歌枠タブをユニットメンバーのみの歌唱動画に揃える ([77a89e4](https://github.com/mitsugogo/azki-song-db/commit/77a89e4d8fe242d141d4ab3be788413ca695c671))

## [2.38.0](https://github.com/mitsugogo/azki-song-db/compare/v2.37.0...v2.38.0) (2026-09-18)

### Features

* add あずらみころ collab unit ([b93bfc6](https://github.com/mitsugogo/azki-song-db/commit/b93bfc62c5ead3d950de48307caf5536ea3ab6e6))
* ホロライブの新規ユニットに対応 ([d367007](https://github.com/mitsugogo/azki-song-db/commit/d3670078dd57c79789ea930fe7e2f2ee58639639))
* 出演者件数ラベルを多言語対応 ([b075455](https://github.com/mitsugogo/azki-song-db/commit/b075455e24b63c71625f5c1e76d8d688a4f4c18b))

## [2.37.0](https://github.com/mitsugogo/azki-song-db/compare/v2.36.0...v2.37.0) (2026-09-17)

### Features

* ユニット履歴に記念日とマイルストーンを追加 ([effd32d](https://github.com/mitsugogo/azki-song-db/commit/effd32de13dcb8c007d39ade15d0ce0acb165809))

## [2.36.0](https://github.com/mitsugogo/azki-song-db/compare/v2.35.0...v2.36.0) (2026-09-16)

### Features

* ユニット一覧・詳細（第一弾としてあずいろ）を追加 ([780eb14](https://github.com/mitsugogo/azki-song-db/commit/780eb14fcbd9ca3805549e18c668d1dbbf952a89))

## [2.35.0](https://github.com/mitsugogo/azki-song-db/compare/v2.34.0...v2.35.0) (2026-09-15)

### Features

* **archives:** シリーズ別表示とカテゴリランキングを改善 ([3990f84](https://github.com/mitsugogo/azki-song-db/commit/3990f842badab3291e0a2179e5e05829b5eae1ed))
* アーカイブ詳細に参加者情報を表示 ([98250bf](https://github.com/mitsugogo/azki-song-db/commit/98250bfece8216bd2a69b5594f79ea5748e73e87))
* コラボランキングを合計時間順に変更 ([590567a](https://github.com/mitsugogo/azki-song-db/commit/590567a2dc06c95816545fff3e8a09c1c5c2f82c))

### Bug Fixes

* ゲーマーズの表示名を修正 ([353858d](https://github.com/mitsugogo/azki-song-db/commit/353858db79c3b278fdd8ee3e879bc91fc3f44221))

## [2.34.0](https://github.com/mitsugogo/azki-song-db/compare/v2.33.0...v2.34.0) (2026-09-13)

### Features

* **activity:** show upcoming streams in monthly calendar ([ed44578](https://github.com/mitsugogo/azki-song-db/commit/ed44578b2cff73b46cc8507284b0d50c33340cd3))
* 出演者フィルターに動画件数と別名対応を追加 ([fa400a5](https://github.com/mitsugogo/azki-song-db/commit/fa400a53fbfb1e4ad63ec2d7513dae6a14b30020))
* 検索とディスコグラフィー機能を改善 ([052864f](https://github.com/mitsugogo/azki-song-db/commit/052864f7e675ef7301a7c3f3f24f5b92fbffba46))

### Bug Fixes

* **metadata:** SNSタイトルとOGP情報を統一 ([10cd8ad](https://github.com/mitsugogo/azki-song-db/commit/10cd8adc061b7b815e102a5209d3dff04794523a))
* source_orderでリリースバリアントのキーを一意化 ([c9e03d2](https://github.com/mitsugogo/azki-song-db/commit/c9e03d2329f98c3b794d3817205a10dbc6adcbd2))
* グラフの目盛りとマイルストーン表示を改善 ([26e9c22](https://github.com/mitsugogo/azki-song-db/commit/26e9c2272be14bbbce494ecf6300c473ea6d79af))

## [2.33.0](https://github.com/mitsugogo/azki-song-db/compare/v2.32.0...v2.33.0) (2026-09-07)

### Features

* hololive next対応 ([ec50c5d](https://github.com/mitsugogo/azki-song-db/commit/ec50c5d78c6f674e6ad9535776c70f4d3e14b2f4))

## [2.32.0](https://github.com/mitsugogo/azki-song-db/compare/v2.31.2...v2.32.0) (2026-09-06)

### Features

* **ogp:** OGPリニューアル ([5ef5b3c](https://github.com/mitsugogo/azki-song-db/commit/5ef5b3ccba6bf55e6002d7160fd94e60e5b940eb))

## [2.31.2](https://github.com/mitsugogo/azki-song-db/compare/v2.31.1...v2.31.2) (2026-09-03)

### Bug Fixes

* **stream-archives:** カテゴリ変更に伴って表示できなくなっていたのを修正 ([084e4f3](https://github.com/mitsugogo/azki-song-db/commit/084e4f3fe1fdc8af58c0d878af797db5607ab802))

## [2.31.1](https://github.com/mitsugogo/azki-song-db/compare/v2.31.0...v2.31.1) (2026-09-03)

### Bug Fixes

* **deps:** React Table v9へ移行 ([f219dce](https://github.com/mitsugogo/azki-song-db/commit/f219dce464fe8bb4b20277836bf8cd008c9951f0))
* 曲の読み込み中に次曲へスキップする不具合を修正 ([a06b6d8](https://github.com/mitsugogo/azki-song-db/commit/a06b6d8a29495075ebcb968c5ef03e27a633e080)), closes [#491](https://github.com/mitsugogo/azki-song-db/issues/491)

## [2.31.0](https://github.com/mitsugogo/azki-song-db/compare/v2.30.1...v2.31.0) (2026-09-02)

### Features

* **stream-archives:** 配信アーカイブの拡充 ([580fb32](https://github.com/mitsugogo/azki-song-db/commit/580fb323d8cba10e06ebc57f4a6dab08f1312782))
* アーカイブランキングとヒートマップの表示を改善 ([093b7b6](https://github.com/mitsugogo/azki-song-db/commit/093b7b634ac815e1be6ee69b500904fb099e56b4))

## [2.30.1](https://github.com/mitsugogo/azki-song-db/compare/v2.30.0...v2.30.1) (2026-08-30)

### Bug Fixes

* OGP画像の最適化 ([07adb99](https://github.com/mitsugogo/azki-song-db/commit/07adb99347adac55912183aa3c1d9c0e51f66b16))

## [2.30.0](https://github.com/mitsugogo/azki-song-db/compare/v2.29.1...v2.30.0) (2026-08-29)

### Features

* **seichi-map:** みんなの訪問ログ ([79c9d34](https://github.com/mitsugogo/azki-song-db/commit/79c9d346cbc95726c929a2099c901aac9e2671f0))
* **seichi-map:** 旅程から出発地点入力を削除 ([17ee209](https://github.com/mitsugogo/azki-song-db/commit/17ee209c3ad6e0aa9c7e92e9c8b17337deb8fbdb))
* **seichi-map:** 現在地からの経路案内 ([c3d6b45](https://github.com/mitsugogo/azki-song-db/commit/c3d6b45e0d0311d900fb9a415a600bb09547c836))
* **seichi-map:** 行程のチェック状態と訪問記録を分離 ([d4cf1ad](https://github.com/mitsugogo/azki-song-db/commit/d4cf1ad2dfc635e8a1262fb94781fe826a1864c6))
* ルートプランニング機能 ([ac0a3e6](https://github.com/mitsugogo/azki-song-db/commit/ac0a3e69949eb1223d7d6107a878d476ece23a48))

## [2.29.1](https://github.com/mitsugogo/azki-song-db/compare/v2.29.0...v2.29.1) (2026-08-26)

### Bug Fixes

* **deps:** React Tableをv8系に戻す ([8ab0cb3](https://github.com/mitsugogo/azki-song-db/commit/8ab0cb318a75b567fc44df26034c8cebdf728155))
* **seichi-map:** 地点名変更・レイヤー変更に耐えるデータの更新漏れ ([821b999](https://github.com/mitsugogo/azki-song-db/commit/821b99918d6f0a11204f07f05f40e35948b8741e))
* **seichi-map:** 聖地マップでiOS全画面表示に対応 ([f6b7d67](https://github.com/mitsugogo/azki-song-db/commit/f6b7d678946ae3efdb3b0f9c816ef428d97a5567))

## [2.29.0](https://github.com/mitsugogo/azki-song-db/compare/v2.28.0...v2.29.0) (2026-08-23)

### Features

* **activity:** 記念日を表示内に追加 ([e3260a0](https://github.com/mitsugogo/azki-song-db/commit/e3260a07e50ff069a3a3fd8ec4face3bb11efe91))

## [2.28.0](https://github.com/mitsugogo/azki-song-db/compare/v2.27.0...v2.28.0) (2026-08-22)

### Features

* **activity:** アクティビティのカレンダー表示に対応 ([e1ab735](https://github.com/mitsugogo/azki-song-db/commit/e1ab73527fb1a528ef7bbdf513569942966eaff9))

## [2.27.0](https://github.com/mitsugogo/azki-song-db/compare/v2.26.0...v2.27.0) (2026-08-21)

### Features

* 縦読みセットリスト機能 ([495ec98](https://github.com/mitsugogo/azki-song-db/commit/495ec98ad11866f685d3c2f215c061d4a301ec88))

## [2.26.0](https://github.com/mitsugogo/azki-song-db/compare/v2.25.1...v2.26.0) (2026-08-19)

### Features

* **seichi-map:** ニックネーム登録を分離 ([e142dd4](https://github.com/mitsugogo/azki-song-db/commit/e142dd4649715c948d1409c269bf42d5e2e02b2a))

## [2.25.1](https://github.com/mitsugogo/azki-song-db/compare/v2.25.0...v2.25.1) (2026-08-16)

### Bug Fixes

* **archive:** スマホレイアウト調整 ([a81eb88](https://github.com/mitsugogo/azki-song-db/commit/a81eb880e67e4632ffdcf290a7d81032ece6f43f))
* **seichi-map:** DPIの低いスマホで吹き出し内の訪問済が押せなかったのを修正 ([0cea480](https://github.com/mitsugogo/azki-song-db/commit/0cea480e649916a2f053faff2a125c2e1b91fcb0))
* **seichi-map:** スマホでの操作感を改善 ([eae884a](https://github.com/mitsugogo/azki-song-db/commit/eae884af10ead3302097bd950f01d7a628bc7aff))

## [2.25.0](https://github.com/mitsugogo/azki-song-db/compare/v2.24.1...v2.25.0) (2026-08-16)

### Features

* **seichi-map:** OSM、GSIで全画面表示もできるように ([a8e6111](https://github.com/mitsugogo/azki-song-db/commit/a8e61110b8af96752944ae30545459d6461d3047))

## [2.24.1](https://github.com/mitsugogo/azki-song-db/compare/v2.24.0...v2.24.1) (2026-08-14)

### Bug Fixes

* **seichi-map:** 地図レイヤーがメニューより前に出る不具合を修正 ([820e9f6](https://github.com/mitsugogo/azki-song-db/commit/820e9f6f2450f18a276dee3578d86c021aa754d1))

## [2.24.0](https://github.com/mitsugogo/azki-song-db/compare/v2.23.0...v2.24.0) (2026-08-14)

### Features

* オリ曲モードでリリースバリアントを統合して再生 ([7b7d56b](https://github.com/mitsugogo/azki-song-db/commit/7b7d56b660d1c63c34b5888c06e690a0854d4920))

### Bug Fixes

* オリ曲のMVとアートトラックが重複して出ていたのを修正 ([e43e8c7](https://github.com/mitsugogo/azki-song-db/commit/e43e8c70537d0e38ac8b7d8fddb7c7bb6dbbd23c))

## [2.23.0](https://github.com/mitsugogo/azki-song-db/compare/v2.22.1...v2.23.0) (2026-08-12)

### Features

* **discography:** アルバム+楽曲表示ビューを追加 ([4d3f273](https://github.com/mitsugogo/azki-song-db/commit/4d3f273d0f94ff9bff05ac82b83af530996503bd))

### Bug Fixes

* jsdomを30.0.1に更新 ([9e970a4](https://github.com/mitsugogo/azki-song-db/commit/9e970a45792c7f31b6176660ed1bdea8be86d9e3))

## [2.22.1](https://github.com/mitsugogo/azki-song-db/compare/v2.22.0...v2.22.1) (2026-08-07)

### Bug Fixes

* **seichi-map:** 訪問ダイアログが裏に出てしまう不具合を修正 ([95827be](https://github.com/mitsugogo/azki-song-db/commit/95827be305528031b788a083cdbf7ecfd8e5e8c9))

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [2.22.0](https://github.com/mitsugogo/azki-song-db/compare/v2.21.2...v2.22.0) (2026-08-07)


### Features

* 地理院地図を選択できるようにする ([d50d938](https://github.com/mitsugogo/azki-song-db/commit/d50d93880ab6743d91a29a6a944788aa7df899f9))

### [2.21.2](https://github.com/mitsugogo/azki-song-db/compare/v2.21.1...v2.21.2) (2026-08-02)


### Bug Fixes

* **seichi-map:** ランキングから遷移したときに未訪問となるバグを修正 ([b877e45](https://github.com/mitsugogo/azki-song-db/commit/b877e45eb84fdb9080279eb597ffdf95a7d43d7b))

### [2.21.1](https://github.com/mitsugogo/azki-song-db/compare/v2.21.0...v2.21.1) (2026-08-02)

## [2.21.0](https://github.com/mitsugogo/azki-song-db/compare/v2.20.0...v2.21.0) (2026-08-02)


### Features

* **activity:** 重要度に対応 ([c413733](https://github.com/mitsugogo/azki-song-db/commit/c413733364af09e39d47f540c0bcf8776e9a698d))

## [2.20.0](https://github.com/mitsugogo/azki-song-db/compare/v2.19.1...v2.20.0) (2026-08-01)


### Features

* 管理用機能の表示と編集機能を追加 ([55d179f](https://github.com/mitsugogo/azki-song-db/commit/55d179ff4178191647591dfb0937436a16f5c098))

### [2.19.1](https://github.com/mitsugogo/azki-song-db/compare/v2.19.0...v2.19.1) (2026-07-31)


### Bug Fixes

* **seichi-map:** ランキングページのOGP対応漏れ ([02e3bc2](https://github.com/mitsugogo/azki-song-db/commit/02e3bc29081cf21a9d2b6945c01ea0425a7c01b8))

## [2.19.0](https://github.com/mitsugogo/azki-song-db/compare/v2.18.2...v2.19.0) (2026-07-31)


### Features

* 聖地マップランキング ([bac8259](https://github.com/mitsugogo/azki-song-db/commit/bac8259ddf39d402d622e239a06395dc20a24798))


### Bug Fixes

* **seichi-map:** 初期表示の軽量化 ([4170736](https://github.com/mitsugogo/azki-song-db/commit/41707364c5f1578310e12919f94f32619def13ba))

### [2.18.2](https://github.com/mitsugogo/azki-song-db/compare/v2.18.1...v2.18.2) (2026-07-26)


### Bug Fixes

* **聖地マップ:** 全画面でも訪問ダイアログが出るように ([8cbed14](https://github.com/mitsugogo/azki-song-db/commit/8cbed14246e3ed0d47e010f9dffe23b96b56c7cc))

### [2.18.1](https://github.com/mitsugogo/azki-song-db/compare/v2.18.0...v2.18.1) (2026-07-20)


### Bug Fixes

* preserve player DOM when switching tabletop layout ([ce538d9](https://github.com/mitsugogo/azki-song-db/commit/ce538d9f3778bee59f546d510293059c1de6ddc2))
* ミニプレイヤー復帰時の再生状態を維持 ([1f12dc3](https://github.com/mitsugogo/azki-song-db/commit/1f12dc30be6292bdc501d56ff08179f9c35486ca))
* ミニプレイヤー復帰時の再生状態を維持 ([9b15c93](https://github.com/mitsugogo/azki-song-db/commit/9b15c93e5f5a6cf3fd0eaf98e80f355c76d11dd5))

## [2.18.0](https://github.com/mitsugogo/azki-song-db/compare/v2.17.0...v2.18.0) (2026-07-19)


### Features

* 折りたたみ端末対応 ([30bfd7b](https://github.com/mitsugogo/azki-song-db/commit/30bfd7b5c8f688274d20d6fb6a0f2f3b887a02b5))


### Bug Fixes

* おそらくFlip系の端末でも破綻しないように ([7b8eb28](https://github.com/mitsugogo/azki-song-db/commit/7b8eb28b0863dc9fb67367992bb1ecdc948685fb))
* プレイヤー復帰時の再生状態と位置を引き継ぐ ([82e05af](https://github.com/mitsugogo/azki-song-db/commit/82e05af43d522cdff07c1cc2fdecec1913fc4aec))

## [2.17.0](https://github.com/mitsugogo/azki-song-db/compare/v2.16.2...v2.17.0) (2026-07-17)


### Features

* 再生モードの検索クエリを専用化 ([2d84273](https://github.com/mitsugogo/azki-song-db/commit/2d84273cff4ad45d6ea75ad3fa5dc3c3360ff526))
* 楽曲再生モードのボタンを再整備 ([686835f](https://github.com/mitsugogo/azki-song-db/commit/686835f39cfa75e1b72f602734c2cdcea4b08734))


### Bug Fixes

* 動画がシークされない場合があったのを修正 ([86ee495](https://github.com/mitsugogo/azki-song-db/commit/86ee495db71e946713e6821065c98e65a40e7dd8))

### [2.16.2](https://github.com/mitsugogo/azki-song-db/compare/v2.16.1...v2.16.2) (2026-07-17)


### Bug Fixes

* ぺこマリ判定修正（マリンの英語名修正） ([60d8117](https://github.com/mitsugogo/azki-song-db/commit/60d81177cc08d10d226055985991795b1220eade))

### [2.16.1](https://github.com/mitsugogo/azki-song-db/compare/v2.16.0...v2.16.1) (2026-07-17)

## [2.16.0](https://github.com/mitsugogo/azki-song-db/compare/v2.15.1...v2.16.0) (2026-07-16)


### Features

* Discographyに「全体曲」タブを追加 ([f1b1989](https://github.com/mitsugogo/azki-song-db/commit/f1b1989def5d8a72c598230664d0bb87c61168e4))


### Bug Fixes

* 再生数達成お祝いが急増に耐えられなかった不具合を修正 ([16dfad4](https://github.com/mitsugogo/azki-song-db/commit/16dfad4338c1fdf3be2eba63a74563a332033811))

### [2.15.1](https://github.com/mitsugogo/azki-song-db/compare/v2.15.0...v2.15.1) (2026-07-13)


### Bug Fixes

* **seichi-map:** 地点名を打ち替えたときに地点を記録を見失ってしまうのを修正 ([1005c36](https://github.com/mitsugogo/azki-song-db/commit/1005c36228d113fc6cd17227d2379ac2346c23af))

## [2.15.0](https://github.com/mitsugogo/azki-song-db/compare/v2.14.2...v2.15.0) (2026-07-12)


### Features

* サイト全体をGoogleアカウントサインイン対応 ([272451d](https://github.com/mitsugogo/azki-song-db/commit/272451d25398d4611c0d9b3a3ccc98b0a9763d26))
* 楽曲タグ機能を追加 ([2898d5a](https://github.com/mitsugogo/azki-song-db/commit/2898d5ada01eafba4e8d3627b8e4bf4caac7e63f))
* **聖地マップ:** 地点別訪問者数を表示 ([3c4f9e0](https://github.com/mitsugogo/azki-song-db/commit/3c4f9e0ec1959ed5899c6777c0444a5deba69e83))
* 記念ライブモードを追加 ([975fecd](https://github.com/mitsugogo/azki-song-db/commit/975fecd75fd1651902d217b004f858bbfc2128bf))


### Bug Fixes

* **player:** ミニプレイヤー遷移で0秒に戻される不具合を修正 ([a802563](https://github.com/mitsugogo/azki-song-db/commit/a80256353bd10d921f8b6b3962fdedeb4e3108cd))
* **player:** 動画ロードが遅い時にシークがおかしくなる不具合を修正 ([0c67667](https://github.com/mitsugogo/azki-song-db/commit/0c67667df9db96e019d59927e7d0847319d2af02))
* **player:** 稀に動画コントロールバーが出ない場合があったのを修正 ([0547965](https://github.com/mitsugogo/azki-song-db/commit/05479655d7ba1a3915e6bb6ba7b2d82ed826eca1))
* **seichi-map:** 同一地点名を複数回カウントしてまっているのを修正 ([4418d76](https://github.com/mitsugogo/azki-song-db/commit/4418d765f7bdb4420d14ddcef21ad0018c7b1314))
* TOPの背景動画が再生できない場合に背景にfallback ([81fb0ce](https://github.com/mitsugogo/azki-song-db/commit/81fb0cef13ee9698782540a9ceee371bef49e1f5))
* **watch:** 更新直後にsongsを特定出来なかった場合があったのを修正 ([ea3acaf](https://github.com/mitsugogo/azki-song-db/commit/ea3acafbc20573f4bb82dde67a32125648291aab))
* **再生数:** 再生リンクを修正 ([9ea3df3](https://github.com/mitsugogo/azki-song-db/commit/9ea3df37a2681a6f0ae31c8f811730bb0028ac8a))

### [2.14.2](https://github.com/mitsugogo/azki-song-db/compare/v2.14.1...v2.14.2) (2026-07-09)


### Bug Fixes

* 聖地マップを共有した場合にニックネームを表示 ([80a7141](https://github.com/mitsugogo/azki-song-db/commit/80a714145f40c8b5406477739b358f2092a20185))

### [2.14.1](https://github.com/mitsugogo/azki-song-db/compare/v2.14.0...v2.14.1) (2026-07-09)


### Bug Fixes

* OGPメッセージ修正 ([ab04f7c](https://github.com/mitsugogo/azki-song-db/commit/ab04f7c9df1fcc73ad39069ed2952f9196184ccb))

## [2.14.0](https://github.com/mitsugogo/azki-song-db/compare/v2.13.0...v2.14.0) (2026-07-09)


### Features

* 聖地マップ ([ca688a2](https://github.com/mitsugogo/azki-song-db/commit/ca688a22901f731d12f6fd100bef6849ee63812e))


### Bug Fixes

* アクティビティリンク修正 ([a58ffb6](https://github.com/mitsugogo/azki-song-db/commit/a58ffb6afd0312a4221ec02fdc20eae26f4948ee))

## [2.13.0](https://github.com/mitsugogo/azki-song-db/compare/v2.12.1...v2.13.0) (2026-07-06)


### Features

* 配信アーカイブで「シリーズ別」に見る機能を追加 ([1eb1134](https://github.com/mitsugogo/azki-song-db/commit/1eb11340523662223b6d071249d7b1a10a705d69))


### Bug Fixes

* シリーズ抽出を一本化 ([bfc1190](https://github.com/mitsugogo/azki-song-db/commit/bfc1190584ea4b4965848e3c380221ccac130497))

### [2.12.1](https://github.com/mitsugogo/azki-song-db/compare/v2.12.0...v2.12.1) (2026-07-05)

## [2.12.0](https://github.com/mitsugogo/azki-song-db/compare/v2.11.1...v2.12.0) (2026-07-05)


### Features

* 月別のアクティビティ ([d6951e8](https://github.com/mitsugogo/azki-song-db/commit/d6951e8a98a03c1f529c30ce01b0296dd79a9936))

### [2.11.1](https://github.com/mitsugogo/azki-song-db/compare/v2.11.0...v2.11.1) (2026-07-05)


### Bug Fixes

* 配信アーカイブページのtitle属性修正 ([69eed84](https://github.com/mitsugogo/azki-song-db/commit/69eed848232a225206d36738b884684ac2a10e0e))

## [2.11.0](https://github.com/mitsugogo/azki-song-db/compare/v2.10.0...v2.11.0) (2026-07-04)


### Features

* アクティビティを追加 ([b7b2728](https://github.com/mitsugogo/azki-song-db/commit/b7b2728dec2c94341b37b3305ed359cfd79b1ef6))
* 配信アーカイブに再生ボタンを追加 ([92d18f0](https://github.com/mitsugogo/azki-song-db/commit/92d18f026e15fb9278b2d004c7889ac4302c6573))

## [2.10.0](https://github.com/mitsugogo/azki-song-db/compare/v2.9.2...v2.10.0) (2026-07-04)


### Features

* 配信のアーカイブリスト機能 ([2ff68aa](https://github.com/mitsugogo/azki-song-db/commit/2ff68aa5ecb2ebd50b5ee1388bf4d0a031a4aad4))


### Bug Fixes

* 固定要素が出たときにリンクを踏めないバグを修正 ([faf655b](https://github.com/mitsugogo/azki-song-db/commit/faf655b42dcdd17bbea280ee8777d6ee18849546))

### [2.9.2](https://github.com/mitsugogo/azki-song-db/compare/v2.9.1...v2.9.2) (2026-07-02)


### Bug Fixes

* 楽曲APIのキャッシュ戦略修正 ([3ba3242](https://github.com/mitsugogo/azki-song-db/commit/3ba3242d13212ccd467a54f96d31c9d4f92ed95e))

### [2.9.1](https://github.com/mitsugogo/azki-song-db/compare/v2.9.0...v2.9.1) (2026-07-01)


### Bug Fixes

* Didscography選択バグ修正 ([a9294cf](https://github.com/mitsugogo/azki-song-db/commit/a9294cf865897a1d2e666e79709a849a2b84dbd9))

## [2.9.0](https://github.com/mitsugogo/azki-song-db/compare/v2.8.0...v2.9.0) (2026-07-01)


### Features

* 「アニAZ」と通常MVの切り替えが出来る機能を追加 ([435648f](https://github.com/mitsugogo/azki-song-db/commit/435648f61adce3d6004f1b4c05967d540e4fb9bf))
* MVとアートトラックを同一化 ([5875b8d](https://github.com/mitsugogo/azki-song-db/commit/5875b8dcb7341f36ececa71fee840704cb3501ad))


### Bug Fixes

* Discographyの楽曲数は一定となるように修正 ([09e384d](https://github.com/mitsugogo/azki-song-db/commit/09e384d2cdb0401f33e65a1e1a6ffe62d0c1e90b))

## [2.8.0](https://github.com/mitsugogo/azki-song-db/compare/v2.7.6...v2.8.0) (2026-06-30)


### Features

* Happy Birthday AZKi ! ([294c085](https://github.com/mitsugogo/azki-song-db/commit/294c08528c47b232d88e840e6d173f8731123909))

### [2.7.6](https://github.com/mitsugogo/azki-song-db/compare/v2.7.5...v2.7.6) (2026-06-24)

### [2.7.5](https://github.com/mitsugogo/azki-song-db/compare/v2.7.4...v2.7.5) (2026-06-21)


### Bug Fixes

* OGPの画像の可読性を修正 ([9fb062e](https://github.com/mitsugogo/azki-song-db/commit/9fb062e0373a26c47694aef05cc6feca1865ca97))

### [2.7.4](https://github.com/mitsugogo/azki-song-db/compare/v2.7.3...v2.7.4) (2026-06-19)


### Bug Fixes

* TOPのイベント通知を一定期間非表示に ([a19c777](https://github.com/mitsugogo/azki-song-db/commit/a19c77779fd313c9038e6effe2b6997ef1d7da42))
* プレイリスト再生モード中にページャーが機能しなくなるので非表示に ([df4bd7a](https://github.com/mitsugogo/azki-song-db/commit/df4bd7a4f237f5bbbc36ed72eac6dd437a76e548))

### [2.7.3](https://github.com/mitsugogo/azki-song-db/compare/v2.7.2...v2.7.3) (2026-06-16)

### [2.7.2](https://github.com/mitsugogo/azki-song-db/compare/v2.7.1...v2.7.2) (2026-06-15)

### [2.7.1](https://github.com/mitsugogo/azki-song-db/compare/v2.7.0...v2.7.1) (2026-06-13)


### Bug Fixes

* 視聴ページで動画フレームがヘッダーを貫通するのを修正 ([670a368](https://github.com/mitsugogo/azki-song-db/commit/670a368592695e73831648794ebee4c09b34f9de))

## [2.7.0](https://github.com/mitsugogo/azki-song-db/compare/v2.6.0...v2.7.0) (2026-06-13)


### Features

* TOP背景にMV再生 ([cd0f5eb](https://github.com/mitsugogo/azki-song-db/commit/cd0f5ebc7e026678a1b796169a0224e513109e37))
* あいまい検索 ([e373399](https://github.com/mitsugogo/azki-song-db/commit/e373399bfd848f2be9d4195c80cefacf50c6210e))
* ローカル再生数カウント追加 ([31a6045](https://github.com/mitsugogo/azki-song-db/commit/31a6045ad4e7c8bc7ce84715031d86c9cf7ef49f))


### Bug Fixes

* TagsInputの段落ちを修正 ([ac4039a](https://github.com/mitsugogo/azki-song-db/commit/ac4039a590f60eb93174e7ba5449626d2f1848c1))
* ミニプレイヤーから復帰したときに再生位置が保持されなかったのを修正 ([eccdac3](https://github.com/mitsugogo/azki-song-db/commit/eccdac316d5da1eb9202ba337e0e3097e3b99b46))
* 検索時の動作が重かったのを修正 ([e049a43](https://github.com/mitsugogo/azki-song-db/commit/e049a4338f2db754d69a2b15db529fac332ffe60))
* 楽曲情報取得を最適化 ([7c1d30b](https://github.com/mitsugogo/azki-song-db/commit/7c1d30b04ed870be6ba64c658bb28c2ce80a298c))
* 楽曲詳細ページの翻訳漏れ ([aa66c4c](https://github.com/mitsugogo/azki-song-db/commit/aa66c4cec6c05ba62b12f0ce5d92caf3431268e9))

## [2.6.0](https://github.com/mitsugogo/azki-song-db/compare/v2.5.7...v2.6.0) (2026-05-31)


### Features

* イベント機能 ([ba54140](https://github.com/mitsugogo/azki-song-db/commit/ba54140f0b16e2ced21e5431c361c4f8407d46f9))
* プレミア公開に対応 ([544366d](https://github.com/mitsugogo/azki-song-db/commit/544366d14df7b00b869ae83a273be839700009e2))


### Bug Fixes

* アイマスがhandle判定されてしまうバグを修正 ([35d6bef](https://github.com/mitsugogo/azki-song-db/commit/35d6bef2735f4199fbf56828b0c5886602a21de3))
* コラボチャンネルがあと1枠ならそのまま表示するように調整（0期生全部でない問題） ([c9430b5](https://github.com/mitsugogo/azki-song-db/commit/c9430b52f3ea7cfb311148b56e6e10e360288ce8))

### [2.5.7](https://github.com/mitsugogo/azki-song-db/compare/v2.5.6...v2.5.7) (2026-05-28)

### [2.5.6](https://github.com/mitsugogo/azki-song-db/compare/v2.5.5...v2.5.6) (2026-05-19)


### Bug Fixes

* /api/songsのキャッシュポリシー修正 ([4be3703](https://github.com/mitsugogo/azki-song-db/commit/4be3703976218ec496a1deaeeeb4ebccff689010))

### [2.5.5](https://github.com/mitsugogo/azki-song-db/compare/v2.5.4...v2.5.5) (2026-05-18)


### Bug Fixes

* 一部動画で配信日と異なる日付が表示されていたのを修正 ([c37a55c](https://github.com/mitsugogo/azki-song-db/commit/c37a55cccdc4bfc136cdac867b55b10548386a53))

### [2.5.4](https://github.com/mitsugogo/azki-song-db/compare/v2.5.3...v2.5.4) (2026-05-17)


### Bug Fixes

* PC Chromeの再生安定化 ([1b9bbd5](https://github.com/mitsugogo/azki-song-db/commit/1b9bbd50dc09eb5643f468a549fa9a3536eadb04))

### [2.5.3](https://github.com/mitsugogo/azki-song-db/compare/v2.5.2...v2.5.3) (2026-05-17)


### Bug Fixes

* Safariの再生安定化 ([f2dd619](https://github.com/mitsugogo/azki-song-db/commit/f2dd619c50b7c76beb79ce4c30fd9c8be9c91ae8))
* Safariの表示崩れ修正 ([fc8ae95](https://github.com/mitsugogo/azki-song-db/commit/fc8ae9523e84151e9891dc4604e69ffa4c052136))

### [2.5.2](https://github.com/mitsugogo/azki-song-db/compare/v2.5.1...v2.5.2) (2026-05-17)


### Bug Fixes

* Android Chromeの限定動画ローディングを改善 ([f3c770f](https://github.com/mitsugogo/azki-song-db/commit/f3c770fbbfc0b169eb72a987fb9b02137bb9a350))
* Safariでのローディング改善 ([471006c](https://github.com/mitsugogo/azki-song-db/commit/471006c6ca93a649b35ce156f6aacb0c1e24eea2))

### [2.5.1](https://github.com/mitsugogo/azki-song-db/compare/v2.5.0...v2.5.1) (2026-05-17)

## [2.5.0](https://github.com/mitsugogo/azki-song-db/compare/v2.4.5...v2.5.0) (2026-05-17)


### Features

* 記念日系をTOPに表示 ([35ccfff](https://github.com/mitsugogo/azki-song-db/commit/35ccfff13a993335c03bb902d9b23477ca722065))
* 隠し機能 ([840f122](https://github.com/mitsugogo/azki-song-db/commit/840f1220687e5270b3b27d55bff9a84c833294c1))


### Bug Fixes

* add middleware trace fix script and update build process ([592dfdb](https://github.com/mitsugogo/azki-song-db/commit/592dfdb40a8e4dffa6341770cca43e8f01a3ad70))
* Discographyの年区切り判定バグ修正 ([df3d7cb](https://github.com/mitsugogo/azki-song-db/commit/df3d7cbe2345f145a63695f4e0801d132bbb72cc))
* enable loose ESM externals in experimental settings ([292b06a](https://github.com/mitsugogo/azki-song-db/commit/292b06a1508686f33887b7267f43bd7d137b65fd))
* update outputFileTracingIncludes in next.config and add engines field in package.json ([84d60c2](https://github.com/mitsugogo/azki-song-db/commit/84d60c24712f0d8d196f6cb2369cf8636a547ecd))
* ユニット名称修正 ([20be2fa](https://github.com/mitsugogo/azki-song-db/commit/20be2fae2cfe389f56e6e022a84796421fafa91f))
* 再生不良の時に一度だけシークを試みるように ([e6190a4](https://github.com/mitsugogo/azki-song-db/commit/e6190a417a8814f761838d592cd22317f07e0950))
* 再生数が取れない動画にも対応 ([4804a60](https://github.com/mitsugogo/azki-song-db/commit/4804a603b1077d914d8616745763f3b5b2ef1295))
* 動画再生に失敗した場合に1回だけplayerをリロードする ([61e53ef](https://github.com/mitsugogo/azki-song-db/commit/61e53ef339a1c6e31903aeebaa8a941922276a8c))
* 同一ページ内に同じ動画があったときにサムネイルが表示されないバグを修正 ([0b5e019](https://github.com/mitsugogo/azki-song-db/commit/0b5e019db77f17827f0857a54e7b47d899855a74))
* 英語ページが開かなくなっていたのを修正 ([e9682b4](https://github.com/mitsugogo/azki-song-db/commit/e9682b4c3994d2f34f25e94483f93edbeebbe02a))
* 隠し機能の表示ロジック調整 ([e738050](https://github.com/mitsugogo/azki-song-db/commit/e7380508b76082fc4ce914b82814baa2f43f73c4))

### [2.4.5](https://github.com/mitsugogo/azki-song-db/compare/v2.4.4...v2.4.5) (2026-05-09)

### [2.4.4](https://github.com/mitsugogo/azki-song-db/compare/v2.4.3...v2.4.4) (2026-05-06)

### [2.4.3](https://github.com/mitsugogo/azki-song-db/compare/v2.4.2...v2.4.3) (2026-05-06)

### [2.4.2](https://github.com/mitsugogo/azki-song-db/compare/v2.4.1...v2.4.2) (2026-05-02)


### Bug Fixes

* fix Mantine 9.0 breaking changes - rename gutter to gap on Grid, remove deprecated MantineProvider props ([e2d8ff1](https://github.com/mitsugogo/azki-song-db/commit/e2d8ff1cb7e15d160916ffbf4374317c34c4c863))
* メニューが隠れてしまうバグを修正 fixed [#351](https://github.com/mitsugogo/azki-song-db/issues/351) ([11ff7f9](https://github.com/mitsugogo/azki-song-db/commit/11ff7f9e2ae174df035e13396a3e8b927f130dca))

### [2.4.1](https://github.com/mitsugogo/azki-song-db/compare/v2.4.0...v2.4.1) (2026-04-16)


### Bug Fixes

* 検索hookの反映によってオリ曲再生が始まらないのを修正 ([9598a33](https://github.com/mitsugogo/azki-song-db/commit/9598a336107045708f879c2bb806f79baa3c58f6))

## [2.4.0](https://github.com/mitsugogo/azki-song-db/compare/v2.3.7...v2.4.0) (2026-04-16)


### Features

* モード選択ボタンにメニュー機能を追加 ([9e7f06b](https://github.com/mitsugogo/azki-song-db/commit/9e7f06bea4dd6f573857ce7eff85fe3a993cc39a))
* 外部マイルストーンURLを正規化する機能を追加 ([f86e9e5](https://github.com/mitsugogo/azki-song-db/commit/f86e9e540e02816335af5699cd19c94c93a46d23))


### Bug Fixes

* HOSTのデフォルト値をlocalhostに変更し、ワーカー数を6に増加 ([53853e7](https://github.com/mitsugogo/azki-song-db/commit/53853e7a40df6a4b6b4f0cfc70359fbeeb29dc21))
* OG画像のフォント設定を調整 ([41a18c8](https://github.com/mitsugogo/azki-song-db/commit/41a18c86bfe8c585a1fc0f820d3407e57f9ea9b9))
* オリ曲モードのURLで来た時にソート順が反映されるように修正 ([9b1f5cc](https://github.com/mitsugogo/azki-song-db/commit/9b1f5cc77ba2451aa87515769dd7e7c839f602ad))

### [2.3.7](https://github.com/mitsugogo/azki-song-db/compare/v2.3.6...v2.3.7) (2026-04-14)

### [2.3.6](https://github.com/mitsugogo/azki-song-db/compare/v2.3.5...v2.3.6) (2026-04-13)


### Bug Fixes

* 達成日、達成見込み日を1日減算して表示（集計を0時JSTに行っている都合） ([5fa2fb6](https://github.com/mitsugogo/azki-song-db/commit/5fa2fb68fdb85dedcb5478a8a1836a6e8d1784a3))

### [2.3.5](https://github.com/mitsugogo/azki-song-db/compare/v2.3.4...v2.3.5) (2026-04-12)

### [2.3.4](https://github.com/mitsugogo/azki-song-db/compare/v2.3.3...v2.3.4) (2026-04-12)


### Bug Fixes

* 楽曲データのソート順を外から破壊する場合があったので防御 (fixed [#308](https://github.com/mitsugogo/azki-song-db/issues/308)) ([dd39004](https://github.com/mitsugogo/azki-song-db/commit/dd3900495a26d090eaf4829bbb7da23ba47a9f03))

### [2.3.3](https://github.com/mitsugogo/azki-song-db/compare/v2.3.2...v2.3.3) (2026-04-11)

### [2.3.2](https://github.com/mitsugogo/azki-song-db/compare/v2.3.1...v2.3.2) (2026-04-11)


### Bug Fixes

* 英語での生成画像のローカライズ不備を修正 ([eccb16d](https://github.com/mitsugogo/azki-song-db/commit/eccb16dcacca30f7f6ec29a115825945d1d36809))
* 非公開動画でサムネロードが無限ループするバグを修正 (fixed [#336](https://github.com/mitsugogo/azki-song-db/issues/336)) ([f59db45](https://github.com/mitsugogo/azki-song-db/commit/f59db45de1b755242290276d218e2a51a7b92323))

### [2.3.1](https://github.com/mitsugogo/azki-song-db/compare/v2.3.0...v2.3.1) (2026-04-11)

## [2.3.0](https://github.com/mitsugogo/azki-song-db/compare/v2.2.4...v2.3.0) (2026-04-06)


### Features

* 「あなたのあずきちはどこから？」ジェネレーターを追加 ([ddb27d7](https://github.com/mitsugogo/azki-song-db/commit/ddb27d71f61b057cd772a0e09d8579efcf0d10e1))

### [2.2.4](https://github.com/mitsugogo/azki-song-db/compare/v2.2.3...v2.2.4) (2026-04-06)


### Bug Fixes

* マイルストーンのリンク調整 ([1782ddf](https://github.com/mitsugogo/azki-song-db/commit/1782ddf51697b4faab13022e12ab401f130e1ca4))

### [2.2.3](https://github.com/mitsugogo/azki-song-db/compare/v2.2.2...v2.2.3) (2026-04-04)


### Bug Fixes

* Discography詳細ページのシェアURL誤りを修正 ([dde37e7](https://github.com/mitsugogo/azki-song-db/commit/dde37e7719ea309ce4f4f6e8d1410cd58e4df5f5))

### [2.2.2](https://github.com/mitsugogo/azki-song-db/compare/v2.2.1...v2.2.2) (2026-04-03)


### Bug Fixes

* 英語の時にうまく絞り込めていなかったのを修正 ([eb595ae](https://github.com/mitsugogo/azki-song-db/commit/eb595aecccbc479d57a3b8316da47d3af97e6941))

### [2.2.1](https://github.com/mitsugogo/azki-song-db/compare/v2.2.0...v2.2.1) (2026-04-02)


### Bug Fixes

* Discographyで右上のスイッチャーが出ないのを修正 ([f4d4754](https://github.com/mitsugogo/azki-song-db/commit/f4d47542f0c0a23c39fcddd5ca1bf81f79a6c7ff))

## [2.2.0](https://github.com/mitsugogo/azki-song-db/compare/v2.1.4...v2.2.0) (2026-04-01)


### Features

* 検索で一部カテゴリでソート出来るように ([a0a7bbe](https://github.com/mitsugogo/azki-song-db/commit/a0a7bbef2d500d36abf26e31c041a24bb70b77dc))


### Bug Fixes

* シェアURLが言語考慮されていなかったのを修正 ([df3b7b8](https://github.com/mitsugogo/azki-song-db/commit/df3b7b82598a10ab1acea4361fcb9464b35666b3))

### [2.1.4](https://github.com/mitsugogo/azki-song-db/compare/v2.1.3...v2.1.4) (2026-03-31)


### Bug Fixes

* 記念日の周年数組み立てに失敗する場合があったのを修正 ([4aa083d](https://github.com/mitsugogo/azki-song-db/commit/4aa083db9fd1a749cb4ba18d00eb7f87922e2392))

### [2.1.3](https://github.com/mitsugogo/azki-song-db/compare/v2.1.2...v2.1.3) (2026-03-31)


### Bug Fixes

* 表示が9時間ずれるのを修正 ([13501f7](https://github.com/mitsugogo/azki-song-db/commit/13501f78cca139754e0bfcdc8b112f5e3d3e0a26))

### [2.1.2](https://github.com/mitsugogo/azki-song-db/compare/v2.1.1...v2.1.2) (2026-03-30)

### [2.1.1](https://github.com/mitsugogo/azki-song-db/compare/v2.1.0...v2.1.1) (2026-03-29)

## [2.1.0](https://github.com/mitsugogo/azki-song-db/compare/v2.0.0...v2.1.0) (2026-03-29)


### Features

* 記念日のページを追加 ([be67860](https://github.com/mitsugogo/azki-song-db/commit/be67860ab6f4071b07a76431b19505422deb6c92))


### Bug Fixes

* handle undefined playlist properties in breadcrumb title ([599933d](https://github.com/mitsugogo/azki-song-db/commit/599933d3a574a8aa2c1b3efbc7c3c2aa34d8e8cf))
* Headerコンポーネントのリンクを<a>から<Link>に変更 ([9c8d741](https://github.com/mitsugogo/azki-song-db/commit/9c8d741911d3f0718862c4e50dffbf61aea33000))
* OG画像が翻訳されてないのを修正 ([172995d](https://github.com/mitsugogo/azki-song-db/commit/172995d781efb4134b3ce96c436867c1c1debb19))
* replace TFunc type with TFuncLike in columns.tsx ([4be6fa8](https://github.com/mitsugogo/azki-song-db/commit/4be6fa86ec71b0408514cb2c22dfe1dceeab8ed2))
* singsのマッピング修正 ([ca60307](https://github.com/mitsugogo/azki-song-db/commit/ca6030755a7209a787d594ba8a7024c20fd09db4))
* Songの型パズル修正 ([b2f4616](https://github.com/mitsugogo/azki-song-db/commit/b2f4616c2a6f6fa92a11756352de413362f649da))
* translatedアルバム名の条件を修正 ([ab33154](https://github.com/mitsugogo/azki-song-db/commit/ab33154257230c5e1ffe74615dbc40336658f626))
* update package-lock.json to sync with package.json ([e5a0f9f](https://github.com/mitsugogo/azki-song-db/commit/e5a0f9faa6517bb20b3cb37f0a7f262f624f6ce6))
* update package.json to include glob and rimraf dependencies ([cf6c31b](https://github.com/mitsugogo/azki-song-db/commit/cf6c31bdfeda09da5e46a6f2fafa09edf0c3cb8c))
* アルバム内の楽曲一覧がスクロールできないバグを修正 ([48bd5d2](https://github.com/mitsugogo/azki-song-db/commit/48bd5d2ad84a1c7f663a56caa8bd43a7c5ab3533))
* テストのためのモックを追加し、翻訳機能を強化 ([35ff475](https://github.com/mitsugogo/azki-song-db/commit/35ff475e045fe17475433ce78644bd205996e1f9))
* メタタグ修正 ([b156841](https://github.com/mitsugogo/azki-song-db/commit/b156841031c17758467fbdd1e5c7a5ea2a97da61))
* 同名タイトルの曲が片方に寄せられてしまうバグを修正 ([5f5c947](https://github.com/mitsugogo/azki-song-db/commit/5f5c947771d8de35de7dd607fa0a81549118d545))
* 検索時にパスが二重になるバグを修正 ([8793586](https://github.com/mitsugogo/azki-song-db/commit/879358633cbd0ac006616354a2a90e8da160edfa))
* 検索結果が二重になるバグを修正 ([4fb770e](https://github.com/mitsugogo/azki-song-db/commit/4fb770ecefdf6779196f244ee09624667c07fc8a))
* 活動年表のレイアウト崩れを修正 ([726b32a](https://github.com/mitsugogo/azki-song-db/commit/726b32a37f3acf2c1265450be90f89c3ed42dd0d))
* 統計情報の再生数が0表示になってしまっているのを修正 ([0977abc](https://github.com/mitsugogo/azki-song-db/commit/0977abc4f2ddc3fbeb4be3333e00bf0ac0f91197))
* 言語パス考慮漏れ ([a36de60](https://github.com/mitsugogo/azki-song-db/commit/a36de60bdf4e928f6e263d4e84fc19f497eb53bd))
* 高さ計算バグ修正 ([9eb62d8](https://github.com/mitsugogo/azki-song-db/commit/9eb62d8fa4a3aa122f779c04535bdfab1e05d95d))

## [2.0.0](https://github.com/mitsugogo/azki-song-db/compare/v1.34.6...v2.0.0) (2026-03-22)


### ⚠ BREAKING CHANGES

* v2.0.0

### Features

* v2.0.0 ([6c916fa](https://github.com/mitsugogo/azki-song-db/commit/6c916faf54837258a6e823a1c315ec0b8d0c59e7))
* 全面リニューアル ([067eff1](https://github.com/mitsugogo/azki-song-db/commit/067eff16fab7ca887d3e131e7d13f3e1d9432634))


### Bug Fixes

* ダークモードが回帰する場合があったのを修正 ([d26ec06](https://github.com/mitsugogo/azki-song-db/commit/d26ec0617574395af8bfb0633b120cf7e95e5ce4))
* 再生ページで検索ワードを消すと検索ページに移動させられてしまうのを修正 ([f2db7d9](https://github.com/mitsugogo/azki-song-db/commit/f2db7d9629edce850154dc57f2435a2a6233f534))
* 収録動画タブの単位を修正 ([97f971a](https://github.com/mitsugogo/azki-song-db/commit/97f971a53bd8fc0bbb67ca376bb7b061177956b7))
* 年表の余白調整 ([1d83fe6](https://github.com/mitsugogo/azki-song-db/commit/1d83fe6da57909ac9a5158b42a5942ed0cabebe9))
* 検索ページでの右はみ出しを修正 ([e7b5c6f](https://github.com/mitsugogo/azki-song-db/commit/e7b5c6f532f25d8a5ff508869015a4dc469d27b2))
* 背景グラデループを修正 ([f2d4ae6](https://github.com/mitsugogo/azki-song-db/commit/f2d4ae6e2a042099cdefb7f69cb4b1a56ddd872c))
* 詳細ページがスクロールできないバグを修正 ([74faf56](https://github.com/mitsugogo/azki-song-db/commit/74faf56334b13111fd82fdc443a43109e189d057))

### [1.34.6](https://github.com/mitsugogo/azki-song-db/compare/v1.34.5...v1.34.6) (2026-03-18)


### Bug Fixes

* 仮想スクロールにして軽量化 ([3d33d49](https://github.com/mitsugogo/azki-song-db/commit/3d33d49ea8ef5ae17ecb3ef9449f648f54b85f76))

### [1.34.5](https://github.com/mitsugogo/azki-song-db/compare/v1.34.4...v1.34.5) (2026-03-18)

### [1.34.4](https://github.com/mitsugogo/azki-song-db/compare/v1.34.3...v1.34.4) (2026-03-18)


### Bug Fixes

* hover時の背景色修正 ([a1a5008](https://github.com/mitsugogo/azki-song-db/commit/a1a50085edf042f1a2ed0afe7e49cc508981f482))
* サムネイル表示調整 ([c4a2ab8](https://github.com/mitsugogo/azki-song-db/commit/c4a2ab8d275c45a55117efea77545c546a430797))
* 動画シェア時のサムネ修正 ([5fd6913](https://github.com/mitsugogo/azki-song-db/commit/5fd691351058d60bafc16dc119bb56ce9babae9f))

### [1.34.3](https://github.com/mitsugogo/azki-song-db/compare/v1.34.2...v1.34.3) (2026-03-16)

### [1.34.2](https://github.com/mitsugogo/azki-song-db/compare/v1.34.1...v1.34.2) (2026-03-12)


### Bug Fixes

* afterglowだけサムネイルが出ない対策 ([4d89a92](https://github.com/mitsugogo/azki-song-db/commit/4d89a92ceaeadda8aba8263a2d8285ec32663af4))
* ハッシュタグ範囲を修正 ([1756e9a](https://github.com/mitsugogo/azki-song-db/commit/1756e9a730487b29e67c73f1679eff66d18f228c))

### [1.34.1](https://github.com/mitsugogo/azki-song-db/compare/v1.34.0...v1.34.1) (2026-03-11)


### Bug Fixes

* お題を変更できない場合があるのを修正 ([d499d01](https://github.com/mitsugogo/azki-song-db/commit/d499d01c3e29b6f405d3a7e986c7c198964a149c))

## [1.34.0](https://github.com/mitsugogo/azki-song-db/compare/v1.33.3...v1.34.0) (2026-03-11)


### Features

* 私の究極の9曲機能 ([23a4dca](https://github.com/mitsugogo/azki-song-db/commit/23a4dca71ff2f526d40a9f0cc587b1cd525d77a2))


### Bug Fixes

* 取得URL修正 ([2d6a68b](https://github.com/mitsugogo/azki-song-db/commit/2d6a68bc4b68050974665302759e20097bb73782))

### [1.33.3](https://github.com/mitsugogo/azki-song-db/compare/v1.33.2...v1.33.3) (2026-03-08)

### [1.33.2](https://github.com/mitsugogo/azki-song-db/compare/v1.33.1...v1.33.2) (2026-03-05)


### Bug Fixes

* 100万再生が出ないバグを修正 ([a12f555](https://github.com/mitsugogo/azki-song-db/commit/a12f555dc047db2fb99b7d2a46b0e5bf20e69cd7))
* mantineのCSSロードを修正 ([be6cd1e](https://github.com/mitsugogo/azki-song-db/commit/be6cd1e611ba3ff23e40e52da3925530396434e9))
* パンくずデザイン崩れ修正 ([7706a37](https://github.com/mitsugogo/azki-song-db/commit/7706a3742137c4fed3f4e2371c633eb54b306423))

### [1.33.1](https://github.com/mitsugogo/azki-song-db/compare/v1.33.0...v1.33.1) (2026-03-01)


### Bug Fixes

* ソート順はsource_orderを加味する ([f902454](https://github.com/mitsugogo/azki-song-db/commit/f9024541cba94a4989d12009560fe19e137617de))
* なるべく高解像度のサムネイルを利用 ([8efe601](https://github.com/mitsugogo/azki-song-db/commit/8efe60138bd62ab05b26650ab57848501c7d8b45))
* モードチェンジで無限ループするバグを修正 ([92826f3](https://github.com/mitsugogo/azki-song-db/commit/92826f36fc7bd0963a275d1ac86a590ad50b327c))

## [1.33.0](https://github.com/mitsugogo/azki-song-db/compare/v1.32.1...v1.33.0) (2026-03-01)


### Features

* シアターモード ([585e5f1](https://github.com/mitsugogo/azki-song-db/commit/585e5f1a2b278f16c075f3af950f2e1e6559e478))


### Bug Fixes

* devスクリプトにメモリ制限を追加 ([f70caa9](https://github.com/mitsugogo/azki-song-db/commit/f70caa94446b4e1c3203e681ffe4267d14515f7c))
* YearPagerのドットが抜ける場合があったのを修正 ([0a37f43](https://github.com/mitsugogo/azki-song-db/commit/0a37f4351893d59c01f3ba249cde01bb40ce5ebc))
* タブ切替時のローディング改善 ([d2258a5](https://github.com/mitsugogo/azki-song-db/commit/d2258a5ded28eae5498319ba0cfea2de773cf63d))
* 判定調整 ([8492cbb](https://github.com/mitsugogo/azki-song-db/commit/8492cbbbfa51b6b12093bb2c206da04b4ef822be))

### [1.32.1](https://github.com/mitsugogo/azki-song-db/compare/v1.32.0...v1.32.1) (2026-02-25)

## [1.32.0](https://github.com/mitsugogo/azki-song-db/compare/v1.31.0...v1.32.0) (2026-02-25)


### Features

* discographyの大幅なレイアウト変更 ([6a44ee1](https://github.com/mitsugogo/azki-song-db/commit/6a44ee13a755bdde842792cb5be82a2f92e724b0))


### Bug Fixes

* タイムゾーン計算ミス修正 ([93e94ce](https://github.com/mitsugogo/azki-song-db/commit/93e94ce3e428a29c7a4cf2a776e9962d4127071f))

## [1.31.0](https://github.com/mitsugogo/azki-song-db/compare/v1.30.5...v1.31.0) (2026-02-23)


### Features

* 動画のstats表示 ([6497dfa](https://github.com/mitsugogo/azki-song-db/commit/6497dfa0772826bc08bcadf9e579a59c69ba3920))


### Bug Fixes

* 「この組み合わせ」は1人のときに出さない ([8bc9189](https://github.com/mitsugogo/azki-song-db/commit/8bc918978550e3b671e25e92e89d1a41a7954f63))
* extraは削除 ([57ecdd2](https://github.com/mitsugogo/azki-song-db/commit/57ecdd298ffae350848073597bf3e77da402fc3e))
* fetchJsonDedupがheaderを返せてなかったのを修正 ([d4f773c](https://github.com/mitsugogo/azki-song-db/commit/d4f773c27aadce166c4ddab61b0e67575aeedd12))
* key修正 ([0069587](https://github.com/mitsugogo/azki-song-db/commit/00695878c2ce5a30207237e616975a854de601ef))
* key修正 ([4548f6f](https://github.com/mitsugogo/azki-song-db/commit/4548f6f579d4735a62125250ad5741a6d2416e0e))
* key被り修正 ([523cae9](https://github.com/mitsugogo/azki-song-db/commit/523cae9e461d91065b9033c6842242179a4e8427))
* slugv2の生成キー修正 ([e5dfc97](https://github.com/mitsugogo/azki-song-db/commit/e5dfc97daedfb4f4680b85da064fa16b6e3d5cd2))
* title上書き処理を修正 ([22e2bb6](https://github.com/mitsugogo/azki-song-db/commit/22e2bb6501407565eb24f319b08e6fb241512596))
* オリ曲判定にfes全体曲歌唱を含める ([d6662d9](https://github.com/mitsugogo/azki-song-db/commit/d6662d9d307318259befe4b86292c5b231992336))
* この組わせ機能が正しくsplit出来ていなかったのを修正 ([4a43f7f](https://github.com/mitsugogo/azki-song-db/commit/4a43f7f0d9d8324723b41ba7474171871591805a))
* シーク処理修正 ([c176922](https://github.com/mitsugogo/azki-song-db/commit/c17692208279762e401f0d49d12b60c8d8e72ed8))
* ページ遷移でMiniPlayerの再レンダが走らないように修正 ([c00a806](https://github.com/mitsugogo/azki-song-db/commit/c00a8068de52600b60bfaea4b9b745f198d69f76))
* リンク修正 ([dafdc62](https://github.com/mitsugogo/azki-song-db/commit/dafdc62f1a430494927803c3d0f10f49d39343ce))
* リンク修正 ([191ef98](https://github.com/mitsugogo/azki-song-db/commit/191ef988a6663f7080bd29e605f8024d71f97126))
* ルート、ビジュアル判定がUTC/JSTでズレているのを修正 ([4a1d992](https://github.com/mitsugogo/azki-song-db/commit/4a1d992c98c1c8a37b132e1f288e422c42607356))
* 不要なredirectが走っているのを修正 ([55ddb01](https://github.com/mitsugogo/azki-song-db/commit/55ddb015e2e573dbc4cfdf39ca0cbbea78983f4c))
* 再生中のURLパラメータになるように ([b9f23d0](https://github.com/mitsugogo/azki-song-db/commit/b9f23d0654d1d15a56eeb105fa93aa21baebd955))
* 同曲・別組み合わせのカバーがグルーピングされてしまうのを修正 ([64572e5](https://github.com/mitsugogo/azki-song-db/commit/64572e5e0952a856df5d9aad534d13b72b735a29))
* 更新日時が出ないのを修正 ([6bd5fce](https://github.com/mitsugogo/azki-song-db/commit/6bd5fceba4317d465c77f2c9ab7dea6e049d02bf))
* 検索状態で次の曲に遷移しないバグを修正 ([940978c](https://github.com/mitsugogo/azki-song-db/commit/940978cf0de13956c2379b915cfea9a06f163cad))
* 検索結果画面にmilestone検索の直リンクが効かないのを修正 (fix [#272](https://github.com/mitsugogo/azki-song-db/issues/272)) ([29bc419](https://github.com/mitsugogo/azki-song-db/commit/29bc4193f0317616895a5bc99c9311516a0a261d))
* 活動記録の表示条件の調整 ([90d1e6b](https://github.com/mitsugogo/azki-song-db/commit/90d1e6b1782247df6dcd7dc53be8c5cdcc7b4d85))

### [1.30.5](https://github.com/mitsugogo/azki-song-db/compare/v1.30.4...v1.30.5) (2026-02-19)

### [1.30.4](https://github.com/mitsugogo/azki-song-db/compare/v1.30.3...v1.30.4) (2026-02-17)


### Bug Fixes

* /api/songsへのfetchが複数回走らないように ([f314c7c](https://github.com/mitsugogo/azki-song-db/commit/f314c7c9f7bb18f6b9678f5b7cd5d438742eb7fb))
* /api/yt/channelsが複数回呼ばれないように ([ab689ce](https://github.com/mitsugogo/azki-song-db/commit/ab689ce59e10a79e18ad25acee5f80f5711f5fd1))
* シートの見出し検出がうまくいってなかったので書き直し ([91efe7e](https://github.com/mitsugogo/azki-song-db/commit/91efe7ebc7b3cff9176354ee0592b46dfa790eb6))
* ハッシュタグ判定修正 ([cbf5af3](https://github.com/mitsugogo/azki-song-db/commit/cbf5af31dc9643f642c9089790896c79d9eba7ca))

### [1.30.3](https://github.com/mitsugogo/azki-song-db/compare/v1.30.2...v1.30.3) (2026-02-15)


### Bug Fixes

* シーク不良バグ修正 ([b766cd7](https://github.com/mitsugogo/azki-song-db/commit/b766cd7fb34a3e3fb8c9c224abbc4ebbe0b6b60b))
* 一部の動画で切り替えが出来ないバグを修正 ([5f80ce7](https://github.com/mitsugogo/azki-song-db/commit/5f80ce75677a3b372e33a5f1efcf852dddf83524))
* 動画詳細で文字選択で展開が折りたたまれるのを修正 ([81b04b7](https://github.com/mitsugogo/azki-song-db/commit/81b04b72c73acc04756a056c313fd108a48177b7))
* 音量0でミュート扱いにならないバグを修正 ([cc7fe17](https://github.com/mitsugogo/azki-song-db/commit/cc7fe1739b8431a5cd3a38240974398e4c93f337))

### [1.30.2](https://github.com/mitsugogo/azki-song-db/compare/v1.30.1...v1.30.2) (2026-02-12)


### Bug Fixes

* チャンネル登録者数が出ない場合があるのを修正 ([2579ee8](https://github.com/mitsugogo/azki-song-db/commit/2579ee85d7563b2945f493e150d59a6bc585144c))

### [1.30.1](https://github.com/mitsugogo/azki-song-db/compare/v1.30.0...v1.30.1) (2026-02-11)

## [1.30.0](https://github.com/mitsugogo/azki-song-db/compare/v1.29.3...v1.30.0) (2026-02-11)


### Features

* チャンネル名、動画詳細表示に対応 ([c2c06c7](https://github.com/mitsugogo/azki-song-db/commit/c2c06c724117bfae89a0a434959195104e37a089))


### Bug Fixes

* プレイリストを作成が開かないバグを修正 ([a507f4a](https://github.com/mitsugogo/azki-song-db/commit/a507f4a0cdc204da0ebf84f21538c2c315c545a9))
* ミニプレイヤー移行時に音量の維持がされないのを修正 ([e4d5782](https://github.com/mitsugogo/azki-song-db/commit/e4d5782c5a3e43428a8107e6b99d64a700904c4e))
* ミュートが維持されないことがあるのを修正 ([52dbd0d](https://github.com/mitsugogo/azki-song-db/commit/52dbd0d331bb25cd8401340f8b4bee57d184c04e))
* 公式チャンネル系のアイコン画像が出ないのを修正 ([d07174d](https://github.com/mitsugogo/azki-song-db/commit/d07174d3f20e8cc7457d199a8dd2f56de07eaf78))

### [1.29.3](https://github.com/mitsugogo/azki-song-db/compare/v1.29.2...v1.29.3) (2026-02-07)


### Bug Fixes

* スマホで曲が選べないバグを修正 ([711b933](https://github.com/mitsugogo/azki-song-db/commit/711b933bd2a0a6ea86353958c4e8b48f4a8d96b2))

### [1.29.2](https://github.com/mitsugogo/azki-song-db/compare/v1.29.1...v1.29.2) (2026-02-07)


### Bug Fixes

* Discographyの日付書式を日本化 ([8aa9840](https://github.com/mitsugogo/azki-song-db/commit/8aa9840440a6fc62524f9827bc8e1f9c72153c83))

### [1.29.1](https://github.com/mitsugogo/azki-song-db/compare/v1.29.0...v1.29.1) (2026-02-07)

## [1.29.0](https://github.com/mitsugogo/azki-song-db/compare/v1.28.2...v1.29.0) (2026-02-07)


### Features

* 楽曲紹介ページ（オリ曲、ユニット楽曲のみ） ([c4c508a](https://github.com/mitsugogo/azki-song-db/commit/c4c508ab7122d4d732f1daa9b37f028a6d00151a))


### Bug Fixes

* startTimeとendの型を明示的にNumberに変換 ([8b51205](https://github.com/mitsugogo/azki-song-db/commit/8b51205cebe2a46ca81f3292ba845de5de5e0a22))
* カバー曲が考慮されていなかったのを修正 ([2b41e1a](https://github.com/mitsugogo/azki-song-db/commit/2b41e1a1ff3759cf24963ec995ad9d12df79d251))
* 特定条件で次の曲に移動しないバグを修正 ([ef08e73](https://github.com/mitsugogo/azki-song-db/commit/ef08e73bbc5779927ddf54412c9bf3149fab5419))

### [1.28.2](https://github.com/mitsugogo/azki-song-db/compare/v1.28.1...v1.28.2) (2026-02-05)


### Bug Fixes

* URLにvやtが含まれていると曲を変更出来ないのを修正 ([3c8f6fb](https://github.com/mitsugogo/azki-song-db/commit/3c8f6fb0204b27e8f11d890a666f25f8600f5d87))

### [1.28.1](https://github.com/mitsugogo/azki-song-db/compare/v1.28.0...v1.28.1) (2026-02-05)


### Bug Fixes

* ロード時にボリュームの位置復元が出来ていないのを修正 ([1fd7f3c](https://github.com/mitsugogo/azki-song-db/commit/1fd7f3cecebbc61b12cc419a7283af8b0c2e6e20))
* 曲データの取得時にヘッダーの取得方法を修正 ([142044a](https://github.com/mitsugogo/azki-song-db/commit/142044a72739c764543765c461904eb883d24575))

## [1.28.0](https://github.com/mitsugogo/azki-song-db/compare/v1.27.1...v1.28.0) (2026-02-04)


### Features

* 作詞、作曲、編曲の表示に対応 ([e199ce3](https://github.com/mitsugogo/azki-song-db/commit/e199ce3fb7fbaed28f490b5fabe53680eb178e0b))


### Bug Fixes

* 「オリ曲モード」を選んだ場合に固まる場合があったのを修正 ([12e84e4](https://github.com/mitsugogo/azki-song-db/commit/12e84e44980b62e7c6d3a57d719df413959be29b))
* **summary:** 該当楽曲がない場合は項目を非表示 ([7e06bd8](https://github.com/mitsugogo/azki-song-db/commit/7e06bd8e712a3dab12090aa626a578d068cf270e))

### [1.27.1](https://github.com/mitsugogo/azki-song-db/compare/v1.27.0...v1.27.1) (2026-02-01)


### Bug Fixes

* prefixなし検索ができなくなっていたのを修正 ([71b7e8a](https://github.com/mitsugogo/azki-song-db/commit/71b7e8ad56c03b602fab17d557fead2d7038c163))
* ミニプレイヤーが画面外になる場合があったのを修正 ([60f9d2a](https://github.com/mitsugogo/azki-song-db/commit/60f9d2a7ef00cbec3f138a09b6df63fc9f6d09fb))
* 検索結果を仮想化 ([e10d648](https://github.com/mitsugogo/azki-song-db/commit/e10d648eddc8d41d4b7f99ed4fcc846d8927d4ae))

## [1.27.0](https://github.com/mitsugogo/azki-song-db/compare/v1.26.1...v1.27.0) (2026-01-30)


### Features

* お気に入り機能 ([0aafccf](https://github.com/mitsugogo/azki-song-db/commit/0aafccfe5929d2a59a63da96d12d8e7d07e3193b))
* 左右キーで10秒シーク ([1ca4ce9](https://github.com/mitsugogo/azki-song-db/commit/1ca4ce953006d07ea2200f1da10870f9c833ccee))
* 年表を追加 ([1bfb731](https://github.com/mitsugogo/azki-song-db/commit/1bfb73146e20236035c9f97b035f1d5f86fa69ee))


### Bug Fixes

* globalPlayerの初期化バグ修正 ([6bbbd48](https://github.com/mitsugogo/azki-song-db/commit/6bbbd4830dce35f6328ed0fc3ec9341c0b1fc93b))
* お気に入りしかないときにプレイリスト一覧に出てこないのを修正 ([6df5d6d](https://github.com/mitsugogo/azki-song-db/commit/6df5d6dfb49686b42bf831ea98955dbea56b9424))
* ミニプレイヤーの初期位置を右下スナップ位置になっていなかったのを修正 ([67b5966](https://github.com/mitsugogo/azki-song-db/commit/67b5966d8bc8237b6285b19fbdd4c537b1e5f234))
* ミニプレイヤーの追従処理を修正 ([b641ffd](https://github.com/mitsugogo/azki-song-db/commit/b641ffdc4d83cb430594d9955275d14aad996e84))
* 不安定だった曲切り替えを改善 ([bff2a85](https://github.com/mitsugogo/azki-song-db/commit/bff2a856fe6582d48639b511416ec59e2f404a5e))
* 再生中に次の曲にいったときに曲名が変わらないのを修正 ([c1f165d](https://github.com/mitsugogo/azki-song-db/commit/c1f165dfdadf870d4c12f2157d34f7d526deadf4))
* 曲変更処理の待機時間修正 ([c7ec601](https://github.com/mitsugogo/azki-song-db/commit/c7ec601a7c266dd5aed8d9ddb1095896ae1d0761))
* 特定の画面サイズで曲スクロールができなくなるバグを修正 ([8edb64b](https://github.com/mitsugogo/azki-song-db/commit/8edb64b907bb56fd39708a14d1d0554e39fef097))
* 音量バーとミュートの挙動修正 ([5655447](https://github.com/mitsugogo/azki-song-db/commit/56554479c2170d0065456a21783495efecb60e85))

### [1.26.1](https://github.com/mitsugogo/azki-song-db/compare/v1.26.0...v1.26.1) (2026-01-25)


### Bug Fixes

* 動画タイトルが長いときにレイアウトが破綻する場合があるのを修正 ([6a56564](https://github.com/mitsugogo/azki-song-db/commit/6a56564defd3aeaf665a03753c95a8bed9b497df))

## [1.26.0](https://github.com/mitsugogo/azki-song-db/compare/v1.25.0...v1.26.0) (2026-01-25)


### Features

* 検索バーをヘッダーに移動 ([eb00cb7](https://github.com/mitsugogo/azki-song-db/commit/eb00cb7f783fe37b5923b82f6c64bcfd66894b70))
* 歌った人のところにコラボユニット名を併記 ([c134d3d](https://github.com/mitsugogo/azki-song-db/commit/c134d3d36229787e10fec56f494ed18f62170665))


### Bug Fixes

* この曲を歌った歌枠のリンクが機能してなかったのを修正 ([358a08f](https://github.com/mitsugogo/azki-song-db/commit/358a08fcb3e04f3cb5cf5c4a8365b61c095c951d))
* ヘッダーのリンク調整 ([4c95dc3](https://github.com/mitsugogo/azki-song-db/commit/4c95dc3de397b4fea29644f8338aa0182c199829))
* 音量バーの初期化エラーを修正 ([c619872](https://github.com/mitsugogo/azki-song-db/commit/c61987262abe40465805316d96e0d9f08929bbd2))

## [1.25.0](https://github.com/mitsugogo/azki-song-db/compare/v1.24.2...v1.25.0) (2026-01-24)


### Features

* PWAインストール機能を追加 ([3689e46](https://github.com/mitsugogo/azki-song-db/commit/3689e469aaf8bb44a6f206c4264da3ce16f8bd0d))
* コントロールバーを追加 ([d81202f](https://github.com/mitsugogo/azki-song-db/commit/d81202f6f046fd831563e74cafb9f0374adaff94))
* ミニプレイヤーのドラッグ機能を追加 ([ca63ed7](https://github.com/mitsugogo/azki-song-db/commit/ca63ed793cf01c401dca39e81e5f93f0853271f4))
* ミニプレイヤーを実装 ([54aed87](https://github.com/mitsugogo/azki-song-db/commit/54aed87e3ef889c5f61d34b9b133ffd51fc945b1))


### Bug Fixes

* AnchorコンポーネントをLinkコンポーネントに置き換え ([2dfbc86](https://github.com/mitsugogo/azki-song-db/commit/2dfbc86a0ca3956bcda18a62b504d4f12cd82f57))
* プレイリスト再生モードにすると固まる問題を修正 ([28d49bf](https://github.com/mitsugogo/azki-song-db/commit/28d49bf01ea79afaef21f8bde7447f97bedf91db))
* ミニプレイヤーの動画情報更新と再生位置管理の改善 ([110eba3](https://github.com/mitsugogo/azki-song-db/commit/110eba3cdb18fa3e8b88149e1bcc2846e0984775))
* 仮想化アイテムの取得処理を修正し、関連する依存関係を更新 ([6c40597](https://github.com/mitsugogo/azki-song-db/commit/6c40597ec1e9fd7dc5fcf8966fb0e9d1d4e6ecd2))
* 再生位置保持の挙動を調整 ([d00ab99](https://github.com/mitsugogo/azki-song-db/commit/d00ab996729dc13e5a1558b3f0617c3e9f033a94))

### [1.24.2](https://github.com/mitsugogo/azki-song-db/compare/v1.24.1...v1.24.2) (2026-01-23)

### [1.24.1](https://github.com/mitsugogo/azki-song-db/compare/v1.24.0...v1.24.1) (2026-01-23)

## [1.24.0](https://github.com/mitsugogo/azki-song-db/compare/v1.23.1...v1.24.0) (2026-01-23)


### Features

* **search:** 検索ページ ([e7bd84c](https://github.com/mitsugogo/azki-song-db/commit/e7bd84cd1cefe8dd5ee6647cf1cecabeb9067515))
* コラボユニット対応 ([0e968ad](https://github.com/mitsugogo/azki-song-db/commit/0e968adecb6dcb67231b8a4f19f2493cb553c100))


### Bug Fixes

* E2Eテストの環境変数を設定ファイルに追加 ([3e9159d](https://github.com/mitsugogo/azki-song-db/commit/3e9159d3917494507906c40393d82c3eab884a13))
* GitHub Actionsのテストワークフローにリンターを追加し、Vitestの設定を更新 ([57ff604](https://github.com/mitsugogo/azki-song-db/commit/57ff6047f297696ee950d5cb9ab827d422613ee6))
* **main:** 検索にyearが加味されていないのを修正 ([299c977](https://github.com/mitsugogo/azki-song-db/commit/299c9777968622792dad0faa899cd828f1bd9b8f))
* Playwrightの設定でactionTimeoutを追加 ([6088588](https://github.com/mitsugogo/azki-song-db/commit/608858823f4ca1ea2091c54ae7392d0990c54bed))
* **summary:** コラボ判定の調整 ([6e754e5](https://github.com/mitsugogo/azki-song-db/commit/6e754e54dcf6360bd34ad5fbad3d30973a9844a4))
* テストワークフローからリンターのステップを削除 ([c0a7709](https://github.com/mitsugogo/azki-song-db/commit/c0a77097cdd72500e97ae8dbf415f09c4acfbfd7))
* 検索のドロップダウンのアーティスト分割漏れを修正 ([76f99ce](https://github.com/mitsugogo/azki-song-db/commit/76f99ce84753198eebcbfa516c049281675497e0))

### [1.23.1](https://github.com/mitsugogo/azki-song-db/compare/v1.23.0...v1.23.1) (2026-01-12)


### Bug Fixes

* **summary:** 活動記録のTOPの年月日書式がja-JPじゃないのを修正 ([8f44aa8](https://github.com/mitsugogo/azki-song-db/commit/8f44aa825b296174aa59b979ec75ee973d30a9b0))

## [1.23.0](https://github.com/mitsugogo/azki-song-db/compare/v1.22.0...v1.23.0) (2026-01-12)


### Features

* **summary:** 年ごとの活動サマリー機能 ([bc7ebe4](https://github.com/mitsugogo/azki-song-db/commit/bc7ebe43e4c866ea73d181fd878ffd450775e5b3))


### Bug Fixes

* **summary:** レイアウト調整、無限ループバグ修正 ([8ca6e74](https://github.com/mitsugogo/azki-song-db/commit/8ca6e744a00e11f37944cbf5fc57bc14c30bcb98))

## [1.22.0](https://github.com/mitsugogo/azki-song-db/compare/v1.21.0...v1.22.0) (2026-01-04)


### Features

* **main:** 2026年に対応 ([2273d21](https://github.com/mitsugogo/azki-song-db/commit/2273d21e1c2a8c15e5ca5b02a25e07711af22691))
* **main:** 配信年検索 ([d2efde3](https://github.com/mitsugogo/azki-song-db/commit/d2efde3b0b65e2f74dbf7330ff0f15ecef238aa4))

## [1.21.0](https://github.com/mitsugogo/azki-song-db/compare/v1.20.5...v1.21.0) (2025-12-15)


### Features

* **disco:** オリ曲MVのみを表示する機能 ([a2b4cfb](https://github.com/mitsugogo/azki-song-db/commit/a2b4cfbd923ee30cf13c1c9d23e06986845dcc61))
* **disco:** 年区切り機能 ([bb35e14](https://github.com/mitsugogo/azki-song-db/commit/bb35e14b71350230d5686378009dfc01966fdaa6))
* **main:** 詳細情報に過去に歌った回数と動画のリンクを追加 ([22bb36a](https://github.com/mitsugogo/azki-song-db/commit/22bb36a9081ac2fdb0ff8975ddf945fa5e72e028))

### [1.20.5](https://github.com/mitsugogo/azki-song-db/compare/v1.20.4...v1.20.5) (2025-12-05)

### [1.20.4](https://github.com/mitsugogo/azki-song-db/compare/v1.20.3...v1.20.4) (2025-12-05)

### [1.20.3](https://github.com/mitsugogo/azki-song-db/compare/v1.20.2...v1.20.3) (2025-11-24)

### [1.20.2](https://github.com/mitsugogo/azki-song-db/compare/v1.20.1...v1.20.2) (2025-11-12)

### [1.20.1](https://github.com/mitsugogo/azki-song-db/compare/v1.20.0...v1.20.1) (2025-11-01)

## [1.20.0](https://github.com/mitsugogo/azki-song-db/compare/v1.19.0...v1.20.0) (2025-10-19)


### Features

* **main:** fold系の端末モードを追加 ([80508e9](https://github.com/mitsugogo/azki-song-db/commit/80508e98414c2342ac99c7d96a3a92e813d97412))

## [1.19.0](https://github.com/mitsugogo/azki-song-db/compare/v1.18.8...v1.19.0) (2025-10-13)


### Features

* **main:** 楽曲紹介shortsを追加 ([84ff4b9](https://github.com/mitsugogo/azki-song-db/commit/84ff4b97223628c19cad726408c54f24c077236a))

### [1.18.8](https://github.com/mitsugogo/azki-song-db/compare/v1.18.7...v1.18.8) (2025-10-08)


### Bug Fixes

* **main:** 時系列ページャーが全部光る場合があったのを修正 ([0546fe3](https://github.com/mitsugogo/azki-song-db/commit/0546fe344268300737b1e98f3414912c844da34c))

### [1.18.7](https://github.com/mitsugogo/azki-song-db/compare/v1.18.6...v1.18.7) (2025-10-04)


### Bug Fixes

* **main:** ソロライブモードの時にハイライトに色が付かないバグを修正 ([e8f7b8a](https://github.com/mitsugogo/azki-song-db/commit/e8f7b8a996e4741b5f8350a81921e74e2ec8bf61))

### [1.18.6](https://github.com/mitsugogo/azki-song-db/compare/v1.18.5...v1.18.6) (2025-10-04)

### [1.18.5](https://github.com/mitsugogo/azki-song-db/compare/v1.18.4...v1.18.5) (2025-10-02)

### [1.18.4](https://github.com/mitsugogo/azki-song-db/compare/v1.18.3...v1.18.4) (2025-10-01)


### Bug Fixes

* **main:** スマホで曲リストの現在の曲がスクロール外になるバグを修正 ([3d2109f](https://github.com/mitsugogo/azki-song-db/commit/3d2109fab1365c9d4707cc0ace70716ae1370405))
* **main:** ページロード時のスクロールがされない問題をちょっと解消 ([dd4a8d8](https://github.com/mitsugogo/azki-song-db/commit/dd4a8d88b94a81bf0ea652a7d8d2352025e21a32))

### [1.18.3](https://github.com/mitsugogo/azki-song-db/compare/v1.18.2...v1.18.3) (2025-09-29)

### [1.18.2](https://github.com/mitsugogo/azki-song-db/compare/v1.18.1...v1.18.2) (2025-09-28)


### Bug Fixes

* **main:** 曲一覧のbreakpoint修正 ([4179107](https://github.com/mitsugogo/azki-song-db/commit/4179107ffc5ba8986c94b836853d1ec9b99a171a))
* **main:** 直近楽曲を流す処理がバグってるっぽいので一旦削除 ([6624e70](https://github.com/mitsugogo/azki-song-db/commit/6624e7075f69497f64f187bfddb33b8ed62bc4c2))

### [1.18.1](https://github.com/mitsugogo/azki-song-db/compare/v1.18.0...v1.18.1) (2025-09-28)


### Bug Fixes

* ソロライブ予習モードの絞り込み楽曲を調整 ([8bd10ea](https://github.com/mitsugogo/azki-song-db/commit/8bd10eaa38291c8dfb6cf001e30ac50eb28fd2a7))

## [1.18.0](https://github.com/mitsugogo/azki-song-db/compare/v1.17.1...v1.18.0) (2025-09-28)


### Features

* **main:** 直近更新曲があれば先頭表示 ([2c4d102](https://github.com/mitsugogo/azki-song-db/commit/2c4d102691b78ac86fc7d05c19cb575a965e8cb5))


### Bug Fixes

* **main:** コーレスのタイムスタンプを押しても反応がない場合があったのを修正 ([6fffc13](https://github.com/mitsugogo/azki-song-db/commit/6fffc13fc780e6c52b3ecd71aed887d100a62d19))
* **main:** 特定の解像度で曲一覧がスクロールできない場合があったのを修正 ([fb1195c](https://github.com/mitsugogo/azki-song-db/commit/fb1195c4f996145de0773376425623a02a5b46f7))
* ページロード時にランダム再生で開始しないバグを修正 ([ca801d0](https://github.com/mitsugogo/azki-song-db/commit/ca801d0020a6c4667ab41b25a38b36ce3a3b17e0))

### [1.17.1](https://github.com/mitsugogo/azki-song-db/compare/v1.17.0...v1.17.1) (2025-09-27)


### Bug Fixes

* pvidの廃止 ([df5e40a](https://github.com/mitsugogo/azki-song-db/commit/df5e40a675a47de1c009b383fb220fed944d986a))
* URLパラメータでvideo_idの指定がうまく動いてなかったのを修正 ([815bdfb](https://github.com/mitsugogo/azki-song-db/commit/815bdfbfb8cf61b82ae3402275fb0084e823aa1e))

## [1.17.0](https://github.com/mitsugogo/azki-song-db/compare/v1.16.4...v1.17.0) (2025-09-27)


### Features

* **main:** Spotlight検索に対応 ([0847874](https://github.com/mitsugogo/azki-song-db/commit/0847874dd6a742ebfe9c69022f9fd006f2ae9564))


### Bug Fixes

* **main:** ページ遷移時に最上部要素にならない場合があったのを修正 ([214c0c8](https://github.com/mitsugogo/azki-song-db/commit/214c0c8a237b5163598b4f1056f234a7b8126f83))
* **main:** 動画下のサムネイルが小さいものが選択される場合があったのを修正 ([0ffd100](https://github.com/mitsugogo/azki-song-db/commit/0ffd100eb39c57d1a3b80d48dce744bbd1fed502))
* **main:** 曲詳細のバッジを押した時に消えないバグを修正 ([4c31c68](https://github.com/mitsugogo/azki-song-db/commit/4c31c68415d629b4fca7835a0ef68b66bd848d78))
* **main:** 特定画面サイズの時にプレイリスト追加が出来なかったのを修正 ([928231e](https://github.com/mitsugogo/azki-song-db/commit/928231e838f7b57584d49677be537428cea8ca38))

### [1.16.4](https://github.com/mitsugogo/azki-song-db/compare/v1.16.3...v1.16.4) (2025-09-25)


### Bug Fixes

* **stat:** タブを切り替えた時に表が表示されないことがあるのを修正 ([42a9518](https://github.com/mitsugogo/azki-song-db/commit/42a95185886b1e0a1b0678d01c1f4238d03932f4))

### [1.16.3](https://github.com/mitsugogo/azki-song-db/compare/v1.16.2...v1.16.3) (2025-09-25)


### Bug Fixes

* ソロライブモード切り替え時にプレイリストがバグって次の曲に行かない場合があったのを修正 ([4a4cfe1](https://github.com/mitsugogo/azki-song-db/commit/4a4cfe122df1f0d66fdb6dac2f685b99f01dbdd4))
* ライト/ダークモードが連動しない場合があったのを修正 ([c3d34d4](https://github.com/mitsugogo/azki-song-db/commit/c3d34d4c29a2ea4b7546ae928a34c0831437d5a5))

### [1.16.2](https://github.com/mitsugogo/azki-song-db/compare/v1.16.1...v1.16.2) (2025-09-23)

### [1.16.1](https://github.com/mitsugogo/azki-song-db/compare/v1.16.0...v1.16.1) (2025-09-23)


### Bug Fixes

* **playlist:** D&Dが邪魔して曲の削除が出来ないバグを修正 ([add29cf](https://github.com/mitsugogo/azki-song-db/commit/add29cf030cfa457183271167f1514592e888e08))

## [1.16.0](https://github.com/mitsugogo/azki-song-db/compare/v1.15.1...v1.16.0) (2025-09-23)


### Features

* プレイリスト機能を追加 [#152](https://github.com/mitsugogo/azki-song-db/issues/152) ([b306fdd](https://github.com/mitsugogo/azki-song-db/commit/b306fddece3189e151a4c09cd9ecc5cb3554e45a))


### Bug Fixes

* 新規プレイリストモーダルが出たときにメニューが閉じないバグを修正 ([9a14a69](https://github.com/mitsugogo/azki-song-db/commit/9a14a69fcdf9abf3e061259fa4bd54c26b5cea60))

### [1.15.1](https://github.com/mitsugogo/azki-song-db/compare/v1.15.0...v1.15.1) (2025-09-21)


### Bug Fixes

* 日付検索が出来ないバグを修正 ([e01d8b3](https://github.com/mitsugogo/azki-song-db/commit/e01d8b3c737fa8d76267bf0ac9dbc622cb396a4f))

## [1.15.0](https://github.com/mitsugogo/azki-song-db/compare/v1.14.0...v1.15.0) (2025-09-21)


### Features

* 季節の絞り込みに対応 ([b43c09e](https://github.com/mitsugogo/azki-song-db/commit/b43c09e77a6bba705caf7590d7e02653c02456cc))

## [1.14.0](https://github.com/mitsugogo/azki-song-db/compare/v1.13.4...v1.14.0) (2025-09-21)


### Features

* **main:** ライブコール練習用機能を追加 ([e916dac](https://github.com/mitsugogo/azki-song-db/commit/e916dac5ef91bf363dfacdd3e008aa4269456555))

### [1.13.4](https://github.com/mitsugogo/azki-song-db/compare/v1.13.3...v1.13.4) (2025-09-18)


### Bug Fixes

* **stats:** tableの横幅がいっぱいにならないバグを修正 ([61e1f47](https://github.com/mitsugogo/azki-song-db/commit/61e1f47d50f09784bf58b0f9e9945f83bc651bbc))

### [1.13.3](https://github.com/mitsugogo/azki-song-db/compare/v1.13.2...v1.13.3) (2025-09-17)


### Bug Fixes

* **discography:** オリ曲、ユニット楽曲の判定を調整 ([3de6bec](https://github.com/mitsugogo/azki-song-db/commit/3de6becee466aad2307c9fb47ba26af68d585ef4))

### [1.13.2](https://github.com/mitsugogo/azki-song-db/compare/v1.13.1...v1.13.2) (2025-09-17)

### [1.13.1](https://github.com/mitsugogo/azki-song-db/compare/v1.13.0...v1.13.1) (2025-09-17)


### Bug Fixes

* **main:** スマホで異様にサムネがでかいのを修正 ([546c6ac](https://github.com/mitsugogo/azki-song-db/commit/546c6ac11fa5fa6739b754a43a99411ede2aa956))

## [1.13.0](https://github.com/mitsugogo/azki-song-db/compare/v1.12.6...v1.13.0) (2025-09-17)


### Features

* **main:** 検索BOXのリデザイン ([4bd321b](https://github.com/mitsugogo/azki-song-db/commit/4bd321bb35c6e1e90a2812785e7d25582f7d8d52))


### Bug Fixes

* OGの曲判定バグ修正 ([20ba0b1](https://github.com/mitsugogo/azki-song-db/commit/20ba0b1fc4ee63be3c2cb857762d85c540d6fa57))

### [1.12.6](https://github.com/mitsugogo/azki-song-db/compare/v1.12.5...v1.12.6) (2025-09-17)


### Bug Fixes

* **stats:** iOS26で下が若干見切れるのを修正 ([879cde0](https://github.com/mitsugogo/azki-song-db/commit/879cde0c73266bb091657ecb854e56c24b6bc4a6))
* あずいろオリ曲リリースに備えて判定を調整 ([9d83468](https://github.com/mitsugogo/azki-song-db/commit/9d83468fc58090673d804244b992e87256de5958))

### [1.12.5](https://github.com/mitsugogo/azki-song-db/compare/v1.12.4...v1.12.5) (2025-09-16)


### Bug Fixes

* メニューリンク変更 ([5008fc0](https://github.com/mitsugogo/azki-song-db/commit/5008fc04312aee928ea3f6c53f946c8a7c8b53f3))

### [1.12.4](https://github.com/mitsugogo/azki-song-db/compare/v1.12.3...v1.12.4) (2025-09-16)


### Bug Fixes

* **data:** iOS26で縦方向にはみ出るのを修正 ([86eb0d4](https://github.com/mitsugogo/azki-song-db/commit/86eb0d435820ee3cdbc83a2e51fdb4b2ea33a803))

### [1.12.3](https://github.com/mitsugogo/azki-song-db/compare/v1.12.2...v1.12.3) (2025-09-16)

### [1.12.2](https://github.com/mitsugogo/azki-song-db/compare/v1.12.1...v1.12.2) (2025-09-15)


### Bug Fixes

* **main:** 除外条件が誤爆する場合があったのを修正 ([b0a3449](https://github.com/mitsugogo/azki-song-db/commit/b0a3449e21d65e559691672cad245403edfb4141))

### [1.12.1](https://github.com/mitsugogo/azki-song-db/compare/v1.12.0...v1.12.1) (2025-09-15)


### Bug Fixes

* ダークモード判定バグ修正 ([1a5b332](https://github.com/mitsugogo/azki-song-db/commit/1a5b33278c276a92ae3e15c31b70913e279df02f))

## [1.12.0](https://github.com/mitsugogo/azki-song-db/compare/v1.11.2...v1.12.0) (2025-09-15)


### Features

* **disco:** ユニット楽曲を分離 ([f294ccc](https://github.com/mitsugogo/azki-song-db/commit/f294ccc38dd38642fb9177df9b526a74b673409f))
* **stats:** 再生数達成時にラベルを表示 ([12a512a](https://github.com/mitsugogo/azki-song-db/commit/12a512a6c3b608534a31c2c6b4979d20aa42faea))
* 主要な箇所をMantineに置き換え ([ac8a2bb](https://github.com/mitsugogo/azki-song-db/commit/ac8a2bbc617aa21492e3e850aba0a939aee02f00))


### Bug Fixes

* **disco:** カバーしたホロメンが全員出ない場合があったのを修正 ([e72130b](https://github.com/mitsugogo/azki-song-db/commit/e72130b79be9629a6b980ef9ce5250746da3246d))
* **disco:** タブ切り替え時に戻るとエラーになる場合があったのを修正 ([c06f920](https://github.com/mitsugogo/azki-song-db/commit/c06f9205f34021e27554a9ff4f79b00d0813e02f))
* **disco:** 最終行の要素の詳細が表示されないバグを修正 ([2d7014f](https://github.com/mitsugogo/azki-song-db/commit/2d7014fc881d7546080aaffa2e0d33fbac0b9723))
* **main:** ソロライブモードの時は初回ロード時にCreating worldから始める ([06de502](https://github.com/mitsugogo/azki-song-db/commit/06de5023c35bba1055bf086d1b29faec422d36ed))

### [1.11.2](https://github.com/mitsugogo/azki-song-db/compare/v1.11.1...v1.11.2) (2025-09-14)

### [1.11.1](https://github.com/mitsugogo/azki-song-db/compare/v1.11.0...v1.11.1) (2025-09-14)


### Bug Fixes

* **main:** 備考欄で日本語URLを解釈できなかったのを修正 ([ba409ca](https://github.com/mitsugogo/azki-song-db/commit/ba409ca4591a859819fe15c3289e107487a466e7))

## [1.11.0](https://github.com/mitsugogo/azki-song-db/compare/v1.10.3...v1.11.0) (2025-09-14)


### Features

* **main:** ソロライブ予習モード ([3d15b18](https://github.com/mitsugogo/azki-song-db/commit/3d15b18ea153232c9958da79d1bc76ebbd95c74f))

### [1.10.3](https://github.com/mitsugogo/azki-song-db/compare/v1.10.2...v1.10.3) (2025-09-14)

### [1.10.2](https://github.com/mitsugogo/azki-song-db/compare/v1.10.1...v1.10.2) (2025-09-13)


### Bug Fixes

* **data:** Safariでの表示崩れを修正 ([c042976](https://github.com/mitsugogo/azki-song-db/commit/c042976153215db1cf6a1deccba0fadf692e1038))

### [1.10.1](https://github.com/mitsugogo/azki-song-db/compare/v1.10.0...v1.10.1) (2025-09-13)


### Bug Fixes

* **disco:** ホバー時のアルバム発売日が誤っている場合があるのを修正 ([0e56dbf](https://github.com/mitsugogo/azki-song-db/commit/0e56dbf56b0c4ade3e7926772494a54e9e0e5444))

## [1.10.0](https://github.com/mitsugogo/azki-song-db/compare/v1.9.0...v1.10.0) (2025-09-13)


### Features

* **stat:**  動画のセトリを表示する機能を追加 fixed [#122](https://github.com/mitsugogo/azki-song-db/issues/122) ([27765f5](https://github.com/mitsugogo/azki-song-db/commit/27765f57aec0ab9eb4099c1ed2d535be2c9674e9))
* **stat:** アルバムや動画の詳細を表示する機能を追加 ([60c220c](https://github.com/mitsugogo/azki-song-db/commit/60c220c7a199b6eef8a5c2c6c8cc2e551ca5331d))

## [1.9.0](https://github.com/mitsugogo/azki-song-db/compare/v1.8.2...v1.9.0) (2025-09-12)


### Features

* **stat:** オリ曲とカバー曲の再生数表示 ([9069c99](https://github.com/mitsugogo/azki-song-db/commit/9069c9999cd2fceeec62218565139a2236d3c904))


### Bug Fixes

* **data:** 全収録データページの軽量化 ([ef6f974](https://github.com/mitsugogo/azki-song-db/commit/ef6f974447400c51e4150857823ff21ecfeb768a))
* **stat:** 同一曲を別の方とカバーしたときに同一動画扱いされていたのを修正 ([1959315](https://github.com/mitsugogo/azki-song-db/commit/1959315f9d61027cd05e8a2861676472bc87e030))

### [1.8.2](https://github.com/mitsugogo/azki-song-db/compare/v1.8.1...v1.8.2) (2025-09-11)


### Bug Fixes

* **data:** ダークモード時の色がやばいので削除 ([425c745](https://github.com/mitsugogo/azki-song-db/commit/425c7454a4aed3616585158433a776c5e737e951))

### [1.8.1](https://github.com/mitsugogo/azki-song-db/compare/v1.8.0...v1.8.1) (2025-09-11)


### Bug Fixes

* シェアボタン修正 ([69fa0d6](https://github.com/mitsugogo/azki-song-db/commit/69fa0d6442b4bf7796e52cc2d63594dbbaf8e95e))

## [1.8.0](https://github.com/mitsugogo/azki-song-db/compare/v1.7.2...v1.8.0) (2025-09-11)


### Features

* **data:** 全データ公開 ([b911ef9](https://github.com/mitsugogo/azki-song-db/commit/b911ef99b24ec63494d86fcd637a66f6bc7b1a9a))


### Bug Fixes

* **main:** shortsに対応 [#121](https://github.com/mitsugogo/azki-song-db/issues/121) ([4e63f45](https://github.com/mitsugogo/azki-song-db/commit/4e63f45c3c1a1a8b445375f8fb1f8d315dd03375))

### [1.7.2](https://github.com/mitsugogo/azki-song-db/compare/v1.7.1...v1.7.2) (2025-09-10)


### Bug Fixes

* **main:** 曲名部分がスクロールしない場合があったのを修正 fixed [#119](https://github.com/mitsugogo/azki-song-db/issues/119) ([9624156](https://github.com/mitsugogo/azki-song-db/commit/96241568ad1621f0489378d43f772d5690f98d5b))

### [1.7.1](https://github.com/mitsugogo/azki-song-db/compare/v1.7.0...v1.7.1) (2025-09-09)

## [1.7.0](https://github.com/mitsugogo/azki-song-db/compare/v1.6.0...v1.7.0) (2025-09-07)


### Features

* セトリネタバレ防止機能 ([db59e33](https://github.com/mitsugogo/azki-song-db/commit/db59e33a20af3526fe53384c8f50243d898f75e3))

## [1.6.0](https://github.com/mitsugogo/azki-song-db/compare/v1.5.0...v1.6.0) (2025-09-03)


### Features

* OGP画像の曲名と動画名の表示対応 ([9a0c775](https://github.com/mitsugogo/azki-song-db/commit/9a0c7750d792a4102c5236666ef1f60c0ab26c82))

## [1.5.0](https://github.com/mitsugogo/azki-song-db/compare/v1.4.0...v1.5.0) (2025-09-02)


### Features

* こっそり収録データ一覧ページを追加 ([597e9ae](https://github.com/mitsugogo/azki-song-db/commit/597e9aec658e22e81e7a4a7c4358c64ad53bbdf8))

## [1.4.0](https://github.com/mitsugogo/azki-song-db/compare/v1.3.0...v1.4.0) (2025-09-01)


### Features

* discographyページを追加 ([dc55899](https://github.com/mitsugogo/azki-song-db/commit/dc558990c8180527899739b2fedf732f1b1b0c0e))


### Bug Fixes

* **discography:** ディスコグラフィページのリデザイン ([3cc655e](https://github.com/mitsugogo/azki-song-db/commit/3cc655e9c2652c17ac1a386a000000e2c378849f))
* **main:** ページ遷移で特定の楽曲が増殖するバグを修正 (fixed [#101](https://github.com/mitsugogo/azki-song-db/issues/101)) ([0d02491](https://github.com/mitsugogo/azki-song-db/commit/0d024913393b745b70eb03fbe666ba016c15eba4))
* **main:** ページ遷移で特定の楽曲が増殖するバグを修正 (fixed [#101](https://github.com/mitsugogo/azki-song-db/issues/101)) ([9b74b61](https://github.com/mitsugogo/azki-song-db/commit/9b74b613e7574e0fa61be7e930e3b81a55b8ef76))
* **main:** 検索時にヒットした楽曲が表示されないことがあったのを修正 ([610e335](https://github.com/mitsugogo/azki-song-db/commit/610e335ba911f2598fa0fdea434d58495c30a6b7))
* **main:** 高解像度モニタでも画面いっぱいに表示するように ([11758f7](https://github.com/mitsugogo/azki-song-db/commit/11758f7fadb8a4e5795eb9ceae7a211c3bb40f38))
* **stats:** データの持ち方の変更に伴う条件変更 ([c9d0b25](https://github.com/mitsugogo/azki-song-db/commit/c9d0b25527cea2b11a93dae1ceeadeee1b57aaa0))
* **stats:** デフォルトをアルバム毎の表示に ([736d0d5](https://github.com/mitsugogo/azki-song-db/commit/736d0d5178c5c9e9624cb169c6a0d099f15758fb))
* データの持ち方調整によるソート順を修正 ([02a1e7d](https://github.com/mitsugogo/azki-song-db/commit/02a1e7ded64f91bc72090ac756dcf9cf02cb4dda))

## [1.3.0](https://github.com/mitsugogo/azki-song-db/compare/v1.2.0...v1.3.0) (2025-08-31)


### Features

* **stats:** タブ切り替えでURLが変わるように ([faedf5d](https://github.com/mitsugogo/azki-song-db/commit/faedf5d2574adcb3d372ddc39d6d2a4048d1d7c5))


### Bug Fixes

* **statistics:** Discographyに一部のオリ曲が出ないバグを修正 ([5c1375b](https://github.com/mitsugogo/azki-song-db/commit/5c1375b9e465b6e3dfec01a5791a74195e894bc4))
* 統計情報のタイトルタグ調整 ([c9faa95](https://github.com/mitsugogo/azki-song-db/commit/c9faa950be2ae1de266193e01815f3698607bce2))

## [1.2.0](https://github.com/mitsugogo/azki-song-db/compare/v1.1.0...v1.2.0) (2025-08-30)


### Features

* **statistics:** カバー曲リストを追加 ([901d173](https://github.com/mitsugogo/azki-song-db/commit/901d1734cff233741870687414c50d3992e01dfd))

## [1.1.0](https://github.com/mitsugogo/azki-song-db/compare/v1.0.2...v1.1.0) (2025-08-30)


### Features

* **statistics:** Discographyを追加 ([62ed3ee](https://github.com/mitsugogo/azki-song-db/commit/62ed3eeacbea2b2f98f558104218a8a207a1b2fc))

### [1.0.2](https://github.com/mitsugogo/azki-song-db/compare/v1.0.1...v1.0.2) (2025-08-30)


### Bug Fixes

* iOSなどでinputフォーカス時にズームしないように ([5a8c1c0](https://github.com/mitsugogo/azki-song-db/commit/5a8c1c0e9f625b0e9f4310ae17cea7ed605a375c))

### [1.0.1](https://github.com/mitsugogo/azki-song-db/compare/v1.0.0...v1.0.1) (2025-08-30)


### Bug Fixes

* **about:** このサイトについての文言調整 ([096ced5](https://github.com/mitsugogo/azki-song-db/commit/096ced53c54df5b93139859b31ce645b7ca0c592))
* **statistics:** デフォルトソートを明示するように ([1da2801](https://github.com/mitsugogo/azki-song-db/commit/1da2801cacb872ececa521b2347fd389942bd2b2))
* **statistics:** 最新動画が最新のものじゃないバグを修正 ([eed7a86](https://github.com/mitsugogo/azki-song-db/commit/eed7a86b78f4ece78b0054c652aa1bf384203021))

## [1.0.0](https://github.com/mitsugogo/azki-song-db/compare/v0.2.0...v1.0.0) (2025-08-29)

## [0.2.0](https://github.com/mitsugogo/azki-song-db/compare/v0.1.12...v0.2.0) (2025-08-29)


### ⚠ BREAKING CHANGES

* 正式リリース

### Features

* 正式リリース ([582d065](https://github.com/mitsugogo/azki-song-db/commit/582d065908ae16a929d1c7cdd83be002b1cb2ffe))


### Bug Fixes

* コメント微調整 ([a57f517](https://github.com/mitsugogo/azki-song-db/commit/a57f517b7fa689fa91180676a4c64890b5f5875f))

### [0.1.12](https://github.com/mitsugogo/azki-song-db/compare/v0.1.11...v0.1.12) (2025-08-29)


### Features

* **vercel-tools:** add vercel tools ([257632e](https://github.com/mitsugogo/azki-song-db/commit/257632edf7386d88b9f7b715798ae54e8d30a263))


### Bug Fixes

* **statistics:** レイアウト崩れ調整 ([490d958](https://github.com/mitsugogo/azki-song-db/commit/490d958a049e857ce37cd8b66c5faa3472006bac))
* 統計情報で一部のリンクが無くなっていたのを修正 ([d8ef87a](https://github.com/mitsugogo/azki-song-db/commit/d8ef87a644af415b77d65059861a2c9f888adae9))

### [0.1.11](https://github.com/mitsugogo/azki-song-db/compare/v0.1.10...v0.1.11) (2025-08-28)


### Bug Fixes

* 入力が重いのを調整 ([7d1889e](https://github.com/mitsugogo/azki-song-db/commit/7d1889e7259950f69bdc926a9a53c25a9314e61b))
* 検索ワードが機能しない場合があったのを修正 ([624ac43](https://github.com/mitsugogo/azki-song-db/commit/624ac43e919066a56a9872ca0014099f4d7158c8))

### [0.1.10](https://github.com/mitsugogo/azki-song-db/compare/v0.1.9...v0.1.10) (2025-08-28)


### Features

* 「収録動画一覧」を追加 ([4d28d6f](https://github.com/mitsugogo/azki-song-db/commit/4d28d6f516d04263420d16771f7d7f395886aae7))

### [0.1.9](https://github.com/mitsugogo/azki-song-db/compare/v0.1.8...v0.1.9) (2025-08-26)


### Features

* 統計情報のtableで検索・ソートが出来るように ([b316b68](https://github.com/mitsugogo/azki-song-db/commit/b316b68a701d1e30c5fdb2ac9f9186c47d697fd1))

### [0.1.8](https://github.com/mitsugogo/azki-song-db/compare/v0.1.7...v0.1.8) (2025-08-25)


### Bug Fixes

* 再生開始した動画から2曲目に行くと開始曲に戻れないバグを修正 [#83](https://github.com/mitsugogo/azki-song-db/issues/83) ([71ac0b8](https://github.com/mitsugogo/azki-song-db/commit/71ac0b8bc053a2a97d503fd3c8fe850a8fa87d26))

### [0.1.7](https://github.com/mitsugogo/azki-song-db/compare/v0.1.6...v0.1.7) (2025-08-24)


### Bug Fixes

* カラーテーマ "system" が保存されないバグを修正 ([cd0945e](https://github.com/mitsugogo/azki-song-db/commit/cd0945e5cff9325cbf1ac4b94a7dd74d939867d6))
* ロード時に前後の曲がセットされてない不具合を修正 ([3c6a88d](https://github.com/mitsugogo/azki-song-db/commit/3c6a88d49082daf6c97f8f587c58f11ad77214ea))

### [0.1.6](https://github.com/mitsugogo/azki-song-db/compare/v0.1.5...v0.1.6) (2025-08-24)


### Features

* PWA対応 ([b1232a3](https://github.com/mitsugogo/azki-song-db/commit/b1232a31a8e4b61ccbd52f80ef84105d0cbb2ae6))

### [0.1.5](https://github.com/mitsugogo/azki-song-db/compare/v0.1.4...v0.1.5) (2025-08-23)


### Bug Fixes

* 曲リストをどのレイアウトでも切りの良いタイル数に変更 ([1d4864f](https://github.com/mitsugogo/azki-song-db/commit/1d4864f40cd2894af3966d4b798cd21639cfbd1e))

### [0.1.4](https://github.com/mitsugogo/azki-song-db/compare/v0.1.3...v0.1.4) (2025-08-23)

### 0.1.3 (2025-08-23)


### Features

* OGPに検索クエリ反映 ([9b60078](https://github.com/mitsugogo/azki-song-db/commit/9b60078f0e7e4959d9dd4fbcd5c186b5a3099b27))
* OS連動のダークモードボタンを追加 ([0c1bb23](https://github.com/mitsugogo/azki-song-db/commit/0c1bb23a9c4fe727c42a91257a81238f73cc3c56))
* マイルストーンタブを追加 ([d61c470](https://github.com/mitsugogo/azki-song-db/commit/d61c47005a5f5478aaa3889f0bb79809905436a8))
* マイルストーンに対応 ([cf9ff58](https://github.com/mitsugogo/azki-song-db/commit/cf9ff58242ee32a6fd48b4a09e4b84df35929a6f))
* マイルストーンバッジをclickで検索可能に ([6a065d5](https://github.com/mitsugogo/azki-song-db/commit/6a065d558f08c0f392f54afc481d052e4f6028c9))
* モバイル時のレイアウトを見直し ([15d276c](https://github.com/mitsugogo/azki-song-db/commit/15d276c25b384437d9b3e843326363685fcd7e9c))
* 検索のタグ化 ([37532df](https://github.com/mitsugogo/azki-song-db/commit/37532df881dc15f63f9814ffa5c6238de30d6643))
* 現在の歌枠に残る機能 ([f15684a](https://github.com/mitsugogo/azki-song-db/commit/f15684a8bd2a62dac638367c97d462e99ad592fc))
* 統計情報の実装、伴ったレイアウト見直し ([6dacdf2](https://github.com/mitsugogo/azki-song-db/commit/6dacdf2ab4546ad15d199f9dda23e65a1c4677c3))
* 高度な検索にマイルストーンを追加 ([e6759b1](https://github.com/mitsugogo/azki-song-db/commit/e6759b17f71895ca8802426d0f1063ca4b1ecf29))
* 高度な検索機能 ([ff8ee2a](https://github.com/mitsugogo/azki-song-db/commit/ff8ee2a108617e7eae7f1dca52e6ac7b1502e69e))


### Bug Fixes

* 「オリ曲」の歌唱数の算出を調整 ([ea7af17](https://github.com/mitsugogo/azki-song-db/commit/ea7af17cd39aeb3684b8a0b66d669307bac57709))
* 50件→200件 ([194f06b](https://github.com/mitsugogo/azki-song-db/commit/194f06b1e48e7ea997fc0e4300a7526d489b04f1))
* add key ([f907650](https://github.com/mitsugogo/azki-song-db/commit/f907650eeaaa3e1cde6fefdf2b97ed4769823c6c))
* Analytics系をlayoutに配置 ([0289ae7](https://github.com/mitsugogo/azki-song-db/commit/0289ae7af796aaabb46e567a091968bd7e0ce1c7))
* autocompleteエリアの高さ調整 ([fe3e4b0](https://github.com/mitsugogo/azki-song-db/commit/fe3e4b060de56d812a40ae5321cc066ae14c2444))
* Autocomplete改善 ([b21ad4e](https://github.com/mitsugogo/azki-song-db/commit/b21ad4ed51e4c983cb9ad229779e8b9d95b54b98))
* comment ([24a4de0](https://github.com/mitsugogo/azki-song-db/commit/24a4de0aa942215d8f1de4993b2f44e3ef4d6165))
* darkモードでボタン影削除 ([cd8ee50](https://github.com/mitsugogo/azki-song-db/commit/cd8ee50d8923acdf4cea0b37f91156bd94ebd1f2))
* darkモード切り替えボタンのhover調整 ([e0e5c82](https://github.com/mitsugogo/azki-song-db/commit/e0e5c82770c4cbde2e639280e2e483f08a898803))
* deprecated対応 ([ba14ac0](https://github.com/mitsugogo/azki-song-db/commit/ba14ac0311ae4f9e1878e51b86c2eef22b3f7d4b))
* ESlint ([faea2fd](https://github.com/mitsugogo/azki-song-db/commit/faea2fda92296acb054ebfaed4825e8985872494))
* ESlint ([9bb6733](https://github.com/mitsugogo/azki-song-db/commit/9bb6733771856dd284b9615fa25a4fba101d667c))
* ESlint ([a1d01b4](https://github.com/mitsugogo/azki-song-db/commit/a1d01b4c5974b82ece9b1cdc328d657cded5a216))
* ESlint ([1be1fdc](https://github.com/mitsugogo/azki-song-db/commit/1be1fdc42ff5949f15b909ca3a4254a7e0f77972))
* ESlint ([cdc1cb0](https://github.com/mitsugogo/azki-song-db/commit/cdc1cb0a02f7a795a4e6d03b4532e1c03d86d862))
* index位置バグ修正 ([36be834](https://github.com/mitsugogo/azki-song-db/commit/36be834f4062ad1b9eb672c74ef05cf1ac6f99d4))
* iOSでの表示くずれ対応 ([bbe85b9](https://github.com/mitsugogo/azki-song-db/commit/bbe85b9541b68f32061c4e7ad8669f5c2a69804c))
* mdサイズ時の高さ調整 ([e51f787](https://github.com/mitsugogo/azki-song-db/commit/e51f787a5a1743512222209f394e5436bcafe28f))
* md時にレイアウトが厳しくなるのを修正 ([71b543c](https://github.com/mitsugogo/azki-song-db/commit/71b543c0b97ae34d115148563c8d1b1a98dedb19))
* og ([f70d99f](https://github.com/mitsugogo/azki-song-db/commit/f70d99ffae12a0c3fb1eff620fb7f479f265676d))
* OGP処理修正 ([f21c17b](https://github.com/mitsugogo/azki-song-db/commit/f21c17b7902b66e79db4a73046c3f71f63221b96))
* og修正 ([c05bb54](https://github.com/mitsugogo/azki-song-db/commit/c05bb5411866bd99ee4dd8651661a58768ecf677))
* OSのテーマに追従するモード ([347a8a8](https://github.com/mitsugogo/azki-song-db/commit/347a8a810321b99f9bd9158923de87cbea5f6468))
* q=検索ワードのアクセスが喪失するのを修正 ([6207927](https://github.com/mitsugogo/azki-song-db/commit/6207927b43e14d448625dfc0617adaf0f83dbe9f))
* reformat ([c54b8cd](https://github.com/mitsugogo/azki-song-db/commit/c54b8cdc6afd5f28b4be77d91ccd82384e823dc5))
* tabに指定できる文字列の厳格化 ([135d164](https://github.com/mitsugogo/azki-song-db/commit/135d1644c1f4307aeadcdced4a45b1454a618c5a))
* tailwind CSS v4準拠 ([9f52fc7](https://github.com/mitsugogo/azki-song-db/commit/9f52fc775a84ea435ebfa5b4268571668d6dd409))
* timerのクリア処理を調整 ([c5ad3b9](https://github.com/mitsugogo/azki-song-db/commit/c5ad3b9c3cb9b5b4f9d9c68d905d22bd5b81c141))
* tooltipがうまく出ないので削除 ([f777f68](https://github.com/mitsugogo/azki-song-db/commit/f777f687842691d2568f3a1ff3dcfd1fcff828ae))
* URLのタブ番号が保持されないバグを修正 ([f272989](https://github.com/mitsugogo/azki-song-db/commit/f27298926694dfcf8ba714b6f40a4582047c64cc))
* vercelの上限対策 ([8670012](https://github.com/mitsugogo/azki-song-db/commit/8670012be42f0bb267e899466f98b8c5633cfb11))
* workflow ([c3b7324](https://github.com/mitsugogo/azki-song-db/commit/c3b732458319c5f66966d8df11efa46e3b31c6ae))
* workflow ([71d2f8d](https://github.com/mitsugogo/azki-song-db/commit/71d2f8d8d8372557982d85638911a2fb2d477134))
* workflow ([66b69b8](https://github.com/mitsugogo/azki-song-db/commit/66b69b89b87ccee7cde6cb0041c54f3fff84cfa6))
* workflow権限追加忘れ ([781465a](https://github.com/mitsugogo/azki-song-db/commit/781465ac7a704b8eb9767959a9d505f2e26d5dea))
* workflow置き場所間違えてた... ([1982d2d](https://github.com/mitsugogo/azki-song-db/commit/1982d2d21a28db3125f235366c592741d89eb8fc))
* workflow調整 ([2eec005](https://github.com/mitsugogo/azki-song-db/commit/2eec0053ff82d8489b099c2c290e8e6c0f2ae8c1))
* YouTubeのID仕様によるURL判定調整 ([3f5c95b](https://github.com/mitsugogo/azki-song-db/commit/3f5c95bfe3b2d80d3fb2e0c444305ee85a490582))
* YouTubeのサムネイル画像読み込みエラー判定を調整 ([fb5a555](https://github.com/mitsugogo/azki-song-db/commit/fb5a555fab6cd0301bb3e355b95a35ce945478e8))
* エラーハンドル調整 ([3f3644c](https://github.com/mitsugogo/azki-song-db/commit/3f3644c47c1ef5c8bb3668f76a9401f3f102a980))
* サムネイル表示によるスクロール位置ズレ調整 ([82d5d2e](https://github.com/mitsugogo/azki-song-db/commit/82d5d2efc8ec7b25ac9422a3758d2d5e6f5a3d56))
* スクロール処理調整 ([1b8c1d4](https://github.com/mitsugogo/azki-song-db/commit/1b8c1d45347a5c29f085473a56c2d8df0be93455))
* スマホでは縦領域が厳しいのでフッターを削除 ([f754375](https://github.com/mitsugogo/azki-song-db/commit/f7543759998c658847adfc3b87250eb75c45dabb))
* スマホで上下にスクロールするバグを調整してみた ([335b87f](https://github.com/mitsugogo/azki-song-db/commit/335b87fcf26a3fa104a363076cba5a422f6c4e65))
* スライスするときに何故かページ番号いれてた… ([07f4b2e](https://github.com/mitsugogo/azki-song-db/commit/07f4b2eac5d88d393ad7081732d4c1a13a997167))
* ダークモードで曲詳細のどのbadgeが活性かわからないのを修正 ([9d3abbb](https://github.com/mitsugogo/azki-song-db/commit/9d3abbb72e9528b3ba20fd6787d96e92ce9c2c32))
* ダークモードの背景を1段階暗くした ([060002f](https://github.com/mitsugogo/azki-song-db/commit/060002fcb97e30c3e44ef3b4ee2d2746cf511c67))
* タイムスタンプが1つのみの場合は非表示 ([86487d2](https://github.com/mitsugogo/azki-song-db/commit/86487d2781968d34a3e9280802f3ce93033682c5))
* タイムスタンプを展開式に ([e4fe0b0](https://github.com/mitsugogo/azki-song-db/commit/e4fe0b0f7d1940c43bdb37eee97bea222ad7f237))
* テーマのトグルボタンのエラー修正 ([0451e4b](https://github.com/mitsugogo/azki-song-db/commit/0451e4b6c3d9ab06c0c94dd718d781b597b65c42))
* ページャーバグ修正 ([0c04fe1](https://github.com/mitsugogo/azki-song-db/commit/0c04fe1e816430c62eaebd73a23713adc8cb9c4d))
* ページャーを入れたことでスクロールが出来なくなったのを修正 ([f60d1fb](https://github.com/mitsugogo/azki-song-db/commit/f60d1fb5a610338b464597cbae88188da20199ad))
* ページ番号からのindex計算ミス修正 ([e892690](https://github.com/mitsugogo/azki-song-db/commit/e89269065445170c60b856cd3484268e1feeaa63))
* ボタンの角丸調整 ([36f5fa9](https://github.com/mitsugogo/azki-song-db/commit/36f5fa9d87d9d3a2bcc131cdaeea76770cf312e8))
* マイルストーンバッジ ([b2746e0](https://github.com/mitsugogo/azki-song-db/commit/b2746e069a5be0411fb5d672a880dd8d03e04659))
* モバイルメニュー調整 ([5ff3601](https://github.com/mitsugogo/azki-song-db/commit/5ff36013e5c6e2d251a80a3d2aaa931017aaaaee))
* レイアウト微調整 ([e0d0e67](https://github.com/mitsugogo/azki-song-db/commit/e0d0e67faba544b04402a7888507bdd5a45a04c7))
* レイアウト微調整 ([e49ec49](https://github.com/mitsugogo/azki-song-db/commit/e49ec496bcb097a8d950947ef45034b5c97a1495))
* レイアウト微調整 ([7a8f113](https://github.com/mitsugogo/azki-song-db/commit/7a8f11363037649c338ec95b8ebc16d45968a995))
* レイアウト微調整 ([ea037f9](https://github.com/mitsugogo/azki-song-db/commit/ea037f94774122845e50af52e4482cc927a113a2))
* レイアウト調整 ([494db07](https://github.com/mitsugogo/azki-song-db/commit/494db07893137a9930ce8d51a15c697ee210d3f1))
* 一つの動画で同じ曲を歌唱した場合にハイライトがおかしくなるのを修正 ([b41b440](https://github.com/mitsugogo/azki-song-db/commit/b41b440cecc2aa01dffd84fb3c90ca1336961172))
* 不要なshadowを削除 ([c74f28b](https://github.com/mitsugogo/azki-song-db/commit/c74f28b38742767d3a37a4ba199e3385f11b99dd))
* 不要なリロード処理を削除(statsページから戻れなかった) ([4aa3596](https://github.com/mitsugogo/azki-song-db/commit/4aa3596a6fc9e252e356e47a09dd4b49111c1efd))
* 先頭/最終ボタン追加 ([7bea741](https://github.com/mitsugogo/azki-song-db/commit/7bea741853164b4e3b5ef20d8d1efada9fe4bb2f))
* 曲スイッチャーが変わらないバグを修正 ([30dc3a4](https://github.com/mitsugogo/azki-song-db/commit/30dc3a45bf18d77759121639463d81514555079d))
* 曲リストタイルのローディングspinnerを上下中央に ([56ae32b](https://github.com/mitsugogo/azki-song-db/commit/56ae32b44c5e17a8e2f444d52bb5e94ee6a109c8))
* 検索フォームのレンダリングコスト改善 ([bbd19a9](https://github.com/mitsugogo/azki-song-db/commit/bbd19a9b37ff7220d763ff33b66ce294d87af721))
* 画像は最適化しない ([6665197](https://github.com/mitsugogo/azki-song-db/commit/6665197dbbafe98c42c4e474a88d16b2fff1b9b6))
* 細かいレイアウト崩れ修正 ([e4ad225](https://github.com/mitsugogo/azki-song-db/commit/e4ad22503f00b63a70f25fdf00a96e50a44cb0ca))
* 統計情報のローディング時の崩れ修正 ([5368607](https://github.com/mitsugogo/azki-song-db/commit/5368607d414578f4a7475faecbc0c857cc8bb76d))
* 統計情報の崩れ修正 ([e089df1](https://github.com/mitsugogo/azki-song-db/commit/e089df15a5394a7bdff62499a4486343863e7c1e))
* 統計情報の調整 ([2c957f1](https://github.com/mitsugogo/azki-song-db/commit/2c957f19fe8fa73b17dedf655915cdc3e3761496))
* 統計情報ページのスクロールバー調整 ([f17b4b2](https://github.com/mitsugogo/azki-song-db/commit/f17b4b26119234ad446d23084d3481ab75f81b7c))
* 縦スクロールバーが出るのを修正 ([fb2cf47](https://github.com/mitsugogo/azki-song-db/commit/fb2cf475e21a8fd391fb9cac3b4614e08662e516))
* 色調整 ([b8338f6](https://github.com/mitsugogo/azki-song-db/commit/b8338f6a656c05cf9714939ea0d6ff630d64789f))
* 謝辞の文言調整 ([e6bb7fd](https://github.com/mitsugogo/azki-song-db/commit/e6bb7fd039a69351fe15546f1726df3e71e3d8d2))
* 重複イベント修正 ([2f95e76](https://github.com/mitsugogo/azki-song-db/commit/2f95e76c19d296d962b54ef06464c75b22214c13))
* 高解像度でのレイアウト崩れを調整 ([f4c3138](https://github.com/mitsugogo/azki-song-db/commit/f4c31384762568a12512a251eddda22cba48b9ac))

### 0.1.2 (2025-08-23)


### Features

* OGPに検索クエリ反映 ([9b60078](https://github.com/mitsugogo/azki-song-db/commit/9b60078f0e7e4959d9dd4fbcd5c186b5a3099b27))
* OS連動のダークモードボタンを追加 ([0c1bb23](https://github.com/mitsugogo/azki-song-db/commit/0c1bb23a9c4fe727c42a91257a81238f73cc3c56))
* マイルストーンタブを追加 ([d61c470](https://github.com/mitsugogo/azki-song-db/commit/d61c47005a5f5478aaa3889f0bb79809905436a8))
* マイルストーンに対応 ([cf9ff58](https://github.com/mitsugogo/azki-song-db/commit/cf9ff58242ee32a6fd48b4a09e4b84df35929a6f))
* マイルストーンバッジをclickで検索可能に ([6a065d5](https://github.com/mitsugogo/azki-song-db/commit/6a065d558f08c0f392f54afc481d052e4f6028c9))
* モバイル時のレイアウトを見直し ([15d276c](https://github.com/mitsugogo/azki-song-db/commit/15d276c25b384437d9b3e843326363685fcd7e9c))
* 検索のタグ化 ([37532df](https://github.com/mitsugogo/azki-song-db/commit/37532df881dc15f63f9814ffa5c6238de30d6643))
* 現在の歌枠に残る機能 ([f15684a](https://github.com/mitsugogo/azki-song-db/commit/f15684a8bd2a62dac638367c97d462e99ad592fc))
* 高度な検索にマイルストーンを追加 ([e6759b1](https://github.com/mitsugogo/azki-song-db/commit/e6759b17f71895ca8802426d0f1063ca4b1ecf29))
* 高度な検索機能 ([ff8ee2a](https://github.com/mitsugogo/azki-song-db/commit/ff8ee2a108617e7eae7f1dca52e6ac7b1502e69e))
* 統計情報の実装、伴ったレイアウト見直し ([6dacdf2](https://github.com/mitsugogo/azki-song-db/commit/6dacdf2ab4546ad15d199f9dda23e65a1c4677c3))


### Bug Fixes

* 「オリ曲」の歌唱数の算出を調整 ([ea7af17](https://github.com/mitsugogo/azki-song-db/commit/ea7af17cd39aeb3684b8a0b66d669307bac57709))
* 50件→200件 ([194f06b](https://github.com/mitsugogo/azki-song-db/commit/194f06b1e48e7ea997fc0e4300a7526d489b04f1))
* add key ([f907650](https://github.com/mitsugogo/azki-song-db/commit/f907650eeaaa3e1cde6fefdf2b97ed4769823c6c))
* Analytics系をlayoutに配置 ([0289ae7](https://github.com/mitsugogo/azki-song-db/commit/0289ae7af796aaabb46e567a091968bd7e0ce1c7))
* autocompleteエリアの高さ調整 ([fe3e4b0](https://github.com/mitsugogo/azki-song-db/commit/fe3e4b060de56d812a40ae5321cc066ae14c2444))
* Autocomplete改善 ([b21ad4e](https://github.com/mitsugogo/azki-song-db/commit/b21ad4ed51e4c983cb9ad229779e8b9d95b54b98))
* comment ([24a4de0](https://github.com/mitsugogo/azki-song-db/commit/24a4de0aa942215d8f1de4993b2f44e3ef4d6165))
* darkモードでボタン影削除 ([cd8ee50](https://github.com/mitsugogo/azki-song-db/commit/cd8ee50d8923acdf4cea0b37f91156bd94ebd1f2))
* darkモード切り替えボタンのhover調整 ([e0e5c82](https://github.com/mitsugogo/azki-song-db/commit/e0e5c82770c4cbde2e639280e2e483f08a898803))
* deprecated対応 ([ba14ac0](https://github.com/mitsugogo/azki-song-db/commit/ba14ac0311ae4f9e1878e51b86c2eef22b3f7d4b))
* ESlint ([faea2fd](https://github.com/mitsugogo/azki-song-db/commit/faea2fda92296acb054ebfaed4825e8985872494))
* ESlint ([9bb6733](https://github.com/mitsugogo/azki-song-db/commit/9bb6733771856dd284b9615fa25a4fba101d667c))
* ESlint ([a1d01b4](https://github.com/mitsugogo/azki-song-db/commit/a1d01b4c5974b82ece9b1cdc328d657cded5a216))
* ESlint ([1be1fdc](https://github.com/mitsugogo/azki-song-db/commit/1be1fdc42ff5949f15b909ca3a4254a7e0f77972))
* ESlint ([cdc1cb0](https://github.com/mitsugogo/azki-song-db/commit/cdc1cb0a02f7a795a4e6d03b4532e1c03d86d862))
* index位置バグ修正 ([36be834](https://github.com/mitsugogo/azki-song-db/commit/36be834f4062ad1b9eb672c74ef05cf1ac6f99d4))
* iOSでの表示くずれ対応 ([bbe85b9](https://github.com/mitsugogo/azki-song-db/commit/bbe85b9541b68f32061c4e7ad8669f5c2a69804c))
* mdサイズ時の高さ調整 ([e51f787](https://github.com/mitsugogo/azki-song-db/commit/e51f787a5a1743512222209f394e5436bcafe28f))
* md時にレイアウトが厳しくなるのを修正 ([71b543c](https://github.com/mitsugogo/azki-song-db/commit/71b543c0b97ae34d115148563c8d1b1a98dedb19))
* og ([f70d99f](https://github.com/mitsugogo/azki-song-db/commit/f70d99ffae12a0c3fb1eff620fb7f479f265676d))
* OGP処理修正 ([f21c17b](https://github.com/mitsugogo/azki-song-db/commit/f21c17b7902b66e79db4a73046c3f71f63221b96))
* og修正 ([c05bb54](https://github.com/mitsugogo/azki-song-db/commit/c05bb5411866bd99ee4dd8651661a58768ecf677))
* OSのテーマに追従するモード ([347a8a8](https://github.com/mitsugogo/azki-song-db/commit/347a8a810321b99f9bd9158923de87cbea5f6468))
* q=検索ワードのアクセスが喪失するのを修正 ([6207927](https://github.com/mitsugogo/azki-song-db/commit/6207927b43e14d448625dfc0617adaf0f83dbe9f))
* reformat ([c54b8cd](https://github.com/mitsugogo/azki-song-db/commit/c54b8cdc6afd5f28b4be77d91ccd82384e823dc5))
* tabに指定できる文字列の厳格化 ([135d164](https://github.com/mitsugogo/azki-song-db/commit/135d1644c1f4307aeadcdced4a45b1454a618c5a))
* tailwind CSS v4準拠 ([9f52fc7](https://github.com/mitsugogo/azki-song-db/commit/9f52fc775a84ea435ebfa5b4268571668d6dd409))
* timerのクリア処理を調整 ([c5ad3b9](https://github.com/mitsugogo/azki-song-db/commit/c5ad3b9c3cb9b5b4f9d9c68d905d22bd5b81c141))
* tooltipがうまく出ないので削除 ([f777f68](https://github.com/mitsugogo/azki-song-db/commit/f777f687842691d2568f3a1ff3dcfd1fcff828ae))
* URLのタブ番号が保持されないバグを修正 ([f272989](https://github.com/mitsugogo/azki-song-db/commit/f27298926694dfcf8ba714b6f40a4582047c64cc))
* vercelの上限対策 ([8670012](https://github.com/mitsugogo/azki-song-db/commit/8670012be42f0bb267e899466f98b8c5633cfb11))
* workflow ([66b69b8](https://github.com/mitsugogo/azki-song-db/commit/66b69b89b87ccee7cde6cb0041c54f3fff84cfa6))
* workflow権限追加忘れ ([781465a](https://github.com/mitsugogo/azki-song-db/commit/781465ac7a704b8eb9767959a9d505f2e26d5dea))
* workflow置き場所間違えてた... ([1982d2d](https://github.com/mitsugogo/azki-song-db/commit/1982d2d21a28db3125f235366c592741d89eb8fc))
* workflow調整 ([2eec005](https://github.com/mitsugogo/azki-song-db/commit/2eec0053ff82d8489b099c2c290e8e6c0f2ae8c1))
* YouTubeのID仕様によるURL判定調整 ([3f5c95b](https://github.com/mitsugogo/azki-song-db/commit/3f5c95bfe3b2d80d3fb2e0c444305ee85a490582))
* YouTubeのサムネイル画像読み込みエラー判定を調整 ([fb5a555](https://github.com/mitsugogo/azki-song-db/commit/fb5a555fab6cd0301bb3e355b95a35ce945478e8))
* エラーハンドル調整 ([3f3644c](https://github.com/mitsugogo/azki-song-db/commit/3f3644c47c1ef5c8bb3668f76a9401f3f102a980))
* サムネイル表示によるスクロール位置ズレ調整 ([82d5d2e](https://github.com/mitsugogo/azki-song-db/commit/82d5d2efc8ec7b25ac9422a3758d2d5e6f5a3d56))
* スクロール処理調整 ([1b8c1d4](https://github.com/mitsugogo/azki-song-db/commit/1b8c1d45347a5c29f085473a56c2d8df0be93455))
* スマホでは縦領域が厳しいのでフッターを削除 ([f754375](https://github.com/mitsugogo/azki-song-db/commit/f7543759998c658847adfc3b87250eb75c45dabb))
* スマホで上下にスクロールするバグを調整してみた ([335b87f](https://github.com/mitsugogo/azki-song-db/commit/335b87fcf26a3fa104a363076cba5a422f6c4e65))
* スライスするときに何故かページ番号いれてた… ([07f4b2e](https://github.com/mitsugogo/azki-song-db/commit/07f4b2eac5d88d393ad7081732d4c1a13a997167))
* ダークモードで曲詳細のどのbadgeが活性かわからないのを修正 ([9d3abbb](https://github.com/mitsugogo/azki-song-db/commit/9d3abbb72e9528b3ba20fd6787d96e92ce9c2c32))
* ダークモードの背景を1段階暗くした ([060002f](https://github.com/mitsugogo/azki-song-db/commit/060002fcb97e30c3e44ef3b4ee2d2746cf511c67))
* タイムスタンプが1つのみの場合は非表示 ([86487d2](https://github.com/mitsugogo/azki-song-db/commit/86487d2781968d34a3e9280802f3ce93033682c5))
* タイムスタンプを展開式に ([e4fe0b0](https://github.com/mitsugogo/azki-song-db/commit/e4fe0b0f7d1940c43bdb37eee97bea222ad7f237))
* テーマのトグルボタンのエラー修正 ([0451e4b](https://github.com/mitsugogo/azki-song-db/commit/0451e4b6c3d9ab06c0c94dd718d781b597b65c42))
* ページャーバグ修正 ([0c04fe1](https://github.com/mitsugogo/azki-song-db/commit/0c04fe1e816430c62eaebd73a23713adc8cb9c4d))
* ページャーを入れたことでスクロールが出来なくなったのを修正 ([f60d1fb](https://github.com/mitsugogo/azki-song-db/commit/f60d1fb5a610338b464597cbae88188da20199ad))
* ページ番号からのindex計算ミス修正 ([e892690](https://github.com/mitsugogo/azki-song-db/commit/e89269065445170c60b856cd3484268e1feeaa63))
* ボタンの角丸調整 ([36f5fa9](https://github.com/mitsugogo/azki-song-db/commit/36f5fa9d87d9d3a2bcc131cdaeea76770cf312e8))
* マイルストーンバッジ ([b2746e0](https://github.com/mitsugogo/azki-song-db/commit/b2746e069a5be0411fb5d672a880dd8d03e04659))
* モバイルメニュー調整 ([5ff3601](https://github.com/mitsugogo/azki-song-db/commit/5ff36013e5c6e2d251a80a3d2aaa931017aaaaee))
* レイアウト調整 ([494db07](https://github.com/mitsugogo/azki-song-db/commit/494db07893137a9930ce8d51a15c697ee210d3f1))
* レイアウト微調整 ([e0d0e67](https://github.com/mitsugogo/azki-song-db/commit/e0d0e67faba544b04402a7888507bdd5a45a04c7))
* レイアウト微調整 ([e49ec49](https://github.com/mitsugogo/azki-song-db/commit/e49ec496bcb097a8d950947ef45034b5c97a1495))
* レイアウト微調整 ([7a8f113](https://github.com/mitsugogo/azki-song-db/commit/7a8f11363037649c338ec95b8ebc16d45968a995))
* レイアウト微調整 ([ea037f9](https://github.com/mitsugogo/azki-song-db/commit/ea037f94774122845e50af52e4482cc927a113a2))
* 一つの動画で同じ曲を歌唱した場合にハイライトがおかしくなるのを修正 ([b41b440](https://github.com/mitsugogo/azki-song-db/commit/b41b440cecc2aa01dffd84fb3c90ca1336961172))
* 画像は最適化しない ([6665197](https://github.com/mitsugogo/azki-song-db/commit/6665197dbbafe98c42c4e474a88d16b2fff1b9b6))
* 曲スイッチャーが変わらないバグを修正 ([30dc3a4](https://github.com/mitsugogo/azki-song-db/commit/30dc3a45bf18d77759121639463d81514555079d))
* 曲リストタイルのローディングspinnerを上下中央に ([56ae32b](https://github.com/mitsugogo/azki-song-db/commit/56ae32b44c5e17a8e2f444d52bb5e94ee6a109c8))
* 検索フォームのレンダリングコスト改善 ([bbd19a9](https://github.com/mitsugogo/azki-song-db/commit/bbd19a9b37ff7220d763ff33b66ce294d87af721))
* 高解像度でのレイアウト崩れを調整 ([f4c3138](https://github.com/mitsugogo/azki-song-db/commit/f4c31384762568a12512a251eddda22cba48b9ac))
* 細かいレイアウト崩れ修正 ([e4ad225](https://github.com/mitsugogo/azki-song-db/commit/e4ad22503f00b63a70f25fdf00a96e50a44cb0ca))
* 謝辞の文言調整 ([e6bb7fd](https://github.com/mitsugogo/azki-song-db/commit/e6bb7fd039a69351fe15546f1726df3e71e3d8d2))
* 縦スクロールバーが出るのを修正 ([fb2cf47](https://github.com/mitsugogo/azki-song-db/commit/fb2cf475e21a8fd391fb9cac3b4614e08662e516))
* 重複イベント修正 ([2f95e76](https://github.com/mitsugogo/azki-song-db/commit/2f95e76c19d296d962b54ef06464c75b22214c13))
* 色調整 ([b8338f6](https://github.com/mitsugogo/azki-song-db/commit/b8338f6a656c05cf9714939ea0d6ff630d64789f))
* 先頭/最終ボタン追加 ([7bea741](https://github.com/mitsugogo/azki-song-db/commit/7bea741853164b4e3b5ef20d8d1efada9fe4bb2f))
* 統計情報のローディング時の崩れ修正 ([5368607](https://github.com/mitsugogo/azki-song-db/commit/5368607d414578f4a7475faecbc0c857cc8bb76d))
* 統計情報の調整 ([2c957f1](https://github.com/mitsugogo/azki-song-db/commit/2c957f19fe8fa73b17dedf655915cdc3e3761496))
* 統計情報の崩れ修正 ([e089df1](https://github.com/mitsugogo/azki-song-db/commit/e089df15a5394a7bdff62499a4486343863e7c1e))
* 統計情報ページのスクロールバー調整 ([f17b4b2](https://github.com/mitsugogo/azki-song-db/commit/f17b4b26119234ad446d23084d3481ab75f81b7c))
* 不要なshadowを削除 ([c74f28b](https://github.com/mitsugogo/azki-song-db/commit/c74f28b38742767d3a37a4ba199e3385f11b99dd))
* 不要なリロード処理を削除(statsページから戻れなかった) ([4aa3596](https://github.com/mitsugogo/azki-song-db/commit/4aa3596a6fc9e252e356e47a09dd4b49111c1efd))
