# S20 · 世界成长系统(驯服 → 代表物)

> 状态:✅ 已完成(20.4 标记不适用跳过,20.5 为约束非任务) | 类型:前后端(前端为主) | 依赖:S18、S19;**素材关卡不过不许铺量**;动 i18n,串行
> 开工前必读:[s0-conventions.md](./s0-conventions.md) + 主设计 [game-design.md §12](../game-design.md)

## 背景 & 目标

成长链路(用户定案,驯服数驱动):

```
音标 → 捕声课程 → 驯服(完成学习) → 代表物 → 世界成长
/æ/  →  apple/cat/bag…  →  驯服成功  →  🍎 苹果树  →  森林多一棵苹果树
```

孩子每驯服一个音标,岛中央世界区**永久解锁**一个代表物。48 音标 = 48 个成长节点。世界持续演化,而不是持续堆积:代表物按主题聚落摆放(果园/花田/动物角/湖边…),不是随机撒杂物。

## 子任务

### 20.-1 世界成长区选址(用户拍板 2026-07-19)

- 参考截图:`docs/reference/s20-growth-zones.png`(用户在 S19 交付的真实新岛场景截图上用红框圈定)。
- **三块红框区域均可放置代表物**:
  1. **西侧大块空地**——探险入口城堡(`forest`,scene 锚点 x=421,y=649)下方、成就小屋(`home`,x=440,y=1684)上方的大片草地。
  2. **中央小方块**——探险入口城堡与图鉴入口黄房子(`library`,x=2150,y=420)之间、海盗湾(`battle`,x=1032,y=1535)正上方的一小块空地。
  3. **东侧大块空地**——海盗湾右侧、图鉴入口下方,岛屿东半部主体的大片草地。
- **红框内原有的树木**(见 `living-world-archipelago.ts` 的 `TREES` 数组)要移除,或挪到框外靠近海岸线的位置摆放——不能占着代表物的落点。
- 三块区域各自的精确瓦片/像素边界(用于 `world-catalog.ts` 手写锚点坐标时避免越界)留到 20.0/20.1 实际动工时对照这张截图和 `living-world-archipelago.ts` 现有代码实测确认,这里先只锁定"哪几片地能用、树要挪走"这个大方向。
- 三块区域各自具体划给哪个聚落主题(果园/花田/动物角/湖边…)还没定,留到 20.1 出映射草案时一并定。

**补记(2026-07-19,S20 正式开工前的范围受限静态原型)**:在东侧大块空地(海盗湾 x=1032,y=1535 右侧、图鉴入口 x=2150,y=420 下方)先做了一个栅栏动物角原型——`client/src/game/living-world-east-pen.ts` + `LivingWorldScene.tsx` 渲染接入,只做静态摆放,不接驯服数据/解锁逻辑/游戏功能。围栏矩形 scene 坐标 x1408-1792、y832-1152(6×5 格,四角落点核对过 `ARCHIPELAGO_MASK` 均为陆地),用 CuteFantasyFree `Fences.png` 裁「竖直柱」+「横向栏杆」两个子图案拼接。里面摆了 7 只动物(羊×4:Tiny Swords 原生 + Animals + CuteFantasyFree + PixelFarmRPG;鸡×3:PixelFarmRPG + CuteFantasyFree + SproutLandsSprites),**故意跨包混搭**——这是用户在本次任务明确点名的一次性例外,只在这个东区动物角生效,不代表 20.0a 末尾"同类素材禁混搭、择优全站只用一家"的规则改了。围栏范围内原有树木经核对无一落在矩形内(离矩形最近的东南村落树在 x=1840,y=1078,距右边界 48px,不影响,未挪动)。这批素材(Animals/CuteFantasyFree/PixelFarmRPG/SproutLandsSprites)在此首次正式用进生产代码,credit 已补进 `assets/CREDITS.md`。20.1 音标映射表仍未开工,此原型不构成 20.1 的正式产出。

