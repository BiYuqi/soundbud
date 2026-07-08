# G1: 像素美术底座 + 设计系统

> 依赖:无(基石,所有前端页依赖) | 里程碑:M1
> 关联:[game-design.md §7 视觉方向](../game-design.md)

## 目标

搭好「像素风 RPG」的视觉底座:接入 CC0 素材、建立 tile/精灵渲染组件、UI 皮肤、色板/字体、动效基建。**此后所有页面复用这套底座,不再各自造轮子。**

> ⚠️ 硬约束:告别 canvas 手绘图元。画面一律用现成像素素材拼 DOM 精灵图。

## 子任务

### G1.1 素材接入
- [x] 选定并下载 Kenney 素材家族(16px:**Tiny Dungeon**=地块/角色/怪/道具 + **UI Pack RPG**;户外/据点 Tiny Town 留 G7)
- [x] 素材放入 `client/src/assets/pixel/{tinydungeon,ui}/`,Vite 本地打包,**不走 CDN**
- [x] 记录素材来源/许可(CC0)到 `assets/CREDITS.md`

### G1.2 渲染组件
- [x] `<Sprite>` — 渲染单个精灵(sprite-sheet `background-position`,按 col/row/index)
- [x] `<TileGrid>` — 网格地图渲染(tile 二维数组 + onCellClick + renderOverlay,给 G3/G7 复用)
- [x] 全局 `image-rendering: pixelated`(`.pixelated`);基准 `TILE=16` + 整数倍 `scale`

### G1.3 UI 皮肤(像素化设计系统)
- [x] `<PixelPanel>` / `<PixelButton>` / `<PixelBar>`(hp/xp/crystal)—— CSS 像素描边(`.pixel-border`)+ framer-motion 平滑填充
- [x] 冒险大地色板写入 `@theme`(land/stone/hp/xp/crystal/gold/fog);`--font-family-pixel` + `.font-pixel`(webfont 文件待补,先回退栈)
- [x] 保持儿童友好:大触控区(≥44px)、少文字

### G1.4 动效基建
- [x] 接入 **Framer Motion**
- [x] 通用动效抽成复用件供 G5/G6:`useFloatingText`(飘字/暴击)、`ShakeBox`(震动)、`PopIn`、`FogReveal`(揭雾)

## 产出
- [x] 素材本地化 + CREDITS
- [x] Sprite / TileGrid / Pixel UI 组件 + `/pixel-preview` 预览页(兼作 132 tile 索引参照表)
- [x] Tailwind 主题(色板/字体)
- [x] Framer Motion 动效工具
- [x] typecheck + build 通过

## 遗留 / 交接给后续任务
- 像素中文/英文 **webfont 文件**未内嵌(需下载字体,归 G12 打磨或单独小任务);现用回退栈。
- `tiles.ts` 命名 tile 仅临时;精确索引见 `/pixel-preview` 参照表,G3/G4/G5 按图回填。
- 修了一处**无关的**既有编译错误(`practice.tsx` 未用的 `attempts` 解构)以让 build 通过。
- Tiny Town(户外/据点素材)留到 G7 再补,保持同一 16px 家族。

## 备注
- 只做底座,不做具体业务页面(那是 G3+)。
- 先做一个「素材预览页」自查风格统一,再进入 G3。
