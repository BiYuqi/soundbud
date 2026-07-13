# 素材来源与许可 (Asset Credits)

本项目美术素材**唯一来源:Pixel Frog Tiny Swords**(64px,群岛地图/建筑/装饰/UI)。
> 历史备注:v1 曾用 Kenney 16px 家族(Tiny Dungeon / UI Pack RPG,CC0),2026-07-13 已连同引用代码全部删除,仓库内不再有 Kenney 素材。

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
