# CLAUDE.md

## Project Identity

**PhonoKids** — 面向 6-12 岁儿童的 Web 音标学习系统。帮助儿童通过「声音 → 口型 → 音标 → 单词 → 应用」闭环系统学习英语音标。

## Tech Stack

### Frontend

| Layer       | Choice                        |
| ----------- | ----------------------------- |
| Framework   | React 18+                     |
| Language    | TypeScript (strict mode)      |
| Styling     | TailwindCSS                   |
| Audio       | Web Audio API                 |
| HTTP Client | fetch (native)                |
| Routing     | React Router v6               |
| Build Tool  | Vite                          |
| State       | React Context + useReducer    |
| Testing     | Vitest + React Testing Library |

### Backend

| Layer       | Choice                        |
| ----------- | ----------------------------- |
| Runtime     | Node.js + Fastify 5            |
| Language    | TypeScript (strict mode)      |
| ORM         | Prisma 7                      |
| Database    | SQLite                        |
| Auth        | JWT + bcrypt                  |
| Dev Runner  | tsx                           |

## Architecture Principles

1. **No AI dependency** — all pronunciation evaluation is deterministic, rule-based
2. **Server-side storage** — data stored in SQLite via Prisma, not browser-local
3. **JWT auth** — simple token-based authentication per user
4. **Child-friendly UI** — large touch targets, simple navigation, no text-heavy screens
5. **Learning loop** — each phoneme follows: listen → observe mouth shape → understand rules → associate words → practice → record

## Project Structure

```
phono-kids/
├── CLAUDE.md                  # This file
├── client/                    # Frontend (Vite + React)
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── main.tsx           # Entry point
│       ├── App.tsx            # Root component with router
│       ├── api/               # API client modules (fetch wrappers)
│       ├── routes/            # Page components (one per route)
│       ├── components/        # Shared UI components
│       │   ├── ui/            # Generic UI primitives (Button, Card, ProgressBar)
│       │   ├── layout/        # Shell, Sidebar, Header, BottomTabBar
│       │   └── phoneme/       # Phoneme-specific components
│       ├── hooks/             # Custom hooks
│       ├── audio/             # Web Audio API utilities
│       ├── types/             # TypeScript type definitions
│       └── utils/             # Pure utility functions
├── server/                    # Backend (Fastify)
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts            # 44 phonemes + words + mouth shapes
│   └── src/
│       ├── index.ts           # Entry point
│       ├── app.ts             # Fastify app setup
│       ├── config.ts          # Env / constants
│       ├── routes/
│       ├── middleware/
│       └── services/
├── assets/                    # Static resources (audio, images)
├── docs/                      # Product & technical documentation
│   ├── product-design.md
│   ├── architecture.md
│   ├── backend.md             # API design
│   ├── routing.md
│   ├── ui-layout.md
│   ├── database.md            # Prisma schema & ER
│   ├── task.md                # Master task tracker
│   └── tasks/                 # Phased task breakdown
│       ├── 01-project-setup.md
│       ├── 02-data-layer.md
│       ├── 03-phoneme-list.md
│       ├── 04-phoneme-detail.md
│       ├── 05-word-association.md
│       ├── 06-practice-system.md
│       ├── 07-learning-records.md
│       ├── 08-dashboard.md
│       └── 09-polish.md
└── package.json               # Root (workspace scripts)
```

## Naming Conventions

- **Files**: kebab-case (`learning-map.tsx`, `use-audio-player.ts`)
- **Components**: PascalCase (`LearningMap`, `PhonemeCard`, `MouthShapeViewer`)
- **Hooks**: `use` prefix (`usePhonemeProgress`, `useAudioPlayback`)
- **Types/Interfaces**: PascalCase, no `I` prefix (`Phoneme`, `PracticeRecord`)
- **DB tables**: PascalCase (`Phoneme`, `LearningProgress`)
- **CSS classes**: Tailwind utility classes; no custom CSS unless unavoidable

## Component Rules

- One component per file (exported component matches filename)
- Props interface named `ComponentNameProps` and defined above the component
- Use `React.FC<Props>` or explicit return type annotation
- Prefer composition over inheritance; extract shared logic into hooks
- Every component that loads async data must handle loading, error, and empty states

## Data Layer (Prisma + SQLite)

