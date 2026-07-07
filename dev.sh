#!/bin/bash
# PhonoKids — 一键启动 client + server

echo "🚀 Starting PhonoKids..."
echo ""

# Start server in background
echo "📦 Starting server on :3000..."
cd "$(dirname "$0")/server"
npm run dev &
SERVER_PID=$!

# Start client
echo "🎨 Starting client on :5173..."
cd "$(dirname "$0")/client"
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
  # Kill child processes first (tsx watch, vite), then the npm parents
  [ -n "$SERVER_PID" ] && pkill -P "$SERVER_PID" 2>/dev/null
  [ -n "$CLIENT_PID" ] && pkill -P "$CLIENT_PID" 2>/dev/null
  kill $SERVER_PID $CLIENT_PID 2>/dev/null
  sleep 0.5
  # Force kill any survivors
  kill -9 $SERVER_PID $CLIENT_PID 2>/dev/null
  wait 2>/dev/null
  echo "Done."
}
trap cleanup EXIT INT TERM

wait
