# Express.js API Server with Auth.js & Prisma

モダンなAPIサーバーテンプレートです。Express.js + Auth.js + Prismaを使用して、認証機能付きのREST APIを簡単に構築できます。

## 特徴

- **Express.js**: 高速でミニマルなWebフレームワーク
- **Auth.js**: 認証ライブラリ（NextAuth.jsの後継）
- **Prisma**: タイプセーフなORM
- **SQLite**: 開発用データベース（本番環境では変更可能）
- **JWT認証**: セッション管理
- **バリデーション**: Joi を使用したリクエスト検証
- **セキュリティ**: Helmet, CORS, Rate Limiting
- **ESLint**: コード品質管理

## プロジェクト構造

```
src/
├── config/
│   └── auth.js          # Auth.js設定
├── controllers/         # コントローラー（空）
├── middleware/          # ミドルウェア
│   ├── auth.js         # 認証・認可
│   ├── errorHandler.js # エラーハンドリング
│   ├── notFound.js     # 404ハンドラー
│   └── validation.js   # バリデーション
├── models/             # Prismaモデル（空）
├── routes/             # ルート定義
│   ├── auth.js        # 認証ルート
│   └── user.js        # ユーザールート
├── services/           # ビジネスロジック（空）
├── utils/              # ユーティリティ（空）
└── app.js              # メインアプリケーション

prisma/
├── schema.prisma       # データベーススキーマ
└── seed.js            # シードデータ
```

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

```bash
cp .env.example .env
```

`.env`ファイルを編集してください：

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="your-secret-key-here"
PORT=3000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
JWT_SECRET="your-jwt-secret-here"
```

### 3. データベースのセットアップ

```bash
# Prismaクライアント生成
npm run db:generate

# データベースマイグレーション実行
npm run db:migrate

# シードデータ投入
npm run db:seed
```

### 4. サーバー起動

```bash
# 開発モード
npm run dev

# 本番モード
npm start
```

## 使用可能なスクリプト

```bash
npm run dev         # 開発サーバー起動
npm start          # 本番サーバー起動
npm run db:generate # Prismaクライアント生成
npm run db:migrate  # データベースマイグレーション
npm run db:reset    # データベースリセット
npm run db:seed     # シードデータ投入
npm run db:studio   # Prisma Studio起動
npm run lint        # ESLint実行
npm run lint:fix    # ESLint自動修正
npm test           # テスト実行
```

## API エンドポイント

### 認証

#### ユーザー登録
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### ログイン (Auth.js)
```
POST /auth/signin
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### 認証情報取得
```
GET /api/auth/me
Authorization: Bearer <token>
```

### ユーザー管理

#### ユーザー一覧取得（管理者のみ）
```
GET /api/users
Authorization: Bearer <token>
```

#### ユーザー詳細取得
```
GET /api/users/:id
Authorization: Bearer <token>
```

### その他

#### ヘルスチェック
```
GET /health
```

## デフォルトユーザー

シードデータで以下のユーザーが作成されます：

- **管理者**: admin@example.com / admin123
- **一般ユーザー**: user@example.com / user123

## カスタマイズガイド

### 新しいルートの追加

1. `src/routes/` に新しいファイルを作成
2. `src/app.js` でルートを登録

例：
```javascript
// src/routes/posts.js
import express from 'express';
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'Posts endpoint' });
});

export default router;

// src/app.js に追加
import postRoutes from './routes/posts.js';
app.use('/api/posts', postRoutes);
```

### データベースモデルの追加

1. `prisma/schema.prisma` を編集
2. マイグレーション実行

```bash
npm run db:migrate
```

### ミドルウェアの追加

`src/middleware/` に新しいファイルを作成し、必要な箇所で使用してください。

## 本番環境への展開

1. 環境変数を本番用に設定
2. データベースをPostgreSQL/MySQL等に変更
3. `NODE_ENV=production` に設定
4. プロセスマネージャー（PM2等）を使用

## ライセンス

MIT