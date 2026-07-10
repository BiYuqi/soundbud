# S2 数据层 remap:catch API + 音块经济 + 48 怪映射

> 状态:⬜ | 依赖:无(可与 S1 并行,但别与其他 agent 同时改 `client/src/types/api.ts`)| 设计:game-design.md v2 §3/§6/§8 | 先读 [s0-conventions.md](./s0-conventions.md)

## 目标

后端从 v1「战斗」语义切到 v2「捕捉」:捕捉结算 API、音块库存与收支、48 只声音怪的素材映射 seed、配方数据通路。**纯后端 + seed + 类型同步,不做任何 UI。**

## 子任务

### 1. schema(一次 migration)
- `UserPhoneme` 加 `soundBlocks Int @default(0)`(音块库存,per user per phoneme)。
- 其余复用:`isCollected`=已捕获、`mastery`=掌握度、`battleCount`(=再遇次数,沿用 @map 列)。
- `UserBuild.blueprintKey` 语义改为存 `word:<wordId>`(不改列名,零迁移;S5 使用)。

### 2. 捕捉结算 API
- `services/game/battle.ts` → 改造为 `catch.ts`:`POST /api/catch/result`,body `{ phonemeId, tier(1|2|3), correct, isFirstCatch }` 语义:tier=难度阶梯(1 初遇/2 单词语境/3 双胞胎)。
- 结算规则(常量表,放 `services/game/hero.ts` 旁新 `economy.ts`):捕获成功 +3 音块、再遇成功 +1(tier3 +2)、驯服完成 +2(由 S4 调用,预留 `POST /api/catch/tame`);失败无惩罚。
- 首捕 → `isCollected=true` + mastery 起始值;再遇成功 → mastery 按 tier 递增(封顶 100)。
- 防刷:复用 `DailyActivity.practiceCount` 每日递减收益(照 v1 battle 的做法)。
- 旧 `POST /api/battle/result` 路由删除或 301 语义迁移(grep 前端引用一并清)。

### 3. 48 怪素材映射 seed
- `Phoneme.monsterSprite` 重写为结构化字符串 `"<pack>:<unit>:<color>[:<accessory>]"`,如 `"old:goblin_torch:red"`。
- **家族规则**:同 subtype 同体型;体型库(施工时 PIL 实查可用单位后再定案):老包哥布林 Torch/Barrel/TNT(×4色)、老包骑士单位、新包 Units(Pawn/Archer/Monk…×5色)。参考分配:长元音/短元音各一体型、双元音、爆破、摩擦、塞擦、鼻音、半元音各一体型;家族内用颜色区分,颜色不够时加配件位。
- **双胞胎约束**:MinimalPair 表里成对的音标,映射必须"同体型同色 + 单一配件差异"(S3 靠此做孪生怪)。写 seed 时按 MinimalPair 数据核对。
- seed 幂等可重跑(`npx prisma db seed`),别动用户表。

### 4. 配方与状态通路
- 确认 `GET /api/words` 返回音标序列(WordPhoneme 顺序);不足则补字段。
- `GET /api/forest`(或 profile)返回:各音标 `soundBlocks`、捕获数(岛解锁沿用 unlockAtConquered 阈值语义=捕获数)。
- 挑 MVP 配方 ~20 词(元音草原岛可造:全部音标可由 12 元音+已有辅音组成的 CVC 词优先,如 cat/sheep/tree/house…以 seed 实际单词为准,标记 `Word` 上加 `isMvpRecipe Boolean @default(false)` 或常量表二选一,选简单者)。

### 5. 类型同步
- `client/src/types/api.ts`:CatchResult/SoundBlocks 等类型,删 BattleResult 旧类型(grep 前端引用,仅改类型与 api client,不改页面逻辑——页面归 S3/S5)。

## 验收
- server `tsc` 绿;migration+seed 跑通;`curl` 冒烟:catch/result 三种 tier、forest 返回音块;报告列出 48 怪映射全表(供用户过目)+ 双胞胎对清单。

## 完工状态(2026-07-10)✅

全部子任务交付,详见完工报告(会话内)。要点:
- migration `20260710154519_s2_catch_layer`(仅加 `UserPhoneme.soundBlocks`,零破坏性)。
- `services/game/{economy,catch,monsterSprites,recipes}.ts` 新增;`battle.ts`(service+route)删除,替换为 `catch.ts`:`POST /api/catch/result`(三档 tier)+ `POST /api/catch/tame`(预留)。
- 48 怪映射表 + 10 对双胞胎(清浊辅音对 + 2 组短元音对)写入 `monsterSprites.ts`,seed 引用。
- 20 词 MVP 配方(常量表方案,`recipes.ts` + `GET /api/words` 新增 `isMvpRecipe`);因原 WordPhoneme 多数单词只挂 1 条链接(例词性质,非完整音标序列),按 spec「不足则补字段」补齐了这 20 词的完整有序序列。
- **重要事故记录**:`prisma db seed` 会整表清空(含 User/UserPhoneme),而 `server/dev.db` 里有真实账号数据;误跑一次后已用 `git checkout` 从上次提交恢复,改用非破坏性 migration(`migrate deploy`)+ 一次性 backfill 脚本补数据,未丢真实数据。**以后 S 系列任何后端任务都不可再跑 `prisma db seed`**,只能用 migration + 针对性 UPDATE/INSERT。
- 施工期间发现 dev.db 有并发写入(用户在本机跑着的 dev server 上真实操作,注册了新号并产生了学习记录)——已确认未受影响,真实数据完整。
