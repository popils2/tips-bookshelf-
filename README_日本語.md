# Tips Bookshelf — Notion連携ウィジェット

Notionの `archive` データベースを読み込み、画像の背表紙を横一列に並べる本棚です。

## Notion側の準備
- 内部インテグレーションを `archive` データベースに接続してください。
- `背表紙画像` は本棚に表示する縦長の背表紙画像です。
- `表紙` は本をクリックしたときに大きく表示する画像です。
- `背表紙画像` が空の場合は `背表紙ｶﾗｰ` とノートタイトルで代替表示します。

## Vercelの環境変数
Project Settings → Environment Variables に次を設定します。
- `NOTION_TOKEN`: Notion内部インテグレーションのSecret
- `NOTION_DATA_SOURCE_ID`: `42ed4513-a00b-8072-862d-000b56bb1158`

トークンはブラウザ側のコードに書かず、必ずVercelの環境変数に保存してください。

## GitHubへ反映
このZIPを展開し、GitHubの `tips-bookshelf` リポジトリで既存ファイルを置き換えてアップロードしてください。アップロード後、VercelがGitHub連携で自動デプロイします。必要ならVercelのDeploymentsからRedeployしてください。

## ローカル確認
```bash
npm install
npm run dev
```


## デザイン
- 参考画像に合わせて白背景、黒に近い文字色、薄いグレーの補助文字、黒い棚板に調整しています。
- 背表紙画像そのものの色柄を主役にする配色です。
