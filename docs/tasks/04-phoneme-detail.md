# Task 04: 音标详情页

## 状态
- [ ] 未开始

## 目标
实现音标学习核心页面 —— 展示音标符号、播放发音、显示口型、提供发音技巧。

## 子任务

### 4.1 AudioPlayer 组件
- 封装 Web Audio API
- 播放/暂停按钮
- 速度切换（1.0x / 0.75x）
- 循环播放开关
- AudioContext 生命周期管理（用户手势 resume）

### 4.2 useAudioPlayer Hook
- `useAudioPlayer(audioUrl: string)`
- 返回 `{ play, pause, isPlaying, speed, setSpeed, loop, setLoop }`
- AudioBuffer 预加载和缓存

### 4.3 MouthShapeViewer 组件
- 展示口型图片/GIF
- 支持点击放大
- 显示口型文字说明

### 4.4 PronunciationTips 组件
- 展示发音技巧要点
- 使用图标 + 简短文字

### 4.5 RelatedWords 组件
- 列出关联单词
- 每个单词显示音标拆分（如：s /iː/）
- 点击可跳转到单词详情

### 4.6 PhonemeDetail 页面
- 路由：`/phoneme/:id`
- 从 DB 加载音标数据
- 组合上述组件
- 添加"开始练习"按钮
- 处理音标不存在的情况（404）

### 4.7 导航
- 上一个/下一个音标按钮
- 返回学习地图链接

### 4.8 验证
- 音频播放正常（三种模式）
- 口型图片正确显示
- 关联单词列表正确
- 页面导航流畅

## 依赖
- Task 03: 音标列表

## 产出
- `/phoneme/:id` 页面完整可用
- AudioPlayer 可复用组件