**补记 2(2026-07-19,围栏两轮放大+改不规则形状)**:用户看过第一版小围栏后要求"尽量占满东区",围栏从 6×5 格(384×320px)放大到矩形 14×10 格(x1216-2112,y832-1472),原「东南村落区域」7 株树挪到围栏东侧 col33 海岸窄条。用户再反馈"不规则的围栏能做吗,你先看地形呀,右侧树太密了减去几个"——矩形版为求简单把南边界统一收在最保守一行,切掉了东南角其实还连着的草地。改法:写脚本逐列核对 `ARCHIPELAGO_MASK` 陆地南界,围栏南边界改成两级台阶(col19-21 到 row22/y1472;col22-25 到 row24/y1600;col26-32 到 row25/y1664),贴着真实海岸线走,不再是简单矩形;`EAST_PEN_FENCE` 生成逻辑同步从"四边直角矩形"改成"分段 hRun/vRun 拼接"以支持台阶。东侧海岸树从 7 株减到 4 株,y 间距拉开到≥256px(896/1152/1408/1600)。核对脚本未保留(现场跑的一次性 Python),边界推导过程记在 `living-world-east-pen.ts` 顶部注释里。

**补记 3(2026-07-19,四周留半格,不只南界)**:用户先反馈"完全贴着边有点丑,能不能空出半个格子",第一版只收了南界;用户接着截图指出顶边靠右、左墙也贴着水,纠正"不是南界留半格,是同比缩小半个格子"——改成整个围栏轮廓上下左右统一往里收 32px(`EAST_PEN_LEFT/RIGHT/TOP` 各自加减 32,南界三段沿用上一版已收的值),两个内部台阶分界点 `STEP1_X/STEP2_X` 不贴海岸,不跟着收。顶边和南界各收半格后墙高度正好整减一格,`vPostHalf` 半高柱不再需要;但顶边横栏因为左右都收了、内部台阶分界点没收,西/东两小段横栏各多出半格余数,新增 `hRailHalf`(裁原图横向一半)补上,`hRun` 同步泛化成支持余数收尾,和 `vRun` 对称。

**补记 4(2026-07-19,南界退让量从半格加到整格)**:用户截图指出两根台阶转角柱(STEP1/STEP2)那个衔接处还是贴着水。反推截图像素对应的 scene 坐标,箭头精确落在这两个转角柱上,坐标计算本身没有错——是南界这条线相对陆地边界是零缓冲(逐列量到的就是最后一格陆地),退半格只退到海岸贴图瓦片中间,视觉上仍然贴边;顶/左/右三边退半格已经够用,是因为那三边选边界时本来就留了一整格陆地当缓冲(比如右边界收在 col32 而不是贴着 col33/34 的真实海岸)。改法:只把南界退让量从半格(32px)加到整格(64px,`GAP_SOUTH`),顶/左/右维持半格不变。

**补记 5(2026-07-19,南界退让整体撤销)**:用户用红框圈出整个南界台阶区域(西墙下段+两根转角柱+三段横栏),要求"这个红框的不退格,你试试"。`GAP_SOUTH` 改回 0,南界三段退回紧贴海岸线的原值(1472/1600/1664),顶/左/右三边的半格退让不受影响,继续保留。

### 20.0a 盘点结果(2026-07-16,子代理全量盘点,详见 `docs/reference/assets-inventory.md`)

- 5 包全部下载解压到位,无损坏文件。目检图:`docs/reference/style-check.png`(混排对比)、`docs/reference/catalog.png`(分包目录图)。
- **代表物候选 58 个**具象名词(Animals 31 + Crops 20 + 鸟蝶 2 + 船 5),经典 CVC 词命中 11 个(cat/dog/pig/fox/bat/rat/cow/owl/bee/corn/boat);**缺口词**:hen/cup/bag/box/hat/map/net/bed/duck/ant/fish/crab 等无素材,对应音标走「同类物+挂牌」兜底或后续补包。
- **初步风格观感**(Fable 亲查目检图):crops@4x 和小船基本能打;**Animals 包扁平简笔风与 Tiny Swords 毛绒渐变差异明显**(尤其新包羊 vs 原生羊并排必翻车——羊一律用 Tiny Swords 原生);鸟/蝶只当远景小点缀。最终以用户目检为准。
- **License 隐患**:Animals / PixelArtBird / TopDownBoat 三包**内无任何 license 文件**,施工前需回 itch 页面截图存证条款,CREDITS.md 按存证写。
- ~~无独立庭院素材~~ **补记(同日第二批到货)**:SproutLandsSprites / CuteFantasyFree / PixelFarmRPG 三个免费农场包已入 `assets/pixel/`(均 ⚠️ 禁商用自用可,Sprout Lands 需署名 Cup Nooble、禁 NFT/AI 训练用途)。收获:栅栏×2 / 小径 / 花坛 Planters / 灯笼 / 松·桦·橡树;**CVC 缺口词回填**:hen(Chicken)、duck(Duck)、bunny、goat、bull、badger、horse(`PixelFarmRPG/Animals/`,CuteFantasy 也有 pig/sheep/chicken/cow 备选)。三包的 Skeleton/Enemies 目录儿童场景禁用。同类素材(如动物)多包都有时,目检关卡一起摆,择优后**全站只用一家**,禁混搭同类。

