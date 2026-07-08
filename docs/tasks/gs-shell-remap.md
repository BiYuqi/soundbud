# GS: 外壳收尾(IA 改名 + 布局全屏)

> G3 前置的纯前端外壳收尾,不碰玩法逻辑 | 里程碑:M1
> 关联:[game-design.md §5 信息架构](../game-design.md)

## 背景

G1(美术)、G2(后端)都没动外壳,导致两个遗留问题:
1. 导航仍是旧森林词汇(森林/探索/挑战/图鉴/商店),未按 §5 remap。
2. `Layout` 用全局 `max-w-4xl mx-auto` 把每页塞进居中窄列 → 宽屏两侧大片留白,未来地图/战斗/据点无法铺满。

## 决策(已与用户确认)

- **内容区宽度**:Layout 改**铺满**(去全局 max-width);**按页自决宽度**——内容页套 `PageContainer`(居中列),游戏页(地图/战斗/据点)不套、直接铺满。实现方式:容器抽成组件,在 `App.tsx` 路由表按页决定,不改各页内部。
- **时机**:先做本收尾,再进 G3。

## 子任务

- [x] 新增 `components/layout/PageContainer.tsx`(`max-w-4xl mx-auto px py`)
- [x] `Layout.tsx` main 改全屏(留 mobile 底部 tab 间距,去 max-width/居中)
- [x] `App.tsx` 现有受保护页元素包 `PageContainer`(游戏页 G3+ 起不包)
- [x] 导航 IA remap:`i18n zh/en` 文案 + `Sidebar` + `BottomTabBar` 图标/标签
  - 森林🏠→据点🏰 · 探索🌳→探险🗺️ · 挑战🎮→训练场⚔️ · 图鉴🎒→图鉴📖 · 商店🏪→工坊🔨
- [x] client `npm run typecheck` 通过

## 产出

- 铺满式 Layout + PageContainer;G3 地图页可直接全屏
- 导航按发音勇者语义呈现

## 备注

- dashboard 首页本身的重构是 **G9**(据点大本营),本任务只改导航入口的**名字/图标**,不重做 dashboard 内容。
- `/learn` 现在还是旧音标网格,本任务仍给它套 PageContainer 保持居中;G3 会把它换成全屏大陆地图并去掉 PageContainer。
