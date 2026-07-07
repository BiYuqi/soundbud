# Task: i18n 国际化 + 退出登录

## 状态
- [x] 已完成

## 背景
当前 UI 中英文混用，目标用户为 6-12 岁中国儿童，需要：
1. 默认中文界面
2. 支持中英文切换（方便家长/国际用户）
3. 缺少退出登录功能

## 子任务

### 1. i18n 基础设施
- 创建 `client/src/i18n/` 目录
- `zh.ts` + `en.ts` 翻译文件（key-value）
- `I18nContext` + `useT()` hook
- 语言偏好存 localStorage，默认 `zh`
- 语言切换组件 `LanguageSwitch`

### 2. 退出登录
- 侧边栏底部增加退出按钮（桌面端）
- 底部导航或 Profile 页增加退出入口（移动端）
- 退出确认弹窗（防误触）
- 退出后清空 token → 跳转 `/login`

### 3. 全页面中文化
逐个文件替换硬编码英文 → `useT()` 调用：

| 文件 | 硬编码英文 |
|------|-----------|
| `components/layout/Sidebar.tsx` | Home, Learn, Practice, Profile |
| `components/layout/BottomTabBar.tsx` | 同上 |
| `routes/dashboard.tsx` | Welcome Learner, Phonemes Learned, Practice Score, Day Streak |
| `routes/learning-map.tsx` | Learning Map, subtitle, error messages, "Learning Progress" |
| `routes/login.tsx` | 整个页面 |
| `routes/register.tsx` | 整个页面 |
| `routes/practice.tsx` | Practice 标题、副标题、练习模式名 |
| `routes/profile.tsx` | 占位页面中文 |
| `routes/not-found.tsx` | Oops, 提示文案 |
| `routes/phoneme-detail.tsx` | 占位页面中文 |
| `components/phoneme/PhonemeCard.tsx` | aria-label |
| `components/phoneme/PhonemeGrid.tsx` | "No phonemes found" |

### 4. 产品设计文档更新
- `docs/product-design.md` 增加 i18n 设计说明

## 依赖
- Task 02（API 已就绪）

## 产出
- 默认中文 UI，支持切换到英文
- 退出登录功能可用
- 所有页面文案通过 i18n 管理
