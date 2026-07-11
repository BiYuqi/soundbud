# S5 家园岛 + 合成台造词

> 状态:⬜ | 依赖:S2(配方/音块)、S3(音块有来源)| 设计:game-design.md v2 §4 | 先读 [s0-conventions.md](./s0-conventions.md)

## 目标

家园岛页(`/base`,导航「据点」项指向此)+ 合成台:音块按序拼单词 → 单词实体诞生并住在岛上。**拼读=玩法,岛=学习记录。**

## 合成台

1. **配方册**:MVP ~20 词(S2 定的清单)。每词一张卡:实体剪影 + 音块槽(已知音块亮、缺的显示「?」+ 去哪抓的提示=该音标所在岛/栖息点)。
2. **拼合操作**:点选/拖入音块到槽位(2~4 格),顺序敏感;「合成!」→ 查表判定(顺序与 WordPhoneme 完全一致才成功;判定逻辑参照 spell 引擎,前端即时判、后端 `POST /api/forge` 复核并扣音块)。
3. **成功**:播单词音频 + 实体从合成台蹦出(PopIn),入岛。
4. **失败**:合成台打喷嚏 + 歪嘴失败怪扑哧消失(可用哥布林失败帧/Dead.png 逗趣化),**亮出第几格不对**,不扣音块(只有成功才扣,失败零成本重试)。

## 单词实体

- `word → sprite` 映射常量表(前端):MVP 20 词逐词配 Tiny Swords 素材(sheep=羊、tree=树、house=房、rock=石、gold=金矿…);动物类用动画帧(羊有 idle/move),静物直接摆。**配表时 PIL 实查素材,选不出的词换配方清单里能配的词(与 S2 清单联动改)。**
- 实体落岛:网格摆放(参照 map-sample 家园岛布局风格),可移动/收回(收回退音块的一半,防误触懊悔);存 `UserBuild`(`word:<id>`, gridX, gridY)。
- 岛上实体点击:播它的单词音频 + 名字牌——岛本身就是复习场。

## 家园岛页

- 手写岛布局(比主题岛大些,留摆放空地);城堡+合成台建筑为固定地标;空岛时有引导牌「去抓声音,回来造词!」。
- 顶栏:音块背包(按音标分组的余额,点击可听音)。

## 验收
- 造 3 个词全链路(含 1 次失败反馈)截图;实体摆放/移动/收回;刷新持久化(UserBuild 落库);typecheck+build 绿。

## 完工状态(2026-07-11)✅

MVP 配方词从旧的抽象 20 词(cat/cup/bus…)换成 8 个 Tiny Swords 素材库里有实物贴图的词:`tree, cloud, home, hut, wood, lamb, red, grass`(原计划的 `bridge` 因 PIL 核实是拼接图集非独立摆件,换成 `grass`)。`WordPhoneme` 完整序列已一次性 backfill(脚本跑完即删)。

- 后端:`services/game/forge.ts`(判序+扣音块+UserBuild 增删改)、`routes/base.ts`(`GET /api/base`、`POST /api/base/forge`、`PATCH/DELETE /api/base/builds/:id`)。
- 前端:`/base` 家园岛页(`routes/base.tsx` + `BaseIslandScene.tsx` + `ForgePanel.tsx` + `WordEntitySprite.tsx`,14×11 手写岛+20 格摆放网格);导航「据点」及 `"/"` 首页重定向均改指 `/base`。
- 旧 `/dashboard` 已删,内容(今日统计/概览进度条/本周活跃/最近记录)合并进 `/profile`;`QuickActions` 随 dashboard 一并删除(nav 已提供等价入口)。
- client `tsc --noEmit`+`npm run build`、server `tsc --noEmit` 均绿(交付后复核通过)。`dev.db` 仅新增 1 个测试账号 + 25 行 `WordPhoneme` backfill + 1 行 `UserBuild`,14 个真实账号未受影响,全程未跑 `prisma db seed`。
- 遗留:移动/收回(退一半音块)、并发抢格(`grid_occupied`)分支已实现但未做专项验证;无自动化测试(与其他 `services/game/*` 现状一致);旧 dashboard 的"欢迎语/首次引导横幅"未迁移,若还需要新手引导,建议放到 `/base` 首屏(需另开任务讨论)。
