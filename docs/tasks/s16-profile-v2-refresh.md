# S16 · profile 页精简换 v2 数据

> 状态:⬜ 未开工 | 类型:前后端 | 依赖:无(独立小任务,不依赖 S15)
> 开工前必读:[s0-conventions.md](./s0-conventions.md)

## 背景 & 目标

用户吐槽 profile 页"数据全部是假的"——现状是元音/辅音进度条、周活动柱状图、最近记录列表(`TodayStats`/`WeekActivity`/`RecentActivity`,数据源 `getProgress`/`getStats`),这套是 v1「荒野音标」学习体系遗留,和用户实际在玩的 v2「声音群岛」(捕声音块/图鉴/家园岛合成/海盗湾 Boss 战)完全对不上,数字长期趴窝不动。

目标:profile 页换成 v2 真实数据,**一屏展示完毕**,不需要滚动才能看到全部核心信息。已用 AskUserQuestion 与用户对齐:

1. 核心数据用"精简版":头像昵称 + 音块余额 + 图鉴收集(已捕获/共 48) + 家园岛已造实体数 + 海盗湾累计胜场 + 已解锁成就数。
2. 静音开关/倒计时速度/清除数据三个设置项**保留但压缩样式**(不做成折叠面板,只是收紧间距/尺寸,减少占用高度)。

## 子任务

### 16.1 后端:新增聚合接口

- `GET /api/profile/summary`(挂在现有 `routes/profile.ts`,复用 `authHook`):一次性返回 profile 页需要的全部 v2 数字,前端不再对 4+ 个模块各发一次请求。
- 返回字段(直接查现有表,不新增 schema、不迁移):
  - `starEnergy`:`User.starEnergy`
  - `codex`: `{ collected, total }` —— `UserPhoneme.count({isCollected:true})` / `Phoneme.count()`
  - `base`: `{ builds }` —— `UserBuild.count({userId})`
  - `battle`: `{ victories }` —— `UserBossState.aggregate({_sum:{victories}})`,聚合到累计胜场(不做"最佳战绩"这类需要额外定义的指标)
  - `achievements`: `{ unlocked, total }` —— 直接复用 `achievement.getAchievements(userId)` 现成返回的 `unlockedCount`/`total`,不重复实现
- 全部只读聚合查询,无写操作,不涉及防刷/结算逻辑。

### 16.2 前端:profile 页重写

- `client/src/api/profile.ts` 新增 `getProfileSummary()`。
- `client/src/routes/profile.tsx`:
  - 顶部身份卡保留(头像选择器 + 昵称编辑 + 用户名),样式不大动。
  - 删除"进度 & 统计"整段(元音/辅音进度条、`TodayStats`、`WeekActivity`、详细统计三宫格、`RecentActivity`),改成一个 5 项统计网格(音块/图鉴/家园岛/海盗湾/成就),`grid-cols-2 sm:grid-cols-3`,卡片精简到图标+数字+一行 label,ideally 无需滚动即可看完。
  - 静音开关、倒计时速度、清除数据三块保持现有分区结构,只压缩 padding/间距(不做折叠交互)。
  - loading/error/empty 三态照旧模式处理(空态:某项为 0 时正常显示"0",不是错误)。
- 新增 i18n key(zh+en):`profile.blocks`(音块余额)、`profile.codexProgress`(图鉴收集)、`profile.baseBuilds`(家园岛建造)、`profile.battleVictories`(海盗湾胜场)、`profile.achievementsUnlocked`(已解锁成就)。旧 `profile.overallProgress`/`profile.stats`/`profile.totalPractices`/`profile.bestStreak` 不再被 profile.tsx 引用后,按 S7 纪律 grep 全仓库确认无其他调用点再删(预期只有 profile 页在用)。

### 16.3 明确不做

- 不删除 `client/src/api/progress.ts`、`client/src/api/stats.ts`、`client/src/components/stats/{TodayStats,WeekActivity,RecentActivity}.tsx`、后端 `getProgress`/`getStats` 服务与路由本身——这几个文件在 profile.tsx 改完后会变成孤儿代码,但"v1 旧 API 去留"是 `docs/task.md` 里单独挂着的另一个二期占位项,不在本任务范围内,本任务只负责让 profile 页不再调用它们。完工报告里如实列出这批孤儿文件供用户后续裁决。
- 不做"海盗湾最佳单日战绩"这类需要额外定义"最佳"口径的指标,用累计胜场代替。
- 不新增 Prisma 迁移、不动现有表结构。
- 不把设置区做成折叠面板(用户已选"保留但压缩样式")。

## 产出与验收

- 前后端 typecheck/build 全绿。
- Playwright 截图:桌面宽度 + 常见移动端宽度(如 390px)各一张,确认核心数据卡片区不需要滚动即可看完(设置区/清除数据允许在首屏之下)。
- 用户实机核对:音块余额、图鉴数、家园岛建造数、海盗湾胜场、成就数与自己账号实际情况一致(不是写死或缓存旧值)。
