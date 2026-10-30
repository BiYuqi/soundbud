# S25 · 纯前端化(单用户 + localStorage)并部署 Vercel

> 状态:⬜ spec 已定,待施工 | 类型:前端为主 + 部署 | 依赖:S24(已完成)、S22 收尾;**取代 S23**
> 用户定案(2026-10-30):纯前端、存本地数据就够;单用户无登录;localStorage;**`server/` 原样保留但不再使用、本任务不改它**;先把前端部署出去。

## 背景 & 目标

原架构是 Fastify + SQLite + JWT(见 CLAUDE.md「Architecture Principles」第 2、3 条)。现决定把所有数据逻辑搬到浏览器,
前端不再请求 `/api`,也不再依赖后端托管 `/assets`,产物是纯静态站点,部署到 Vercel 免费档(零服务器、零数据库)。

> ⚠️ 这是架构级变更:CLAUDE.md 的 Tech Stack(Backend)、Architecture Principles 第 2/3 条、API Conventions 需在收尾时同步改写,标注「server/ 已停用保留」。

## 方案(要点)

**保持调用点不动**:前端 13 个文件通过 `client/src/api/*.ts`(auth/phonemes/words/progress/practice/stats/profile/forest/catch/base/battle/achievements,共 ~226 行)访问后端。
做法是**把这些模块的实现换成本地版**(函数签名与返回类型不变),页面/组件基本不改,diff 最小。

| 原后端能力 | 本地化方式 |
|---|---|
| 48 音标 / 单词 / 口型 / 音频清单(`seed.ts` 1426 行写入 SQLite) | 写一次性脚本把 seed 数据导出为 `client/src/data/*.json`(或 ts),打进前端 bundle;**脚本不改 seed.ts,只读它** |
| 用户数据(UserPhoneme / LearningProgress / PracticeRecord / UserBossState / DailyActivity / DailyQuest / Achievement / StoreItem 等) | 统一存 localStorage,单个命名空间 key(如 `phonokids:v1`),带 schema 版本号以便日后迁移;读写封装在 `client/src/storage/` |
| 业务逻辑(`server/src/services/*`:练习出题/判分 385 行、进度、音标查询;`routes/stats|store|catch|battle|profile` 内联逻辑) | **移植**到 `client/src/services/`(纯函数、可单测);判分保持确定性规则,与原逻辑逐条对照 |
| 认证(注册/登录/JWT/401 跳登录) | 删除:无登录。首次打开自动建默认档案(昵称/头像可在 Settings 改);`AuthContext` 简化为「当前档案」Context,删 `/login` `/register` 路由与 401 处理 |
| `/assets/*` 音视频(Fastify static,18.4MB:audio 3.4M + video 15M) | `assets/audio|video` 复制到 `client/public/assets/`,路径保持 `/assets/...` 不变(数据里的 URL 零改动);`vite.config.ts` 去掉 dev proxy |
| 清除学习数据 `DELETE /profile/data` | 清 localStorage 命名空间 |

## 子任务

- 25.0 **盘点**(先做,产出写回本文档):逐个 route/service 列出读写了哪些表、返回什么结构;确认哪些接口有「服务端随机/时间」依赖(出题随机、每日任务生成、Boss 每日状态),决定本地如何复现;确认 `PracticeRecord` 等数据量,评估 localStorage 5MB 是否够(预计够)
- 25.1 数据导出脚本 + 静态数据落地(`client/src/data/`)
- 25.2 `client/src/storage/`:读写封装、版本号、默认档案初始化、损坏数据兜底(解析失败不白屏)
- 25.3 逐模块替换 `client/src/api/*`(顺序:phonemes → words → progress → practice → catch → base/forest → profile → stats → store → battle → achievements/daily-quests);每换一个,对应页面手动走一遍
- 25.4 去登录:精简 AuthContext、删 login/register 页与路由守卫、FTUE 与「首次进入」流程接新档案初始化
- 25.5 资源迁移到 `client/public/assets/`,`vite.config.ts` 清理 proxy;`CREDITS.md` 位置核对
- 25.6 `dev.sh` 简化为只启动 client(server 相关步骤注释保留说明);`client/package.json` 清理无用依赖(`@fastify/cors`、`@fastify/static`、`fastify` 这三个是**误装在 client 里**的,一并移除,先报用户)
- 25.7 部署:`client/vercel.json`(SPA 回落 rewrites、`/assets` 长缓存头);Vercel 项目 Root Directory = `client`,Build = `npm run build`,Output = `dist`;**`vercel login` 需用户本人执行**(`! vercel login`),或用户在网页端导入 Git 仓库
- 25.8 文档:CLAUDE.md 架构段、`docs/architecture.md`/`backend.md` 加「已停用」注记;`task.md` 登记,S23 标作废

## 25.0 盘点结论

> 盘点对象:`server/src/routes/*`、`services/*`、`services/game/*`、`prisma/schema.prisma`。client 实际只有 12 个 api 模块在用;**`store`(商店/开宝箱)与 `daily-quests` 路由前端没有对应 api 模块、没有任何调用方**,故不移植接口,仅移植被 `PUT /progress` 间接更新的每日任务进度。

