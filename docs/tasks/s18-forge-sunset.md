# S18 · 合成玩法退役(Forge Sunset)

> 状态:✅ 已交付(2026-07-16,用户验收通过) | 类型:前后端 | 依赖:无(建议本任务打头阵,先拆后建);动 i18n,串行
> 开工前必读:[s0-conventions.md](./s0-conventions.md) + 主设计 [game-design.md §12](../game-design.md)
> 用户拍板(2026-07-16):**砍掉合成玩法**。世界成长改由音标学习(驯服)直接驱动(S20),不做装修游戏。

## 背景 & 目标

Living World 设计定案:世界区没有按钮、不做装修/堆积。S5 的合成台、S13 的小客人订单整体退役。本任务负责干净地拆,并处置三条连锁依赖(军团、FTUE、音块经济)。

## 子任务

### 18.1 前端拆除

- 删 `ForgePanel.tsx`、`OrderSheet.tsx`、`OrderGuest.tsx` 及 base.tsx 中合成台/订单/音块背包相关 UI 与状态;`client/src/api/base.ts` 里 forge/order/recall 相关请求函数与 `types/api.ts` 对应类型同步裁剪。
- `WordEntitySprite` 与已合成实体的岛上渲染一并下线(世界区将由 S20 的代表物接管;老账号已合成的词不再显示,数据不删,见 18.4)。
- `routes/profile.tsx` 若引用 builds/合成数据(v2 数据卡等),同步摘除该卡片或显示占位——只摘不重排,整页改版归 S22。
- i18n:清理 forge/order/backpack 相关 key(zh/en 同步),grep 兜底不留死 key。
- **过渡期说明**:音块余额自本任务起暂时无处展示(base 背包已删,S22 小屋页才恢复展示),这是预期状态,**不要自行发明新的展示位**。

### 18.2 连锁处置 A:海盗湾军团改源

- 现状:`legion` = 已合成单词实体,`LEGION_AUTO_DAMAGE` 助阵加伤(展示已删,机制在)。
- 改为:**军团 = 已驯服音标怪**(UserPhoneme tamed),服务端 battle service 换数据源,前端 `BattleTodayResponse.legion` 类型语义同步更新。
- **配平目标(给死,别自由发挥)**:老玩家典型进度(驯服 10-15 只)下的军团总加伤 ≈ 改动前 8-10 个实体的加伤;满驯服 48 只时军团伤害占一回合总伤害不超过 ~40%(听辨主伤仍是大头)。新系数写进 `economy.ts` 常量并注释推导过程。
- 语义顺了:驯服的伙伴帮你打海盗,学习→战力闭环保留。

### 18.3 连锁处置 B:FTUE

- 新号判定 `forest.monsters.length === 0 && base.builds.length === 0` → 只看 monsters(`FtueContext.tsx:65` 附近,文件顶部有步骤注释,**先读注释再动**)。
- FTUE 教学步骤中合成环节整段删除(含 step4「点开合成台」及其高亮/庆祝逻辑,S11 验收时改过这一步,见 git 历史),步骤编号重排,流程终点改为「回岛看世界」;`ftue.status` 达成 done 的条件与海盗湾解锁(`battleLocked`)重新核对(不许出现永远解不了锁的死局);存量账号 localStorage 里卡在旧步骤号的状态要能平滑迁移(检测到越界步骤按 done 处理)。

### 18.4 连锁处置 C:数据与 API

- 服务端:`forge.ts`、`order.ts` service 与对应路由下线;`GET /api/base` 响应裁剪(builds/order 字段移除或置空,前端同步改 types),**但音块余额字段必须保留**(S22 小屋页与捕声奖励入账都要用);`routes/profile.ts`、`stats.ts` 等处对 UserBuild/UserOrder 的引用一并摘除或置 0。
- Prisma:`UserBuild`、`UserOrder` 表**停写保数据**,本批次不删表不出 migration(回滚成本为零;删表放二期裁决)。
- 音块经济:**保留获取**(捕获/快答奖励不动,捕声循环零改动),失去消耗出口后降级为「积分」;余额展示迁到小屋页(S22),base 页不再展示。消耗新出口(商店/装扮等)二期再议。

### 18.5 任务台账

- S15(配方扩容)正式作废;S13 的订单/实体游走部分随拆除作废,S13 文档补一行归档说明。

## 产出与验收

- 两端 typecheck/build 全绿;全站 grep 无 forge/order/backpack **语义**残留(Prisma 生成物、`npm run build`、battle.tsx 的 `buildQuestionQueue` 之类无关标识符不算,别为了 grep 干净去改无关命名)。
- 老账号(有历史 builds 数据)登录不报错、不丢音块余额;新号 FTUE 全程可走通;海盗湾军团加伤生效且数值合理。
- Playwright 截图:拆除后的 /base、海盗湾一场完整 Boss 战。
