# My Note Library — Notion連携本棚

Notionの `archive` データベースを読み込み、背表紙が並ぶ本棚として表示するVercel用プロジェクトです。

## 1. 必要なもの
- GitHubアカウント
- Vercelアカウント
- Notion内部インテグレーションのシークレット
- archiveデータベースのデータソースID

## 2. GitHubへアップロード
このフォルダの中身を新しいGitHubリポジトリにアップロードします。

## 3. Vercelへデプロイ
Vercelで「Add New Project」からGitHubリポジトリを選択してDeployします。

## 4. 環境変数を設定
Vercelの Project Settings → Environment Variables に次を登録します。

- `NOTION_TOKEN` : Notion内部インテグレーションのInternal Integration Secret
- `NOTION_DATA_SOURCE_ID` : `archive` のデータソースID（collection:// の後ろのUUID）

値はチャットや公開コードに貼らず、Vercelの環境変数に直接入力してください。
設定後、Redeployします。

## 5. Notionに埋め込む
デプロイ後のURL（例: https://your-project.vercel.app）をコピーし、
NotionのTipsページで `/embed` を入力してURLを貼り付けます。

## 表示仕様
- 背表紙カラー（Red / Orange / Yellow / Green / Blue / Purple / Pink）
- 表紙画像が設定されている場合は表紙画像を表示
- タイトル、ジャンル、タグ、お気に入り、状態を取得
- キーワード検索、ジャンル絞り込み、並べ替え
- 本をクリックするとNotionの該当ノートを開く

## 注意
- APIトークンはブラウザー側に置かず、Vercelのサーバー環境変数に置きます。
- Notion側で内部インテグレーションに `archive` データベースへのアクセス権を付与してください。
- データソースIDはNotion APIで照会する対象です。データベースIDとは異なる場合があります。
