# Task 02: 数据层

## 状态
- [ ] 未开始

## 目标
建立 Prisma schema、数据库迁移、种子数据（44 音标 + 单词 + 口型）、API 路由骨架。

## 子任务

### 2.1 Prisma Schema

在 `server/prisma/schema.prisma` 中定义 8 个 model：

| Model            | 说明                      |
| ---------------- | ------------------------- |
| User             | 用户（nickname + bcrypt） |
| Phoneme          | 44 个音标                 |
| PhonemeAudio     | 音标音频文件路径           |
| MouthShape       | 口型图 + 文字描述          |
| Word             | 单词 + 释义 + 配图         |
| WordPhoneme      | 单词-音标多对多            |
| LearningProgress | 用户-音标学习进度          |
| PracticeRecord   | 练习记录                   |

### 2.2 种子数据

`server/prisma/seed.ts`：

- **44 个 IPA 音标**：20 元音（12 单元音 + 8 双元音）+ 24 辅音
- **每个音标**：symbol, type, subtype, description, difficulty, sortOrder, pronunciationTips
- **每个音标 2 条口型数据**：正面 + 侧面，含中文口型描述
- **每个音标 3-5 个关联单词**：简单常用词（cat, dog, fish, book...）
- **每个单词**：word, meaning, emoji/image

### 2.3 数据库迁移 & 填充

```bash
cd server
npx prisma migrate dev --name init
npx prisma db seed
npx prisma studio    # 验证数据
```

### 2.4 后端 API 路由骨架

```
server/src/
├── index.ts          # Server entry (listen :3000)
├── app.ts            # Express app (cors, json, routes, error handler)
├── config.ts         # JWT_SECRET, PORT
├── routes/
│   ├── auth.ts       # POST register / login
│   ├── phonemes.ts   # GET list / detail
│   ├── words.ts      # GET list / detail
│   ├── progress.ts   # GET / PUT
│   ├── practice.ts   # POST generate / submit
│   └── stats.ts      # GET dashboard stats
├── middleware/
│   ├── auth.ts       # JWT verify
│   └── error.ts      # Global error handler
└── services/
    ├── phoneme.ts
    ├── progress.ts
    └── practice.ts
```

### 2.5 前端 API Client

```
client/src/api/
├── client.ts         # Base fetch wrapper (base URL, JWT header, error handling)
├── auth.ts           # login(), register()
├── phonemes.ts       # getPhonemes(), getPhoneme(id)
├── words.ts          # getWords(), getWord(id)
├── progress.ts       # getProgress(), updateProgress()
├── practice.ts       # generateQuestions(), submitAnswers()
└── stats.ts          # getStats()
```

### 2.6 验证

- `npx prisma studio` 可浏览数据
- `curl localhost:3000/api/phonemes` 返回 44 个音标（需 token）
- API client 可从前端正确调用后端

## 依赖
- Task 01: 项目初始化

## 产出
- Prisma schema + 迁移 + 44 音标种子数据
- 后端 API 路由骨架 + 前端 API client
