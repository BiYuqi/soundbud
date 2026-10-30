# PhonoKids 任务追踪

> 主设计:[game-design.md](./game-design.md)(v2 声音群岛 + §11 趣味补丁 + §12 Living World)| 最后更新: 2026-07-16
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
| S8 | [s8-map-revamp](./tasks/s8-map-revamp.md) | 探险页改版:删地图我的岛/顺序反转/左侧索引/HUD 右上角/岛名教材化(r→摩擦)/修栖息点点不动 | 前后端 | ✅ | —(勿与 S7 同改 i18n) |
### 趣味化批次(2026-07-13 立项,来自孩子实测「包了个皮,没意思」;设计统筹见 [game-design.md §11](./game-design.md))

| # | 任务 | 一句话 | 类型 | 状态 | 依赖 |
|---|------|--------|------|------|------|
| S10 | [s10-sfx](./tasks/s10-sfx.md) | 全站芯片音效系统(WebAudio 合成,零素材)+ 静音开关 + 现有页面接线 | 前端 | ✅ | — |
| S11 | [s11-encounter-countdown](./tasks/s11-encounter-countdown.md) | 遭遇倒计时(3/5/8s 可配,双胞胎+2s):超时=怪逃走,快答音块+1;捎带「再遇」等文案儿童化 | 前端+后端小改 | ✅ | S10 |
| S12 | [s12-tame-speech](./tasks/s12-tame-speech.md) | 驯服页布局重做 + 真录音跟读评测(腾讯SOE/讯飞双 adapter 填 key 即用,DeepSeek 评语,无 key 降级) | 前后端 | ✅(跟读部分已被 S24 移除) | S10;key 用户注册 |
| S13 | [s13-island-alive](./tasks/s13-island-alive.md) | 我的岛活化:繁荣度视觉成长 + 实体游走互动 + 每日小客人订单 | 前后端 | ✅ | S10 |
| S14 | [s14-pirate-bay](./tasks/s14-pirate-bay.md) | 训练场改造成「海盗湾」听辨 Boss 战(健身环模式)+ 单词军团助阵 | 前后端 | ✅ | S10、S11 |
| S15 | [s15-recipe-expansion](./tasks/s15-recipe-expansion.md) | 合成配方扩容:8 词太少且可无限重复建造,家园岛体验单薄,扩充可合成词库(+/或限制重复) | 前后端 | ❌ 作废(2026-07-16 合成玩法整体退役,见 S18) | S5、S13 |
| S16 | [s16-profile-v2-refresh](./tasks/s16-profile-v2-refresh.md) | profile 页精简换 v2 数据:一屏展示音块/图鉴/家园岛/海盗湾/成就,砍掉 v1 学习体系旧图表 | 前后端 | ❌ 作废(2026-07-16 并入 S22 小屋页) | 无 |

> 建议顺序:**S10 → S11 → S14(孩子最想要的爽感三连)→ S13 → S12**。全部动 i18n,一律串行。S12 的云账号 key 可提前注册,不阻塞其他任务。**实际施工顺序是 S10→S11→S12→S13→S14**(用户跳过了原定的 S14 优先,先做了 S12/S13,S14 最后补上)。S15 是 S13 验收时用户当场提出的追加需求,2026-07-14 调研发现现有两包素材库基本无法扩容新词(见任务文档),讨论过程中用户实际诉求几经转折(先问"合成物有什么用"→S14 军团机制已回答→最终定位为纯视觉问题:S13 的繁荣度装饰"杂物感"),已作为 S13 追加变更处理并交付,S15 本体(扩词库)仍未定案,悬而未决。

### 图鉴重构批次(2026-07-14 立项)

| # | 任务 | 一句话 | 类型 | 状态 | 依赖 |
|---|------|--------|------|------|------|
| S17 | [s17-codex-three-pages](./tasks/s17-codex-three-pages.md) | 图鉴三级页面重构:首页单屏全览 / 详情页档案栏重排 / 单词页全屏化+迁 /collection/word | 前端 | ⬜ spec 已定,待施工 | 动 i18n,勿与 S15/S16 并行 |

### Living World 批次(2026-07-16 立项,设计统筹见 [game-design.md §12](./game-design.md))

> 定案:整岛即导航(删 Sidebar/BottomTabBar/MobileHeader)、合成玩法退役、世界成长由驯服数驱动、延续像素风外补素材(**只用免费包**)、`/base` 全新铺满视口的大场景、**放弃移动端(桌面 only)**。**施工顺序:S18 → S19 → S20 → S21 → S22**(先拆后建;全部动 i18n,一律串行;S17 图鉴改版建议在本批次前完成或排在 S22 后,勿穿插)。S20/S21 依赖用户下载补充素材,且新素材必须先过 S20.0 目检关卡(S13 杂物感教训)。