### 20.0 素材核对关卡(硬闸门,先做)

**用户确认(2026-07-19)**:本轮素材对比图(`docs/reference/s20-material-check-v2*.png`)已过目通过,可直接进入 20.1。

- S13 教训:异风格装饰 = 「杂物感」,直接翻车。新包 16/32px 素材与 Tiny Swords(64px 网格高清像素)存在像素密度差,**必须先验证再铺量**。
- 做法:从 8 个补充包(已全部到位,见 20.0a)裁 10-15 个候选(代表物 + 两张栅栏 + 花坛 + 松/桦树 + 同类多包候选并排),按 2x/4x 最近邻放大摆进 **S19 交付的新大岛场景**(S19 未交付则用 `/map-sample` 场景垫底),拼一屏对比截图交用户验收择优。2026-07-16 已有一轮初检(`docs/reference/style-check.png`,底图是子代理临时拼的,仅供参考),**正式关卡以真实场景为底重拼**。通过的素材才能用;全灭则回到「AI 生成 Tiny Swords 风格单件」备选路线,重新立项讨论。

### 20.1 音标 → 代表物映射表

**草案已产出并确认(2026-07-19)**:`docs/tasks/s20.1-mapping-draft.md`,48 条逐一核对 seed.ts 例词与 8 个素材包(用户拍板"方案二":原 3 词都配不上实物图时,允许换成另一个同样含该音标、且有实物图的常见词)。最终定案:28/48 真实匹配、5/48 同类替代、15/48 纯文字挂牌(复用 `PixelFarmRPG/Sign.png`)。分区改版为两大聚落——**东区**(栅栏动物角原型扩建,18 个真实/替代代表物 + 全部 15 个挂牌)、**东北密林**(图鉴入口西侧现有树丛 `LOGO_RESERVE_AREA` 间隙,15 个野生动物,不清树)。20.-1 圈的西侧/中央两块红框本轮不用,留给 20.4 演化阶段。

**`world-catalog.ts` 已完成(2026-07-19)**:`client/src/game/world-catalog.ts`,48 条常量(phonemeId 用线上 dev.db 真实 id 501-548、代表物 key、素材 crop/sheet 定义、聚落分区、锚点坐标)。派子代理施工,完工后本人逐条复核:
- 素材路径/文件名全部用 `ls` 现场核对(简报里几处假设路径有偏差,如 `PixelFarmRPG` 的 Bull/Badger/Duck 实际在 `Animals/` 子目录、Sign/Chest 在 `Environment/` 子目录;`Sign.png` 实测是 5 帧多角度木牌图集不是单张整图,已改裁第 1 帧统一复用),偏差详情见文件末尾注释。
- 坐标先由子代理跑脚本核对落地陆地格/避开围栏矩形/避开密林南向小径,交付后本人又独立跑了一遍校验脚本,额外抓出 4 处(dream/eats/shirt/jam 四个挂牌)锚点落在海盗湾塔楼建筑外扩包围盒内(子代理的建筑碰撞检查漏了这几个),已重新择址修正,复核后确认 48 条坐标全部合法(陆地、不进围栏、不进密林小径、不压建筑、彼此间距≥70px)。
- `cd client && npm run typecheck` 与 `npm run build` 均已跑绿(本人亲自跑的,不是只信子代理自报)。
- 本文件为数据层,**未接入渲染/解锁逻辑**(留给后续 20.2/20.3),`LivingWorldScene.tsx` 未改动。

