#!/usr/bin/env bash
set -euo pipefail

docker rm -f life-tracker-backend life-tracker-frontend >/dev/null 2>&1 || true
echo "Stopped life-tracker-backend and life-tracker-frontend."
