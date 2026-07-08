---
name: current-status-resume
description: 当前进度断点 — 游戏化重构做到哪了、下一步做什么(可随进展更新/删除)
metadata:
  type: project
---

**PhonoKids 游戏化重构断点（2026-07-08）** — 配合 [[phono-kids-game-redesign]] [[no-canvas-hand-drawn-art]] [[take-ownership-be-decisive]] 一起看。

## 已完成
- 设计文档 `docs/game-design.md` 已定稿并清理(无悬空引用、无回头看旧设计的表述;§1 改为「设计依据」,§8 含数据层+接口保留边界,§10 含尚未覆盖清单)
- 任务清单 `docs/task.md`:G1–G12 三里程碑。M1=G1–G6 详情文档已建(`docs/tasks/g1..g6-*.md`);G7–G12 已注册未写详情(带 † 标注,待 M1 定稿后写)
- 老文档已全删,`docs/` 仅剩 game-design.md / task.md / tasks/g1–g6
- **菜单叫法已定稿(用户已同意)**:据点 / 地图 / 训练 / 图鉴 / 工坊(路由与 i18n key 不变,只改文案+图标;落地在 G3/G9)

## 决策(全部锁定,「按推荐来」)
概念=「荒野音标:发音勇者」探索+战斗+建造三合一 · 网格摆放建造 · 等级+技能轻成长(无装备) · 关卡节点地图 · 单一货币 · MVP 首刀=探索+学习+战斗闭环(建造第二期) · **视觉=像素风 RPG + Kenney CC0 素材 + DOM 精灵图 + Framer Motion(严禁 canvas 手绘)**

## 正在做:战斗页「视觉验证片」(让用户拍板画面)
- **素材已选定**:Kenney「Tiny Dungeon」(16px,含勇者/怪物/骷髅/史莱姆/地块)+ Kenney「RPG UI Pack」(血条/面板/按钮),CC0。
- 下载地址(scratchpad 若丢失可重下):
  - Tiny Dungeon: `https://kenney.nl/media/pages/assets/tiny-dungeon/f8422efb44-1674742415/kenney_tiny-dungeon.zip`
  - RPG UI: `https://kenney.nl/media/pages/assets/ui-pack-rpg-expansion/7ec4a46657-1677661824/kenney_ui-pack-rpg-expansion.zip`
  - Tiny Dungeon 独立图在 `Tiles/tile_0000..0131.png`(16px,132 个,行主序对应 `Tilemap/tilemap_packed.png` 192x176=12×11);`Preview.png` 是总览。
- 卡在:**还没确定哪个 `tile_XXXX` 是勇者/哪几个是怪**。已生成 `scratchpad/contact.png` 对照图但 montage 字体标签失败(需 `-font` 指定字体重拼,或逐个 Read 候选 tile 图辨认)。framer-motion **尚未安装**。

## 下一步(resume 起点)
1. 辨认 tile 索引:重拼 montage 时加 `-font /System/Library/Fonts/Supplemental/Arial.ttf`,或直接 Read `td/Tiles/tile_00[8-9]*.png` 候选图识别勇者+2 只怪。
2. **交付方式建议用 Artifact**:把选定的几张 16px sprite 转 data URI 内嵌(CSP 禁外链),做成一个自包含战斗页(含出招/掉血/暴击飘字/血条/屏震动效),用户点链接即看,无需跑 dev。技术与最终 client 一致(DOM+sprite+CSS)。
3. 战斗页要体现玩法:练习题=招式,答对出招连击暴击、答错怪反击。给用户看后再拍板风格 → 满意则进 G1/G5 正式落地。
