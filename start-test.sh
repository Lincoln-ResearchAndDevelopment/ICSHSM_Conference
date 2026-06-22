#!/bin/bash
cd "$(dirname "$0")"
NODE_ENV=production node server.js 2>&1 &
PID=$!
sleep 4
echo "---TESTING---"
curl -s -o /dev/null -w "Status: %{http_code}" http://localhost:3003
echo ""
echo "---DONE---"
kill $PID 2>/dev/null
