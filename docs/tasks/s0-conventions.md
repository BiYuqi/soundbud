# S0 施工统一约定(S 系列每个任务开工前必读)

> 本文档 = S 系列所有任务的共用铁律,各任务文档只写差异部分。主设计:[game-design.md](../game-design.md)(v2 声音群岛,已定稿)。

## 流程

1. 每个任务一个独立会话/agent:先读本文档 → 主设计 → 该任务文档 → 再动手。
2. 贵模型(Fable)只写 spec 和验收;施工用 Sonnet。
3. 完工报告固定格式:改动/删除文件清单、截图绝对路径、与 spec 不符的意外、遗留问题。

## 素材铁律

- 场景基底唯一来源:`client/src/assets/pixel/Tiny Swords/`(新包,个人商用可禁转售)与 `client/src/assets/pixel/Tiny Swords (Free Pack)/`(老包,CC0)——地形/水/建筑/单位/UI 一律用它。**2026-07-16 更新(Living World 批次)**:`assets/pixel/` 下另有 8 个免费补充包(作物/动物/鸟/蝶/船/三个农场包),**仅限**世界成长代表物、氛围体、庭院元素使用,且每件须先过 S20.0 目检关卡、同类素材择优只用一家禁混搭、各包 Skeleton/Enemies 目录儿童场景禁用,licenses 见 `docs/task.md` 素材备忘与 `docs/reference/assets-inventory.md`。除以上外不得引入新素材(v1 的 Kenney 包及其组件 `PixelPanel 系`/`.pixel-border`/`/pixel-preview` 页已于 2026-07-13 全部删除,**不要再引入**)。
- **禁用**:emoji 当图标、canvas 手绘边框。
- 新用任何 sheet 前:python3+PIL 裁图 → Read 亲眼核对 tile/帧索引,**禁止凭猜**。素材要点:地形 `Tilemap_color1..5.png` 576×384=9×6 九宫格(64px,5 个绿色系变体);Water Foam 192×192×16 帧;建筑/单位/树多为横向多帧,先查尺寸取所需帧。
- 手工构图:布局全部手写数组/坐标,**禁随机撒 tile**(v1 翻车根因)。
- `/map-sample` 页与 `client/src/routes/map-sample.tsx` = 用户验收过的美术基准,构图手法/import 方式照它抄,该页保留勿改。

## 工程事实

- React 19 + Tailwind v4(`@theme` 在 `client/src/index.css`,无 config 文件)+ TS strict。
- `npm run typecheck`=tsc --noEmit(松);`npm run build`=tsc -b(严,查未用变量)。交付两者必须全绿。
- i18n(`client/src/i18n/{zh,en}.ts`)无插值语法,长句拆 `xxxPrefix`/`xxxSuffix` 两个 key。
- framer-motion 已装;`image-rendering: pixelated` 用现有 `.pixelated` class。
- 判分/生成一律确定性规则,**无 AI、无随机出题外的随机性**;练习引擎入口 `generateQuestions({ type, count, phonemeIds })`。

## 施工纪律

- **大文件分片写**:单次 Write ≤120 行,大数据文件拆片、逐片落盘(曾因单次超长写入两次断线丢工)。
- 截图自查最多 2 轮就交报告,拍板权在用户。
- Playwright 环境在 `/tmp/pw-test`(node shot.mjs 模式),不装进项目。
- 临时文件放会话 scratchpad;**不动 `server/dev.db`**(用户真实数据),测试账号可新建并在报告注明。
- **禁跑 `npx prisma db seed`**(S2 教训:seed 脚本会 `deleteMany` 清空包括 User/UserPhoneme 在内的全表,曾误清真实账号)。加字段等 schema 变更用 `npx prisma migrate dev`/`migrate deploy`(非破坏性,只 ALTER);需要给已有行补数据(如某字段批量回填)写一次性脚本 `UPDATE`/`INSERT`,跑完即删,不许整表重建。
- 变更范围最小化:只做本任务文档列的事。拿不准 → 停下来问,别自作主张扩 scope。
