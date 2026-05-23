#!/bin/zsh
set -euo pipefail

cd /Users/leo/Project/thinkering_quill

export NODE_ENV=production
export PORT="${PORT:-3000}"
export HOSTNAME="${HOSTNAME:-0.0.0.0}"
export PATH="/Users/leo/.nvm/versions/node/v22.22.2/bin:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"

exec npm run start -- --hostname "$HOSTNAME" --port "$PORT"
