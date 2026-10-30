#!/bin/bash
# PhonoKids — 一键启动 client
#
# S25 起项目是纯前端(数据存浏览器 localStorage),不再需要启动 server。
# server/ 目录(Fastify + Prisma)已停用保留;如需重新启用旧的后端版本,恢复下面注释掉的步骤即可:
#
#   for dir in server client; do ...npm install...; done
#   (cd "$ROOT/server" && npx prisma generate)
#   (cd "$ROOT/server" && npm run dev &)      # :3000
#   并在 client/vite.config.ts 恢复 /api 与 /assets 的 proxy(并改回走后端的 api 模块)

echo "🚀 Starting PhonoKids..."
echo ""

# Resolve project root as absolute path (before any cd)
ROOT="$(cd "$(dirname "$0")" && pwd)"

# Install dependencies if node_modules is missing
if [ ! -d "$ROOT/client/node_modules" ]; then
  echo "📥 Installing client dependencies..."
  (cd "$ROOT/client" && npm install) || { echo "❌ client npm install failed"; exit 1; }
fi

# Start client
echo "🎨 Starting client on :5173..."
cd "$ROOT/client"
npm run dev &
CLIENT_PID=$!

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo " Client:  http://localhost:5173"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Cleanup on exit
cleanup() {
  echo ""
  echo "🛑 Stopping PhonoKids..."
  # Kill entire process group (covers npm → sh → node chain)
  [ -n "$CLIENT_PID" ] && kill -TERM -- -$(ps -o pgid= -p "$CLIENT_PID" | tr -d ' ') 2>/dev/null
  sleep 0.5
  # Force kill anything still on the port (belt and suspenders)
  lsof -ti :5173 | xargs kill -9 2>/dev/null
  echo "Done."
}
trap cleanup EXIT INT TERM

wait
