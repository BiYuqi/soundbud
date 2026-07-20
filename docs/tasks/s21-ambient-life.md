# S21 · 氛围活层(Living World Ambience)

> 状态:🟡 施工完成,待用户在浏览器实机验收(2026-07-20,本会话 Sonnet 5 主对话直接施工,未派子代理) | 类型:纯前端 | 依赖:S19(壳);与 S20 可并行设计但串行施工(同改 base 场景)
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

## 施工记录(2026-07-20)

新建 `client/src/game/ambient-hash.ts`(FNV-1a 字符串哈希 + 日夜档位/下雨/彩虹判定,纯函数)、
`client/src/game/ambient-assets.ts`(素材常量)、`client/src/hooks/useAmbientClock.ts`(15s 轮询)、
`client/src/hooks/usePrefersReducedMotion.ts`、`client/src/components/game/AmbientLayer.tsx`
(`AmbientSky` 视口级日夜/雨/彩虹 + `AmbientWildlife` 场景像素坐标级小船/小鸟/蝴蝶/夜间窗灯)。
接入 `base.tsx`:`AmbientSky` 挂在 FitStage 外层(盖住海水留边),`AmbientWildlife` 挂在 FitStage
内、`LivingWorldBuildings` 之后。

- **船只朝向**:用 PIL 对 `boat0001-sheet.png` 49 格网格做主轴 PCA + 色块朝向消歧,实测出
  idx0=南/idx12=西/idx24=北/idx36=东(而非目测猜的),4 段航向准确对应巡逻路径的四条腿。
- **踩坑记录**:船/鸟/蝶三个精灵表初版都漏设 `backgroundSize`(裁切偏移是按缩放后的尺寸算的,
  但没告诉浏览器该素材要按该尺寸显示),导致背景图按原始未缩放尺寸渲染,裁切位置全错,船看着
  像个"小屋顶"而不是船——Playwright 截图放大核对后定位到根因,三处都补上
  `backgroundSize: 原始尺寸×scale`才修好。
- 船的巡逻航道原定 x32-100、y100-1700(贴西侧海岸),与探险城堡的包围盒(x61-781,y73-649)
  重叠,城堡 zIndex(1000+y)比船的固定 zIndex(600)高,船经过城堡正下方时会被城堡贴图挡住——
  改成 y700-1650(避开城堡纵深),经核对不再与任何建筑/城堡重叠。
- 鸟/蝶不做转向贴图翻转:S19 城楼巡逻守卫曾因 `scaleX` 翻转被用户吐槽"看起来像纸片在转",这次
  直接沿用该结论,鸟/蝶固定朝向绕圈,不做方向匹配(船的旋转帧是预绘好的不同图案,不是运行时
  翻转,不受此限制)。
- 鸟的"停留/降落"帧(素材里另有 2 帧待机 + 3 帧降落)本轮未用,只用了 8 帧飞行循环,鸟一直在飞
  不会停靠——范围内的简化,决策已记录,如需要"停在树上"效果需要额外的状态机,留待用户反馈后再定。
- 未接入雨天音效(spec 标注"可选"),未做建筑素材真实换帧,只做了简单发光点。

**验证方式**:本地起 dev server,用既有测试账号(`s19test_1784196795597`)登录 `/base`,
Playwright 用 `context.addInitScript` 伪造 `Date` 覆盖日/夜/雨/彩虹四种时刻截图核对(而非等真实
时钟),另用 `reducedMotion:'reduce'` context 截图前后对比确认氛围层动画完全静止;点击设置齿轮
和探险城堡按钮确认氛围层 `pointer-events:none` 不挡任何交互。UI 视觉效果本身仍需用户在浏览器
里实机确认(遵照项目既定规矩,不自行截图判定"好看"/"完成")。

## 二轮修正(2026-07-20,用户实机反馈后)

用户反馈三点:①船一直贴死西侧海岸线,不好看,四周海域都该能开;②船太小,想放大 2 倍;③希望船
能定期开到海盗湾停靠几分钟。

- **地图开阔海域实测**:写脚本在 `ARCHIPELAGO_MASK`(含四座建筑包围盒避让)上跑 BFS 找最大开阔
  矩形——整张地图除西侧海岸(2 格宽,128px)、南缘(2 格,128px)、北缘(2 格)外,内部几乎被陆地
  填满,**没有任何一条航道宽到能放下完整 2 倍船体(192px)**,程序验证 144px 起就会在多段航道上
  蹭到陆地或建筑边缘。128px(scale 2.0,比原来 96px 大约 33%)是实测能放下且全程不擦陆地/建筑的
  上限,已如实告知用户没有直接翻倍,原因是地形限制不是懒得做。
- **航线改版**:放弃贴死西侧海岸的旧航线,改成海盗湾东侧开阔海域一个来回(115s 一圈):南部大片
  开阔海域东西向巡航 + 每圈两次(往返各一次)拐进海盗湾码头停靠 35s。
- **停靠点二次修正**:第一版停靠点选在塔楼西侧的水道,程序验证"通过"但实机截图发现船其实停在了
  草地上/贴着巡逻守卫——**根因是手抄的 `ARCHIPELAGO_MASK` 字符串在这一片跟实际渲染有出入,程序
  验证的"陆地/海域"判断不能完全信,尤其地形拼接复杂的区域,最终要以实机截图为准**。用户用截图
  画箭头直接指出正确的停靠点(塔楼与东区栅栏之间的水湾),改用高分辨率 Playwright 截图 + 已知
  建筑坐标做像素级标定,实测校准出准确坐标后写死,不再依赖手抄 mask 字符串。
- **海盗上下船 ±1 联动**:新增 `hooks/usePirateDockState.ts`(纯 wall-clock 时间轴判定,和
  `AmbientLayer.tsx` 的 `s21-boat-patrol` keyframes 手动保持同步,改航线/停靠时长两处都要一起
  改)。停靠时船上"海盗"消失(下船),`LivingWorldBuildings.tsx` 的 `PATROL_GUARDS` 两个都显示;
  出海时船上海盗出现,岸上巡逻守卫少显示一个(算他跟船去了)。
