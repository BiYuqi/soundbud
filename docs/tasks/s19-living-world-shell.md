# S19 · Living World 外壳:整岛即导航 + Settings 收纳

> 状态:⬜ spec 已定,待施工 | 类型:前端 | 依赖:建议 S18 先行(先拆后建);动 i18n,与其他任务串行
> 开工前必读:[s0-conventions.md](./s0-conventions.md) + 主设计 [game-design.md §12](../game-design.md)
> 口号:**Learn Phonics. Grow Your World. 学习音标,让世界成长。**

## 背景 & 目标

`/base` 成为全产品唯一首页。进 App 直接回到自己的岛(Living World),**整个岛就是导航**:主要功能全部通过岛上建筑进入,不再有菜单切换。删除 Sidebar 与 BottomTabBar,系统功能收进新的 Settings 页。

**用户追加定案(2026-07-16)**:①场景要**全新的、大的**——铺满整个视口的大岛,禁止「中间一小块地四周留白」的旧构图;②**放弃移动端**,只做桌面。

## 子任务

### 19.1 导航架构刀(删侧栏/底栏/移动端)

- 删 `Sidebar.tsx`、`BottomTabBar.tsx`、`MobileHeader.tsx`,`Layout.tsx` 改为全屏容器(`/base` 无任何 chrome;其他功能页保留各自的返回方式,统一「返回=回岛」)。
- **放弃移动端**:全站不再做小屏适配/触屏优化,新代码不写 `md:` 响应式分支(存量页面的响应式代码不专门清理,但坏了也不修);验收只看桌面视口(≥1280px)。
- `/` → `/base` 重定向保持;`/profile` 路由保留(S22 改版,本任务只换入口)。
- 各功能页(learn/battle/collection/profile)检查:原先依赖侧栏返回的地方,补「回岛」按钮(左上角,统一组件),不许出现死胡同。

### 19.1b 全新大场景(本任务的重头戏)

- **方向修正(2026-07-16 第二轮定案,推翻本节旧稿「单一大岛」路线)**:**照搬官方宣传图** `docs/reference/tiny-swords-official-scene.jpeg` 的**群岛构图,岛屿 1:1 复刻**——每座岛的轮廓形状、高台层级(2-3 级 Elevation 悬崖)、相对位置、海岸线走向都要对着参考图复刻,**不是借鉴,是复刻**。构图代码手法(absolute 定位+手写坐标+Sprite 裁帧)照 `/map-sample`(`client/src/routes/map-sample.tsx`,用户验收过的美术基准页)抄。
- **复刻范围**:岛屿地形(必须一模一样)+ 树木植被(照参考图位置错落,右上角官方图 LOGO 所在位置**留一片森林**,该区域是未来产品 LOGO 预留位)+ 水中石/Foam 海岸细节。**不要求**:地面人物(士兵/骑士)、羊群、参考图里的城堡/塔楼/房屋建筑——建筑一律先不摆。
- **两轮验收(用户 AskUserQuestion 定案「先复刻岛屿再定」)**:第一轮只交付纯地形复刻(+ 树木),出截图给用户圈定四建筑位置;第二轮再按用户圈定的位置挂四个功能建筑(19.2)。
- **不复用**现有 `base-island.ts`/`BaseIslandScene` 的中央小岛网格构图,用 Tiny Swords Terrain 对照参考图重新手拼。
- **立体感的具体手法**(素材均已在包内):`Tilemap_Elevation.png` 拼 2-3 级高台(悬崖立面朝下,参考官方图),`Shadows.png` 给建筑/高台压投影,`Bridge` 连接台地,Water `Foam`+`Rocks` 做海岸细节,老包 5 色草地 Tilemap 做地表色块变化,动画树+老包树混排做植被层次。
- **庭院/栅栏(2026-07-16 定案,素材已全部到手)**:官方新版路线作废——经核实本地 Tiny Swords 已是最新**免费**内容,2026-05-19 那批(栅栏/Fish Hut/加农塔/树屋)在付费区拿不到。庭院素材用三个农场免费包(已入 `assets/pixel/`,⚠️ 均禁商用自用可、Sprout Lands 需署名):栅栏 `SproutLandsSprites/Tilesets/Fences.png`(暖木色,色调更接近 Tiny Swords)与 `CuteFantasyFree/Outdoordecoration/Fences.png`(深木色)二选一;小径 `SproutLandsSprites/Objects/Paths.png`、`PixelFarmRPG/Tiles/GrassPath.png`;花坛 `PixelFarmRPG/Environment/Planters.png`;灯笼/木牌 `PixelFarmRPG/Environment/`。树种补层次:`PixelFarmRPG/Environment/{PineTree,BirchTree,OakTree}.png`(官方宣传图松树/桦树的平替)。全部照 S0 纪律先裁先核对+过 20.0 目检关卡,择优不混用同类(栅栏全岛只用一种)。**三包里的 Skeleton/Enemies 目录儿童场景禁用。**
- **尺寸方案(2026-07-16 用户再定案,推翻 1280×800+cover 裁切)**:画布比例跟着参考图走(约 4:3),渲染时 `scale = min(vw/W, vh/H)` 等比缩放,**整幅群岛完整装进屏幕,不裁剪、无滚动条**。比例差留出的四周空间用与场景一致的**纯色海水**铺满页面背景——参考图海水本身就是平涂纯色,页面背景取同一海色即视觉无缝,不会有 letterbox 感。`image-rendering: pixelated`。S20/S21 同一舞台遵守此方案。
- 地形拼贴纪律照旧:手写 tile 坐标,禁随机撒(S0)。布局不再需要 ASCII 线框过目——布局就是参考图本身,验收对着参考图逐岛比对。
- ~~岛中央预留世界成长区/先铺氛围羊~~(2026-07-16 用户否决:**不要留任何人为预留的空白/摆设,先纯复刻**;世界成长区选址等地形验收后再议)。

