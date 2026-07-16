# S21 · 氛围活层(Living World Ambience)

> 状态:⬜ spec 已定,待施工 | 类型:纯前端 | 依赖:S19(壳);与 S20 可并行设计但串行施工(同改 base 场景)
> 开工前必读:[s0-conventions.md](./s0-conventions.md) + 主设计 [game-design.md §12](../game-design.md)

## 背景 & 目标

首页永远「活着」:哪怕一个音标没学,岛也在呼吸。全部效果为装饰层,不阻塞交互、不依赖服务端。

## 子任务

### 21.1 零素材效果(代码实现,S10 芯片音效同款思路)

| 效果 | 实现 | 备注 |
|------|------|------|
| ☀️ 日夜 | 按本地时间分 4 档(晨/昼/暮/夜)全场景 CSS 色调 overlay + 渐变过渡 | 夜间窗户亮灯(建筑素材换帧或加光点) |
| 🌧️ 下雨 | CSS/Canvas 粒子雨,确定性规则(建议:`hash(YYYY-MM-DD + 当前小时)` 命中率 ~20% 判定该小时内有一场雨,雨窗固定落在该小时第 m 分钟起 45s,m 也由 hash 定;禁 Math.random) | 雨中音效可选接 S10 |
| 🌈 彩虹 | 雨停后 CSS 渐变弧显示 20s | 稀有感,别常驻 |
| 🌊 海浪 | 已有 Tiny Swords Water/Foam 动画,循环即可 | 已验证 |
| 🌳 树摆动 | 已有动画树素材 | 已验证 |
| ☁️ 云 | 已有 Clouds 素材,3-4 朵不同速度水平漂移 | transform 动画 |

### 21.2 素材效果(素材已到位,帧布局详见 `docs/reference/assets-inventory.md`)

- ⛵ 小船:1 艘沿岛外海预设路径缓慢巡航(贝塞尔/关键帧,20-40s 一圈)。素材 `TopDownBoat`(7×7=49 帧旋转网格,448px sheet=64px/格),按航向取最近旋转帧,不用 scaleX 翻转。**路径坐标依赖 S19 场景定稿,S19 交付前只能写死占位**。
- 🐦 小鸟:2-3 只,飞行路径关键帧 + 落在树上/屋顶停留。素材 `PixelArtBird16x16/BirdSprite.png`(128×48=8×3 网格:2 帧待机+8 帧飞行+3 帧降落);高空剪影处理可掩风格差。
- 🦋 蝴蝶:2-3 只在花丛/世界区低空绕圈。素材 `butterfly-1.0`(48×128,3 帧×4 方向);若目检不过关,退路=代码画 2 帧扑翼(8x8 放大)。
- 停留锚点(树顶/屋顶坐标)同样依赖 S19 场景定稿后手写。

### 21.3 性能与纪律红线

- 全部 CSS animation/transform + 少量 requestAnimationFrame(仅雨粒子),禁 JS 逐帧改 layout 属性;CPU 4x 节流下不掉帧(移动端已放弃,不测),`prefers-reduced-motion` 时全部静止。
- 一切随机皆确定性(日期/id hash),禁 Math.random 每帧抖(S13 纪律)。
- 氛围体(鸟/蝶/船)不可点击、不挡建筑热区。

### 21.4 明确不做

- 不做季节系统、不做 BGM(二期占位已有)、不做天气与学习数据联动(纯氛围)。

## 素材清单(✅ 已下载到位,留作来源/许可对照)

| 用途 | 包 | License | 链接 |
|------|----|---------|------|
| ⛵ 小船(卡通,32/64px,带动画) | Pixel Boats by MinZinn | 免费,CC-BY 4.0 **需在 CREDITS.md 署名** | https://minzinn.itch.io/pixel-boats-top-down-game-assets-32x32-64x64-pixel-art-free |
| 🐦 小鸟(16x16,飞/啄/吃/睡等动画) | Pixel Art Bird 16x16 by ma9ici4n | 免费 | https://ma9ici4n.itch.io/pixel-art-bird-16x16 |
| 🦋 蝴蝶(16x32,4 方向×3 帧动画) | Butterfly by Jordan Irwin (OpenGameArt) | 免费,CC-BY 3.0 **需署名** | https://opengameart.org/content/butterfly |

> 蝴蝶素材若目检不过关,退路=代码画 2 帧扑翼(见 21.2)。付费包(girlypixels 鸟 / CaptainSkolot 蝶)已按用户要求从清单移除,若免费货源全灭再回来议。

> 天气/日夜/彩虹零素材;云/海浪/树已有。新素材一律先过 S20.0 同款目检关卡再上岛。

## 产出与验收

- typecheck/build 全绿;`prefers-reduced-motion` 验证通过;CPU 4x 节流不掉帧。
- Playwright 截图:昼/夜两态、雨中、彩虹、小船+小鸟同框。
- 用户实测:开着首页放 2 分钟,世界一直有事发生但不吵。
