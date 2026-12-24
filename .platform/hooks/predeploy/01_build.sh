#!/bin/bash
set -euo pipefail

echo "[EB Pre-Deploy Hook] Ensuring application is built..."
cd /var/app/staging

# Build the frontend and production server bundle if not present
if [ ! -f "dist/server.cjs" ] || [ ! -f "dist/index.html" ]; then
  echo "[EB Pre-Deploy Hook] dist/server.cjs or dist/index.html missing. Running npm run build..."
  npm run build
else
  echo "[EB Pre-Deploy Hook] dist/server.cjs and dist/index.html already present."
fi

if [ ! -f "dist/server.cjs" ] || [ ! -f "dist/index.html" ]; then
  echo "[EB Pre-Deploy Hook] FATAL: Required production bundle artifacts missing after build." >&2
  exit 1
fi

