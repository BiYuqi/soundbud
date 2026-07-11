# S7 · 死代码清理与仓库卫生

> 状态:⬜ 未开工 | 类型:前端 + 仓库 | 依赖:无(可与 S8 并行,但**勿与 S8 同时改 `client/src/i18n/*`**)
> 开工前必读:[s0-conventions.md](./s0-conventions.md)

## 背景

S1-S6 完成后自检发现一批 v1 遗留死代码和仓库卫生问题。本任务只做删除和小修,**不做任何视觉/玩法改动**。

## 子任务

### 7.1 删除孤儿页面

全站导航(Sidebar / BottomTabBar / MobileHeader / 所有页面内链接)已无入口指向以下路由,确认后删除:

- `client/src/routes/practice.tsx` + `App.tsx` 中 `/practice` 路由
- `client/src/routes/achievements.tsx` + `App.tsx` 中 `/achievements` 路由

**删除纪律**:删每个文件前先 `grep` 它 import 的组件/hook/API 模块,凡是**只被这两个页面引用**的,一并删除(预计涉及 `components/practice/` 部分文件、`api/` 个别模块);被 `encounter.tsx` / `tame.tsx` / `review.tsx` 复用的**绝对不能动**。每删一层重新 grep 一次。

### 7.2 i18n 死 key 清理

对 `client/src/i18n/zh.ts` 和 `en.ts` 做一轮 key 级 grep 审计,删除无引用的 key。已知嫌疑(删前逐个确认):

- `map.title` `map.subtitle` `map.materials` `map.conquered` `map.enter` `map.empty` `map.loading` `map.regionLocked` `map.lockedPrefix/Suffix`
- 7.1 删除 practice/achievements 页后失去引用的 `practice.*` / 成就相关 key
- `nav.home` `nav.learn` `nav.practice` `nav.review`(旧导航遗留)

注意:`map.mastery` 仍被 `collection-detail.tsx` 引用,**保留**。`dashboard.*` 由 S9 profile 重构处置,本任务不动。

### 7.3 仓库卫生

- `server/dev.db`(及 `dev.db-journal`)加入 `.gitignore`,`git rm --cached` 移出跟踪(**只移出跟踪,不删本地文件**)
- `git stash drop stash@{0}`(废弃的旧导航实验,已确认不需要)

### 7.4 桌面端补「我的」入口

`Sidebar.tsx` 底部功能区(折叠按钮上方)加一项:👤 + `nav.profile`,跳 `/profile`。移动端 MobileHeader 已有入口,不动。

## 产出与验收

- client `npm run typecheck` + `npm run build`(严格模式会抓出漏删的未用 import)通过
- `git status` 干净(dev.db 不再出现在 modified 列表)
- 手工走查:桌面端侧边栏能进 profile;`/practice` `/achievements` 直接输 URL 返回 404 页
