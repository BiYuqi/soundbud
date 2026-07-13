# S11 · 遭遇倒计时(紧层)

> 状态:✅ 已完成(2026-07-13 验收) | 类型:前端为主 + 后端小改 | 依赖:S10(`tick`/`timeout` 音效)
> 开工前必读:[s0-conventions.md](./s0-conventions.md) + 主设计 §11

## 背景 & 目标

孩子原话:探险选音标要有倒计时,不选就算失败。现状遭遇页无时限,拖多久都行,毫无紧张感。定案(2026-07-13):**超时 = 怪逃走 = 失败**,与答错同一处理(无额外惩罚,栖息点稍后再刷);时长可配置。

## 子任务

### 11.1 倒计时组件 `client/src/components/game/CountdownRing.tsx`

- 环形进度圈(SVG stroke-dashoffset 即可,不引库),包在遭遇页 🔊 大按钮外圈;剩 3 秒起每秒 `tick` 音效 + 圈变红 + 数字跳出。
- **做成共用组件**:props = `seconds`、`running`、`onTimeout`、`resetKey`。S14 海盗湾每回合复用同一个,别写死在遭遇页里。

### 11.2 遭遇页接入规则

- 计时从**叫声第一次播放完毕后 +0.3s** 才开始(听都没听完就倒数不公平);组件挂 `onended` 或用 audio hook 的播放状态。
- 重播 🔊 **不重置**倒计时(防赖皮暂停)。
- 超时:`timeout` 音效 + 怪缩回草丛动效(复用/仿现有 ShakeBox 路数)+ 文案「太慢啦,它跑了!」→ 调 `submit(...)` 记一次失败(现有 API body 的 `correct` 本就由客户端判定,传 false 即可,后端零改动)→ 1.2s 后回 /learn。
- 超时后所有候选按钮立刻禁用,防止倒计时归零瞬间点中。

### 11.3 时长配置

- 常量放 `client/src/game/config.ts`(新建):`COUNTDOWN_PRESETS = { fast: 3, normal: 5, slow: 8 }`,**tier3(双胞胎怪)额外 +2s**(它们本来就难)。
- 用户档位存 localStorage(`countdownSpeed`),默认 `normal`;profile 页设置区加一行三选(⚡快 3s / 🙂标准 5s / 🐢慢 8s),zh/en 文案。孩子提的 3 秒 = fast 档,家长可调。

### 11.4 快答加成(小后端)

- 剩余时间 >50% 时答对:音块 +1,飘字「⚡快手 +1」。
- 后端:`POST /api/catch/result` body 加可选 `fastAnswer?: boolean`;service 在 tier 奖励上 +1,**受现有 `REENCOUNTER_REWARD_MAX_PER_DAY` 同一防刷上限约束**,常量加进 `economy.ts`(如 `FAST_ANSWER_BONUS = 1`)并写注释。首捕(3 块)也可叠加,规则同一条。

### 11.5 捎带:「再遇」文案儿童化(孩子原话:说的不是人话)

- `collection.reencounter`(图鉴详情底部按钮)「再遇」→「🔊 再抓一次,赚音块!」
- `encounter.reencounterBadge`「再遇」→「又见面啦」;`encounter.firstBadge` 等相邻 key 顺带用孩子能懂的话过一遍;en 同步。最终措辞给用户拍板。

### 11.6 明确不做

- 奖励减半档、两段式窗口(定案已否)。
- FTUE 期间(status active)**不启用倒计时**——新手第一次遭遇别吓跑。

## 产出与验收

- client + server typecheck/build 全绿。
- Playwright 截图:倒计时进行中(圈+数字)、超时逃走瞬间、快答 +1 飘字。
- 用户浏览器实测:3 档速度切换生效、双胞胎怪多 2 秒、超时确实判失败且能再次遭遇。
