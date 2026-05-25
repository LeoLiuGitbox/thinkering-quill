#!/usr/bin/env bash
set -euo pipefail

DB_NAME="${TURSO_DATABASE_NAME:-thinkering-quill}"
VERCEL_TARGETS="${VERCEL_ENV_TARGETS:-production preview}"
RUN_DEPLOY="${RUN_VERCEL_DEPLOY:-0}"
SKIP_MIGRATIONS="${SKIP_MIGRATIONS:-0}"
SKIP_SEED="${SKIP_SEED:-0}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Missing required command: $1"
    echo "Install it, log in, then re-run this script."
    exit 1
  fi
}

set_vercel_env() {
  local key="$1"
  local value="$2"
  local target="$3"

  if printf "%s" "$value" | vercel env add "$key" "$target" >/tmp/vercel-env-add.log 2>&1; then
    echo "Set Vercel env $key for $target"
    return
  fi

  echo "Could not add Vercel env $key for $target."
  echo "Vercel may already have this variable. Update it in the dashboard if needed:"
  echo "  Project -> Settings -> Environment Variables -> $key -> $target"
  sed -n '1,120p' /tmp/vercel-env-add.log
}

require_command turso
require_command vercel
require_command npm

echo "Using Turso database: $DB_NAME"

if ! turso db show "$DB_NAME" >/dev/null 2>&1; then
  echo "Creating Turso database $DB_NAME"
  turso db create "$DB_NAME"
else
  echo "Turso database already exists: $DB_NAME"
fi

DATABASE_URL="$(turso db show --url "$DB_NAME" | tr -d '[:space:]')"
TURSO_AUTH_TOKEN="$(turso db tokens create "$DB_NAME" | tr -d '[:space:]')"

if [[ -z "$DATABASE_URL" || "$DATABASE_URL" != libsql://* ]]; then
  echo "Could not resolve a libSQL DATABASE_URL for $DB_NAME"
  exit 1
fi

if [[ -z "$TURSO_AUTH_TOKEN" ]]; then
  echo "Could not create a Turso auth token for $DB_NAME"
  exit 1
fi

for target in $VERCEL_TARGETS; do
  set_vercel_env DATABASE_URL "$DATABASE_URL" "$target"
  set_vercel_env TURSO_AUTH_TOKEN "$TURSO_AUTH_TOKEN" "$target"
  if [[ -n "${OPENAI_API_KEY:-}" ]]; then
    set_vercel_env OPENAI_API_KEY "$OPENAI_API_KEY" "$target"
  else
    echo "OPENAI_API_KEY is not set locally; add it in Vercel for $target if it is missing."
  fi
done

if [[ "$SKIP_MIGRATIONS" == "1" ]]; then
  echo "Skipping migrations because SKIP_MIGRATIONS=1"
else
  echo "Applying Prisma migration SQL files to Turso"
  while IFS= read -r migration; do
    echo "Applying $migration"
    turso db shell "$DB_NAME" < "$migration"
  done < <(find prisma/migrations -maxdepth 2 -name migration.sql | sort)
fi

if [[ "$SKIP_SEED" == "1" ]]; then
  echo "Skipping seed because SKIP_SEED=1"
else
  echo "Seeding Turso database"
  DATABASE_URL="$DATABASE_URL" TURSO_AUTH_TOKEN="$TURSO_AUTH_TOKEN" npm run db:seed
fi

if [[ "$RUN_DEPLOY" == "1" ]]; then
  echo "Deploying to Vercel production"
  vercel deploy --prod
else
  echo "Skipping Vercel deploy. Run RUN_VERCEL_DEPLOY=1 npm run db:setup:vercel to deploy automatically."
fi

echo "Done. New Vercel environment variables apply only to new deployments."