| 接口(client api 函数) | 读/写的表 | 随机 / 时间依赖 | 本地落点 |
|---|---|---|---|
| `GET /phonemes[/:id]`(getPhonemes/getPhoneme) | Phoneme、PhonemeAudio、MouthShape、WordPhoneme、Word(静态);LearningProgress(读) | 无 | `services/phoneme-service.ts` |
| `GET /words[/:id]`(getWords/getWord) | Word、WordPhoneme、Phoneme、PhonemeAudio(静态) | 无 | `services/word-service.ts` |
| `GET/PUT /progress[/:id]`(getProgress/getPhonemeProgress/updateProgress) | LearningProgress 读写;PUT 另写 UserPhoneme、User(starEnergy/forestXP/forestLevel)、DailyActivity、DailyQuest、Achievement | 本地日期(每日学习奖励/每日任务)、小时(night_owl 成就) | `progress-service.ts` + `progress-update-service.ts` |
| `POST /practice/generate`(generateQuestions) | Phoneme、Word、WordPhoneme、PhonemeAudio(只读) | **Math.random**(洗牌、抽题、干扰项、spell 选位、minimal 选放哪个音) | `practice-service.ts` |
| `POST /practice/submit`(submitAnswers) | 写 PracticeRecord;读写 LearningProgress | createdAt=当前时间 | 同上 |
| `POST /catch/result`、`/catch/tame` | UserPhoneme、DailyActivity(再遇每日预算,按音标计)、LearningProgress、Achievement | 本地日期(每日预算) | `catch-service.ts` |
| `GET /forest`、`GET /base` | User(hero 数值)、UserPhoneme、Phoneme | 无 | `forest-service.ts` |
| `GET /profile/summary`、`PUT /profile`、`DELETE /profile/data` | UserPhoneme、Phoneme、UserBossState、Achievement;User(nickname/avatar/autoJumpToNext);删 PracticeRecord+LearningProgress | 无 | `profile-service.ts` |
| `GET /stats` | LearningProgress、PracticeRecord、Phoneme | 当前时间、本地日期(streak、近 7 天) | `stats-service.ts` |
| `GET /battle/today`、`POST /battle/settle` | UserBossState(按 day)、UserPhoneme;奖励入账复用 settleCatch | 本地日期(每日 Boss 重置) | `battle-service.ts` |
| `GET /achievements` | Achievement | 无 | `achievement-service.ts` |
| auth(register/login/JWT) | User | — | 删除,默认档案 id=1 |

**服务端随机/时间依赖结论**:出题随机直接用 `Math.random`;所有「每日」逻辑(再遇奖励预算、每日学习奖励、每日任务、Boss 血量)用**本机本地日期**(`localDateKey`,原后端是 UTC 日期,时区边界行为会略有不同);`night_owl` 用本机小时。无任何需要服务端时钟的逻辑。

**存档结构**(`phonokids:v1`,`storage/save-schema.ts`):profile、hero(starEnergy/forestXP/forestLevel/streak)、learningProgress、practiceRecords、userPhonemes、bossStates、dailyActivities、dailyQuests、achievements、nextIds。静态种子(音标/单词/口型等)不入存档,打进 bundle(`src/data/*.json`)。

**容量评估**:PracticeRecord 每条约 150~500 B(含 mistakes JSON),按每天 10 次、一年 3650 条估约 1~2 MB;DailyActivity/DailyQuest 只保留「今天」(往日记录在新一天首次写入时清掉,原表也只按今日维度读取);其余表 ≤48 行。5 MB 配额足够。

**移植时发现的与原逻辑「不一致/可疑」处(均按原样保留,未改规则)**:
1. `recentMistakes` 恒为空:`submitAnswers` 存的错题项没有 `phonemeId`,而 stats 按 `phonemeId` 聚合。
2. 成就奖励只在 `PUT /progress` 路径发放;`catch`/`battle` 路径解锁成就但不发奖励。
3. `User.streak` 没有任何路由更新(`streakReward` 无调用方),`streak_3/7/30` 成就实际不可达。
4. `night_owl` 条件是 `hour >= 21 || hour < 5`,与文案「晚上 9 点后」不完全一致。
5. 练习答错会把该音标 `LearningProgress.status` 写回 `learning`(含已 completed 的)。
6. `DELETE /profile/data` 原只删 PracticeRecord + LearningProgress,不动捕获/音块/Boss/成就;本任务按本文档要求改为重置整份存档(保留昵称/头像/自动跳转),见 `profile-service.ts`。
7. seed 里 8 个 MVP 配方词(tree/cloud/...)各只有 1 条 WordPhoneme 链接,seed 注释所说的「S5 backfill」不在 seed.ts 里;`fix-positions.ts`(修正 position)也不在 seed 流程里,导出的数据 = 纯 seed.ts 结果。`server/dev.db` 为空文件,没有别的数据源可比对。

## 风险 & 注意

- **数据只存在当前浏览器**:清缓存/换设备/换浏览器即丢。建议顺带提供「导出/导入存档(JSON 文件)」按钮——**属新功能,不在本任务范围,需用户另行确认**
- 现有线上/本地 SQLite 里的旧进度**不迁移**(用户已选单用户本地、server 不再使用);若要保留当前进度需另议
- 移植判分/统计逻辑是最大工作量与出错点,25.0 盘点后再估时;必须与原 service 对照,不得「顺手简化」
- Vercel 免费(Hobby)限个人非商用;纯静态无函数超时问题,18MB 资源在 CDN 限额内
- 音频文件名含 IPA 字符(如 `ʊə.aac`),URL 编码与 Vercel 静态托管需实测

## 验收

- 断网(或不起 server)状态下 `npm run build && npm run preview` 全流程可用:首次进入 → 首捕 → 驯服 → 练习 → 海盗湾 → 商店 → 设置/成就;刷新后数据仍在
- 控制台与 Network 面板无任何 `/api` 请求
- 线上 Vercel URL 同上走通,音频/视频均可播放
- `client` 的 `npm run typecheck` / `npm run build` 通过
