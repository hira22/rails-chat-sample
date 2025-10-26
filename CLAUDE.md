# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

Ruby on Rails 7.2を使用したWebSocketベースのリアルタイムチャットアプリケーション。ActionCableとHotwireを活用し、複数のチャットルームに対応しています。

## 実装済み機能

- ✅ **複数チャットルーム対応**: ルームの作成・一覧表示・選択
- ✅ **リアルタイムメッセージング**: WebSocket (ActionCable) によるリアルタイムチャット
- ✅ **メッセージ履歴保存**: データベースに保存され、ページ再読み込み時も表示
- ✅ **入力中表示**: 他のユーザーが入力中であることを通知
- ✅ **タイムスタンプ表示**: 各メッセージに送信時刻を表示
- ✅ **匿名チャット**: ユーザー認証不要、名前を入力するだけで参加可能（localStorageに保存）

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

## ファイル構成

### バックエンド
- **モデル**
  - `app/models/room.rb`: チャットルームモデル
  - `app/models/message.rb`: メッセージモデル（Turbo Streamsによる自動ブロードキャスト）
- **コントローラー**
  - `app/controllers/rooms_controller.rb`: ルーム一覧・詳細・作成
- **チャンネル**
  - `app/channels/room_channel.rb`: WebSocket通信を管理（メッセージ送受信、入力中通知）

### フロントエンド
- **ビュー**
  - `app/views/rooms/index.html.erb`: ルーム一覧画面
  - `app/views/rooms/show.html.erb`: チャット画面
  - `app/views/messages/_message.html.erb`: メッセージパーシャル
- **JavaScript**
  - `app/javascript/controllers/chat_controller.js`: Stimulusコントローラー（ActionCable接続管理、メッセージ送信）
  - `app/javascript/channels/consumer.js`: ActionCable consumer
- **CSS**
  - `app/assets/stylesheets/application.css`: 全体のスタイル（チャットUI含む）

## アーキテクチャ

### ActionCable (WebSocket)
- `app/channels/application_cable/`: WebSocket接続の基底クラス
- `app/channels/room_channel.rb`: ルームごとのWebSocket通信を管理
  - `subscribed`: ユーザーがルームに接続
  - `speak`: メッセージ送信
  - `typing`: 入力中通知
- **重要**: ActionCable接続は`chat_controller.js`のStimulusライフサイクル内で管理
  - `connect()`メソッドでWebSocket接続を確立
  - `disconnect()`メソッドでクリーンアップ
  - DOM読み込み後に確実に接続が確立される設計

### Hotwire
- **Turbo Streams**: `turbo_stream_from`でリアルタイム更新を実現
  - Messageモデルの`after_create_commit`で自動ブロードキャスト
  - ページリロード不要で新しいメッセージが表示される
- **Stimulus**: 軽量なJavaScriptコントローラー(`app/javascript/controllers/`)
  - `chat_controller.js`でフォーム送信、スクロール管理、WebSocket接続を制御

### データベース
- SQLite3を使用(開発・テスト環境)
- ファイルパス: `storage/development.sqlite3`, `storage/test.sqlite3`
- **テーブル**:
  - `rooms`: id, name, created_at, updated_at
  - `messages`: id, room_id, username, body, created_at, updated_at

## 重要事項

### Bundler使用
このプロジェクトはBundlerでgemをローカル管理しているため、すべてのRailsコマンドは`bundle exec`を付けて実行すること。

### コーディングスタイル
RuboCop Rails Omakaseスタイルガイドを使用。コミット前に`bin/rubocop`でチェックすること。

### WebSocket接続について
- ActionCable接続は**必ずStimulusコントローラー内で管理**すること
- `room_channel.js`などで直接グローバルに接続を作成しない（DOMロード前に実行されるため）
- `chat_controller.js`の`connect()`メソッド内で接続を確立する設計

## トラブルシューティング

### メッセージが表示されない
**症状**: メッセージを送信しても画面に表示されない

**確認方法**:
1. ブラウザの開発者ツール（F12）を開く
2. Consoleタブで`"Connected to room X"`というログが表示されているか確認
3. Networkタブで`websocket`接続が確立されているか確認

**原因と対策**:
- WebSocket接続が確立されていない可能性
  - ページを再読み込みして、コンソールで接続ログを確認
  - `chat_controller.js`が正しく読み込まれているか確認
- データベースには保存されている場合
  - ページをリロードすると過去のメッセージが表示される
  - WebSocket接続の問題（上記を確認）

### 入力中表示が動作しない
**原因**: `typing()`メソッドが正しく呼ばれていない、またはWebSocket接続の問題

**対策**:
- フォームの`data-action="input->chat#typing"`が正しく設定されているか確認
- WebSocket接続が確立されているか確認（上記参照）

### スタイルが適用されない
**原因**: CSSファイルが正しく読み込まれていない

**対策**:
- サーバーを再起動
- ブラウザのキャッシュをクリア（Cmd+Shift+R / Ctrl+Shift+R）

## 今後の拡張候補

以下の機能を追加することで、より充実したチャットアプリケーションに拡張できます：

- [ ] **ユーザー認証**: Deviseを導入して本格的なユーザー管理
- [ ] **オンラインユーザー表示**: 現在接続中のユーザーリストを表示
- [ ] **メッセージ編集・削除**: 送信後のメッセージを編集・削除可能に
- [ ] **ファイル共有**: Active Storageで画像やファイルの送信に対応
- [ ] **既読管理**: メッセージの既読・未読状態を管理
- [ ] **通知機能**: 新しいメッセージの通知
- [ ] **リアクション**: メッセージに絵文字でリアクション
- [ ] **ダイレクトメッセージ**: 1対1のプライベートチャット
- [ ] **検索機能**: メッセージ履歴の検索
- [ ] **ルーム管理**: ルームの削除、メンバー管理、プライベートルーム
