# S24 · 移除跟读评测(驯服页由 3 步改 2 步)

> 状态:✅ 已完成(2026-10-30) | 类型:前后端(删除为主) | 依赖:无;**是 S23(Vercel 部署)的前置**
> 开工前必读:[s0-conventions.md](./s0-conventions.md)、[s12-tame-speech.md](./s12-tame-speech.md)(被移除的功能)

## 背景 & 目标

2026-10-30 用户裁定:跟读评测没有实际功能,产品目的只是「认识音标」,**整个跟读功能移除,不加任何替代互动**。同时它是 Vercel 免费部署的最大障碍(ffmpeg 转码、函数超时、需第三方 key),移除后 S23 大幅简化。

> 这是对已交付功能 S12 的回退。S12 的另一半成果(PixelCard、驯服页布局改版、波形/VS 对比卡以外的步骤 1/2)保留。

## 定案(用户已拍板)

- 驯服流程:**3 步 → 2 步**。保留「它的叫声」「学它叫(口型+要领)」,砍「跟它叫(录音评测)」。
- 第 2 步的按钮由「下一步 →」改为「完成」,点击后直接 `submitTame`(+2 音块、庆祝动效、跳转逻辑不变,含 FTUE step3 的 `/base` 覆盖跳转)。
- 不新增任何互动。

## 子任务

### 24.1 后端删除
- 删 `server/src/services/speech/`(`comment.ts` `index.ts` `stars.ts` `tencent-soe.ts` `transcode.ts` `types.ts` `xfyun-ise.ts`)
- 删 `server/src/routes/speech.ts`;`app.ts` 去掉 `speechRoutes` 注册;
  `multipart` 插件**先 grep 确认无其他上传路由**再决定是否一并删
- `config.ts` 去掉 `speechProvider` 及腾讯/讯飞/DeepSeek 相关 key;`.env.example`(若存在)同步
- `package.json` 移除 `ffmpeg-static`、`ws`、`@types/ws`;`@fastify/multipart` 视上一条结论;**依赖增删先报用户**(项目规则)
- 数据库:评测结果本就不入库(S12「录音即评即弃」),**无 schema 变更**。`PracticeRecord.score` 属练习系统,与本任务无关,勿动

### 24.2 前端删除/改造
- 删 `client/src/api/speech.ts`、`hooks/useSpeechRecording.ts`;`types/api.ts` 去掉 `SpeechEvaluateResponse` 等
- `routes/tame.tsx`:`Step` 改 `1 | 2`;删 `CompareCard`/`Waveform`、`recording`、星星揭示 effect、step 3 渲染块、第 3 步自动播放 effect;
  顶部进度点改 2 个;第 2 步放「完成」按钮(`handleRepeatDone` 可改名 `handleFinish`);头注释同步改写
- i18n(`zh.ts`/`en.ts`):删 `tame.step3Title`、`micDenied`、`countdownPrompt`、`recording`、`stopRecording`、`originalAudio`、`yourRecording`、`vs`、`evaluating`、`retry`、`skipRating`、`finish`、`repeatDone` 等仅跟读使用的键(**逐个 grep 确认无其他引用再删**);`tame.next` 等保留
- `LivingWorldScene.tsx`、`base.tsx`:grep 到「录音/跟读」字样,**需逐处核对**是注释还是实际逻辑,仅改与本功能相关的部分
- FTUE 文案(`ftue.tameBanner` 等)若提到「跟读」同步改

### 24.3 文档
- `s12-tame-speech.md` 顶部加「⚠️ 跟读部分已于 S24 移除」注记,不删(留存档)
- `game-design.md`、`s4-taming-codex.md`、`s20-world-growth.md` 中提到跟读/录音的段落加注或改写;`docs/task.md` 登记 S24 并把 S12 状态备注「跟读部分已被 S24 移除」
- 二期占位里「跟读最高星入库」随之作废,划掉

## 验收

- `/learn/tame/:id` 只有 2 步,第 2 步点「完成」即驯服成功、+音块、跳转图鉴详情;FTUE 流程仍能走通到 `/base`
- 浏览器不再弹麦克风权限
- `server` 与 `client` 均 `tsc`/`npm run build` 通过,`grep -ri "speech\|ffmpeg"` 在 src 与 package.json 中无残留(注释中的历史说明除外)
- 修改前后各跑一次完整新手流程(新账号→首捕→驯服→回岛)
