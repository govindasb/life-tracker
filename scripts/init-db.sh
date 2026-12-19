#!/usr/bin/env bash
set -euo pipefail

# Idempotently create life_tracker_db inside the shared dev-infrastructure PostgreSQL container.
# Works both from the host (via docker exec) and inside the Dev Container (via psql -h dev-postgres).

DB_NAME="${DB_NAME:-life_tracker_db}"
DB_USER="${DB_USERNAME:-developer}"

if command -v psql >/dev/null 2>&1 && PGPASSWORD="${DB_PASSWORD:-}" psql -h dev-postgres -U "${DB_USER}" -d postgres -c '\q' >/dev/null 2>&1; then
  EXISTS=$(PGPASSWORD="${DB_PASSWORD:-}" psql -h dev-postgres -U "${DB_USER}" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'")
  if [ "${EXISTS}" != "1" ]; then
    echo "Creating database '${DB_NAME}' on dev-postgres..."
    PGPASSWORD="${DB_PASSWORD:-}" psql -h dev-postgres -U "${DB_USER}" -d postgres -c "CREATE DATABASE ${DB_NAME};"
    echo "Database '${DB_NAME}' created."
  else
    echo "Database '${DB_NAME}' already exists."
  fi
elif command -v docker >/dev/null 2>&1; then
  if ! docker ps --format '{{.Names}}' | grep -qx 'dev-postgres'; then
    echo "Error: 'dev-postgres' container is not running. Start ../dev-infrastructure/start.sh first."
    exit 1
  fi
  EXISTS=$(docker exec dev-postgres psql -U "${DB_USER}" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'")
  if [ "${EXISTS}" != "1" ]; then
    echo "Creating database '${DB_NAME}' inside dev-postgres..."
    docker exec dev-postgres psql -U "${DB_USER}" -d postgres -c "CREATE DATABASE ${DB_NAME};"
    echo "Database '${DB_NAME}' created."
  else
    echo "Database '${DB_NAME}' already exists."
  fi
else
  echo "Error: Neither psql (inside dev-network) nor docker CLI is available."
  exit 1
fi
