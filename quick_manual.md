# 🚀 超簡単APIマニュアル - 「考えるな、コピペしろ！」

**深く考えずに、この通りやればAPI作れます。**

---

## 📋 最初にやること（必須）

### 1. プロジェクト準備
```bash
# 1. 依存関係インストール
npm install

# 2. 環境変数コピー
cp .env.example .env

# 3. データベース準備
npm run db:generate
npm run db:migrate  
npm run db:seed

# 4. サーバー起動
npm run dev
```

**これで http://localhost:3000 でサーバー起動完了！**

---

## 💾 データベースに新しいテーブル作る

### ステップ1: スキーマに追加
`prisma/schema.prisma` の一番下に追加：

```prisma
model Post {
  id        String   @id @default(cuid())
  title     String
  content   String
  published Boolean  @default(false)
  authorId  String
  author    User     @relation(fields: [authorId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("posts")
}
```

**Userモデルにも以下を追加：**
```prisma
model User {
  // 既存の内容...
  posts     Post[]    # この行を追加
}
```

### ステップ2: データベース更新
```bash
npm run db:migrate
```

**以上！これでpostsテーブルができます。**

---

## 🎯 APIを作る（超簡単）

### ステップ1: コントローラー作る
```bash
npm run make controller Post
```

### ステップ2: ルート作る  
```bash
npm run make route post
```

### ステップ3: app.jsに登録
`src/app.js`の既存のルート部分に追加：

```javascript
// 既存のルート
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// ↓これを追加
import postRoutes from './routes/post.js';
app.use('/api/posts', postRoutes);
```

**これで以下のAPIが使えます：**
- `GET /api/posts` - 投稿一覧
- `GET /api/posts/:id` - 投稿詳細  
- `POST /api/posts` - 投稿作成
- `PUT /api/posts/:id` - 投稿更新
- `DELETE /api/posts/:id` - 投稿削除

---

## 📝 API使用例（コピペでOK）

### 投稿作成
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer あなたのトークン" \
  -d '{
    "title": "テスト投稿",
    "content": "これは投稿内容です",
    "published": true,
    "authorId": "ユーザーID"
  }'
```

### 投稿一覧取得
```bash
curl -X GET http://localhost:3000/api/posts \
  -H "Authorization: Bearer あなたのトークン"
```

---

## 🔐 ログインAPI使う

### ユーザー登録
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "テストユーザー",
    "email": "test@example.com", 
    "password": "password123"
  }'
```

### ログイン
```bash
curl -X POST http://localhost:3000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 自分の情報取得
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer あなたのトークン"
```

---

## 🛠️ よく使うデータベース操作

### データ全部見る
```bash
npm run db:studio
```
**ブラウザで http://localhost:5555 が開きます**

### テストデータ追加
```bash
npm run db:seed
```

### データベースリセット
```bash
npm run db:reset
npm run db:seed
```

---

## 📊 新しいAPIを1から作る完全ガイド

### 例：「商品管理API」を作る

#### 1. データベースモデル作成
`prisma/schema.prisma` に追加：

```prisma
model Product {
  id          String   @id @default(cuid())
  name        String
  description String?
  price       Int
  stock       Int      @default(0)
  categoryId  String?
  category    Category? @relation(fields: [categoryId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("products")
}

model Category {
  id          String    @id @default(cuid())
  name        String    @unique
  products    Product[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@map("categories")
}
```

#### 2. データベース更新
```bash
npm run db:migrate
```

#### 3. コントローラーとルート作成
```bash
npm run make controller Product
npm run make route product
```

#### 4. app.jsに登録
```javascript
import productRoutes from './routes/product.js';
app.use('/api/products', productRoutes);
```

#### 5. 完成！
**これで商品管理APIの完成。以下が使えます：**
- `GET /api/products` - 商品一覧
- `POST /api/products` - 商品作成
- `PUT /api/products/:id` - 商品更新
- `DELETE /api/products/:id` - 商品削除

---

## 🎨 コントローラーをカスタマイズする

### 例：投稿にユーザー情報も含める
`src/controllers/post.js` の `index` を編集：

```javascript
// 元のコード
const items = await prisma.post.findMany();

// ↓これに変更（ユーザー情報も取得）
const items = await prisma.post.findMany({
  include: {
    author: {
      select: {
        id: true,
        name: true,
        email: true
      }
    }
  }
});
```

### 検索機能追加
`src/controllers/post.js` の `index` を編集：

```javascript
index: async (req, res) => {
  try {
    const { search } = req.query;
    
    const items = await prisma.post.findMany({
      where: search ? {
        OR: [
          { title: { contains: search } },
          { content: { contains: search } }
        ]
      } : {},
      include: {
        author: {
          select: { id: true, name: true, email: true }
        }
      }
    });
    
    res.json({
      success: true,
      data: { posts: items }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch posts' }
    });
  }
}
```

**使い方：**
```bash
# 検索
curl -X GET "http://localhost:3000/api/posts?search=テスト"
```

---

## 🔧 よくある困った時の解決法

### エラー: "Cannot find module"
```bash
npm install
```

### エラー: "Database not found"
```bash
npm run db:migrate
npm run db:seed
```

### APIが動かない
1. サーバー再起動: `Ctrl+C` してから `npm run dev`
2. ルートがapp.jsに追加されているかチェック

### 認証エラー
1. ログインでトークン取得
2. Authorizationヘッダーにトークン設定
3. `.env`のAUTH_SECREとJWT_SECRETが設定されているかチェック

---

## 💡 便利なコマンド一覧

```bash
# 開発サーバー起動
npm run dev

# 新しいテーブル作った後
npm run db:migrate

# データベース中身を見る
npm run db:studio

# テストデータ追加
npm run db:seed

# ファイル自動生成
npm run make controller 名前
npm run make route 名前

# コードチェック
npm run lint
```

---

## 🎯 実践チェックリスト

- [ ] `npm install` でインストール完了
- [ ] `npm run dev` でサーバー起動
- [ ] http://localhost:3000/health でヘルスチェック
- [ ] ユーザー登録API実行
- [ ] ログインAPI実行  
- [ ] 認証付きAPI実行
- [ ] 新しいテーブル作成
- [ ] 新しいAPI作成

**このチェックリストが全部できればAPI開発マスターです！**

---

## 🚨 これだけは覚えろ！

1. **新しいテーブル**: `prisma/schema.prisma` 編集 → `npm run db:migrate`
2. **新しいAPI**: `npm run make controller 名前` → `npm run make route 名前` → `app.js`に追加
3. **データ確認**: `npm run db:studio`
4. **問題解決**: サーバー再起動 → `npm run db:migrate` → `npm install`

**以上！これだけ覚えればなんでも作れます！**