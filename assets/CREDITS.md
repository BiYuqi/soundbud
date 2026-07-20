# 素材来源与许可 (Asset Credits)

本项目美术素材**主力来源:Pixel Frog Tiny Swords**(64px,群岛地图/建筑/装饰/UI)。
> 历史备注:v1 曾用 Kenney 16px 家族(Tiny Dungeon / UI Pack RPG,CC0),2026-07-13 已连同引用代码全部删除,仓库内不再有 Kenney 素材。
> 2026-07-19 补记:S20 东区动物角原型首次引入 4 个补充素材包(见下方「S20 东区动物角」分区),不再是唯一来源;混搭仅限该区域,详见分区说明。

## Tiny Swords(64px,Pixel Frog)

作者:**Pixel Frog**(itch.io:https://pixelfrog-assets.itch.io/)。用于 `/map-sample` 美术基准页与 S1 起的群岛地图(`routes/continent-map.tsx`)、家园岛、栖息点、建筑等一切户外场景。

| 素材包 | 用途 | 许可 | 本地路径 |
|--------|------|------|----------|
| [Tiny Swords (Free Pack)](https://pixelfrog-assets.itch.io/tiny-swords) | 地形 Tileset / 水面泡沫 / 树木灌木岩石 / 云朵 / 5 色建筑 / 资源(羊/金矿/木材)/ UI 图标图标条 | **CC0 1.0**(itch 页面标注 Free 版本 CC0) | `client/src/assets/pixel/Tiny Swords (Free Pack)/` |
| [Tiny Swords](https://pixelfrog-assets.itch.io/tiny-swords) (完整付费包) | UI 丝带/雕纹木牌 / 装饰小品(蘑菇/南瓜/骸骨/路牌)/ 阵营建筑素材 | Pixel Frog 标准许可(个人及商业项目内使用免费,**不得**将原始素材文件二次转售或单独分发,详见 itch 商品页) | `client/src/assets/pixel/Tiny Swords/` |

### 用法要点(供后续任务参照)
- `Terrain/Tileset/Tilemap_color1.png`:576×384,9 列 × 6 行,64px 无间距;3×3 九宫格 autotile(索引 0/1/2/9/10/11/18/19/20)+ 竖窄条(3/12/21)+ 横窄条(27/28/29)+ 孤岛块(30)。索引对照已在 `/map-sample` 与 `routes/continent-map.tsx` 注释中核对。
- `Water Background color.png` / `Water Foam.png`:海面底纹(repeat 平铺)与岸边泡沫(192×192,16 帧横向精灵表)。
- `Buildings/{Blue,Red,Yellow,Purple,Black} Buildings/`:五色阵营建筑(Tower/Barracks/Archery/Monastery/Castle/House1-3),群岛地图用颜色+类型组合区分七区身份。
- `Terrain/Decorations/Clouds/Clouds_0X.png`:576×256 单张云朵图,用于罩住未解锁海岛。
- 老包 `UI/Ribbons`、`UI/Banners`(Carved 系列)、`UI/Icons/Regular_10`(锁)沿用 `/map-sample` 验证过的坐标与配色。

---

## S20 东区动物角(2026-07-16 起下载,2026-07-19 首次正式用进生产代码)

用于 `/base` 新岛场景东区(海盗湾右侧、图鉴入口下方)的栅栏动物角原型(`client/src/game/living-world-east-pen.ts`)。
> **混搭说明**:本项目美术规范一般禁止同类素材跨包混搭(避免像素密度/风格不一致的"杂物感"),这批动物是用户在 S20 开工前明确点名要求的**一次性例外**——7 只动物故意跨 4 个包摆在同一个围栏里,只在这个东区动物角生效,不代表全站规则改了。

| 素材包 | 用途 | 许可 | 本地路径 |
|--------|------|------|----------|
| [Pixel art Animal Pack](https://stojkea.itch.io/pixel-art-animal) by Stojkea | 羊(`Sheep1.png`,单帧) | 免费自定价,允许商用/编辑,禁止转售或冒充己作,署名非必需但欢迎(原文见下方存证) | `client/src/assets/pixel/Animals/Sheep/Sheep1.png` |
| [Cute Fantasy RPG (免费版)](https://kenmi-art.itch.io/cute-fantasy-rpg) by Kenmi | 羊 / 鸡(`Animals/Sheep/Sheep.png`,`Animals/Chicken/Chicken.png`,裁 2×2 姿势图集左上帧)/ 栅栏(`Outdoordecoration/Fences.png`,裁竖直柱+横向栏杆两个子图案) | ⚠️ 禁商用,需署名(本项目家庭自用、不发布不盈利,可用) | `client/src/assets/pixel/CuteFantasyFree/` |
| [Pixel Farm RPG (免费版)](https://exclusiveolive.itch.io/pixel-farm-rpg) by exclusiveOlive | 羊 / 鸡(`Animals/Sheep.png`,`Animals/Chicken.png`,5 帧行走图集裁第 1 帧) | ⚠️ 禁商用(本项目家庭自用、不发布不盈利,可用) | `client/src/assets/pixel/PixelFarmRPG/` |
| [Sprout Lands (免费 Basic)](https://cupnooble.itch.io/sprout-lands-asset-pack) by Cup Nooble | 鸡(`Characters/Free Chicken Sprites.png`,实际画的是雏鸡,裁 4×2 网格左上帧) | ⚠️ 禁商用,需署名 Cup Nooble,禁 NFT/AI 训练用途(本项目家庭自用、不发布不盈利,可用) | `client/src/assets/pixel/SproutLandsSprites/` |

Animals 包原本无 license 文件,2026-07-19 WebFetch 存证 https://stojkea.itch.io/pixel-art-animal 原文:
> "You can use this asset-pack for commercial projects, you can edit this asset-pack as you want but you can't resell it or claim it as your own. Mentioning me is not necessary but it is appreciated."

Tiny Swords 原生素材同区复用(未额外记账):`Terrain/Resources/Meat/Sheep/Sheep_Idle.png`(羊,6 帧 128×128,原生分辨率显示,复用 `Sheep_Grass` 同款 SheetSprite 播放方式)。

---

## S21 氛围活层(2026-07-16 起下载,2026-07-20 首次正式用进生产代码)

用于 `/base` 场景氛围层(`client/src/game/ambient-assets.ts`)的小船/小鸟/蝴蝶,纯装饰、不可点击。

| 素材包 | 用途 | 许可 | 本地路径 |
|--------|------|------|----------|
| [Pixel Boats](https://minzinn.itch.io/pixel-boats-top-down-game-assets-32x32-64x64-pixel-art-free) by MinZinn | 小船(`boat/boat0001-sheet.png`,7×7=49 格旋转网格,取 4 个航向帧) | 免费,声称 CC-BY 4.0(包内无 license 文件,用户转述来源) | `client/src/assets/pixel/TopDownBoat/` |
| [Pixel Art Bird 16x16](https://ma9ici4n.itch.io/pixel-art-bird-16x16) by ma9ici4n | 小鸟(`BirdSprite.png`,飞行 8 帧循环) | 免费(包内无 license 文件) | `client/src/assets/pixel/PixelArtBird16x16/` |
| [Butterfly](https://opengameart.org/content/butterfly) by Jordan Irwin (AntumDeluge) | 蝴蝶(`PNG/16x32/butterfly.png`,取 3 帧扇翅循环) | CC-BY 3.0+(OGA-BY),需署名 Jordan Irwin (AntumDeluge) | `client/src/assets/pixel/butterfly-1.0/` |

---
CC0 全文:http://creativecommons.org/publicdomain/zero/1.0/
