# Task 12: 数据层 — 星星能量 + 森林成长 + 精灵收集

## 状态
- [x] 已完成

## 设计原则
- 只设一种货币：「星星能量 ⭐」
- 森林有成长阶段，不只是静态地图
- 音标 = 精灵，收集 = 图鉴
- 商店 + 宝箱 = 星星消费出口

---

## 12.1 Schema

### User 扩展
```prisma
model User {
  // 已有字段不变…

  // 游戏化新增
  starEnergy     Int      @default(0)     // 星星能量（唯一货币）
  forestLevel    Int      @default(1)     // 森林等级 (1-20)
  streak         Int      @default(0)     // 连续学习天数
  lastActiveDate String?                  // "2026-07-07"
}
```

**森林等级阶段表（常量，不存 DB）：**

| 森林等级 | 累计能量 | 名称 | 视觉 |
|---------|---------|------|------|
| 1 | 0 | 音标草地 | 🌱 空地+小树苗+1精灵 |
| 3 | 150 | 发音小树林 | 🌿 更多树+小溪+3精灵 |
| 5 | 400 | 元音森林 | 🌳 茂密树木+花朵+可解锁元音精灵 |
| 8 | 900 | 辅音山谷 | ⛰️ 山脉+洞穴+可解锁辅音精灵 |
| 12 | 1800 | 声音瀑布 | 🌊 瀑布+彩虹+隐藏精灵 |
| 16 | 3500 | 音标城堡 | 🏰 城堡+花园+全部精灵 |
| 20 | 6000 | 音标王国 | 👑 王国全景+传说精灵 |

### Phoneme 扩展
```prisma
model Phoneme {
  // 已有字段不变…

  // 精灵系统
  spriteName  String?   // 精灵名："长音兔"
  spriteEmoji String?   // 精灵 emoji："🐰"
  spriteIntro String?   // 简介："声音很长很长"
  region      String    @default("vowel") // vowel | consonant
}
```

### UserPhoneme（新增 — 用户对每个音标的掌握）
```prisma
model UserPhoneme {
  id          Int      @id @default(autoincrement())
  userId      Int
  phonemeId   Int
  learnCount  Int      @default(0)    // 学习次数
  mastery     Int      @default(0)    // 掌握度 0-100
  isCollected Boolean  @default(false)// 是否已收集（首次学习=true）
  fedCount    Int      @default(0)    // 喂食次数（提升精灵等级）
  spriteLevel Int      @default(1)    // 精灵等级 1-3

  user        User     @relation(fields: [userId], references: [id])
  phoneme     Phoneme  @relation(fields: [phonemeId], references: [id])

  @@unique([userId, phonemeId])
}
```

### DailyQuest
```prisma
model DailyQuest {
  id        Int      @id @default(autoincrement())
  userId    Int
  date      String
  questKey  String   // learn_3 | practice_1 | collect_10 | challenge_1
  progress  Int      @default(0)
  target    Int
  completed Boolean  @default(false)
  user      User     @relation(fields: [userId], references: [id])

  @@unique([userId, date, questKey])
}
```

### Achievement
```prisma
model Achievement {
  id         Int      @id @default(autoincrement())
  userId     Int
  key        String
  unlockedAt DateTime @default(now())
  user       User     @relation(fields: [userId], references: [id])
  @@unique([userId, key])
}
```

### StoreItem
```prisma
model StoreItem {
  id          Int     @id @default(autoincrement())
  key         String  @unique    // "flower_01" | "star_lamp" | "rainbow_bridge"
  name        String             // "🌸 花朵"
  type        String             // decoration | chest | game_ticket
  price       Int                // 星星能量价格
  forestLevel Int     @default(1)// 需要森林等级
}
```

- 装饰品 ~20 种（花朵、星星灯、小屋、彩虹桥…）
- 宝箱 3 种（小/中/大，不同价格不同掉落）
- 游戏券（解锁小游戏次数）

---

## 12.2 星星能量规则

### 收入

| 行为 | 能量 | 限制 |
|------|------|------|
| 首次学习一个音标（发现精灵） | +20 | 每个音标仅一次 |
| 完成音标学习任务（听+看+练） | +5 | 每个音标每天一次 |
| 完成一轮练习 ≥80分 | +10 | 每天限 5 次 |
| 完成一轮练习 60-79分 | +5 | 每天限 5 次 |
| 完成每日任务（每个） | +5 | — |
| 完成全部每日任务 | +20（宝箱） | 每天一次 |
| 连续打卡+1天 | +5 | — |
| 解锁成就 | +30~100 | 每成就一次 |
| 打开宝箱 | 随机 | — |