- 条目数以 seed 实际音标数为准(v2 是 48 怪映射,施工前先查 `server/prisma/seed.ts` 核对确切数量与 phonemeId 列表,别拍脑袋写 48)。映射写成常量表(前端 `world-catalog.ts`,含:phonemeId、代表物 key、素材文件+帧裁切、聚落分区、锚点坐标)。坐标**手写**,禁随机。
- 映射选词原则:优先取该音标已有关联单词(`Word`/`WordPhoneme` 表)里最具象的名词(/æ/→apple 树、/k/→cat、/ʃ/→sheep…);素材库凑不齐的音标允许用「同类物+挂牌」兜底(物件头顶小字母牌)。
- **流程闸门**:先产出映射草案 markdown(每行:音标 → 选词 → 素材文件/帧 → 聚落分区)交用户过目,批了再写码——48 个选词是产品决策,不许直接写死在代码里让用户在截图里第一次看见。
- 优先复用 Tiny Swords 已核对素材(树/羊/篝火/石/灌木/建筑小品),不足才用新包——每用一件新素材都过 20.0 同款目检。

### 20.2 服务端

- 不新增表:成长状态完全由 `UserPhoneme`(驯服记录)推导,`GET /api/forest` 或现有接口已含驯服列表,前端自算解锁集,零新 API 优先;确需聚合再加只读字段。

**已确认(2026-07-19)**:`GET /api/forest` 的 `monsters[]` 已含 `phonemeId`/`symbol`/`tamed`,前端直接用现有接口自算解锁集,**零后端改动**。

### 20.3 解锁体验

**已完成(2026-07-19)**:`base.tsx` 并行拉取 `getBase()`+`getForest()`,算出已驯服 phonemeId→symbol 映射传给 `LivingWorldArchipelago`;`LivingWorldScene.tsx` 按 `WORLD_CATALOG` 过滤渲染已解锁代表物(sheet/cropped/plaque 三种渲染分支),点击播放 `/assets/audio/{symbol}.mp3` + 360ms 跳一下反弹(新增 `lw-catalog-jump` keyframe);新增 `useWorldCatalogUnlocks` hook 对比 `localStorage["phonokids_world_seen_v1"]` 找出新增解锁项,排队播放 `WorldGrowthCelebration`(居中弹层,复用 `Dust_01.png` 尘土动画 + `sfx.celebration()` + i18n "你的世界长出了{word}!"文案,zh/en 均已加)。不弹面板/无按钮,纯世界点击互动,`tame.tsx` 跳转行为未改动。

派子代理施工,完工后本人复核:
- 顺手发现并修了一个预置 bug——`EAST_PEN_SHEEP_IDLE`(128×128×6帧)一直缺一个匹配的 `lw-slide-768` keyframe,之前羊一直是静止贴图没播动画,这次给 lamb 新增素材复用同一份图时补上了缺失 keyframe,原地修复。
- `cd client && npm run typecheck` + `npm run build` 本人亲自重跑确认干净。
- 测试账号核对属实:`shangjinlieren`(id 78,48/48 驯服)、`nobatidao`(id 79,48/48)、`test1`(id 45,46/48,适合测部分解锁场景)。
- 浏览器手测步骤:登录上述任一账号进 `/base`,东区(栅栏动物角周边)应能看到 pig/egg/lamb/dog/cat/goat/tree 等 + 挂牌文字牌,东北密林(图鉴入口西侧树丛间隙)应能看到 bear/deer/squirrel 等野生动物;点一下应出声+跳一下;想重新触发"长出来"庆祝动画,浏览器 devtools 里跑 `localStorage.removeItem("phonokids_world_seen_v1")` 后刷新页面即可。

**清理(2026-07-19)**:用户确认围栏里 20.-1 补记摆的 7 只跨包混搭测试动物(4 羊+3 鸡)与新上线的真实驯服代表物(lamb/chick 等)同框显得重复,已删除这 7 只静态测试动物(`living-world-east-pen.ts` 的 `EAST_PEN_SHEEP_IDLE`/`EAST_PEN_ANIMALS` 连同对应素材 import 一并移除,`LivingWorldScene.tsx` 同步去掉渲染调用),**栅栏结构本身保留**当"动物角"主题背景。7 只测试动物用过的素材包本身仍在生产环境使用(world-catalog.ts 里的真实代表物用的就是它们),CREDITS.md 不用改。typecheck/build 复跑干净。

**分区二次改版(2026-07-19,用户拍板"全部 48 个都收进栅栏,其他位置都不放")**:原「东区+东北密林」两分区方案作废,`world-catalog.ts` 全部 48 条重新算坐标,统一收进 `living-world-east-pen.ts` 围栏内,`zone` 字段类型简化成单一值 `"pen"`。**这一轮的核对方法有严重疏漏,已在三次改版里修正**(见下)。

