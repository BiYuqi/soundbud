# G1: 像素美术底座 + 设计系统

> 依赖:无(基石,所有前端页依赖) | 里程碑:M1
> 关联:[game-design.md §7 视觉方向](../game-design.md)

## 目标

搭好「像素风 RPG」的视觉底座:接入 CC0 素材、建立 tile/精灵渲染组件、UI 皮肤、色板/字体、动效基建。**此后所有页面复用这套底座,不再各自造轮子。**

> ⚠️ 硬约束:告别 canvas 手绘图元。画面一律用现成像素素材拼 DOM 精灵图。

## 子任务

### G1.1 素材接入
- [ ] 选定并下载**一个** Kenney 素材家族(建议 16px:Tiny Town + Tiny Dungeon + Roguelike Characters + UI Pack + Particle Pack)
- [ ] 素材放入 `client/src/assets/pixel/`(或 `assets/`),Vite 本地打包,**不走 CDN**
- [ ] 记录素材来源/许可(CC0)到 `assets/CREDITS.md`

### G1.2 渲染组件
- [ ] `<Sprite>` — 渲染单个精灵(支持 sprite-sheet `background-position` 或独立 img)
- [ ] `<TileGrid>` — 网格地图渲染(接受 tile 二维数组,给 G3 地图 / G7 据点复用)
- [ ] 全局 `image-rendering: pixelated`;基准网格常量(16/32px,支持整数倍缩放)

### G1.3 UI 皮肤(像素化设计系统)
- [ ] `<PixelPanel>` / `<PixelButton>` / `<PixelBar>`(血条/经验条)—— 用 Kenney UI Pack 9-slice
- [ ] 色板(探险大地色 + 点缀色)写入 Tailwind config;像素标题字体接入(免费像素字体,正文仍系统字体保可读)
- [ ] 保持儿童友好:大触控区(≥44px)、少文字

### G1.4 动效基建
- [ ] 接入 **Framer Motion**
- [ ] 建立通用动效:飘字(伤害/暴击)、屏幕震动、pop-in、揭雾遮罩 —— 抽成可复用 hook/组件供 G5/G6 用

## 产出
- [ ] 素材本地化 + CREDITS
- [ ] Sprite / TileGrid / Pixel UI 组件 + Storybook 式预览页(可选)
- [ ] Tailwind 主题(色板/字体)
- [ ] Framer Motion 动效工具
- [ ] typecheck 通过

## 备注
- 只做底座,不做具体业务页面(那是 G3+)。
- 先做一个「素材预览页」自查风格统一,再进入 G3。
