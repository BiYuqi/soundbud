#!/bin/bash
# PhonoKids — 一键启动 client + server

echo "🚀 Starting PhonoKids..."
echo ""

# Resolve project root as absolute path (before any cd)
ROOT="$(cd "$(dirname "$0")" && pwd)"

# Start server in background
echo "📦 Starting server on :3000..."
cd "$ROOT/server"
npm run dev &
SERVER_PID=$!

# Start client
echo "🎨 Starting client on :5173..."
cd "$ROOT/client"
npm run dev &
CLIENT_PID=$!

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo " Server:  http://localhost:3000"
echo " Client:  http://localhost:5173"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Cleanup on exit
cleanup() {
  echo ""
  echo "🛑 Stopping PhonoKids..."
  # Kill entire process group (covers npm → sh → tsx → node chain)
  [ -n "$SERVER_PID" ] && kill -TERM -- -$(ps -o pgid= -p "$SERVER_PID" | tr -d ' ') 2>/dev/null
  [ -n "$CLIENT_PID" ] && kill -TERM -- -$(ps -o pgid= -p "$CLIENT_PID" | tr -d ' ') 2>/dev/null
  sleep 0.5
  # Force kill anything still on the ports (belt and suspenders)
  lsof -ti :3000 | xargs kill -9 2>/dev/null
  lsof -ti :5173 | xargs kill -9 2>/dev/null
  echo "Done."
}
trap cleanup EXIT INT TERM

wait
