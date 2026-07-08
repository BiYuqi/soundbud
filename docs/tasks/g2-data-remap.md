# G2: 数据层 remap + 扩展

> 依赖:现有 `server/prisma/schema.prisma`(游戏化字段已在) | 里程碑:M1
> 关联:[game-design.md §8 数据层](../game-design.md)

## 目标

在现有 schema 上做**语义 remap** 为主、少量新增,支撑「发音怪战斗 + 角色成长 + 据点建造」。避免大改结构。

## 子任务

### G2.1 Seed 文案重写(精灵 → 发音怪)
- [x] `Phoneme.spriteName/spriteEmoji/spriteIntro` 复用为**发音怪**名字/形象/介绍,重写 48 条冒险风文案
- [x] `Phoneme.region` 细化为大陆区域归属(对齐 subtype:单元音/双元音/爆破/摩擦/鼻音/半元音…)
- [x] 每只怪配像素怪物精灵(引用 G1 素材;字段存素材 key,预留替换)

### G2.2 语义 remap(不改结构,改 UI/常量含义)
- [x] `starEnergy` → 材料货币(常量/文案)
- [x] `forestXP` → 勇者经验;`forestLevel` → 勇者等级
- [x] `UserPhoneme.isCollected` → 已攻克;`mastery` → 掌握度
- [x] `UserPhoneme.spriteLevel/fedCount` → 改为 `battleCount`/精通等级(复习强化次数)— **需 migration**

### G2.3 新增
- [x] `UserBuild { id, userId, blueprintKey, gridX, gridY }`(据点建造,供 G7)— migration
- [x] `StoreItem.type` 扩展支持 `blueprint`(建造蓝图)、`skill`(技能)
- [x] 勇者成长常量:等级→经验曲线、等级→HP、技能解锁表(常量文件,不入库)

### G2.4 API
- [x] `GET /api/forest`(据点/勇者状态)按新语义调整返回
- [x] `POST /api/battle/result`(战斗结算:攻克/掌握度/经验/掉落材料/升级/成就检查)— 供 G5/G6
- [x] 复用现有 `DailyActivity` 防刷;能量发放规则按战斗改造
- [x] 前端类型同步 `client/src/types`

## 产出
- [x] Prisma migration + `npx prisma db seed`(48 发音怪 + 商店/蓝图)
- [x] 勇者成长常量
- [x] 战斗结算 service(含防刷 + 成就检查)
- [x] API 路由 + 前端类型
- [x] typecheck 通过

## 备注
- 战斗过程态(HP/伤害)**不入库**,纯前端会话态;只落库结果。
- 坚持单一货币,不引入多材料。

## 完成说明(2026-07-08)
- **Schema**:`Phoneme.monsterSprite` 新增;`UserPhoneme.fedCount→battleCount` / `spriteLevel→masteryLevel`(用 `@map` 复用旧列,**零数据迁移**);新增 `UserBuild` 模型(仅建模,建造 API 属 G7)。migration `20260708034408_g2_battle_layer`。
- **常量**:`services/game/hero.ts`(等级→经验曲线 `HERO_XP_CURVE`、`heroMaxHp`、`HERO_SKILLS` 技能解锁表、`BATTLE_REWARDS`/`BATTLE_LIMITS` 经济、`BATTLE_BALANCE` 战斗平衡首版参考)。`services/game/regions.ts`(7 大陆区域 + `regionForSubtype`)。
- **Seed**:48 发音怪文案(`MONSTERS` 表覆盖 name/intro)、region 按 subtype、`monsterSprite` 占位 key `td:NN`(**G5 按 /pixel-preview 精确回填**)、商店加 6 蓝图 + 3 技能。
- **API**:`POST /api/battle/result`(battle.ts:攻克/掌握度/经验/掉落/升级/成就 + 再战每日防刷);`GET /api/forest` remap 为勇者/据点状态;移除 `/api/feed`(喂精灵废弃)、`feed_20` 成就→`battle_20`。前端类型 `client/src/types/api.ts` 同步。
- **占位/后续**:monsterSprite 像素 key、`BATTLE_BALANCE` 数值待 G5 调手感;UserBuild 建造 API 待 G7;`constants.ts` 里 `FOREST_STAGES`/`computeForestLevel`/`ENERGY_COSTS.FEED_SPRITE` 已成死代码(未删,待 G7/G9 清理)。
- 验证:server `npm run build`(tsc 严格)✅、client `npm run typecheck` ✅、`prisma db seed` ✅、battle 结算端到端(首次攻克/再战限领/失败无惩罚/404)✅。
