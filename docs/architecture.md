# PhonoKids 技术架构

## 整体架构

```
┌──────────────────────────────────────────────────────┐
│                     Browser                          │
│  ┌──────────────────────────────────────────────┐   │
│  │            React Application (Vite)           │   │
│  │  ┌──────────┐  ┌──────────────┐             │   │
│  │  │  Routes   │  │  Components  │             │   │
│  │  └─────┬─────┘  └──────┬───────┘             │   │
│  │        └────────┬───────┘                     │   │
│  │           State (Context)                     │   │
│  │  ┌─────────────┴──────────┐                   │   │
│  │  │  API Client (fetch)    │  Web Audio API   │   │
│  │  └───────────┬────────────┘                   │   │
│  └──────────────┼─────────────────────────────────┘   │
└─────────────────┼─────────────────────────────────────┘
                  │ HTTP (JSON)
┌─────────────────┼─────────────────────────────────────┐
│  Server         ▼                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │         Fastify + TypeScript                  │   │
│  │  ┌──────────┐  ┌──────────┐  ┌───────────┐  │   │
│  │  │  Routes   │  │   Auth   │  │ Middleware │  │   │
│  │  │           │  │  (JWT)   │  │ (cors/log) │  │   │
│  │  └─────┬─────┘  └──────────┘  └───────────┘  │   │
│  │        │                                       │   │
│  │  ┌─────┴─────────────────────────────────┐    │   │
│  │  │          Prisma ORM                    │    │   │
│  │  └─────┬─────────────────────────────────┘    │   │
│  │        │                                       │   │
│  │  ┌─────┴──────┐  ┌───────────────────────┐   │   │
│  │  │   SQLite    │  │  Static Asset Server  │   │   │
│  │  │  (dev.db)   │  │  /assets/{audio,img}  │   │   │
│  │  └────────────┘  └───────────────────────┘   │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

## 技术栈

### 前端

| 技术           | 用途          |
| -------------- | ------------- |
| React 18+      | UI 框架       |
| TypeScript 5+  | 类型安全      |
| TailwindCSS 3+ | 样式系统      |
| Vite 5+        | 构建工具      |
| React Router 6 | 客户端路由    |
| Web Audio API  | 音频播放控制  |

### 后端

| 技术              | 用途           |
| ----------------- | -------------- |
| Fastify 5         | HTTP 框架      |
| TypeScript 5+     | 类型安全       |
| Prisma 5          | ORM            |
| SQLite            | 数据库         |
| JWT (jsonwebtoken)| 用户认证       |
| bcrypt            | 密码哈希       |
| tsx               | TypeScript 运行 |

## 项目结构

```
phono-kids/
├── CLAUDE.md
├── package.json              # Root (workspaces / scripts)
├── client/                   # Frontend (Vite + React)
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── api/              # API client (fetch wrappers)
│       ├── routes/           # Page components
│       ├── components/       # Shared components
│       ├── hooks/            # Custom hooks
│       ├── audio/            # Web Audio API utils
│       ├── types/            # Shared TS types
│       └── utils/            # Pure helpers
├── server/                   # Backend (Fastify)
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts           # 44 phonemes + words + mouth shapes
│   └── src/
│       ├── index.ts          # Entry point
│       ├── app.ts            # Fastify app setup
│       ├── config.ts         # Env / constants
│       ├── routes/
│       │   ├── auth.ts
│       │   ├── phonemes.ts
│       │   ├── words.ts
│       │   ├── progress.ts
│       │   ├── practice.ts
│       │   └── stats.ts
│       ├── middleware/
│       │   ├── auth.ts       # JWT verify
│       │   ├── error.ts      # Global error handler
│       │   └── validate.ts   # Request validation
│       └── services/
│           ├── auth.ts
│           ├── phoneme.ts
│           ├── progress.ts
│           └── practice.ts
├── assets/                   # Static resources
│   ├── audio/                # 44 phoneme .mp3 files
│   └── images/
│       ├── mouth/            # Mouth shape SVG/PNG
│       └── words/            # Word illustrations
└── docs/                     # Documentation
    ├── task.md
    └── tasks/
```

## 数据流

```
用户操作 → React Component
    ↓
API Client (client/src/api/)
    ↓
HTTP Request (JSON + JWT header)
    ↓
Fastify Router → Middleware (auth, validate)
    ↓
Service Layer (server/src/services/)
    ↓
Prisma ORM → SQLite
    ↓
JSON Response
    ↓
React State Update → UI 重新渲染
```

## 音频架构

```
前端 Web Audio API
├── AudioContext (单例)
├── AudioBuffer 缓存
├── 播放控制: 标准 (1.0x) / 慢速 (0.75x) / 循环
└── 音频来源
    └── GET /assets/audio/{phonemeId}.mp3

后端
└── express.static('assets/audio')
    └── 44 个音标 .mp3 文件
```

## 认证流程

```
注册: POST /api/auth/register { nickname, password }
    → bcrypt hash → Prisma create → JWT return

登录: POST /api/auth/login { nickname, password }
    → bcrypt compare → JWT sign → return token

请求: Authorization: Bearer <token>
    → middleware/auth.ts → jwt.verify → req.userId
```
