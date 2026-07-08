# G2: 数据层 remap + 扩展

> 依赖:现有 `server/prisma/schema.prisma`(游戏化字段已在) | 里程碑:M1
> 关联:[game-design.md §8 数据层](../game-design.md)

## 目标

在现有 schema 上做**语义 remap** 为主、少量新增,支撑「发音怪战斗 + 角色成长 + 据点建造」。避免大改结构。

## 子任务

### G2.1 Seed 文案重写(精灵 → 发音怪)
- [ ] `Phoneme.spriteName/spriteEmoji/spriteIntro` 复用为**发音怪**名字/形象/介绍,重写 48 条冒险风文案
- [ ] `Phoneme.region` 细化为大陆区域归属(对齐 subtype:单元音/双元音/爆破/摩擦/鼻音/半元音…)
- [ ] 每只怪配像素怪物精灵(引用 G1 素材;字段存素材 key,预留替换)

### G2.2 语义 remap(不改结构,改 UI/常量含义)
- [ ] `starEnergy` → 材料货币(常量/文案)
- [ ] `forestXP` → 勇者经验;`forestLevel` → 勇者等级
- [ ] `UserPhoneme.isCollected` → 已攻克;`mastery` → 掌握度
- [ ] `UserPhoneme.spriteLevel/fedCount` → 改为 `battleCount`/精通等级(复习强化次数)— **需 migration**

### G2.3 新增
- [ ] `UserBuild { id, userId, blueprintKey, gridX, gridY }`(据点建造,供 G7)— migration
- [ ] `StoreItem.type` 扩展支持 `blueprint`(建造蓝图)、`skill`(技能)
- [ ] 勇者成长常量:等级→经验曲线、等级→HP、技能解锁表(常量文件,不入库)

### G2.4 API
- [ ] `GET /api/forest`(据点/勇者状态)按新语义调整返回
- [ ] `POST /api/battle/result`(战斗结算:攻克/掌握度/经验/掉落材料/升级/成就检查)— 供 G5/G6
- [ ] 复用现有 `DailyActivity` 防刷;能量发放规则按战斗改造
- [ ] 前端类型同步 `client/src/types`

## 产出
- [ ] Prisma migration + `npx prisma db seed`(48 发音怪 + 商店/蓝图)
- [ ] 勇者成长常量
- [ ] 战斗结算 service(含防刷 + 成就检查)
- [ ] API 路由 + 前端类型
- [ ] typecheck 通过

## 备注
- 战斗过程态(HP/伤害)**不入库**,纯前端会话态;只落库结果。
- 坚持单一货币,不引入多材料。
