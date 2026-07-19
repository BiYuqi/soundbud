# S20 · 世界成长系统(驯服 → 代表物)

> 状态:⬜ spec 已定,待素材验收后施工 | 类型:前后端(前端为主) | 依赖:S18、S19;**素材关卡不过不许铺量**;动 i18n,串行
> 开工前必读:[s0-conventions.md](./s0-conventions.md) + 主设计 [game-design.md §12](../game-design.md)

## 背景 & 目标

成长链路(用户定案,驯服数驱动):

```
音标 → 捕声课程 → 驯服(完成学习) → 代表物 → 世界成长
/æ/  →  apple/cat/bag…  →  驯服成功  →  🍎 苹果树  →  森林多一棵苹果树
```

孩子每驯服一个音标,岛中央世界区**永久解锁**一个代表物。48 音标 = 48 个成长节点。世界持续演化,而不是持续堆积:代表物按主题聚落摆放(果园/花田/动物角/湖边…),不是随机撒杂物。

## 子任务

### 20.-1 世界成长区选址(用户拍板 2026-07-19)

- 参考截图:`docs/reference/s20-growth-zones.png`(用户在 S19 交付的真实新岛场景截图上用红框圈定)。
- **三块红框区域均可放置代表物**:
  1. **西侧大块空地**——探险入口城堡(`forest`,scene 锚点 x=421,y=649)下方、成就小屋(`home`,x=440,y=1684)上方的大片草地。
  2. **中央小方块**——探险入口城堡与图鉴入口黄房子(`library`,x=2150,y=420)之间、海盗湾(`battle`,x=1032,y=1535)正上方的一小块空地。
  3. **东侧大块空地**——海盗湾右侧、图鉴入口下方,岛屿东半部主体的大片草地。
- **红框内原有的树木**(见 `living-world-archipelago.ts` 的 `TREES` 数组)要移除,或挪到框外靠近海岸线的位置摆放——不能占着代表物的落点。
- 三块区域各自的精确瓦片/像素边界(用于 `world-catalog.ts` 手写锚点坐标时避免越界)留到 20.0/20.1 实际动工时对照这张截图和 `living-world-archipelago.ts` 现有代码实测确认,这里先只锁定"哪几片地能用、树要挪走"这个大方向。
- 三块区域各自具体划给哪个聚落主题(果园/花田/动物角/湖边…)还没定,留到 20.1 出映射草案时一并定。

**补记(2026-07-19,S20 正式开工前的范围受限静态原型)**:在东侧大块空地(海盗湾 x=1032,y=1535 右侧、图鉴入口 x=2150,y=420 下方)先做了一个栅栏动物角原型——`client/src/game/living-world-east-pen.ts` + `LivingWorldScene.tsx` 渲染接入,只做静态摆放,不接驯服数据/解锁逻辑/游戏功能。围栏矩形 scene 坐标 x1408-1792、y832-1152(6×5 格,四角落点核对过 `ARCHIPELAGO_MASK` 均为陆地),用 CuteFantasyFree `Fences.png` 裁「竖直柱」+「横向栏杆」两个子图案拼接。里面摆了 7 只动物(羊×4:Tiny Swords 原生 + Animals + CuteFantasyFree + PixelFarmRPG;鸡×3:PixelFarmRPG + CuteFantasyFree + SproutLandsSprites),**故意跨包混搭**——这是用户在本次任务明确点名的一次性例外,只在这个东区动物角生效,不代表 20.0a 末尾"同类素材禁混搭、择优全站只用一家"的规则改了。围栏范围内原有树木经核对无一落在矩形内(离矩形最近的东南村落树在 x=1840,y=1078,距右边界 48px,不影响,未挪动)。这批素材(Animals/CuteFantasyFree/PixelFarmRPG/SproutLandsSprites)在此首次正式用进生产代码,credit 已补进 `assets/CREDITS.md`。20.1 音标映射表仍未开工,此原型不构成 20.1 的正式产出。

**补记 2(2026-07-19,围栏两轮放大+改不规则形状)**:用户看过第一版小围栏后要求"尽量占满东区",围栏从 6×5 格(384×320px)放大到矩形 14×10 格(x1216-2112,y832-1472),原「东南村落区域」7 株树挪到围栏东侧 col33 海岸窄条。用户再反馈"不规则的围栏能做吗,你先看地形呀,右侧树太密了减去几个"——矩形版为求简单把南边界统一收在最保守一行,切掉了东南角其实还连着的草地。改法:写脚本逐列核对 `ARCHIPELAGO_MASK` 陆地南界,围栏南边界改成两级台阶(col19-21 到 row22/y1472;col22-25 到 row24/y1600;col26-32 到 row25/y1664),贴着真实海岸线走,不再是简单矩形;`EAST_PEN_FENCE` 生成逻辑同步从"四边直角矩形"改成"分段 hRun/vRun 拼接"以支持台阶。东侧海岸树从 7 株减到 4 株,y 间距拉开到≥256px(896/1152/1408/1600)。核对脚本未保留(现场跑的一次性 Python),边界推导过程记在 `living-world-east-pen.ts` 顶部注释里。