### 支出

| 行为 | 花费 | 效果 |
|------|------|------|
| 喂精灵 1 次 | 10 ⭐ | 精灵等级+1，解锁新表情 |
| 买装饰品 | 10~100 ⭐ | 森林新装饰 |
| 开宝箱 | 20/50/100 ⭐ | 随机奖励 |
| 解锁小游戏 | 30 ⭐ | 获得一次游戏机会 |

---

## 12.3 每日任务

每天 4 个固定任务：

| questKey | 内容 | target |
|----------|------|--------|
| learn_3 | 学习 3 个音标（访问详情） | 3 |
| practice_1 | 完成一次发音训练 | 1 |
| collect_10 | 收集 10 颗星星能量 | 10 |
| challenge_1 | 挑战一次小游戏 | 1 |

完成全部 4 个 → 🎁 神秘宝箱

---

## 12.4 成就定义（冒险故事线）

| key | 名称 | 条件 | 奖励 |
|-----|------|------|------|
| first_learn | 🌱 新手冒险家 | 第一次学习 | +30 ⭐ |
| vowel_explorer | 🌸 元音探索者 | 收集 12 个元音精灵 | +50 ⭐ |
| consonant_explorer | ⛰️ 辅音探索者 | 收集 16 个辅音精灵 | +50 ⭐ |
| all_collected | 🏆 精灵大师 | 收集全部 48 个精灵 | +200 ⭐ |
| streak_3 | 🔥 三天坚持 | 连续 3 天 | +30 ⭐ |
| streak_7 | 🔥 一周勇士 | 连续 7 天 | +60 ⭐ |
| streak_30 | 👑 月度传说 | 连续 30 天 | +200 ⭐ + 黄金树装饰 |
| perfect_5 | 💯 完美主义 | 5 次满分练习 | +80 ⭐ |
| feed_20 | 🍖 精灵饲养员 | 喂食 20 次 | +100 ⭐（隐藏） |
| night_owl | 🦉 夜猫子 | 晚上 9 点后学习 | +50 ⭐（隐藏） |

---

## 12.5 精灵视觉

MVP 用 **Twemoji**（Twitter 开源 SVG emoji），跨平台风格统一、比系统 emoji 精致：

```
https://cdn.jsdelivr.net/gh/twitter/twemoji@latest/assets/svg/{codepoint}.svg
```

spriteEmoji 存 Twemoji codepoint（如 `1f430` = 🐰），前端渲染为 SVG `<img>`，后续替换设计师立绘时字段不变。

---

## 12.6 Seed 数据

### 48 精灵

| 符号 | 精灵名 | Twemoji | 简介 |
|------|--------|---------|------|
| /iː/ | 长音兔 | 1f430 | 声音很长很长，像唱歌 |
| /ɪ/ | 跳跳鱼 | 1f41f | 短促有力，轻轻一跳 |
| /e/ | 蛋壳鸡 | 1f95a | 嘴巴微张，不大不小 |
| … | … | … | … |

（完整 48 精灵映射表在 seed.ts 中）

### 商店物品

20 种装饰 + 3 种宝箱 + 2 种游戏券

---

## 12.6 API

| Method | Route | 说明 |
|--------|-------|------|
| GET | /api/forest | 森林状态：等级+能量+已解锁装饰+精灵列表 |
| GET | /api/daily-quests | 今日任务 + 进度 |
| GET | /api/achievements | 成就列表 + 解锁状态 |
| GET | /api/store | 商店物品列表 |
| POST | /api/store/buy | 购买物品 { itemKey } |
| POST | /api/store/open-chest | 开宝箱 { chestKey } |
| PUT | /api/progress/:id | 学习进度更新（增强：发放能量+检查成就） |
| PUT | /api/feed/:phonemeId | 喂精灵 |

## 产出
- [x] Schema migration（User + Phoneme + UserPhoneme + DailyActivity + DailyQuest + Achievement + StoreItem）
- [x] 48 精灵 Seed + 25 商店物品 Seed
- [x] 森林等级常量
- [x] 能量发放服务（含防刷）
- [x] 每日任务服务
- [x] 成就检查服务
- [x] 商店/宝箱服务
- [x] API 路由
- [x] 前端类型更新
- [x] typecheck 通过
