#!/usr/bin/env bash
# Runs every sample request of one week against the real APIs and saves the evidence.
# Put GEMINI_API_KEY and TAVILY_API_KEY in .env at the repository root (ignored by Git).
# Usage: bash scripts/run-live.sh week-1 [assignment-folder]
# DELAY sets the seconds between requests (default 15, for free-tier rate limits).
cd "$(dirname "$0")/.." || exit 1
week="${1:?Usage: bash scripts/run-live.sh week-N}"
[ -d "assignments/$week" ] || { echo "No such week: $week"; exit 1; }
[ -f .env ] || { echo "Create .env at the repository root first."; exit 1; }
set -a; . ./.env; set +a
unset PORT URL # each assignment uses its own default port
export DELAY="${DELAY:-15}"
only="${2:-}"

failed=0
for dir in assignments/"$week"/${only:-*}/; do
  echo "=== $dir"
  (
    cd "$dir" || exit 1
    npm ci --silent || exit 1
    url=$(grep -o 'http://localhost:[0-9]*' requests.sh | head -1)
    if curl -s -o /dev/null "$url"; then echo "Port already in use: $url"; exit 1; fi
    mkdir -p evidence
    node src/server.js > evidence/server.log 2>&1 &
    server=$!
    trap 'kill "$server" 2>/dev/null' EXIT
    for _ in $(seq 50); do curl -s -o /dev/null "$url" && break; sleep 0.2; done
    bash requests.sh > evidence/responses.log 2>&1
    result=$?
    tail -1 evidence/responses.log
    exit $result
  ) || failed=1
  # Never leave a key in a log that might be committed.
  for key in "${GEMINI_API_KEY:-}" "${TAVILY_API_KEY:-}"; do
    if [ -n "$key" ] && grep -rqF -- "$key" "$dir"evidence; then
      echo "WARNING: an API key appears in ${dir}evidence. Do not commit it."
      failed=1
    fi
  done
done
exit "$failed"
