# Task 13: 导航 + 信息架构

## 状态
- [ ] 未开始

## 目标
替换底部导航和侧边栏，建立游戏化信息架构骨架。

## 新导航结构

| 标签 | 图标 | 路由 | 对应页面 |
|------|------|------|---------|
| 我的森林 | 🏠 | /dashboard | 冒险首页（T16改造） |
| 探索音标 | 🌳 | /learn | 森林地图（T14） |
| 挑战游戏 | 🎮 | /practice | 练习（已有，T19增强） |
| 我的伙伴 | 🎒 | /collection | 伙伴图鉴（T17） |
| 成就 | 🏆 | /achievements | 成就墙（T18） |

## 子任务

### 13.1 导航组件更新
- `BottomTabBar.tsx` — 5 项，新图标 + 新文案
- `Sidebar.tsx` — 桌面端同步

### 13.2 路由
- 新增 `/collection`、`/achievements` 路由
- 保留 `/profile`、`/review`（不在主导航但可通过其他入口访问）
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
- [ ] BottomTabBar + Sidebar 更新
- [ ] 路由注册
- [ ] 占位页面
- [ ] i18n
- [ ] typecheck 通过