**分区三次改版(2026-07-20,坐标核对方法修正 + 用户拍板重新启用密林作为第二片可放置区)**:
- 用户实机截图抓到"动物漏出来了"——一只羊明显鼓出栅栏顶部横栏。根因:二次改版的坐标核对脚本只核对了"锚点(x,y)"是否落在栅栏内部,没有核对每个代表物**实际渲染的宽高**(比如 lamb 用 128×128 的 sheet 素材,树用 192×256,不是所有东西都是 64×64 小方块)——锚点合法但整个精灵往上量一大截会鼓出栅栏本体,这是本人的核对方法缺陷,不是子代理的锅。
- 改用**每个代表物实际渲染宽高算出的完整包围盒**重新核对(sheet 用 fw/fh、cropped 用 cropW/H×scale、plaque 固定 96×96),要求包围盒本身(不是锚点)不压栅栏横栏/立柱/南界台阶、彼此不重叠。核对后发现:**围栏物理空间装不下 48 个还留像样间距**——不重叠的极限是邻居间距只剩 ~4px,基本贴脸。
- 问过用户"密度取舍 vs 放大围栏",用户改口:图鉴入口西侧密林(即 20.-1 补记/`LOGO_RESERVE_AREA` 那片已有树丛)重新启用当第二片可放置区。最终定案:**33 个收进栅栏**(间距 ≥16px,离栅栏结构 ≥20-24px 安全边距)+ **15 个放密林**(全部是 64×64 小体积动物,间距 ≥96px,避开南向小径 y520-640 预留带和图鉴入口建筑包围盒,不清除/不移动任何一棵现有树)。`zone` 类型恢复 `"pen" | "forest"` 两个值。
- **动物和密林现有树冠的包围盒会有视觉重叠但没有特意回避**——树冠大且带大片透明留白,z-index 按 y 值排序后动物会正常显示在树前/树后,这是森林层次感不是 bug;真正需要严格排除重叠的只有栅栏这类不透明矩形结构,那部分已用脚本逐一核对。
- 本人独立写脚本重新核对全部 48 条(包围盒 vs 栅栏结构、包围盒 vs 密林边界/小径/建筑、48 个彼此互不重叠),`typecheck`/`build` 均已跑绿。

**分区四次改版(2026-07-20,用户否决密林方案,拍板"不行，森林里的会被遮挡，还是都放到围栏里")**:用户看过三次改版方案后反馈密林里的代表物会被树冠遮挡、点击互动摸不到,拍板放弃密林,**最终定案全部 48 个都收进栅栏**,`zone` 类型简化回单一值 `"pen"`。用包围盒重新核算后,48 个不重叠的物理上限是彼此间距 ~4px(基本贴脸),已用脚本核对确认:不压栅栏横栏/立柱/南界台阶、48 个两两之间绝对不重叠。这是围栏物理空间的硬上限,用户明确知情后仍然拍板接受,不是偷工减料。`typecheck`/`build` 复跑干净。

**点击互动改版(2026-07-20,用户要求点击读单词而非纯音标发音)**:`LivingWorldScene.tsx` 的 `handleCatalogClick` 从播 `/assets/audio/{symbol}.mp3` 改成播 `/assets/audio/words/{key}.aac`(单词真人录音)。核查发现 48 个 key 里有 16 个是方案二临时换的配图词(pig/monkey/avocado/bull/goat/horse/badger/turtle/frog/squirrel/lizard/rabbit/kangaroo/camel/snake/toad)从未被 seed.ts 的 Word 表收录,没有对应录音文件;问过用户后拍板用浏览器内置 `SpeechSynthesis` 现场朗读兜底(音频加载失败时的 `error` 事件触发,`lang="en-US"`),不引入新录音、不新增素材。同时把 `unlockedPhonemes`(phonemeId→symbol 的 Map)简化成 `unlockedPhonemeIds`(纯 Set)——symbol 不再被点击逻辑需要,`base.tsx`/`LivingWorldScene.tsx` 同步精简。`typecheck`/`build` 复跑干净。

**语音合成兜底撤销(2026-07-20)**:用户实测反馈 SpeechSynthesis 合成效果差("骆驼都成了狼叫"),要求别再合成。试过反过来给这 16 个换成"既有图又有真人录音"的词,核对全部 131 个已录音词后只有 gate(→门/栅栏类比)、home(→小房子)两个勉强够格,换上去会在栅栏里凭空多出一扇门/一栋房子,违和且收益太低(2/16),放弃。**最终方案**:`LivingWorldScene.tsx` 新增 `NO_WORD_AUDIO_KEYS`(那 16 个 key 的固定清单),点击时这 16 个退回播放音标本身发音(重新恢复 `unlockedPhonemes` 的 phonemeId→symbol Map),其余 32 个正常读单词真人录音;不引入任何语音合成代码。`typecheck`/`build` 复跑干净。

