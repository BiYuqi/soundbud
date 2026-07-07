# Task 19: 游戏增强 + 打磨

## 状态
- [ ] 未开始

## 目标
让整个体验"活"起来——动效、音效、过渡、反馈。

---

## 19.1 XP 飘出动画

完成学习/练习后，屏幕中央飞出：

```
   +20 XP!
  ╱  ↗  ╲
```

- 金色文字，从中央向斜上方飘出
- 持续 1.5s，渐隐
- 可叠加（同时完成多项任务时多个飘出）

### 实现
- `XPFloatingText` 组件
- 用 CSS `@keyframes` 实现 translateY + fadeOut
- 支持多个同时播放（用 `trigger` counter 区分 key）

---

## 19.2 升级庆祝

```
┌────────── 全屏 overlay ──────────┐
│                                  │
│         🎉                       │
│      Lv.3 → Lv.4                │
│    ████████████████             │
│    新等级！解锁：辅音山谷 ⛰️      │
│                                  │
│        [太棒了！]                 │
└──────────────────────────────────┘
```

- 全屏半透明 overlay
- 等级徽章放大 + 光晕动画
- 升级奖励说明（解锁新区域 / 获得星星）
- ConfettiBurst（已有）+ 升级专属音效
- 用户点击"太棒了"关闭

---

## 19.3 音效体系

全部 Web Audio API 合成，0 文件依赖。

| 音效 | 触发时机 | 实现 |
|------|---------|------|
| 答对 | 练习答对 | 已有（celebration-sound.ts） |
| 答错 | 练习答错 | 短促低音"嘟"（新增） |
| 升级 | 等级提升 | 上行琶音 + 钟声（比答对更长更隆重） |
| 解锁伙伴 | 完成角色全部任务 | 闪光 +"叮！" |
| 解锁成就 | 成就达成 | 号角声（低频 + 高频叠加） |
| 喂食 | 星星喂伙伴 | 咀嚼/"yum"音效 |
| 获得星星 | 任何获得星星时 | 小铃铛"叮" |

### 工具函数
```ts
// audio/game-sounds.ts
export function playLevelUpSound(): void
export function playUnlockSound(): void
export function playStarSound(): void
export function playFeedSound(): void
export function playWrongSound(): void
```

---

## 19.4 过渡动画

| 动画 | 场景 | 实现 |
|------|------|------|
| 卡片入场 | 森林地图/图鉴卡片出现 | stagger fade-in，带轻微 scale(0.9→1) |
| 区域解锁 | 新区域从灰变彩色 | 光从中心向外扩散 |
| 数字跳动 | XP/星星/等级变化 | CSS transition 或 requestAnimationFrame count-up |
| 进度条填充 | XP 获取、区域进度更新 | ease-out 动画（已有） |
| 🆕 badge | 新角色/新成就 | pulse 呼吸动画 |

---

## 19.5 无障碍

- 所有动画使用 `prefers-reduced-motion` 媒体查询（关闭或降级）
- 音效可通过 localStorage 开关（`phono-kids-sound-enabled`）
- 关键信息不依赖动画传达

---

## 依赖
- T14-T18 全部页面就绪

## 产出
- [ ] XPFloatingText 组件
- [ ] LevelUpCelebration 组件
- [ ] game-sounds.ts（5 个音效函数）
- [ ] 卡片入场动画
- [ ] 区域解锁动画
- [ ] 数字跳动效果
- [ ] 音效开关（设置页或 Profile）
- [ ] typecheck 通过
