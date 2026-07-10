# S1 群岛长卷轴地图

> 状态:⏸️ **断点待续**(2026-07-10 首次施工两次断线终止,进度见文末「断点状态」)| 依赖:/map-sample(美术基准,用户已验收)| 设计:game-design.md v2 §5 | 开工前先读 [s0-conventions.md](./s0-conventions.md)

## 目标

把 `/learn` 从旧大陆地图换成**群岛长卷轴**:一片大海,纵向滚动,自下而上依次:**家园岛**(玩家的岛)→ 元音草原岛 → 双元音山谷岛 → 爆破火山岛 → 摩擦沙漠岛 → 塞擦峡谷岛 → 鼻音沼泽岛 → 半元音森林岛(顺序=`regions.ts` order)。岛间虚线航线相连;未解锁岛罩云朵。同时清理旧地图代码与素材残留。

## 视觉铁律(全部沿用 /map-sample 验证过的做法)

- Tiny Swords 素材(两个包),**禁** Kenney(`ui/`、`tinydungeon/`)、禁 `PixelPanel/PixelButton/PixelBar/.pixel-border`;
- 手工构图:每座岛一份手写 tile 布局,九宫格边缘正确使用,**禁随机撒 tile**;
- 动手前 PIL 逐格核对新用到的 sheet 索引(上个 session 的裁图在 scratchpad/recon/ 可复用);
- `map-sample.tsx` 是已验收的构图/代码范式,照它的手法铺量,该页本身**保留不动**(美术基准页)。

## 布局规格

- 每岛尺寸随内容:主题岛按该区域音标数定栖息点数(**从 `server/prisma/seed.ts` / `regions.ts` 实查各区音标数,别猜**),岛形互不重复(圆/长条/月牙/双瓣…),错落左右摆放,不要一条直线。
- **主题岛构成**:1 座地标建筑(区域身份,用建筑五色区分:如草原=蓝塔、山谷=紫塔、火山=红兵营…自行搭配但全图一致)+ N 个**栖息点**(草丛/灌木/岩石组合 + 音标旗牌,即怪物藏身处)+ 主题装饰(树/羊/金矿/礁石)。
- **栖息点三态**:未捕获=草丛+「?」牌;已捕获=旗牌亮色+小旗(`UserPhoneme.isCollected`);整岛未解锁=全岛罩云(Free Pack `Decorations/Clouds`)+ 解锁条件牌(「捕获 N 只解锁」,阈值=后端 regions unlockAtConquered 语义,i18n 无插值,用 Prefix/Suffix 拼)。
- **家园岛**:最下方,城堡+房子+羊,横幅「我的岛」;S1 阶段点击无跳转,挂「建设中」小牌(S5 开放)。
- 点击已解锁栖息点 → 跳现有 `/learn/phoneme/:id`(过渡方案,S3 换成遭遇页)。
- ~~进入页面自动滚动到「当前进度岛」(最新解锁的岛)~~ → 施工中用户改口:新号从头到尾看不到自己的家,体验颠倒,改为**进入页面先落在家园岛**(「从家出发」),玩家自己往上划去探索;不再自动跳到进度前沿。

## 数据接线

- 复用 `GET /api/forest`(regions+解锁)与 `GET /api/phonemes`(region 字段)——即 `hooks/useContinentMap.ts` 的数据源,hook 可改写但 API 不动(S1 纯前端)。
- 捕获态 = 现 `collected/isCollected` 字段(v2 语义就是"已捕获")。

## 清理清单(本任务内完成)

1. 删除:`components/game/{WorldMap,ContinentRegionMap,RegionTabs,ShrineNode}.tsx` 中被新页淘汰且无引用者(删前 grep 确认)、`client/public/tiny-town-ref.html`;
2. 删除素材:`client/src/assets/pixel/tinytown/`(Tiny Town 已弃用;`tinydungeon/` 与 `ui/` 其他旧页面还在用,**保留**);
3. 删除:`client/src/assets/` 根下两个 Tiny Swords zip(解压版已在 pixel/ 下);
4. `client/src/pixel/tiles.ts`/`sheets.ts` 里 Tiny Town 相关条目删除(grep 确认无引用);
5. `assets/CREDITS.md` 补 Tiny Swords 两包条目(作者 Pixel Frog,License 各注明);
6. **不许动 `server/dev.db`**(用户真实数据);测试账号可新建,报告里注明。

## 验收

- `cd client && npm run typecheck` + `npm run build` 全绿;
- Playwright(复用 /tmp/pw-test)登录后全页截图(顶/中/底三段);**自查修图最多 2 轮**,然后交报告——不要无限打磨,拍板权在用户;
- 报告:改动/删除文件清单、截图路径、各岛音标数实查结果、遗留问题。

## 产出

`routes/continent-map.tsx` 重写(或新文件替换路由)、若干岛屿布局数据、清理完成、截图。

## 断点状态(2026-07-10,续做者从这里接)

首次施工(Sonnet agent)完成了约 60%,工作树未提交改动即其产物:

**已完成**:
- 清理:旧组件 `ContinentRegionMap/RegionTabs/ShrineNode.tsx` 已删(WorldMap.tsx、`tinytown/`、`tiny-town-ref.html`、assets 根下两个 zip 也已删);`assets/CREDITS.md` 已补 Tiny Swords 条目;`pixel/tiles.ts` 已清 Tiny Town 索引。
- `App.tsx`、`i18n/{zh,en}.ts` 已改(接线到位程度需续做者核对)。
- 各区音标数已实查(seed):元音 12 / 双元音 8 / 爆破 6 / 摩擦 9 / 塞擦 4 / 鼻音 3 / 半元音 6,共 48。

**未完成(死在这一步)**:
- `client/src/game/island-layouts.ts`(8 座岛手写布局)——完全没落盘;
- `routes/continent-map.tsx` 重写——当前文件是残留旧版(3.6KB),需整个重写;
- typecheck/build 验证、截图。

**续做注意**:上个 session 的 scratchpad 裁图已随会话销毁,新用素材索引需按 S0 方法重新 PIL 核对;**布局文件必须分片写**(S0 施工纪律,两次断线均因单次超长写入)。
