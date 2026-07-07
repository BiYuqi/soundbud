# PhonoKids 路由 & UI 结构

> 详细页面布局见 [ui-layout.md](./ui-layout.md)

## 路由表

| 路径                   | 页面           | 说明              |
| ---------------------- | -------------- | ----------------- |
| `/`                    | 首页           | 入口/欢迎页        |
| `/dashboard`           | 学习首页       | 学习状态总览       |
| `/learning-map`        | 学习地图       | 完整音标路线图     |
| `/phoneme/:id`         | 音标详情       | 单个音标学习       |
| `/word/:id`            | 单词详情       | 单词音标拆解       |
| `/practice`            | 练习中心       | 练习类型选择       |
| `/practice/listen`     | 听音选音标     | 播放发音→选音标    |
| `/practice/match`      | 音标找单词     | 看单词→选音标      |
| `/practice/spell`      | 单词拼音标     | 看单词→拼出音标    |
| `/practice/minimal`    | 最小对立练习   | 相似音标对比辨音    |
| `/review`              | 复习中心       | 错题回顾           |
| `/profile`             | 个人中心       | 用户设置 & 统计    |

## 整体布局

### 桌面端（侧边栏）

```
┌──────────────────────────────────┐
│  Logo              Header        │
├────────┬─────────────────────────┤
│        │                         │
│  Side  │    Content Area         │
│  Nav   │    (Router Outlet)      │
│        │                         │
└────────┴─────────────────────────┘
```

### 移动端（底部 Tab Bar）

```
┌─────────────────────────┐
│  Header                 │
│  Logo + 页面标题          │
├─────────────────────────┤
│                         │
│  Content Area           │
│  (可滚动)                │
│                         │
├─────────────────────────┤
│  Bottom Tab Bar          │
│  🏠    🗺    ✏️    🔁   👤 │
│  首页  地图  练习  复习  我 │
└─────────────────────────┘
```

## 侧边导航菜单

```
🏠 首页
🗺 学习地图
🔤 音标学习
📚 单词库
✏️ 练习
🔁 复习
👤 我的
```

## 组件树

```
App
├── Layout
│   ├── Sidebar (桌面端)
│   │   ├── Logo
│   │   └── NavItems (links to routes)
│   ├── Header
│   │   ├── PageTitle
│   │   └── BackButton
│   ├── ContentArea
│   │   └── <Outlet /> (React Router)
│   └── BottomTabBar (移动端)
│       └── TabBarItem (×5)
│
├── Routes
│   ├── HomePage (/)
│   ├── Dashboard (/dashboard)
│   │   ├── DailyTasks (今日任务清单)
│   │   │   └── TaskItem (带状态图标 ○/◐/●)
│   │   ├── MinimalPairCard (最小对立入口)
│   │   ├── ReviewBanner (待复习提示)
│   │   ├── StreakBadge (🔥 连续天数)
│   │   ├── ProgressOverview (总进度环)
│   │   └── QuickActions (学习/练习/复习按钮)
│   │
│   ├── LearningMap (/learning-map)
│   │   ├── CategoryTabs (元音 / 辅音)
│   │   ├── ProgressByCategory (分类进度条)
│   │   └── PhonemeGrid
│   │       └── PhonemeCard (×N)
│   │           ├── StatusIcon (○/◐/●)
│   │           └── PhonemeSymbol
│   │
│   ├── PhonemeDetail (/phoneme/:id)
│   │   ├── PhonemeNavigation (← 上一个 | 下一个 →)
│   │   ├── MouthShapeViewer (正面 + 侧面口型)
│   │   │   └── ImageZoom (点击放大)
│   │   ├── PhonemeSymbol (大号音标)
│   │   ├── AudioPlayer
│   │   │   ├── PlayPauseButton
│   │   │   ├── SpeedToggle (1.0x / 0.75x)
│   │   │   └── LoopToggle
│   │   ├── PronunciationTips (发音要点列表)
│   │   ├── RelatedWordCards (关联单词)
│   │   │   └── WordCard (图片 + 音标拆解)
│   │   └── PracticeButton (开始练习 →)
│   │
│   ├── WordDetail (/word/:id)
│   │   ├── WordDisplay (图片 + 拼写)
│   │   ├── AudioPlayer
│   │   ├── PhonemeBreakdown (逐字母拆解)
│   │   │   └── PhonemeChip (可点击跳转)
│   │   ├── MinimalPairCompare (最小对立)
│   │   └── RelatedWordList (同音标单词)
│   │
│   ├── PracticeCenter (/practice)
│   │   ├── PracticeTypeTabs
│   │   │   ├── TabListen (👂 听音选音标)
│   │   │   ├── TabMatch (🔤 音标找单词)
│   │   │   └── TabSpell (✏️ 单词拼音标)
│   │   └── PracticeSession (useReducer 驱动)
│   │       ├── QuestionCard
│   │       │   └── AudioPlayPrompt
│   │       ├── OptionButtons (大卡片式选项)
│   │       ├── FeedbackOverlay (✅/❌ 即时反馈)
│   │       └── ScoreTracker (进度条 + 得分)
│   │
│   ├── MinimalPairPractice (/practice/minimal)
│   │   ├── PairDisplay (两个音标对比展示)
│   │   ├── WordPairCards (sheep ↔ ship)
│   │   └── ListenAndChoose (辨音选择)
│   │
│   ├── ReviewCenter (/review)
│   │   ├── WeekHeatmap (每周学习热力图)
│   │   ├── StatCards (统计数字卡片)
│   │   │   ├── TotalTime (学习时长)
│   │   │   ├── PracticeCount (练习次数)
│   │   │   ├── PhonemeCompleted (已完成音标)
│   │   │   └── WeekMinutes (本周练习分钟)
│   │   ├── ProgressByCategory (分类进度)
│   │   └── MistakeList (错题列表)
│   │       └── MistakeItem → [针对性练习]
│   │
│   └── ProfilePage (/profile)
│       ├── AvatarEditor
│       ├── SettingsList
│       │   ├── NicknameSetting
│       │   ├── DailyGoalSetting
│       │   └── SpeedSetting
│       └── DangerZone (清除数据)
```

## 新增页面（设计稿提取）

| 页面            | 说明                                |
| --------------- | ----------------------------------- |
| 最小对立练习     | 对比相似音标（如 /iː/ vs /ɪ/）的辨音训练 |
| 学习报告        | 统计面板：时长、次数、进度、热力图      |

## 设计约束

- 移动优先，最小触摸目标 44×44px
- 侧边栏在移动端折叠为底部 Tab Bar
- 所有文字使用大号字体（适合儿童阅读）
- 色彩鲜艳但不刺眼，使用柔和的渐变色
- 动画过渡平滑（页面切换、音标状态变化）
- 练习反馈即时显示（正误动画 < 300ms）
