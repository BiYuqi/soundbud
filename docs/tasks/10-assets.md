# Task 10: 资源制作

## 状态
- [x] 已完成 (2026-07-07)

## 目标
准备 44 个音标的音频文件、口型示意图、单词配图。

## 实施方案

采用 **从 yyybabc.com 下载现成资源** 的方案，大幅减少手工作量：

### 10.1 音标音频 ✅

- 从 yyybabc.com 下载 48 个 `.aac` 音标发音（含 44 个标准音标 + 4 个辅音连缀）
- 存储于 `assets/audio/{symbol}.aac`
- 前端通过 Web Audio API 解码播放，`.aac` 格式完全兼容

### 10.2 口型视频 ✅

- 从 yyybabc.com 下载 48 个真人口型示范视频（1920×1080 H.264 MP4）
- 存储于 `assets/video/mouth/{symbol}.mp4`
- MouthShapeViewer 组件已更新支持 `<video>` 标签（自动播放、循环、静音）
- 比 SVG 示意图更直观有效 — 真人口型动态示范

### 10.3 单词配图 ✅

- MVP 阶段使用 emoji（seed.ts 中已包含）

### 10.4 单词音频

- ⏭️ 已下载映射数据（`video-map.json`），后续可运行 `download-assets.py --include-words` 批量获取

## 工具脚本

| 脚本 | 用途 |
|------|------|
| `server/scripts/scrape-video-urls.sh` | 爬取 48 个音标页面的视频/音频 URL 映射 |
| `server/scripts/download-assets.py` | 批量下载视频和音频文件 |
| `server/scripts/update-seed-urls.py` | 更新 seed.ts 中口型 URL（SVG → MP4） |
| `server/scripts/verify-assets.py` | 验证 seed 引用与实际文件一致性 |

## 验证

- ✅ TypeScript typecheck 通过
- ✅ `npm run build` 成功
- ✅ 44 个视频 + 44 个音频全部匹配 seed 数据
- ✅ 资源总体积：视频 ~15MB，音频 ~724KB

## 依赖
- Task 02: 数据层

## 产出
- 48 个口型视频（`assets/video/mouth/`）— 15MB
- 48 个音标音频（`assets/audio/`）— 724KB
- 150+ 单词 emoji 映射（seed.ts）
- 4 个自动化脚本