### 19.2 固定功能区(四建筑,位置永不变)

帮孩子建立空间记忆:建筑可升级换皮,**坐标永远一致**。

| 建筑 | 素材(Tiny Swords 已有) | 入口 | 备注 |
|------|------|------|------|
| 🌲 探险森林 Explorer Forest | 动画树群 + 拱门(树木组合) | `/learn` | 音标课程(捕声) |
| ⚓ 海盗湾 Pirate Bay | 塔楼 Tower + 岸边码头 | `/battle` | FTUE 未完成时挂 🔒(沿用 battleLocked 逻辑,点击弹提示不进入) |
| 📚 图书馆 Library | House 变体 + 书本 icon 顶饰 | `/collection` | 图鉴/单词/发音(S17 三级页) |
| 🏠 小屋 Home | Knights House | `/profile` | 成长/成就/每日任务(S22 改版) |

- 建筑交互:hover/按下有反馈(微缩放 + `click` 音效),点击播开门音 → 路由跳转;头顶常驻小牌子(名称,zh/en,用 Tiny Swords UI Banners/Ribbons 素材做牌底)。
- 四建筑位置:19.1b 第一轮地形复刻截图验收时由用户在图上圈定(2026-07-16 定案「先复刻岛屿再定」),圈定前不摆任何功能建筑;彼此拉开距离,建筑体量要配得上大场景(可用多素材组合成建筑群,如森林入口=动画树群+拱门)。
- **表格里的 🌲⚓📚🏠 是文档记号,不是 UI 素材**——S0 禁 emoji 当图标,建筑辨识全靠素材造型+名牌;唯一例外是 ⚙️ 设置入口(19.3,非游戏世界元素)可用图标字体或简单 SVG。

### 19.3 Settings 页(`/settings`)

- 入口:首页右上角小 ⚙️ 图标(半透明,不参与游戏世界)。
- 收纳原 Sidebar 杂项:语言切换、音效开关(useSfxMuted)、登出(带确认弹窗,迁移 Sidebar 现有实现)。
- 占位分组(仅静态条目,不实现功能):数据管理、关于、帮助、隐私、账号(后续)。
- 样式:普通 UI 页即可,不做像素化,儿童可读(图标大、文案短);左上角同样放「回岛」按钮。
- 注意 S11 的倒计时档位设置(`useCountdownSpeed`)现在在哪个页面暴露——若原本挂在被删的 Sidebar/profile 移动端卡片上,一并迁入 Settings;若在别处,不动。

### 19.4 FTUE 适配

- 引导文案/高亮从「点侧栏」改为「点建筑」;FTUE 步骤里涉及导航的一律改指建筑。
- (合成相关 FTUE 步骤的删改在 S18,勿在本任务重复动。)

### 19.5 明确不做

- 不做 Dashboard;不做世界成长(S20)、氛围动画(S21)、小屋页内容改版(S22)。
- 岛中央世界区本任务只留空/维持现状,不新增交互。

## 产出与验收

- typecheck/build 全绿;`/base` 全屏无侧栏底栏,大岛铺满视口无留白,四建筑可达四页面,各页有回岛路径。
- Playwright 截图(桌面 1280×800 与 1920×1080 两档):首页全景、Settings 页、海盗湾锁定态。
- 用户实测:孩子不看说明能找到四个功能入口。
