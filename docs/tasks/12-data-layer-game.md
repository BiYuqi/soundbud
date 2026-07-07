# Task 12: 数据层游戏化

## 状态
- [ ] 未开始

## 目标
在不改变任何前端页面的前提下，为游戏化系统打好数据基础。

## 子任务

### 12.1 Schema 变更

**Phoneme 新增：**
- `region String @default("vowel_garden")` — 区域
- `characterName String?` — 角色名（如"小兔兔"）
- `characterEmoji String?` — 角色 emoji（如"🐰"）

**User 新增：**
- `xp Int @default(0)` — 经验值
- `level Int @default(1)` — 等级
- `stars Int @default(0)` — 星星

**新增 Achievement 模型：**
```prisma
model Achievement {
  id         Int      @id @default(autoincrement())
  userId     Int
  key        String
  unlockedAt DateTime @default(now())
  user       User @relation(fields: [userId], references: [id])
}
```

### 12.2 Seed 数据

48 音标按区域标注角色：

| 区域 | 音标数 | 示例角色 |
|------|--------|---------|
| vowel_garden | 20 | 🐰小兔兔 /iː/, 🐟小鱼 /ɪ/, 🌙月亮 /uː/ |
| consonant_valley | 28 | 🐷小猪 /p/, 🐦小鸟 /b/, 🐱小猫 /k/ |

定义成就常量（代码级，不存 DB）：
- first_phoneme: 学习第一个音标
- ten_phonemes: 掌握 10 个音标
- all_phonemes: 掌握 48 个音标
- streak_7: 连续 7 天
- streak_30: 连续 30 天
- listen_100: 听辨正确 100 次
- practice_100: 完成 100 次练习

### 12.3 XP/Stars 发放逻辑

完成学习行为时发放：

| 行为 | XP | Stars |
|------|-----|-------|
| 首次访问音标详情 | +5 | — |
| 完成一轮练习（≥80分） | +20 | +3 |
| 完成一轮练习（60-79分） | +10 | +1 |
| 连续学习天数+1 | +5 | — |
| 解锁新成就 | +50 | +10 |

### 12.4 API

**PUT /api/progress/:phonemeId** — 完成学习时：
- 更新 progress 状态
- 发放 XP + stars
- 检查并解锁成就

**GET /api/achievements** — 返回用户成就列表 + 全部成就定义（含进度）

**GET /api/stats** — 已有，增加返回 xp/level/stars/streak

### 12.5 前端类型

`client/src/types/api.ts` 新增：
- `UserResponse` 增加 xp/level/stars
- `StatsResponse` 增加 xp/level/stars/streak
- 新增 `AchievementDef`, `UserAchievement` 类型

## 依赖
- Task 02: 数据层（Prisma 已就绪）

## 产出
- [ ] Schema migration
- [ ] Seed 数据更新
- [ ] XP/Stars 发放服务
- [ ] 成就服务
- [ ] API 路由
- [ ] 前端类型更新
- [ ] typecheck 通过
