#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ ! -x .venv/bin/python ]]; then python3.12 -m venv .venv; fi
if [[ ! -f .venv/installed || backend/requirements.txt -nt .venv/installed ]]; then
  .venv/bin/python -m pip install -r backend/requirements.txt
  touch .venv/installed
fi
if [[ ! -x frontend/node_modules/.bin/vite || frontend/package-lock.json -nt frontend/node_modules/.package-lock.json ]]; then
  (cd frontend && npm ci)
fi
cleanup() {
  trap - EXIT INT TERM
  for pid in "${api:-}" "${web:-}"; do
    if [[ -n "$pid" ]]; then kill "$pid" 2>/dev/null || true; fi
  done
  wait || true
}
trap cleanup EXIT
trap 'exit 130' INT TERM
(cd backend && exec ../.venv/bin/python serve.py) &
api=$!
(cd frontend && exec node node_modules/vite/bin/vite.js) &
web=$!
while kill -0 "$api" 2>/dev/null && kill -0 "$web" 2>/dev/null; do sleep 1; done
exit 1
