# S17 图鉴三级页面重构(图鉴页 / 详情页 / 单词页)

> 立项 2026-07-14。开工前必读 [s0-conventions.md](./s0-conventions.md) → [game-design.md](../game-design.md) → 本文档。
> 用户已拍板:首页=单屏全览;详情页=换皮统一 + 布局按 §2 方案重排(方案已经用户确认);单词页=全屏化 + 迁入图鉴路由。

## 目标

图鉴三级页面(`/collection` → `/collection/:id` → 单词页)全部变成与 `/base` `/learn` `/battle` 同族的**全屏像素风**页面,**PC 端一屏容纳、无整页滚动条**(硬指标:1440×900 与 1280×720 两档均无滚动条)。

## 1. 图鉴首页 `/collection`(重写)

现状:套 PageContainer(居中窄列),v1 白卡风,7 家族纵向排开整页滚动。

改法:
- `App.tsx`:去掉 PageContainer 包裹,改全屏(同 `/collection/:phonemeId` 写法)。
- 背景:`Water Background color.png` 平铺(同详情页/海盗湾)。
- 结构(单屏全览,用户选定方案):
  - 外层一块 PixelCard 充满可用区(`h-full flex flex-col`,留边距)。
  - 顶部一行:标题「声音图鉴」+ 全局统计(捕获 x/48 · 驯服 y)。
  - 下方 7 个家族**各占一行**,均分剩余高度:左侧家族 chip(emoji + 名 + x/y,用 `REGION_THEMES` accent 色),右侧单行格子(最多一族 9 只,单行放得下)。
  - 格子用紧凑档:sprite 约 40-48px,怪名省略(hover title 提示),音标符号保留。
- 保留现有逻辑原样复用:剪影/彩色/驯服徽章、`withTwinsAdjacent` 孪生相邻 + 双捕孪生徽章、点击进详情。
- `CodexEntry.tsx` 新增 `size?: "sm" | "md"` 紧凑档 prop,默认 `"md"`,**不破坏现有其他调用方**。
- 移动端(<768px,与 Layout.tsx 的 md: 断点一致):不强求一屏,允许纵向滚动,格子恢复较大网格。

## 2. 详情页 `/collection/:id`(重排 + 换皮)

**核心目标:口型视频最大化**(用户明确要求,布局为用户亲自指定,勿自行发挥)。信息内容不增不删,重排如下:

```
┌──────────────────────────────────────────────────┐
│ ← 返回图鉴                            [已驯服徽章] │
│ ┌───────────────────┬───────────────────────────┐│
│ │ 立绘  名字  家族chip │                           ││
│ │                    │                           ││
│ │ /iː/  ▶播放        │        口型视频            ││
│ │                    │   (独占右栏,吃满可用高度,   ││
│ │ 💡 发音要点一句      │      页面上最大的元素)      ││
│ │                    │                           ││
│ │ 例词: bee🐝 sea🌊   │                           ││
│ │                    │                           ││
│ │ 💠 音块 n           │  掌握度 ▓▓▓░ n%  ← 短条    ││
│ │ [再遇] [去驯服]      │                           ││
│ └───────────────────┴───────────────────────────┘│
└──────────────────────────────────────────────────┘
```

布局要点:
- **右栏 = 口型视频独占**,是全页面积最大的元素,吃满右栏宽度与可用高度。
- **掌握度条贴在视频正下方**,做成**短小紧凑的一条**(不拉通栏、不占高度,一行内:label + 短进度条 + n%)。
- **左栏 = 其余全部**:立绘 + 名字 + 家族 chip、音标 + ▶播放、发音要点一句、例词、💠音块、行动按钮(再遇 / 去驯服)。竖排,别撑满——留呼吸感。
- 换皮:白底 + `gray-100` 分割线的 v1 质感换成 land 色系像素质感,与首页一致。
- 未捕获态(剪影 + 锁定提示 + 去遭遇按钮)逻辑不动,只换皮。

## 3. 单词页 `/learn/word/:id` → `/collection/word/:id`(重写 + 迁路由)

- 路由迁移:`/collection/word/:id` 为正式路由,全屏不套 PageContainer;`/learn/word/:id` 保留 `Navigate` 重定向(同 `/learn/phoneme/:id` 手法,App.tsx 里有现成范例)。
- 全站 grep `/learn/word/`,所有 navigate/Link 改为新路由(已知消费方:`RelatedWords`、`WordCard`、word-detail 内部相关词跳转;以 grep 结果为准)。
- `PhonemeBreakdown` 内的音标跳转直接指 `/collection/:phonemeId`,不再绕旧 `/learn/phoneme/:id` 重定向。
- 布局(PC 一屏,全屏水面背景 + PixelCard):
  - 上:返回按钮(优先 history back,退化到 `/collection`)。
  - 中上:单词主卡 —— emoji 大图 + 单词 + 音标 + 中文释义 + ▶播放,一行排开。
  - 中:拼音块分解(`PhonemeBreakdown`,点音标块跳图鉴详情)。
  - 下:相关词(最小对立对)横排卡片,点击跳 `/collection/word/:id`。
- loading / 404 / error 三态保留,换成全屏水面背景版(参照 collection-detail 现有写法)。

## 通用铁律(摘要,全文见 s0)

- 素材只用两包 Tiny Swords;禁 emoji 当图标(单词自带的 `word.image` emoji 是**数据内容**不是图标,可保留)。
- i18n `zh.ts` / `en.ts` 同步增删,无插值语法;本任务动 i18n,**勿与其他动 i18n 的任务并行**。
- `npm run typecheck` + `npm run build` 双绿;不动 `server/dev.db`;禁跑 db seed。
- 截图自查 ≤2 轮(1440×900,三个页面各一张,重点确认无整页滚动条),拍板权在用户浏览器实测。

## 产出

| 文件 | 动作 |
|------|------|
| `client/src/routes/collection.tsx` | 重写(单屏全览) |
| `client/src/routes/collection-detail.tsx` | 布局重排 + 换皮 |
| `client/src/routes/word-detail.tsx` | 重写(全屏一屏) |
| `client/src/App.tsx` | /collection 摘掉 PageContainer;新增 /collection/word/:id;旧 word 路由重定向 |
| `client/src/components/game/CodexEntry.tsx` | 加 `size="sm"` 紧凑档 |
| `client/src/components/phoneme/PhonemeBreakdown.tsx` 等 | 跳转路由改指图鉴体系 |
| `client/src/i18n/{zh,en}.ts` | 相应键增删 |
