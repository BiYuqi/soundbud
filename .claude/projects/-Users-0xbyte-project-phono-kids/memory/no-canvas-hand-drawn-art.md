---
name: no-canvas-hand-drawn-art
description: 画面必须用现成像素素材拼,不许用 canvas 手绘图元——之前那样做无法观看
metadata:
  type: feedback
---

用户明确反馈:之前用 canvas 手绘图元(代码画方块/圆圈)实现游戏画面,效果「简直无法观看」。

**Why:** 手绘图元天生廉价,再怎么调也没有游戏感;用户(为 8 岁男孩做的游戏化学习 App)对画面吸引力要求高。

**How to apply:** 游戏画面走**像素风 RPG**,用免费 CC0 素材包(主力 Kenney.nl),渲染用 **DOM/CSS 拼精灵图**(`image-rendering: pixelated`),动效用 Framer Motion,裸 canvas 只在必要粒子特效层小范围用。素材本地打包、锁定单一素材家族保证风格统一。详见 [[phono-kids-game-redesign]]。