**补记 3(2026-07-19,四周留半格,不只南界)**:用户先反馈"完全贴着边有点丑,能不能空出半个格子",第一版只收了南界;用户接着截图指出顶边靠右、左墙也贴着水,纠正"不是南界留半格,是同比缩小半个格子"——改成整个围栏轮廓上下左右统一往里收 32px(`EAST_PEN_LEFT/RIGHT/TOP` 各自加减 32,南界三段沿用上一版已收的值),两个内部台阶分界点 `STEP1_X/STEP2_X` 不贴海岸,不跟着收。顶边和南界各收半格后墙高度正好整减一格,`vPostHalf` 半高柱不再需要;但顶边横栏因为左右都收了、内部台阶分界点没收,西/东两小段横栏各多出半格余数,新增 `hRailHalf`(裁原图横向一半)补上,`hRun` 同步泛化成支持余数收尾,和 `vRun` 对称。

**补记 4(2026-07-19,南界退让量从半格加到整格)**:用户截图指出两根台阶转角柱(STEP1/STEP2)那个衔接处还是贴着水。反推截图像素对应的 scene 坐标,箭头精确落在这两个转角柱上,坐标计算本身没有错——是南界这条线相对陆地边界是零缓冲(逐列量到的就是最后一格陆地),退半格只退到海岸贴图瓦片中间,视觉上仍然贴边;顶/左/右三边退半格已经够用,是因为那三边选边界时本来就留了一整格陆地当缓冲(比如右边界收在 col32 而不是贴着 col33/34 的真实海岸)。改法:只把南界退让量从半格(32px)加到整格(64px,`GAP_SOUTH`),顶/左/右维持半格不变。

**补记 5(2026-07-19,南界退让整体撤销)**:用户用红框圈出整个南界台阶区域(西墙下段+两根转角柱+三段横栏),要求"这个红框的不退格,你试试"。`GAP_SOUTH` 改回 0,南界三段退回紧贴海岸线的原值(1472/1600/1664),顶/左/右三边的半格退让不受影响,继续保留。

### 20.0a 盘点结果(2026-07-16,子代理全量盘点,详见 `docs/reference/assets-inventory.md`)

- 5 包全部下载解压到位,无损坏文件。目检图:`docs/reference/style-check.png`(混排对比)、`docs/reference/catalog.png`(分包目录图)。
- **代表物候选 58 个**具象名词(Animals 31 + Crops 20 + 鸟蝶 2 + 船 5),经典 CVC 词命中 11 个(cat/dog/pig/fox/bat/rat/cow/owl/bee/corn/boat);**缺口词**:hen/cup/bag/box/hat/map/net/bed/duck/ant/fish/crab 等无素材,对应音标走「同类物+挂牌」兜底或后续补包。
- **初步风格观感**(Fable 亲查目检图):crops@4x 和小船基本能打;**Animals 包扁平简笔风与 Tiny Swords 毛绒渐变差异明显**(尤其新包羊 vs 原生羊并排必翻车——羊一律用 Tiny Swords 原生);鸟/蝶只当远景小点缀。最终以用户目检为准。
- **License 隐患**:Animals / PixelArtBird / TopDownBoat 三包**内无任何 license 文件**,施工前需回 itch 页面截图存证条款,CREDITS.md 按存证写。
- ~~无独立庭院素材~~ **补记(同日第二批到货)**:SproutLandsSprites / CuteFantasyFree / PixelFarmRPG 三个免费农场包已入 `assets/pixel/`(均 ⚠️ 禁商用自用可,Sprout Lands 需署名 Cup Nooble、禁 NFT/AI 训练用途)。收获:栅栏×2 / 小径 / 花坛 Planters / 灯笼 / 松·桦·橡树;**CVC 缺口词回填**:hen(Chicken)、duck(Duck)、bunny、goat、bull、badger、horse(`PixelFarmRPG/Animals/`,CuteFantasy 也有 pig/sheep/chicken/cow 备选)。三包的 Skeleton/Enemies 目录儿童场景禁用。同类素材(如动物)多包都有时,目检关卡一起摆,择优后**全站只用一家**,禁混搭同类。

### 20.0 素材核对关卡(硬闸门,先做)

- S13 教训:异风格装饰 = 「杂物感」,直接翻车。新包 16/32px 素材与 Tiny Swords(64px 网格高清像素)存在像素密度差,**必须先验证再铺量**。
- 做法:从 8 个补充包(已全部到位,见 20.0a)裁 10-15 个候选(代表物 + 两张栅栏 + 花坛 + 松/桦树 + 同类多包候选并排),按 2x/4x 最近邻放大摆进 **S19 交付的新大岛场景**(S19 未交付则用 `/map-sample` 场景垫底),拼一屏对比截图交用户验收择优。2026-07-16 已有一轮初检(`docs/reference/style-check.png`,底图是子代理临时拼的,仅供参考),**正式关卡以真实场景为底重拼**。通过的素材才能用;全灭则回到「AI 生成 Tiny Swords 风格单件」备选路线,重新立项讨论。

