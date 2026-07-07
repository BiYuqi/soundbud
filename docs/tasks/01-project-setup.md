# Task 01: 项目初始化

## 状态
- [ ] 未开始

## 目标
搭建 PhonoKids 全栈项目骨架：client（Vite + React）+ server（Express）。

## 子任务

### 1.1 创建项目结构

```
phono-kids/
├── package.json           # Root: workspace scripts
├── client/                # Frontend
├── server/                # Backend
├── assets/
│   ├── audio/
│   └── images/mouth/
└── docs/
```

### 1.2 初始化 Client（Vite + React + TypeScript）

```bash
npm create vite@latest client -- --template react-ts
cd client
npm install react-router-dom
npm install -D tailwindcss @tailwindcss/vite
```

### 1.3 初始化 Server（Express + TypeScript + Prisma）

```bash
mkdir -p server/src/{routes,middleware,services}
cd server
npm init -y
npm install express cors jsonwebtoken bcrypt
npm install prisma @prisma/client
npm install -D typescript tsx @types/express @types/cors @types/jsonwebtoken @types/bcrypt
npx tsc --init
npx prisma init --datasource-provider sqlite
```

### 1.4 Root package.json scripts

```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev -w client\" \"npm run dev -w server\"",
    "dev:client": "cd client && npm run dev",
    "dev:server": "cd server && npm run dev",
    "build": "cd client && npm run build && cd ../server && npm run build"
  }
}
```

### 1.5 配置 TailwindCSS（儿童友好色板）

- 暖色调主色（橙/黄/绿）
- 大字号（适合 6-12 岁）
- 圆角卡片风格

### 1.6 搭建 Layout 组件

- `Layout.tsx` — 桌面侧边栏 + 移动端底部 Tab Bar
- `Sidebar.tsx` — 侧边导航
- React Router 基础路由配置

### 1.7 验证

- `npm run dev` 同时启动 client (:5173) + server (:3000)
- `npm run build` 可构建
- 页面路由切换正常

## 依赖
无

## 产出
- 全栈项目骨架可运行
- Layout + Router 就绪
- Prisma 初始化完成
