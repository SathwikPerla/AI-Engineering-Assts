#!/usr/bin/env bash
# Installs and tests every assignment in one week. No API keys needed.
# Usage: bash scripts/test-week.sh week-1
set -u
cd "$(dirname "$0")/.." || exit 1
week="${1:?Usage: bash scripts/test-week.sh week-N}"
[ -d "assignments/$week" ] || { echo "No such week: $week"; exit 1; }

failed=0
for dir in assignments/"$week"/*/; do
  echo "=== $dir"
  (cd "$dir" && npm ci --silent && npm test) || failed=1
done

[ "$failed" -eq 0 ] && echo "All assignments passed." || echo "Some assignments failed."
exit "$failed"
