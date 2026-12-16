#!/bin/bash
S="$(cd "$(dirname "$0")" && pwd)"; cd "$S"; PORT=$((9400 + RANDOM % 400))
rm -rf "prof$PORT"; mkdir "prof$PORT"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir="$S/prof$PORT" --hide-scrollbars --remote-debugging-port=$PORT about:blank >/dev/null 2>&1 & P=$!
for i in $(seq 1 40); do curl -s "http://127.0.0.1:$PORT/json" >/dev/null 2>&1 && break; sleep 0.5; done
node --experimental-websocket scrshot.js $PORT "$@" 2>&1 | grep -v Experimental
kill $P 2>/dev/null; wait $P 2>/dev/null; rm -rf "prof$PORT"