- **时机定死**:解锁动画统一在**下次进入 /base 时**播——驯服页(tame.tsx)完成后的跳转行为**不改**。进 /base 时对比 localStorage「已看代表物集合」与当前解锁集,有新增则逐个播「长出来」动画(缩放+尘土粒子,复用 Tiny Swords Dust 效果)+ `celebration` 音效 + 飘字「你的世界长出了 apple!」(zh/en,i18n 用 Prefix/Suffix 拼词,别用 emoji)。播完写回 localStorage,不新增服务端存储。
- 代表物可点:点击播该音标读音 + 跳一下(复用 S13 已验证交互);**不弹面板、无按钮**——这是世界互动,不是 UI。

### 20.4 演化而非堆积

**不适用,已跳过(2026-07-20,用户拍板)**:原方案假设聚落随驯服进度动态堆积、到密度上限后改「升级已有物」而非无限加新物件。但 20.1/20.3 四次改版后架构已变成——48 个音标与 48 个固定坐标一一对应写死在 `world-catalog.ts`,不存在「同一聚落持续加新成员、加到阈值再切策略」的动态堆积场景,围栏内已是坐标表定死的物理上限(间距~4px)。20.4 原方案的前提不再成立,标记不适用,不施工。

「代表物永不侵入导航区坐标」一条:20.1 手工核对时已发现并修正 4 处与海盗湾塔楼建筑包围盒冲突的坐标,复核后确认 48 条全部合法(陆地、不进围栏结构、不压建筑)。用户拍板不再补自动化校验,维持人工核对结论。

### 20.5 明确不做

- 不做装修/摆放自由(位置全预设);不做代表物商店;氛围动画(鸟/蝶/天气)归 S21。

## 素材清单(✅ 2026-07-16 已全部下载到位,见 20.0a;下表留作来源/许可对照,施工时给 `assets/CREDITS.md` 补条目)

> 用户定案(2026-07-16):**只用免费素材**。注:标「禁商用」的包对本项目(家庭自用、不发布不盈利)可用;日后若要公开发布需替换或购买授权,CREDITS.md 里给这类包标 ⚠️。三个农场包(SproutLands/CuteFantasy/PixelFarmRPG)也已到位,许可见 20.0a 补记。

| 用途 | 包 | License | 链接 |
|------|----|---------|------|
| 代表物主力:**20 种作物×5 生长阶段**(含苹果类果实/柠檬/橙/草莓/玉米/向日葵…,16x16) | Farming crops 16x16 by josehzz (OpenGameArt) | **CC0,最干净** | https://opengameart.org/content/farming-crops-16x16 |
| 动物铺量:32 种动物 idle 动画(32x32,含 cat/dog/fox/deer/owl/frog…) | Pixel art Animal Pack by Stojkea | 免费,商用可,禁转售 | https://stojkea.itch.io/pixel-art-animal |
| 林地动物备选:兔/狐/鹿/野猪,多方向多动画 | Top-Down Hunt Animals | 免费 | https://neiknartdev.itch.io/top-down-hunt-animals-pixel-sprite-pack |
| 果树/物件补充备选:粉彩农场 | Sprout Lands (免费 Basic) by Cup Nooble | ⚠️ 禁商用,需署名 | https://cupnooble.itch.io/sprout-lands-asset-pack |
| 果树/物件补充备选:16x16 可爱幻想 | Cute Fantasy RPG (免费版) by Kenmi | ⚠️ 禁商用 | https://kenmi-art.itch.io/cute-fantasy-rpg |
| 果树/物件补充备选:农场全家桶免费版 | Pixel Farm RPG (免费版) by exclusiveOlive | ⚠️ 禁商用 | https://exclusiveolive.itch.io/pixel-farm-rpg |

## 产出与验收

- 素材关卡对比图(用户点头存档);typecheck/build 全绿。
- Playwright 截图:0 驯服(空世界)/ 10 驯服 / 30+ 驯服三档对比;解锁动画瞬间。
- 用户实测:驯服一只新怪回岛,能立刻找到长出来的新东西。
