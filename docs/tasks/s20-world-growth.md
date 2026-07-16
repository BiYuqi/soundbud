# S20 · 世界成长系统(驯服 → 代表物)

> 状态:⬜ spec 已定,待素材验收后施工 | 类型:前后端(前端为主) | 依赖:S19、S18;**素材关卡不过不许铺量**;动 i18n,串行
> 开工前必读:[s0-conventions.md](./s0-conventions.md) + 主设计 [game-design.md §12](../game-design.md)

## 背景 & 目标

成长链路(用户定案,驯服数驱动):

```
音标 → 捕声课程 → 驯服(完成学习) → 代表物 → 世界成长
/æ/  →  apple/cat/bag…  →  驯服成功  →  🍎 苹果树  →  森林多一棵苹果树
```

孩子每驯服一个音标,岛中央世界区**永久解锁**一个代表物。48 音标 = 48 个成长节点。世界持续演化,而不是持续堆积:代表物按主题聚落摆放(果园/花田/动物角/湖边…),不是随机撒杂物。

## 子任务

### 20.0a 盘点结果(2026-07-16,子代理全量盘点,详见 `docs/reference/assets-inventory.md`)

- 5 包全部下载解压到位,无损坏文件。目检图:`docs/reference/style-check.png`(混排对比)、`docs/reference/catalog.png`(分包目录图)。
- **代表物候选 58 个**具象名词(Animals 31 + Crops 20 + 鸟蝶 2 + 船 5),经典 CVC 词命中 11 个(cat/dog/pig/fox/bat/rat/cow/owl/bee/corn/boat);**缺口词**:hen/cup/bag/box/hat/map/net/bed/duck/ant/fish/crab 等无素材,对应音标走「同类物+挂牌」兜底或后续补包。
- **初步风格观感**(Fable 亲查目检图):crops@4x 和小船基本能打;**Animals 包扁平简笔风与 Tiny Swords 毛绒渐变差异明显**(尤其新包羊 vs 原生羊并排必翻车——羊一律用 Tiny Swords 原生);鸟/蝶只当远景小点缀。最终以用户目检为准。
- **License 隐患**:Animals / PixelArtBird / TopDownBoat 三包**内无任何 license 文件**,施工前需回 itch 页面截图存证条款,CREDITS.md 按存证写。
- ~~无独立庭院素材~~ **补记(同日第二批到货)**:SproutLandsSprites / CuteFantasyFree / PixelFarmRPG 三个免费农场包已入 `assets/pixel/`(均 ⚠️ 禁商用自用可,Sprout Lands 需署名 Cup Nooble、禁 NFT/AI 训练用途)。收获:栅栏×2 / 小径 / 花坛 Planters / 灯笼 / 松·桦·橡树;**CVC 缺口词回填**:hen(Chicken)、duck(Duck)、bunny、goat、bull、badger、horse(`PixelFarmRPG/Animals/`,CuteFantasy 也有 pig/sheep/chicken/cow 备选)。三包的 Skeleton/Enemies 目录儿童场景禁用。同类素材(如动物)多包都有时,目检关卡一起摆,择优后**全站只用一家**,禁混搭同类。

### 20.0 素材核对关卡(硬闸门,先做)

- S13 教训:异风格装饰 = 「杂物感」,直接翻车。新包 16/32px 素材与 Tiny Swords(64px 网格高清像素)存在像素密度差,**必须先验证再铺量**。
- 做法:从 8 个补充包(已全部到位,见 20.0a)裁 10-15 个候选(代表物 + 两张栅栏 + 花坛 + 松/桦树 + 同类多包候选并排),按 2x/4x 最近邻放大摆进 **S18 交付的新大岛场景**(S18 未交付则用 `/map-sample` 场景垫底),拼一屏对比截图交用户验收择优。2026-07-16 已有一轮初检(`docs/reference/style-check.png`,底图是子代理临时拼的,仅供参考),**正式关卡以真实场景为底重拼**。通过的素材才能用;全灭则回到「AI 生成 Tiny Swords 风格单件」备选路线,重新立项讨论。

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
