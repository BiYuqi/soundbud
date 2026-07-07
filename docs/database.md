# PhonoKids 数据库设计

> Prisma 7.0 + SQLite

## Prisma Schema

```prisma
// server/prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

// =====================
// 用户
// =====================
model User {
  id        Int      @id @default(autoincrement())
  nickname  String   @unique
  password  String                         // bcrypt hash
  avatar    String?                        // emoji or URL
  createdAt DateTime @default(now())

  progress  LearningProgress[]
  practices PracticeRecord[]
}

// =====================
// 音标
// =====================
model Phoneme {
  id          Int     @id @default(autoincrement())
  symbol      String  @unique              // "/iː/"
  type        String                       // "vowel" | "consonant"
  subtype     String                       // "long" | "short" | "diphthong" | "plosive" | "fricative" | ...
  description String                       // 中文描述
  difficulty  Int     @default(1)          // 1-5
  sortOrder   Int     @default(0)          // 学习推荐顺序

  tips        String?                      // JSON array of pronunciation tips

  audio       PhonemeAudio[]
  mouthShapes MouthShape[]
  wordLinks   WordPhoneme[]
  progress    LearningProgress[]
}

// =====================
// 音标音频
// =====================
model PhonemeAudio {
  id        Int    @id @default(autoincrement())
  phonemeId Int
  audioUrl  String                         // "/assets/audio/iː.mp3"
  duration  Float?                         // seconds
  speed     String @default("normal")      // "normal" | "slow"

  phoneme   Phoneme @relation(fields: [phonemeId], references: [id])
}

// =====================
// 口型资源
// =====================
model MouthShape {
  id          Int     @id @default(autoincrement())
  phonemeId   Int
  imageUrl    String                       // SVG or PNG path
  videoUrl    String?                      // optional GIF/video
  description String                       // 口型中文说明
  view        String  @default("front")    // "front" | "side"

  phoneme     Phoneme @relation(fields: [phonemeId], references: [id])
}

// =====================
// 单词
// =====================
model Word {
  id      Int    @id @default(autoincrement())
  word    String @unique
  meaning String
  image   String?                          // emoji or image URL
  audio   String?                          // audio file path

  phonemeLinks WordPhoneme[]
}

// =====================
// 单词-音标关联
// =====================
model WordPhoneme {
  id        Int @id @default(autoincrement())
  wordId    Int
  phonemeId Int
  position  Int                            // 音标在单词中的位置 (0-based)

  word      Word    @relation(fields: [wordId], references: [id])
  phoneme   Phoneme @relation(fields: [phonemeId], references: [id])
}

// =====================
// 学习进度
// =====================
model LearningProgress {
  id        Int      @id @default(autoincrement())
  userId    Int
  phonemeId Int
  status    String   @default("learning")  // "learning" | "completed" | "review"
  mastery   Int      @default(0)           // 0-100
  updatedAt DateTime @updatedAt

  user      User    @relation(fields: [userId], references: [id])
  phoneme   Phoneme @relation(fields: [phonemeId], references: [id])

  @@unique([userId, phonemeId])
}

// =====================
// 练习记录
// =====================
model PracticeRecord {
  id           Int      @id @default(autoincrement())
  userId       Int
  type         String                       // "listen" | "match" | "spell" | "minimal"
  score        Int                         // 0-100
  totalQuestions Int
  correctCount Int
  timeMs       Int                         // 耗时毫秒
  mistakes     String?                      // JSON: [{phonemeId, yourAnswer, correctAnswer}]
  createdAt    DateTime @default(now())

  user         User @relation(fields: [userId], references: [id])
}
```

---

## ER 关系图

```
User (1) ──┬── (N) LearningProgress ──── (1) Phoneme
            │
            └── (N) PracticeRecord

Phoneme (1) ──┬── (N) PhonemeAudio
               ├── (N) MouthShape
               ├── (N) WordPhoneme (N) ──── (1) Word
               └── (N) LearningProgress
```

---

## 索引策略

```prisma
// User: 按 nickname 查询（登录时）
// Phoneme: 按 type + subtype 组合查询（学习地图分类）
// WordPhoneme: 按 wordId 查音标序列，按 phonemeId 查单词列表
// LearningProgress: 按 userId + phonemeId 唯一约束（upsert）
// PracticeRecord: 按 userId + createdAt 查询历史（统计用）
```

