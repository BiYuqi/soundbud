# Task 13: 导航 + 信息架构

## 状态
- [x] 已完成

## 目标
替换底部导航和侧边栏，建立游戏化信息架构骨架。

## 新导航结构

### 移动端（BottomTabBar — 4 项）

| 标签 | 图标 | 路由 | 页面 |
|------|------|------|------|
| 森林 | 🏠 | /dashboard | 冒险首页（T16） |
| 探索 | 🌳 | /learn | 音标森林（T14） |
| 挑战 | 🎮 | /practice | 练习 |
| 图鉴 | 🎒 | /collection | 精灵图鉴（T17） |

### MobileHeader 额外放
- 🏪 商店 → /store（购物袋图标，右上角）

### 桌面端（Sidebar — 5 项）
- 同移动端 4 项 + 🏪 商店

## 子任务

### 13.1 导航组件更新
- `BottomTabBar.tsx` — 5 项，新图标 + 新文案
- `Sidebar.tsx` — 桌面端同步

### 13.2 路由
- 新增 `/collection`、`/store`、`/achievements` 路由
- 成就页不在底部导航（从首页快捷入口进入）
- 保留 `/profile`、`/review`（不在主导航）
- 默认路由 `/` → `/dashboard`

### 13.3 占位页面
- `collection.tsx` — 空状态占位
- `achievements.tsx` — 空状态占位
- 后续 Task 16-17 填充

### 13.4 i18n
- 新增 5 个导航标签 key（zh + en）
- 保留旧 key 不删（profile/review 等仍可用）

## 关键设计决策
- Profile 页入口：放在森林首页头像区域，不在底部导航
- Review 页入口：放在练习结果页，或森林首页快捷入口

## 依赖
- 无（纯前端，不依赖 T12 数据层）

## 产出
- [x] BottomTabBar + Sidebar 更新
- [x] 路由注册
- [x] 占位页面
- [x] i18n
- [x] typecheck 通过
