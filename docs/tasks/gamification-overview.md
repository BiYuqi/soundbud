# P5: 游戏化改造（总览）

> 从「音标学习工具」→「儿童音标探索游戏」

## 任务拆分（8 个独立 Task）

| Task | 文档 | 内容 | 类型 |
|------|------|------|------|
| 12 | [12-data-layer-game.md](./12-data-layer-game.md) | Schema + Seed + XP/成就 API | 后端为主 |
| 13 | [13-navigation-ia.md](./13-navigation-ia.md) | 5 项新导航 + 路由 + 占位页 | 前端 |
| 14 | [14-forest-map.md](./14-forest-map.md) | 森林地图（替换 LearningMap） | 前端 |
| 15 | [15-character-detail.md](./15-character-detail.md) | 角色详情（改造 PhonemeDetail） | 前端 |
| 16 | [16-adventure-home.md](./16-adventure-home.md) | 冒险首页（改造 Dashboard） | 前端 |
| 17 | [17-collection-book.md](./17-collection-book.md) | 伙伴图鉴（收集面板） | 前端 |
| 18 | [18-achievement-system.md](./18-achievement-system.md) | 成就墙 + 解锁通知 | 前端+后端 |
| 19 | [19-game-polish.md](./19-game-polish.md) | XP 动画 + 升级庆祝 + 音效 | 前端 |

## 依赖关系

```
T12 (数据层)
 ├─ T13 (导航) ───────────────────────────┐
 ├─ T14 (森林地图) ← T12+T13              │
 │   └─ T15 (角色详情) ← T12+T14          │
 ├─ T16 (冒险首页) ← T12+T13              │
 ├─ T17 (伙伴图鉴) ← T12+T15              │
 ├─ T18 (成就系统) ← T12                  │
 └─ T19 (游戏增强) ← T14+T15+T16+T17+T18  │
```

## 执行顺序建议

1. **T12** — 数据层先行（后端）
2. **T13** — 导航骨架搭好（前端，不依赖 T12 也能做）
3. **T14 + T15** — 核心体验：森林→角色（依赖 T12）
4. **T16 + T17 + T18** — 首页 + 图鉴 + 成就（可并行）
5. **T19** — 动效音效打磨（最后）

## 产品愿景

```
学习音标 = 探索森林
音标 = 可收集伙伴
练习 = 游戏挑战
完成学习 = 获得成长奖励
```
