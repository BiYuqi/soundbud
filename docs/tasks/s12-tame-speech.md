# S12 · 驯服页改版 + 真跟读评测

> ⚠️ **2026-10-30 S24:跟读/录音评测已整体移除,驯服页改为 2 步**(本文档保留作历史存档)。

> 状态:✅ 已完成(2026-07-13 用户拍板) | 类型:前后端 | 依赖:S10(音效);需要用户注册腾讯云/讯飞账号填 key(没 key 也能开工,有完整降级态)
> 开工前必读:[s0-conventions.md](./s0-conventions.md) + 主设计 §11.3(原则修订)
> 收尾追加:两家评测 adapter 目前是按官方文档 best-effort 实现,还没接过真实 key 回归测试(用户尚未注册账号);
> 发现 adapter 期望 raw PCM 而浏览器录音是 webm/opus,已加 `server/src/services/speech/transcode.ts`(ffmpeg-static,内存 pipe 转码,不落盘)补齐;
> 布局根据用户实机截图反馈二次修正:三步整体不整组居中(标题横幅仍固定贴顶),只有卡片在标题下方剩余空间垂直居中,卡片与下一步按钮间距加大;
> 第 2 步改上下结构(视频为主,发音要领精简为卡片底部一行);第 3 步录音对比改左右 VS 卡+波形动画。

## 背景 & 目标

孩子/家长对 `/learn/tame/:id` 三步的意见:①第一步卡片太小、纯白难看;②第二步口型和发音叠太高,该并一行,同样白底难看;③第三步跟读是假的(倒计时点按钮就算完),要真录音,并接评测给口语评级。

定案(2026-07-13):腾讯智聆 SOE + 讯飞语音评测**两套 adapter 都写**,用户只填 key;DeepSeek 只生成儿童化评语(可选);无 key 全链路降级为「录音自听对比」。

## 子任务

### 12.1 布局改版(前端)

- 三步卡片弃纯白圆角卡,新建 `components/ui/PixelCard.tsx`(白底 + 2px 深色像素描边 + 小硬阴影 + 小圆角,纯 CSS 即可;做成通用组件,后续页面想统一时直接复用),卡宽从 320px 放大到 ~520px(移动端仍 90vw)。
- 第 1 步:怪 sprite(放大)+ 大号音标 + 播放按钮同卡横排,卡内加该怪所属岛的主题色点缀(`regionTheme`)。
- 第 2 步:口型示范(真人视频/图,保留)与发音要领**左右两列**(移动端上下),整体高度明显下降。
- 第 3 步:见 12.3。

### 12.2 后端评测通道

- `POST /api/speech/evaluate`(JWT):multipart 上传录音(webm/opus,MediaRecorder 默认格式)+ `phonemeId`。**跟读文本用该音标的第一个例词**(评测接口对整词支持最好;SOE 单词模式返回音素级得分,从中提取目标音素分)。
- `server/src/services/speech/`:`types.ts` 定义 `SpeechEvaluator` 接口(入:音频+refText;出:`{ overall: 0-100, phonemeScore?: 0-100 }`)+ `tencent-soe.ts` + `xfyun-ise.ts` 两个 adapter + `index.ts` 按 `config.speechProvider` 选用。讯飞 ise 走 WebSocket、腾讯 SOE 走 HTTP 签名,签名算法自己实现(不引大 SDK,fetch/ws 即可;ws 库如需新装先报用户)。
- config.ts 加环境变量(全部可空):`SPEECH_PROVIDER`(`tencent`|`xfyun`|空=off)、`TENCENT_SECRET_ID/TENCENT_SECRET_KEY`、`XFYUN_APP_ID/XFYUN_API_KEY/XFYUN_API_SECRET`、`DEEPSEEK_API_KEY`;新建 `server/.env.example` 列全并注释去哪申请。
- **隐私铁律:录音即评即弃**,不写盘、不入库、不进日志。
- 星级映射(服务端定,确定性):≥85→⭐⭐⭐,≥70→⭐⭐,≥50→⭐,<50→0 星(文案只鼓励再试,不说差)。
- DeepSeek 评语(可选):有 key 时把 {单词, 目标音标, 得分} 发 chat api 生成 ≤20 字中文鼓励语,超时 2s 或失败即用本地模板评语(按星级 4 档写死);无 key 直接模板。评语失败**不阻塞**评分返回。
- provider 未配置时接口返回 `{ available: false }`,不报错。

### 12.3 第 3 步跟读(前端)

- 流程:听原音 → 按住/点击 🎙️ 录音(MediaRecorder,首次要麦克风权限,拒绝时给儿童能懂的提示并降级)→ 停止后出「回放对比」(自己的 vs 原音两个播放钮)→ 自动送评 → 星星逐颗弹出(音效 `coin`×星数)+ 评语气泡。
- 0/1 星给「再试一次」按钮,**不强制**,点「就这样吧」也能完成驯服(≤60s 原则不破);≥2 星或降级模式点「完成」。完成仍走现有 `submitTame`(+2 音块逻辑不动)。
- 降级态(`available:false` 或无麦克风):保留录音自比,无星级,按钮文案回「跟读完成」——即比现状还多一个真录音自比。
- 评级只作当次反馈,**不入库**(不改 schema;想留最高星记录是二期的事)。

## 产出与验收

- 两端 typecheck/build 全绿;`.env.example` 齐全。
- Playwright 截图:三步新布局各一张、评分星级态、降级态。
- 用户实测关卡:填腾讯或讯飞任一 key,真读一次看分数是否合理;拔掉 key 确认降级不报错。
