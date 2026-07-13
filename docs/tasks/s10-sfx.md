# S10 · 全站音效系统(声层)

> 状态:✅ 已完成(2026-07-13) | 类型:前端 | 依赖:无(建议本批次第一个做,S11/S14 都要用它)
> 开工前必读:[s0-conventions.md](./s0-conventions.md) + 主设计 §11

## 背景 & 目标

孩子原话:「像无声电视」。全站只有 FTUE 一处 `celebration-sound.ts`(WebAudio 合成 ta-da),其余交互全部无声。本任务建全站统一音效模块并接线到现有页面。

**版权注意**:「经典游戏声音」不能直接搬任天堂/街机原声(有版权)。全部用 WebAudio 合成芯片音色仿"那味儿"——`celebration-sound.ts` 已验证此手法可行,照它的写法扩展。零音频素材文件、零外部依赖。

## 子任务

### 10.1 音效引擎 `client/src/audio/sfx.ts`

- 单例 AudioContext(把 `celebration-sound.ts` 的 getCtx 迁进来合并,celebration 成为其中一个音效,原文件删除、调用点改 import)。
- 每个音效一个导出函数 `playSfx(name)` 或 `sfx.correct()` 形式,合成参数手写(方波/三角波/噪声 + 包络),单个音效 ≤0.5s,gain ≤0.25。
- 音效清单(名称即约定,S11/S13/S14 会引用):

| 名称 | 场景 | 音色方向 |
|---|---|---|
| `correct` | 听辨选对 | 上行双音「叮咚」(马里奥吃金币那味) |
| `wrong` | 听辨选错 | 短促下行「噗」(不刺耳,不吓孩子) |
| `catchSuccess` | 捕获成功 | 小上行琶音+噪声闪光(宝可梦收服感) |
| `coin` | 音块/奖励入账 | 单音高频「叮」,可连发 |
| `tick` | 倒计时最后 3 秒 | 木鱼短「嗒」 |
| `timeout` | 超时怪逃走 | 快速下滑音「嗖」 |
| `forgeSuccess` | 合成成功 | 铁砧「铛」+ ta-da 短版 |
| `forgeFail` | 合成失败 | 弹簧「啵嘤」(搞笑向,配喷嚏怪) |
| `tameDone` | 驯服完成 | 温暖三和弦 |
| `hit` | (S14)我方攻击命中 | 打击「咔」+低频冲击 |
| `hurt` | (S14)Boss 反击 | 低沉「咚」 |
| `combo` | (S14)连击递增 | `correct` 变体,按连击数逐级升半音 |
| `victory` | (S14)胜利 | 号角式上行乐句 |
| `defeat` | (S14)失败 | 温和下行,不羞辱 |
| `celebration` | FTUE/升档(现 ta-da 迁入) | 保持现状 |
| `click` | 主要 CTA 按钮 | 极短「哒」 |

- S14 未开工前 `hit/hurt/combo/victory/defeat` 先写好函数,无人调用没关系(build 严查未用变量:导出即用不会报;确认导出方式不触发 tsc -b 报错)。

### 10.2 全局开关

- `localStorage` 存 `sfxMuted`,默认开声;`sfx.ts` 内读取,静音时所有函数直接 return。
- 开关 UI:Sidebar 底部 + 移动端 profile 页各一个 🔊/🔇 切换(样式跟现有导航项走,zh/en 文案)。

### 10.3 接线(本任务只接现有页面)

- 遭遇页 `encounter.tsx`:选对 `correct`(首捕再叠 `catchSuccess`)、音块飘字时 `coin`、选错 `wrong`。
- 合成台 `ForgePanel.tsx`:成功 `forgeSuccess`、失败 `forgeFail`。
- 驯服页 `tame.tsx`:步进按钮 `click`、完成 `tameDone` + `coin`。
- FTUE `FtueCelebration`:改调 `sfx` 的 `celebration`。
- 我的岛:点击实体播单词音频(已有)之外不加音效,避免吵。

### 10.4 明确不做

- BGM 背景音乐(容易吵到家长,二期再议)。
- 音量滑杆(只做开/关)。

## 产出与验收

- client typecheck + build 全绿;`celebration-sound.ts` 消失且 FTUE 庆祝音仍响。
- 验收方式:用户亲自在浏览器过一遍遭遇(对/错各一次)、合成(成/败各一次)、驯服完成,听声判定(截图无法验收声音,报告里列出每个音效的触发路径供用户逐个试)。
- 静音开关生效且刷新后记住状态。
