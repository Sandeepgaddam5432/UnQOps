#!/usr/bin/env bash
# Serve the production build exactly like `pnpm start` does (wrangler pages dev), keep COOP/COEP intact.
set -u
mkdir -p "$QA_OUT/logs" "$QA_OUT/status"
if [ ! -d build/client ]; then echo "no build/client – skipping serve"; echo 1 > "$QA_OUT/status/serve.code"; exit 0; fi
export WRANGLER_SEND_METRICS=false CI=1
nohup pnpm exec wrangler pages dev ./build/client --ip 127.0.0.1 --port 8788 --no-show-interactive-dev-session > "$QA_OUT/logs/serve.log" 2>&1 &
echo $! > "$QA_OUT/status/serve.pid"
for i in $(seq 1 90); do
  if curl -fsS "http://127.0.0.1:8788/api/health" > "$QA_OUT/logs/health.json" 2>/dev/null; then
    echo 0 > "$QA_OUT/status/serve.code"
    curl -sI "http://127.0.0.1:8788/" > "$QA_OUT/logs/headers-root.txt" || true
    echo "server up after ${i}s"; cat "$QA_OUT/logs/headers-root.txt"; exit 0
  fi
  sleep 1
done
echo "server did not come up in 90s"; tail -n 40 "$QA_OUT/logs/serve.log"
echo 1 > "$QA_OUT/status/serve.code"
exit 0
