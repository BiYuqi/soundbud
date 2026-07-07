#!/bin/bash
# PhonoKids — 一键启动 client + server
set -e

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
  kill $SERVER_PID 2>/dev/null
  kill $CLIENT_PID 2>/dev/null
  wait
  echo "Done."
}
trap cleanup EXIT INT TERM

wait
