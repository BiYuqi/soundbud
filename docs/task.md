# PhonoKids 任务追踪

> 重新立项:游戏化重构「荒野音标:发音勇者」| 最后更新: 2026-07-08
> 主设计文档:[game-design.md](./game-design.md)
> 技术:Fastify + Prisma + SQLite | Vite + React + TS + TailwindCSS + 像素风 CC0 素材

---

## 已完成底座(学习核心 + 数据/导航)

学习核心与基础设施已完成,**保留复用**:

- 项目骨架、Prisma、44/48 音标种子、音频/口型/单词资源
- 学习地图、音标详情、单词关联、四种练习引擎、学习进度、Dashboard、i18n
- **游戏化数据层**(现有 `schema.prisma`:starEnergy / forestXP / forestLevel / UserPhoneme / DailyQuest / Achievement / StoreItem + services + API)→ 新设计**语义 remap 复用**
- **导航骨架**(现有 `BottomTabBar` / `Sidebar`,5 项 IA + 占位页)→ 新设计**语义重定义复用**

> 以下 G 系列为游戏化玩法(发音勇者)的落地任务。

---

## G 系列:发音勇者玩法

| # | 任务 | 一句话 | 类型 | 状态 | 依赖 |
|---|------|--------|------|------|------|
| G1 | [g1-pixel-art-foundation](./tasks/g1-pixel-art-foundation.md) | 像素美术底座:CC0 素材接入 + tile/精灵渲染 + UI 皮肤 + 动效基建 | 前端 | ✅ | — |
| G2 | [g2-data-remap](./tasks/g2-data-remap.md) | 数据层:发音怪 seed 重写 + 语义 remap + UserBuild + 勇者成长常量 + API | 后端 | ✅ | 现有 schema |
| GS | [gs-shell-remap](./tasks/gs-shell-remap.md) | 外壳收尾:导航 IA 改名 + 布局全屏(PageContainer 按页自决宽度) | 前端 | ✅ | G1 |
| G3 | [g3-continent-map](./tasks/g3-continent-map.md) | 大陆地图:区域揭雾 + 神庙节点(tile 渲染) | 前端 | ✅ | G1,G2 |
| G4 | [g4-shrine-learning](./tasks/g4-shrine-learning.md) | 神庙学习页:听音→口型→规则→单词(详情页冒险皮肤化) | 前端 | ⬜ | G1,G3 |
| G5 | [g5-battle-system](./tasks/g5-battle-system.md) | ★战斗系统:练习引擎→回合制战斗(HP/连击/暴击/Boss/胜负/掉落) | 前端 | ⬜ | G1,G4 |
| G6 | [g6-victory-growth](./tasks/g6-victory-growth.md) | 攻克结算 + 角色成长(经验/升级/HP/技能 + 掉落入库) | 前后端 | ⬜ | G2,G5 |
| G7 | g7-base-building † | 据点建造:网格摆放(蓝图/放置/移动/删除)+ 领地视觉升级 | 前后端 | ⬜ | G1,G6 |
| G8 | g8-craft-workshop † | 建造工坊:材料→蓝图经济闭环(商店语义) | 前后端 | ⬜ | G2,G7 |
| G9 | g9-base-home † | 据点大本营首页:勇者状态+每日任务+继续冒险+据点预览 | 前端 | ⬜ | G1,G6 |
| G10 | g10-monster-codex † | 发音怪图鉴:已攻克怪+掌握度+战绩 | 前端 | ⬜ | G1,G6 |
| G11 | g11-achievements † | 成就系统:成就列表+解锁通知 | 前后端 | ⬜ | G2,G6 |
| G12 | g12-polish † | 全局打磨:动效/音效/过渡/庆祝/响应式/性能 | 前端 | ⬜ | G3-G11 |

> † G7–G12(M2/M3)详情文档待 M1 定稿后编写,避免后期方案变动返工。G1–G6(M1)已就绪。

```
底座        ██████████  G1✅ G2✅
核心闭环    ███░░░░░░░  G3✅ G4 G5 G6   ← MVP 首刀
据点建造    ░░░░░░░░░░  G7 G8
激励+打磨   ░░░░░░░░░░  G9 G10 G11 G12
```

**状态标记**:`⬜` 未开始 | `🔄` 进行中 | `✅` 已完成

---

## 依赖图

```
G1 (像素美术底座) ─┐ 基石(所有前端页依赖)
G2 (数据层 remap) ─┤ 基石(所有数据依赖)
                   ├─ G3 (大陆地图) ← G1,G2
                   │    └─ G4 (神庙学习) ← G3
                   │         └─ G5 ★战斗 ← G4
                   │              └─ G6 (结算+成长) ← G2,G5
                   │                   ├─ G7 (据点建造) → G8 (工坊)
                   │                   ├─ G9 (大本营首页)
                   │                   ├─ G10 (发音怪图鉴)
                   │                   └─ G11 (成就)
                   └─ G12 (打磨) ← G3–G11
```

## 里程碑交付

| 里程碑 | 任务 | 交付体验 |
|--------|------|----------|
| **M1 可玩闭环** | G1→G2→G3→G4→G5→G6 | 探索地图 → 进神庙学音标 → 打发音怪 → 攻克升级掉材料。**核心游戏成立** |
| **M2 据点** | G7→G8 | 材料回据点自由建造、领地扩张、经济闭环 |
| **M3 激励+打磨** | G9→G10→G11→G12 | 大本营首页、图鉴、成就、动效音效全面打磨 |

## 使用方式

1. 开始任务:状态改 `🔄`,打开对应 `docs/tasks/gX-*.md` 勾选子任务
2. 完成任务:状态改 `✅`,更新进度条
3. 每个 G 任务开工前遵循 CLAUDE.md 流程:需求确认 → 有疑问先问 → 最小变更
