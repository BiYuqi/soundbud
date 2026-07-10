# PhonoKids 任务追踪

> 主设计:[game-design.md](./game-design.md)(**v2 声音群岛**,2026-07-10 定稿)| 最后更新: 2026-07-10
> 技术:Fastify + Prisma + SQLite | Vite + React 19 + TS + Tailwind v4 + Tiny Swords 像素素材
> 流程:每个任务 = Fable 写 spec → Sonnet 施工 → 样张/截图关卡 → 用户验收。

## 已完成底座(v1 时期产出,v2 全部复用)

- 学习核心:44-48 音标 seed / 音频 / 口型 / 单词(WordPhoneme 音标序列)/ 四种练习引擎 / 录音器 / 学习进度
- 工程:auth/JWT / i18n / 像素渲染底座(`client/src/pixel/`)/ 导航外壳
- G1 素材接入 · G2 数据层(battle→将再 remap 为 catch)· GS 导航外壳 · G3 大陆地图(视觉已被 /map-sample 方案取代)
- **/map-sample**:Tiny Swords 手工构图样张(用户验收通过),全部岛屿的美术基准

## S 系列:声音群岛(v2)

| # | 任务 | 一句话 | 类型 | 状态 | 依赖 |
|---|------|--------|------|------|------|
| S0 | [s0-conventions](./tasks/s0-conventions.md) | 施工统一约定(每个任务开工前必读) | — | ✅ | — |
| S1 | [s1-archipelago-map](./tasks/s1-archipelago-map.md) | 群岛长卷轴地图:7 主题岛+家园岛,栖息点,云雾解锁;清理旧地图 | 前端 | ⏸️ 60%,断点见文档文末 | /map-sample |
| S2 | [s2-data-remap](./tasks/s2-data-remap.md) | 数据层:catch API + 音块经济 + 48 怪映射 seed + 配方通路 | 后端 | ✅ | —(勿与他人同改 types) |
| S3 | [s3-catch-loop](./tasks/s3-catch-loop.md) | 捕声循环:栖息点遭遇 → 听辨 → 捕获 → 音块入账 | 前端 | ⬜ | S1,S2 |
| S4 | [s4-taming-codex](./tasks/s4-taming-codex.md) | 驯服仪式(≤60s)+ 图鉴 remap | 前端 | ⬜ | S3 |
| S5 | [s5-word-forge](./tasks/s5-word-forge.md) | 家园岛+合成台:音块拼词 → 单词实体入岛(UserBuild) | 前后端 | ⬜ | S2,S3 |
| S6 | [s6-loop-tuning](./tasks/s6-loop-tuning.md) | 双循环联调 + FTUE + 首刀验收 | 前后端 | ⬜ | S3,S4,S5 |
| S7+ | (二期占位) | 再遇复习场 / 我的岛首页 / 成就每日 / 音效打磨 / 2-7 号岛铺量 | — | ⬜ | S6 定稿后拆 |

> † 详情文档在轮到该任务时由 Fable 撰写,避免方案再变造成文档返工。
> **MVP 首刀 = S1→S6**:元音草原岛(12 怪)+ 家园岛 + ~20 配方,双循环完整跑通。

## 已作废

- v1 G4-G12(神庙学习/回合战斗/据点建造等,设计见 git 历史中的旧 game-design.md 与 docs/tasks/g4-g6 文档)
- 旧「12-gamification」stash(勿 apply,待 drop)

## 素材备忘

- Tiny Swords 新包+老包(老包 CC0)已在 `client/src/assets/pixel/`;Enemy Pack 是 **$15 付费包,不买**——48 怪用现有素材组合:哥布林 3 体型×4 色 + 骑士/人类单位×4-5 色 + 配件叠加
- License:新包个人商用可、禁转售素材本身;`assets/CREDITS.md` 待补 Tiny Swords 条目(S1 内做)
