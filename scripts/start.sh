#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
INFRA_ENV="${ROOT_DIR}/../dev-infrastructure/.env"
APP_ENV="${ROOT_DIR}/.env"
BACKEND_PORT="${BACKEND_PORT:-8081}"
FRONTEND_PORT="${FRONTEND_PORT:-5173}"
IMAGE_NAME="life-tracker-dev:local"

if ! docker ps --format '{{.Names}}' | grep -qx 'dev-postgres'; then
  echo "Error: 'dev-postgres' is not running. Start ../dev-infrastructure/start.sh first."
  exit 1
fi

if ! docker image inspect "${IMAGE_NAME}" >/dev/null 2>&1; then
  echo "Building ${IMAGE_NAME}..."
  docker build -t "${IMAGE_NAME}" "${ROOT_DIR}/.devcontainer"
fi

"${ROOT_DIR}/scripts/init-db.sh"

# Clean up any previous containers
docker rm -f life-tracker-backend life-tracker-frontend >/dev/null 2>&1 || true

BACKEND_ENV_ARGS=(--env-file "${INFRA_ENV}")
if [ -f "${APP_ENV}" ]; then
  BACKEND_ENV_ARGS+=(--env-file "${APP_ENV}")
fi

echo "Starting life-tracker-backend on http://localhost:${BACKEND_PORT}..."
docker run -d \
  --name life-tracker-backend \
  --network dev-network \
  "${BACKEND_ENV_ARGS[@]}" \
  -e "FRONTEND_ORIGIN=http://localhost:${FRONTEND_PORT}" \
  -p "127.0.0.1:${BACKEND_PORT}:8080" \
  -v "${ROOT_DIR}:/workspace" \
  -v maven-cache:/root/.m2/repository \
  -w /workspace/backend \
  "${IMAGE_NAME}" \
  bash -c 'DB_URL="jdbc:postgresql://dev-postgres:5432/life_tracker_db" DB_USERNAME="$POSTGRES_USER" DB_PASSWORD="$POSTGRES_PASSWORD" exec mvn spring-boot:run' >/dev/null

echo "Starting life-tracker-frontend on http://localhost:${FRONTEND_PORT}..."
docker run -d \
  --name life-tracker-frontend \
  --network dev-network \
  -e "VITE_API_BASE_URL=http://localhost:${BACKEND_PORT}" \
  -p "127.0.0.1:${FRONTEND_PORT}:5173" \
  -v "${ROOT_DIR}:/workspace" \
  -w /workspace/frontend \
  "${IMAGE_NAME}" \
  npm run dev >/dev/null

echo "Waiting for backend and frontend to become ready..."
for i in $(seq 1 45); do
  if curl -sf "http://127.0.0.1:${BACKEND_PORT}/api/system/status" >/dev/null && curl -sf "http://127.0.0.1:${FRONTEND_PORT}" >/dev/null; then
    echo "Life Tracker is running!"
    echo "  Frontend: http://localhost:${FRONTEND_PORT}"
    echo "  Backend:  http://localhost:${BACKEND_PORT}/api/system/status"
    exit 0
  fi
  sleep 1
done

echo "Timed out waiting for services. Check logs with:"
echo "  docker logs life-tracker-backend"
echo "  docker logs life-tracker-frontend"
exit 1
