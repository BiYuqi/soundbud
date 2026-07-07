# Task 06: 练习系统

## 状态
- [x] 已完成 (2026-07-07)

## 目标
实现四种练习模式：听音选择、音标匹配、单词拼音标、最小对立练习。

## 子任务

### 6.1 练习类型定义
```typescript
type PracticeType = 'listen' | 'match' | 'spell' | 'minimal';

interface Question {
  id: string;
  type: PracticeType;
  prompt: { audioUrl?: string; text?: string; };
  options: Option[];
  correctId: string;
}

interface PracticeSession {
  questions: Question[];
  currentIndex: number;
  answers: Answer[];
  score: number;
  startTime: number;
}
```

### 6.2 听音选择练习 (listen)
- 播放音标发音
- 显示 3-4 个音标选项
- 用户选择后立即反馈（正确/错误 + 正确发音）
- 每题限时可选

### 6.3 音标匹配练习 (match)
- 显示一个单词
- 列出多个音标
- 用户选择单词中包含的音标
- 反馈正确和遗漏的音标

### 6.4 单词拼音标练习 (spell)
- 显示单词（不含音标）
- 用户按顺序选择音标拼出单词
- 逐个位置判断正确性

### 6.5 最小对立练习 (minimal)
- 展示一对相似音标（如 /iː/ vs /ɪ/）
- 并排显示两个单词对比（sheep ↔ ship）
- 播放发音 → 用户判断听到的是哪个
- 训练相似音标的辨音能力

### 6.6 PracticeSession 状态机 (useReducer)
```
idle → playing → question_active → feedback → next_question → finished
```
- 跟踪当前题号、得分、耗时
- 错题收集

### 6.7 PracticeCenter 页面
- 路由：`/practice`、`/practice/:type`、`/practice/minimal`
- 练习类型选择界面
- 练习进行界面
- 练习结果界面（得分、用时、错题回顾）

### 6.8 错题记录
- 通过 API 提交练习结果（score < 100）
- 错题自动加入复习队列

### 6.9 验证
- 四种练习类型均可正常进行
- 计分逻辑正确
- 错题正确记录到数据库
- 练习结果页面正确展示

## 依赖
- Task 04: 音标详情页

## 产出
- 完整练习系统
- 四种练习模式可用
