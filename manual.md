# 開発マニュアル - Express API フレームワーク

Laravel Artisan風の開発お作法を定義したマニュアルです。

## 基本原則

1. **規約重視**: 決められたディレクトリ構造とファイル命名規則に従う
2. **自動生成**: 繰り返し作業は生成コマンドを使用する
3. **レイヤー分離**: Controller → Service → Model の責務分離
4. **一貫性**: 同じパターンで開発を進める

---

## ディレクトリ構造とお作法

### 基本構造
```
src/
├── controllers/     # リクエスト処理（薄いレイヤー）
├── services/        # ビジネスロジック（厚いレイヤー）
├── middleware/      # 共通処理（認証、バリデーション等）
├── routes/          # ルート定義
├── models/          # データ関連（Prismaと併用）
├── utils/           # 共通関数
└── config/          # 設定ファイル
```

### 責務分離の原則

#### Controller（薄いレイヤー）
- リクエスト/レスポンスの処理のみ
- バリデーション結果の確認
- サービス層の呼び出し
- エラーハンドリング

#### Service（厚いレイヤー）
- ビジネスロジックの実装
- データベース操作
- 外部API連携
- 複雑な計算処理

#### Middleware
- 認証・認可
- リクエスト前処理
- レスポンス後処理
- バリデーション

---

## ファイル生成コマンド（Laravel Artisan風）

### 基本コマンド

```bash
# コントローラー生成
npm run make controller Post
# → src/controllers/post.js

# ルート生成
npm run make route post
# → src/routes/post.js

# サービス生成
npm run make service Post
# → src/services/post.js

# ミドルウェア生成
npm run make middleware rateLimitPost
# → src/middleware/rateLimitPost.js
```

---

## 開発ワークフロー

### 1. 機能開発の手順

#### ステップ1: データベースモデル定義
```bash
# 1. Prismaスキーマにモデル追加
# prisma/schema.prisma を編集

# 2. マイグレーション実行
npm run db:migrate

# 3. Prismaクライアント再生成
npm run db:generate
```

#### ステップ2: サービス層作成
```bash
# サービス生成
npm run make service Post

# 生成後、ビジネスロジックを実装
# src/services/post.js を編集
```

#### ステップ3: コントローラー作成
```bash
# コントローラー生成
npm run make controller Post

# 生成後、サービス層を呼び出すよう実装
# src/controllers/post.js を編集
```

#### ステップ4: ルート作成
```bash
# ルート生成
npm run make route post

# 生成後、必要に応じて認証・認可を調整
# src/routes/post.js を編集
```

#### ステップ5: アプリケーションに登録
```javascript
// src/app.js に追加
import postRoutes from './routes/post.js';
app.use('/api/posts', postRoutes);
```

### 2. 実装パターン例

#### コントローラーパターン
```javascript
// src/controllers/post.js
import { PostService } from '../services/post.js';

export const PostController = {
  index: async (req, res) => {
    try {
      const posts = await PostService.findAll();
      res.json({ success: true, data: { posts } });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: { message: error.message } 
      });
    }
  }
};
```

#### サービスパターン
```javascript
// src/services/post.js
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class PostService {
  static async findAll() {
    return await prisma.post.findMany({
      include: { author: true }
    });
  }
  
  static async create(data) {
    // ビジネスロジックをここに実装
    const validatedData = this.validatePostData(data);
    return await prisma.post.create({ data: validatedData });
  }
  
  static validatePostData(data) {
    // バリデーションロジック
    return data;
  }
}
```

---

## 命名規則

### ファイル命名
- Controller: `PascalCase` → `post.js` (ファイル名は小文字)
- Service: `PascalCase` → `post.js` (ファイル名は小文字)
- Route: `camelCase` → `post.js`
- Middleware: `camelCase` → `rateLimitPost.js`

### クラス・関数命名
- Controller: `PostController`
- Service: `PostService`
- Middleware: `rateLimitPost`

### URL命名
- REST API: `/api/posts` (複数形、小文字)
- リソース取得: `GET /api/posts/:id`
- リソース作成: `POST /api/posts`

---

## APIレスポンス形式

### 成功レスポンス
```json
{
  "success": true,
  "data": {
    "posts": [...],
    "meta": {
      "total": 100,
      "page": 1,
      "limit": 10
    }
  }
}
```

### エラーレスポンス
```json
{
  "success": false,
  "error": {
    "message": "Post not found",
    "code": "POST_NOT_FOUND",
    "details": {...}
  }
}
```

---

## 認証・認可パターン

### 基本認証
```javascript
// 認証が必要なエンドポイント
router.get('/', authenticate, PostController.index);
```

### ロールベース認可
```javascript
// 管理者のみアクセス可能
router.delete('/:id', authenticate, authorize('ADMIN'), PostController.destroy);
```

### リソース所有者チェック
```javascript
// 自分のリソースのみアクセス可能
router.get('/:id', authenticate, checkOwnership, PostController.show);
```

---

## バリデーション

### Joi使用パターン
```javascript
import Joi from 'joi';
import { validate } from '../middleware/validation.js';

const createPostSchema = Joi.object({
  title: Joi.string().required().min(1).max(100),
  content: Joi.string().required(),
  published: Joi.boolean().default(false)
});

router.post('/', validate(createPostSchema), PostController.store);
```

---

## テスト作戦

### テストファイル配置
```
tests/
├── unit/
│   ├── services/
│   └── controllers/
├── integration/
│   └── routes/
└── fixtures/
```

### テスト例
```javascript
// tests/unit/services/post.test.js
import { PostService } from '../../src/services/post.js';

describe('PostService', () => {
  test('should find all posts', async () => {
    const posts = await PostService.findAll();
    expect(posts).toBeDefined();
  });
});
```

---

## デバッグ・ログ

### ログレベル
- `console.error()`: エラー
- `console.warn()`: 警告
- `console.log()`: 開発情報
- `console.debug()`: デバッグ情報

### デバッグ情報
```javascript
// 開発環境でのみ実行
if (process.env.NODE_ENV === 'development') {
  console.log('Debug info:', data);
}
```

---

## パフォーマンス考慮事項

1. **Prismaクエリ最適化**: 必要なフィールドのみ取得
2. **ページネーション**: 大量データの分割取得
3. **キャッシュ**: 頻繁にアクセスするデータのキャッシュ
4. **N+1問題**: `include`を適切に使用

---

## セキュリティチェックリスト

- [ ] 認証・認可の実装
- [ ] SQLインジェクション対策（Prisma使用）
- [ ] XSS対策（入力サニタイズ）
- [ ] CSRF対策（SameSite cookie）
- [ ] Rate Limiting実装
- [ ] 機密情報のログ出力回避

---

## 本番環境デプロイ

### 環境変数チェック
- `NODE_ENV=production`
- `DATABASE_URL`: 本番DB接続情報
- `AUTH_SECRET`: 強力なシークレット

### パフォーマンス設定
- プロセス数最適化（PM2等）
- データベース接続プール設定
- 静的ファイルの圧縮

これらのお作法に従って開発することで、保守性が高く一貫性のあるAPIサーバーが構築できます。