# 素材来源与许可 (Asset Credits)

本项目美术素材分两个家族:**Kenney**(16px,地牢内景/UI 基础件)与 **Pixel Frog Tiny Swords**(64px,群岛地图/建筑/装饰,S1 起启用)。混用时不同页面各自锁定一套,不交叉拼接。

## Kenney(16px,CC0)

统一像素家族:**Kenney**(https://kenney.nl) · 16px 基准 · 自上而下像素 RPG 风格。CC0 1.0,可用于个人、教育及商业项目,无需署名(署名为自愿)。

| 素材包 | 用途 | 许可 | 本地路径 |
|--------|------|------|----------|
| [Tiny Dungeon](https://kenney.nl/assets/tiny-dungeon) | 地牢内景地块 / 角色 / 道具(旧页面) | CC0 1.0 | `client/src/assets/pixel/tinydungeon/` |
| [UI Pack: RPG](https://kenney.nl/assets/ui-pack-rpg-expansion) | 面板 / 按钮 / 血条(旧页面) | CC0 1.0 | `client/src/assets/pixel/ui/` |

### Tiny Dungeon
- `tilemap.png` — 打包精灵表(192×176,12列×11行,16px 无间距),索引 `= row*12 + col`。
- `Tilesheet.txt` / `License.txt` — 原始说明与许可。

### UI Pack RPG
- `uipack.png` + `uipack.xml` — 精灵表与坐标表。
- `bar*_horizontalRight.png` — 血条/进度条单图(备用)。

> ~~后续如需户外/据点素材(G7),补 Kenney Tiny Town~~ —— 2026-07-10 已改用 Tiny Swords(见下),Tiny Town 素材已移除。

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
CC0 全文:http://creativecommons.org/publicdomain/zero/1.0/