### 20.1 音标 → 代表物映射表

- 条目数以 seed 实际音标数为准(v2 是 48 怪映射,施工前先查 `server/prisma/seed.ts` 核对确切数量与 phonemeId 列表,别拍脑袋写 48)。映射写成常量表(前端 `world-catalog.ts`,含:phonemeId、代表物 key、素材文件+帧裁切、聚落分区、锚点坐标)。坐标**手写**,禁随机。
- 映射选词原则:优先取该音标已有关联单词(`Word`/`WordPhoneme` 表)里最具象的名词(/æ/→apple 树、/k/→cat、/ʃ/→sheep…);素材库凑不齐的音标允许用「同类物+挂牌」兜底(物件头顶小字母牌)。
- **流程闸门**:先产出映射草案 markdown(每行:音标 → 选词 → 素材文件/帧 → 聚落分区)交用户过目,批了再写码——48 个选词是产品决策,不许直接写死在代码里让用户在截图里第一次看见。
- 优先复用 Tiny Swords 已核对素材(树/羊/篝火/石/灌木/建筑小品),不足才用新包——每用一件新素材都过 20.0 同款目检。

### 20.2 服务端

- 不新增表:成长状态完全由 `UserPhoneme`(驯服记录)推导,`GET /api/forest` 或现有接口已含驯服列表,前端自算解锁集,零新 API 优先;确需聚合再加只读字段。

### 20.3 解锁体验

- **时机定死**:解锁动画统一在**下次进入 /base 时**播——驯服页(tame.tsx)完成后的跳转行为**不改**。进 /base 时对比 localStorage「已看代表物集合」与当前解锁集,有新增则逐个播「长出来」动画(缩放+尘土粒子,复用 Tiny Swords Dust 效果)+ `celebration` 音效 + 飘字「你的世界长出了 apple!」(zh/en,i18n 用 Prefix/Suffix 拼词,别用 emoji)。播完写回 localStorage,不新增服务端存储。
- 代表物可点:点击播该音标读音 + 跳一下(复用 S13 已验证交互);**不弹面板、无按钮**——这是世界互动,不是 UI。

### 20.4 演化而非堆积

- 聚落有密度上限,同区代表物到量后改为「升级」既有物(树变大/开花、动物成对)而不是无限加物件。
- 世界区与四建筑固定区严格分层,代表物永不侵入导航区坐标。

### 20.5 明确不做

- 不做装修/摆放自由(位置全预设);不做代表物商店;氛围动画(鸟/蝶/天气)归 S21。

## 素材清单(✅ 2026-07-16 已全部下载到位,见 20.0a;下表留作来源/许可对照,施工时给 `assets/CREDITS.md` 补条目)

> 用户定案(2026-07-16):**只用免费素材**。注:标「禁商用」的包对本项目(家庭自用、不发布不盈利)可用;日后若要公开发布需替换或购买授权,CREDITS.md 里给这类包标 ⚠️。三个农场包(SproutLands/CuteFantasy/PixelFarmRPG)也已到位,许可见 20.0a 补记。

| 用途 | 包 | License | 链接 |
|------|----|---------|------|
| 代表物主力:**20 种作物×5 生长阶段**(含苹果类果实/柠檬/橙/草莓/玉米/向日葵…,16x16) | Farming crops 16x16 by josehzz (OpenGameArt) | **CC0,最干净** | https://opengameart.org/content/farming-crops-16x16 |
| 动物铺量:32 种动物 idle 动画(32x32,含 cat/dog/fox/deer/owl/frog…) | Pixel art Animal Pack by Stojkea | 免费,商用可,禁转售 | https://stojkea.itch.io/pixel-art-animal |
| 林地动物备选:兔/狐/鹿/野猪,多方向多动画 | Top-Down Hunt Animals | 免费 | https://neiknartdev.itch.io/top-down-hunt-animals-pixel-sprite-pack |
| 果树/物件补充备选:粉彩农场 | Sprout Lands (免费 Basic) by Cup Nooble | ⚠️ 禁商用,需署名 | https://cupnooble.itch.io/sprout-lands-asset-pack |
| 果树/物件补充备选:16x16 可爱幻想 | Cute Fantasy RPG (免费版) by Kenmi | ⚠️ 禁商用 | https://kenmi-art.itch.io/cute-fantasy-rpg |
| 果树/物件补充备选:农场全家桶免费版 | Pixel Farm RPG (免费版) by exclusiveOlive | ⚠️ 禁商用 | https://exclusiveolive.itch.io/pixel-farm-rpg |

## 产出与验收

- 素材关卡对比图(用户点头存档);typecheck/build 全绿。
- Playwright 截图:0 驯服(空世界)/ 10 驯服 / 30+ 驯服三档对比;解锁动画瞬间。
- 用户实测:驯服一只新怪回岛,能立刻找到长出来的新东西。
