#!/usr/bin/env bash
# Runs the e2e suite against a fresh test backend, then removes it.
#   1. starts FLY's test stack (docker-compose.test.yml),
#   2. builds the four apps with `--mode e2e` and serves them,
#   3. runs Playwright (extra arguments are passed on, e.g. ./run.sh smoke),
#   4. always stops the servers, deletes the apps' dist/ folders (they point
#      at the test API) and removes the test containers.
# Ports and URLs come from each app's .env.e2e (the file `--mode e2e` loads):
#   shell/.env.e2e       VITE_API_BASE_URL, SHELL_PORT, *_MFE_URL
#   <remote>/.env.e2e    VITE_API_BASE_URL, MFE_HOST, MFE_PORT
# The API port must match the one FLY's docker-compose.test.yml publishes.
# FLY_DIR points at the backend project (default: ~/FLY).
set -euo pipefail

E2E_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$E2E_DIR/.." && pwd)"
FLY_DIR="${FLY_DIR:-$HOME/FLY}"
COMPOSE=(docker compose -f "$FLY_DIR/docker-compose.test.yml")

APPS=(product-mfe cart-mfe user-mfe shell)
REMOTES=(product-mfe cart-mfe user-mfe)
REMOTE_URL_KEYS=(PRODUCT_MFE_URL CART_MFE_URL USER_MFE_URL)
PREVIEW_PIDS=()
BUILT=false

# Vite lets real environment variables win over .env files. Unset these so
# the builds use exactly the values this script reads from .env.e2e.
unset VITE_API_BASE_URL SHELL_PORT MFE_HOST MFE_PORT "${REMOTE_URL_KEYS[@]}"

fail() {
  echo "$*" >&2
  exit 1
}

strip_slashes() {
  local value="$1"
  while [[ "$value" == */ ]]; do value="${value%/}"; done
  printf '%s' "$value"
}

# Prints KEY's value from APP/.env.e2e (the last assignment wins, as in Vite).
env_e2e() {
  local app="$1" key="$2" file="$ROOT/$1/.env.e2e" value
  [[ -f "$file" ]] || fail "Missing $app/.env.e2e."
  value="$(sed -n "s/^[[:space:]]*${key}[[:space:]]*=[[:space:]]*//p" "$file" | tail -n 1 | tr -d '\r')"
  value="${value%"${value##*[![:space:]]}"}"
  value="${value#\"}" && value="${value%\"}"
  [[ -n "$value" ]] || fail "$key is not set in $app/.env.e2e."
  printf '%s' "$value"
}

# Prints the port of an http(s) URL that names one explicitly.
url_port() {
  [[ "$(strip_slashes "$1")" =~ ^https?://[^/:]+:([0-9]+)$ ]] ||
    fail "$1 must be an origin with an explicit port, e.g. http://localhost:8001."
  printf '%s' "${BASH_REMATCH[1]}"
}

# Vite listens on "localhost", which can be IPv4 (127.0.0.1) or IPv6 (::1)
# depending on the machine (GitHub's runners often use ::1), so try both.
port_in_use() {
  (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null ||
    (exec 3<>"/dev/tcp/::1/$1") 2>/dev/null
}

# --- Read the settings from .env.e2e --------------------------------------

E2E_API_URL="$(strip_slashes "$(env_e2e shell VITE_API_BASE_URL)")"
API_PORT="$(url_port "$E2E_API_URL")"
for app in "${REMOTES[@]}"; do
  api="$(strip_slashes "$(env_e2e "$app" VITE_API_BASE_URL)")"
  [[ "$api" == "$E2E_API_URL" ]] ||
    fail "$app/.env.e2e has VITE_API_BASE_URL=$api, shell/.env.e2e has $E2E_API_URL."
done

SHELL_PORT="$(env_e2e shell SHELL_PORT)"
FRONTEND_PORTS=("$SHELL_PORT")
for i in "${!REMOTES[@]}"; do
  app="${REMOTES[$i]}"
  key="${REMOTE_URL_KEYS[$i]}"
  origin="$(strip_slashes "$(env_e2e "$app" MFE_HOST)"):$(env_e2e "$app" MFE_PORT)"
  expected="$(strip_slashes "$(env_e2e shell "$key")")"
  [[ "$expected" == "$origin" ]] ||
    fail "shell/.env.e2e has $key=$expected, but $app/.env.e2e serves it at $origin."
  FRONTEND_PORTS+=("$(url_port "$origin")")
  export "E2E_$key=$origin"
done

export E2E_API_URL
export E2E_BASE_URL="http://localhost:$SHELL_PORT"

# --- Run --------------------------------------------------------------------

cleanup() {
  local status=$?
  echo "==> Cleaning up"
  for pid in "${PREVIEW_PIDS[@]}"; do
    kill "$pid" 2>/dev/null || true
  done
  if [[ "$BUILT" == true ]]; then
    for app in "${APPS[@]}"; do
      rm -rf "${ROOT:?}/$app/dist"
    done
  fi
  "${COMPOSE[@]}" down -v --remove-orphans >/dev/null 2>&1 || true
  exit "$status"
}

[[ -f "$FLY_DIR/docker-compose.test.yml" ]] ||
  fail "No docker-compose.test.yml in $FLY_DIR (set FLY_DIR)."

for port in "${FRONTEND_PORTS[@]}" "$API_PORT"; do
  if port_in_use "$port"; then
    fail "Port $port is in use. Stop the frontend dev/preview servers" \
      "(they use the same ports) or a leftover test backend, and try again."
  fi
done

trap cleanup EXIT INT TERM

echo "==> Starting the test backend (fly-test, :$API_PORT)"
"${COMPOSE[@]}" up -d --build --wait

echo "==> Building the apps in e2e mode (API $E2E_API_URL)"
BUILT=true
for app in "${APPS[@]}"; do
  (cd "$ROOT/$app" && node_modules/.bin/vite build --mode e2e --logLevel warn)
done

echo "==> Serving the apps (shell on :$SHELL_PORT, remotes on :${FRONTEND_PORTS[*]:1})"
mkdir -p "$E2E_DIR/logs"
for app in "${APPS[@]}"; do
  (cd "$ROOT/$app" && exec node_modules/.bin/vite preview --mode e2e) \
    >"$E2E_DIR/logs/$app.log" 2>&1 &
  PREVIEW_PIDS+=("$!")
done
# FRONTEND_PORTS and SERVED_APPS list the same apps in the same order.
SERVED_APPS=(shell "${REMOTES[@]}")
for i in "${!FRONTEND_PORTS[@]}"; do
  port="${FRONTEND_PORTS[$i]}"
  app="${SERVED_APPS[$i]}"
  for _ in $(seq 1 60); do
    port_in_use "$port" && break
    sleep 0.5
  done
  if ! port_in_use "$port"; then
    echo "$app on port $port didn't start. Its log (e2e/logs/$app.log):" >&2
    cat "$E2E_DIR/logs/$app.log" >&2 || true
    exit 1
  fi
done

cd "$E2E_DIR"
[[ -d node_modules ]] || npm install --no-audit --no-fund

# Chromium's system libraries, where they had to be unpacked locally.
if [[ -d "$HOME/.cache/chromium-libs" ]]; then
  export LD_LIBRARY_PATH="$HOME/.cache/chromium-libs${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

echo "==> Running the tests"
npx playwright test "$@"
