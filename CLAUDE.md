# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

Ruby on Rails 7.2を使用したWebSocketベースのリアルタイムチャットアプリケーション。ActionCableとHotwireを活用し、複数のチャットルームに対応する予定。

## 環境

- Ruby: 3.4.7
- Rails: 7.2.2.2
- Database: SQLite3
- Frontend: Hotwire (Turbo + Stimulus), Importmap
- WebSocket: ActionCable

## 開発コマンド

### サーバー起動
```bash
bundle exec rails server
```

### データベース操作
```bash
bundle exec rails db:create      # データベース作成
bundle exec rails db:migrate     # マイグレーション実行
bundle exec rails db:seed        # シードデータ投入
bundle exec rails db:reset       # データベースリセット
```

### テスト
```bash
bundle exec rails test                    # 全テスト実行
bundle exec rails test test/models        # モデルテストのみ
bundle exec rails test:system             # システムテスト
```

### Lintとセキュリティ
```bash
bin/rubocop                      # コードスタイルチェック
bin/rubocop -a                   # 自動修正
bin/brakeman                     # セキュリティ脆弱性チェック
```

### その他
```bash
bundle exec rails console        # Railsコンソール
bundle exec rails routes         # ルーティング一覧
bin/importmap                    # JavaScriptインポートマップ管理
```

## アーキテクチャ

### ActionCable (WebSocket)
- `app/channels/application_cable/`: WebSocket接続の基底クラス
- チャンネルは`app/channels/`配下に配置
- クライアント側JavaScriptは`app/javascript/channels/`に配置

### Hotwire
- **Turbo**: SPA的なページ遷移とリアルタイム更新
- **Stimulus**: 軽量なJavaScriptコントローラー(`app/javascript/controllers/`)

### データベース
- SQLite3を使用(開発・テスト環境)
- ファイルパス: `storage/development.sqlite3`, `storage/test.sqlite3`

## 重要事項

### Bundler使用
このプロジェクトはBundlerでgemをローカル管理しているため、すべてのRailsコマンドは`bundle exec`を付けて実行すること。

### コーディングスタイル
RuboCop Rails Omakaseスタイルガイドを使用。コミット前に`bin/rubocop`でチェックすること。