- Prisma schema at `server/prisma/schema.prisma` — single source of truth
- Run `npx prisma migrate dev --name <name>` to create migrations
- Seed data via `npx prisma db seed` (reads `server/prisma/seed.ts`)
- Frontend API client in `client/src/api/` — one file per resource
- Always handle loading, error, and empty states on the client
- Types shared between client/server should be defined in `client/src/types/` and imported by server

## API Conventions

- RESTful endpoints under `/api/*`
- JWT in `Authorization: Bearer <token>` header
- Request validation in middleware layer
- Service layer contains business logic, routes only handle HTTP
- Error responses follow `{ error: { code, message } }` format
- See `docs/backend.md` for full API spec

## Audio (Web Audio API)

- Audio context is created once and reused (singleton pattern)
- Support three playback modes: normal speed, slow (0.75x), loop
- Audio files fetched from server (`/assets/audio/*.mp3`) and decoded as AudioBuffer
- AudioBuffer cache in memory (Map<string, AudioBuffer>) for instant replay
- Always resume suspended AudioContext on user gesture

## State Management

- React Context for global state: `AppStateContext`, `AudioContext`
- `useReducer` for complex state transitions (practice sessions)
- Local component state for UI-only concerns
- No external state library (Redux, Zustand) — keep it simple

## Commands

```bash
# === Root ===
./dev.sh                 # Start both client & server (one command)

# === Client (Vite) ===
cd client
npm run dev              # Vite dev server (:5173)
npm run build            # Production build (tsc + vite)
npm run preview          # Preview build
npm run typecheck        # TypeScript check

# === Server (Fastify) ===
cd server
npm run dev              # tsx watch (:3000)
npm run build            # tsc compile
npm run start            # Run compiled JS

# === Database ===
cd server
npx prisma migrate dev   # Create & apply migration
npx prisma db seed       # Seed 44 phonemes + words
npx prisma studio        # GUI on :5555
npx prisma generate      # Regenerate client

# === Testing ===
cd client && npm run test    # Run client tests
cd server && npm run test    # Run server tests
```

## Development Process

**重要：以下规则必须严格遵守，违反将导致返工。**

1. **需求确认优先** — 任何新功能、新页面、新组件在编写代码之前，必须先与用户确认需求是否在计划内。不允许擅自扩展 scope。
2. **大需求必须有 Task 文档** — 凡是涉及新页面、新功能模块、跨多个文件变更的需求，必须先创建 `docs/tasks/XX-task-name.md` 文档，描述目标、子任务、依赖、产出，并在 `docs/task.md` 中注册。
3. **先问再做** — 拿不准的设计决策（交互方式、UI 布局、技术方案），用 `AskUserQuestion` 问清楚再动手，不要替用户做决定。
4. **遵循现有 Task 列表** — `docs/task.md` 是唯一的需求来源。Task 列表中未列出的功能，必须先讨论是否纳入，再动手。
5. **变更范围最小化** — 一个 task 只做它该做的事，不顺手改无关代码、不加"顺便"的功能。

**违反示例（反面教材）：**
- 用户说"继续下一个任务"，在 Task 03 完成后发现缺少登录页面，未经确认就直接实现 → ❌ 错误
- 正确做法：发现问题后告知用户"缺少登录页面，是否要作为新 task 实现？" → ✅ 正确

## Key Design Decisions

1. **SQLite + Prisma** — file-based DB, zero config, can migrate to PostgreSQL later; Prisma provides type-safe queries
2. **Fastify over Next.js** — keeps frontend/backend separated; Vite dev server is faster for frontend iteration
3. **JWT auth** — stateless, simple, no session storage needed
4. **Rule-based practice evaluation** — deterministic scoring, no AI hallucination risk
5. **Mouth shape SVG/GIF** instead of AI recognition — simpler, more reliable, no privacy concerns
6. **Web Audio API** for precise playback control (speed, loop, scheduling)
7. **Static asset hosting from Fastify** — audio and images served directly, no CDN needed for MVP

## MVP Scope

See `docs/task.md` for detailed tracking. High-level MVP checklist:

- [ ] Project setup (client Vite + server Fastify + TS + TailwindCSS)
- [ ] Prisma schema + migrations + seed data (44 phonemes)
- [ ] API: auth, phonemes, words, progress, practice, stats
- [ ] Phoneme list / Learning Map page
- [ ] Phoneme detail page (audio + mouth shape + description)
- [ ] Word association display
- [ ] Practice system (listen, match, spell, minimal pair)
- [ ] Learning progress tracking (server-side)
- [ ] Dashboard with stats
