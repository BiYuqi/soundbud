# PhonoKids 任务追踪

> 主设计:[game-design.md](./game-design.md)(v2 声音群岛)| 最后更新: 2026-07-11
> 技术:Fastify + Prisma + SQLite | Vite + React 19 + TS + Tailwind v4 + Tiny Swords 像素素材
> 流程:每个任务 = Fable 写 spec → Sonnet 施工 → 截图关卡 → 用户验收。开工前必读 [s0-conventions.md](./tasks/s0-conventions.md)。

## S 系列:声音群岛(v2)

### 首刀 MVP(已交付)

| # | 任务 | 一句话 | 类型 | 状态 |
|---|------|--------|------|------|
| S0 | [s0-conventions](./tasks/s0-conventions.md) | 施工统一约定(每个任务开工前必读) | — | ✅ |
| S1 | [s1-archipelago-map](./tasks/s1-archipelago-map.md) | 群岛长卷轴地图:7 主题岛,栖息点,云雾解锁 | 前端 | ✅ |
| S2 | [s2-data-remap](./tasks/s2-data-remap.md) | 数据层:catch API + 音块经济 + 48 怪映射 seed + 配方通路 | 后端 | ✅ |
| S3 | [s3-catch-loop](./tasks/s3-catch-loop.md) | 捕声循环:栖息点遭遇 → 听辨 → 捕获 → 音块入账 | 前端 | ✅ |
| S4 | [s4-taming-codex](./tasks/s4-taming-codex.md) | 驯服仪式(≤60s)+ 图鉴 remap | 前端 | ✅ |
| S5 | [s5-word-forge](./tasks/s5-word-forge.md) | 家园岛+合成台:音块拼词 → 单词实体入岛 | 前后端 | ✅ |
| S6 | [s6-loop-tuning](./tasks/s6-loop-tuning.md) | 双循环联调 + FTUE + 首刀验收 | 前后端 | ✅ |

### 改进批次(2026-07-11 立项,来自首刀走查)

| # | 任务 | 一句话 | 类型 | 状态 | 依赖 |
|---|------|--------|------|------|------|
| S7 | [s7-cleanup](./tasks/s7-cleanup.md) | 死代码清理(孤儿页/死 i18n key)+ dev.db 出 git + 桌面 profile 入口 | 前端+仓库 | ✅ | —(勿与 S8 同改 i18n) |
| S8 | [s8-map-revamp](./tasks/s8-map-revamp.md) | 探险页改版:删地图我的岛/顺序反转/左侧索引/HUD 右上角/岛名教材化(r→摩擦)/修栖息点点不动 | 前后端 | ⬜ | —(勿与 S7 同改 i18n) |
| S9 | [s9-style-unify](./tasks/s9-style-unify.md) | 训练场/图鉴/详情/菜单四件套风格统一 + profile 精简换 v2 数据 | 前端 | ⬜ | S8 |

> 建议顺序:S7 → S8 → S9(S7/S8 可并行,但 i18n 文件会冲突,串行最省心)。

### 二期占位(S9 后再拆)

- 再遇复习场玩法化 / 成就每日 / 音效打磨 / 2-7 号岛怪物美术铺量 / getProgress·getStats 旧 API 去留

## 已作废

- v1「荒野音标」全部(G1-G12 + GS,任务文档已删,设计与实现记录见 git 历史)

## 素材备忘

- Tiny Swords 新包+老包(老包 CC0)在 `client/src/assets/pixel/`;Enemy Pack 是 **$15 付费包,不买**——48 怪用现有素材组合
- License:新包个人商用可、禁转售素材本身;`assets/CREDITS.md` 已有条目
- `/map-sample` = 已验收美术基准页,保留勿删;`/pixel-preview` 同为工具页