| # | 任务 | 一句话 | 类型 | 状态 | 依赖 |
|---|------|--------|------|------|------|
| S19 | [s19-living-world-shell](./tasks/s19-living-world-shell.md) | Living World 外壳:删侧栏底栏,/base 唯一首页,全新铺满视口大岛场景 + 四建筑固定导航 + /settings 收纳杂项 | 前端 | ✅ | S18 建议先行 |
| S18 | [s18-forge-sunset](./tasks/s18-forge-sunset.md) | 合成/订单玩法退役 + 连锁处置(军团改源驯服怪、FTUE、音块降级为积分、表停写保数据) | 前后端 | ✅ | — |
| S20 | [s20-world-growth](./tasks/s20-world-growth.md) | 世界成长:驯服一个音标,岛上长出一个代表物(48 节点,聚落制,演化不堆积) | 前后端 | ✅ 已完成 | S18、S19、素材 |
| S21 | [s21-ambient-life](./tasks/s21-ambient-life.md) | 氛围活层:日夜/云雨彩虹/海浪/小船/小鸟蝴蝶,纯前端零后端 | 前端 | 🟡 施工完成,待用户验收 | S19、素材 |
| S22 | [s22-home-cottage](./tasks/s22-home-cottage.md) | 地图成就建筑撤下,成长/成就/profile 整页并入 Settings,右上角新增金币+进度 HUD(方向已改,原「小屋页」构图作废) | 前后端 | 🟡 施工中 | S19、S18 |
| S24 | [s24-remove-speech](./tasks/s24-remove-speech.md) | 移除跟读评测(无实际功能):驯服页 3 步改 2 步,删评测后端/ffmpeg/第三方 key 依赖;S23 前置 | 前后端 | ✅ | 无 |
| S23 | [s23-vercel-deploy](./tasks/s23-vercel-deploy.md) | Vercel 免费部署:client 静态 + Fastify 改 serverless + Turso 免费库 + 资源迁 public(零付费零服务器) | 前后端+部署 | ❌ 作废(2026-10-30 改走 S25 纯前端) | S24、S22 收尾后 |
| S25 | [s25-frontend-only](./tasks/s25-frontend-only.md) | 纯前端化(单用户无登录 + localStorage):api 层换本地实现、业务逻辑移植、资源迁 public,server/ 保留不动,部署 Vercel | 前端+部署 | ⬜ spec 已定,待施工 | S24、S22 收尾;取代 S23 |

### 二期占位(趣味批次后再拆)

- BGM 背景音乐 / Boss 花样(技能/多 Boss)/ ~~跟读最高星入库~~(S24 作废)/ 贝壳装饰商店 / 成就每日 / 2-7 号岛怪物美术铺量 / getProgress·getStats 旧 API 去留(S16 施工后这批会变孤儿代码,去留仍待用户裁决)

## 已作废

- v1「荒野音标」全部(G1-G12 + GS,任务文档已删,设计与实现记录见 git 历史)
- 全站风格统一任务(羊皮纸/日志质感方向,2026-07-13 用户裁定作废,任务文档已删;文案儿童化并入 S11,训练场空状态并入 S14,profile 精简移入二期占位)
- Kenney 素材家族(tinydungeon/uipack)及其代码(`pixel/sheets|tiles|Sprite|TileGrid`、`PixelPanel 系`、`/pixel-preview` 页、`.pixel-border`)已于 2026-07-13 全部删除

## 素材备忘

- **2026-07-16 起素材源扩容**(Living World 批次):`client/src/assets/pixel/` 下除 Tiny Swords 两包外,新增 8 个免费补充包——FarmingCrops16x16(CC0)/ Animals(Stojkea)/ PixelArtBird16x16 / butterfly-1.0(CC-BY)/ TopDownBoat(CC-BY 4.0)/ SproutLandsSprites(⚠️禁商用,需署名 Cup Nooble)/ CuteFantasyFree(⚠️禁商用)/ PixelFarmRPG(⚠️免费版禁商用)。盘点报告与目检图:`docs/reference/assets-inventory.md` + `style-check.png`。Animals/Bird/Boat 三包内无 license 文件,施工前回 itch 存证。**新素材上岛必须先过 S20.0 目检关卡;同类素材择优后只用一家,禁混搭;各包 Skeleton/Enemies 目录儿童场景禁用。Tiny Swords 仍是场景基底唯一来源(地形/水/建筑/单位)。**
- Tiny Swords 新包+老包(老包 CC0)在 `client/src/assets/pixel/`,场景基底唯一素材源;Enemy Pack 是 **$15 付费包,不买**——48 怪用现有素材组合;本地已是最新免费内容(2026-05-19 更新的栅栏/Fish Hut 等在付费区,拿不到,已核实)
- License:新包个人商用可、禁转售素材本身;`assets/CREDITS.md` 已有条目
- `/map-sample` = 已验收美术基准页,保留勿删
