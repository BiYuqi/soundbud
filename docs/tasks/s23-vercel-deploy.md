# S23 · Vercel 免费部署(client 静态 + Fastify serverless + Turso)

> 状态:❌ 作废(2026-10-30 用户改为纯前端方案,见 [S25](./s25-frontend-only.md);本文档留存档)
> 原状态:⬜ 待确认方案(spec 草案,未施工) | 类型:前后端 + 部署 | 依赖:**S24(移除跟读)先行**、S22 收尾
> 约束:**零付费、不自管服务器**。本文档只是调研与方案草案,下方「待用户裁决」全部定下来之前不动代码。

## 背景 & 目标

目前 client(Vite)与 server(Fastify 常驻进程 + 本地 SQLite 文件)是两个独立工程。目标:全部跑在 Vercel 免费档(Hobby)+ Turso 免费档上,一个 `git push` 即部署。

## 现状与 Vercel 的冲突点

| 项 | 现状 | 冲突 | 处理方向 |
|---|---|---|---|
| client | Vite SPA,dev 靠 proxy 转 `/api` | 无冲突 | 静态部署;SPA 需 rewrites 回落 `index.html` |
| server 进程 | `index.ts` 里 `listen()` 常驻 | serverless 无常驻进程 | 新增 `api/` 入口导出 Fastify handler,`listen` 仅留给本地 dev |
| 数据库 | `file:./dev.db`(SQLite 文件) | 函数文件系统只读/不持久,写入会丢 | 换 **Turso**(libSQL 托管,免费档);代码已用 `@prisma/adapter-libsql`,只需 `DATABASE_URL` + `authToken` |
| 静态资源 | `assets/`(19MB 音视频)由 `@fastify/static` 托管 | 打进函数会撑大体积,浪费冷启动 | 迁到 client `public/assets/`(由 Vercel CDN 直出),删 Fastify 静态托管;或改外部对象存储 |
| 跟读评测 | 原依赖 ffmpeg 转码 + 讯飞/腾讯 WebSocket | — | **已决定由 S24 整体移除**,本任务不再处理 |
| bcrypt | 原生模块 | Vercel 构建环境为 Linux,需确认预编译二进制可用 | 若有问题换纯 JS 的 `bcryptjs` |
| Prisma | generate 输出到 `src/generated`(已 gitignore) | 构建时必须先 generate | `server/package.json` 已有 `postinstall: prisma generate`(2026-10-30 补) |
| 日志 | `pino-pretty` transport | serverless 下无意义且多余依赖 | 生产环境关闭 transport |
| CORS / 域名 | `CORS_ORIGIN` 默认 localhost | 同域部署后基本不需要 | 前后端同一 Vercel 项目,走同域 `/api` |

## 目标架构(推荐方案 A)

单个 Vercel 项目,monorepo:
- `client/` → 静态站点(Output = `client/dist`)
- `server/` → `api/[...path].ts` 单函数,内部 Fastify 路由照旧(`/api/*`)
- 数据:Turso(`libsql://...` + token),本地 dev 仍可用 `file:./dev.db`
- 资源:`client/public/assets/*`

备选方案 B(不推荐):client 放 Vercel,server 放 Render 等免费常驻托管。休眠冷启动 10~30s,且仍属「自己托管 server」,与「不想搞服务器」相悖。

## 子任务(待裁决后细化)

- 23.1 Turso:注册免费库、`prisma migrate` 产出的 SQL 导入 Turso、跑 seed(48 音标+词)、本地/线上 `DATABASE_URL` 与 token 配置(`.env.example`)
- 23.2 server 改造:拆 `createApp()`(已有)与 `listen`;新增 serverless 入口;生产关闭 pino-pretty;删 `@fastify/static`
- 23.3 资源迁移:`assets/audio|video` → `client/public/assets`,核对 client 内所有 `/assets/...` 引用与 `CREDITS.md`;确认 Vercel 单文件/总量限制
- ~~23.4 跟读评测可行性实测~~:作废,功能由 S24 移除
- 23.5 `vercel.json`:build 命令、output、rewrites(SPA 回落 + `/api`)
- 23.6 环境变量:`DATABASE_URL`、`DATABASE_AUTH_TOKEN`、`JWT_SECRET`、`CORS_ORIGIN`
- 23.7 验收:线上注册→登录→驯服→刷新数据仍在

## 产出

`vercel.json`、serverless 入口文件、`.env.example`、部署说明(写进本文档末尾)、Turso 数据初始化步骤。

## 待用户裁决

1. 采用方案 A(单 Vercel 项目)还是 B?
2. (已作废:跟读由 S24 移除)
3. 现有本地 `dev.db` 里的数据(账号/进度)是否需要迁到线上,还是线上从空库开始?
4. 资源是否同意直接迁入 `client/public/assets`(19MB 进 git 仓库已是现状,迁移后路径不变)?
5. Vercel 免费档为个人非商用;项目若转商用需改用其他方案——是否确认仅个人/学习使用?
