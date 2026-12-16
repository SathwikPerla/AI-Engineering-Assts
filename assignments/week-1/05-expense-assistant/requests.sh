#!/usr/bin/env bash
# Sends the acceptance-test requests to a running server.
# Usage: bash requests.sh | tee responses.log
URL="${URL:-http://localhost:3005/expenses/chat}"

failures=0
send() { # name, JSON body, expected status
  sleep "${DELAY:-0}" # pause between requests to stay within API rate limits
  printf '\n### %s\n%s\n' "$1" "$2"
  reply=$(curl -sS -m 120 -X POST "$URL" -H 'Content-Type: application/json' -d "$2" -w '\n%{http_code}')
  status=${reply##*$'\n'}
  printf '%s\nHTTP %s (expected %s)\n' "${reply%$'\n'*}" "$status" "$3"
  [ "$status" = "$3" ] || failures=$((failures + 1))
}

send 'Total spent' '{"prompt": "How much have I spent?"}' 200
send Food '{"prompt": "How much did I spend on food?"}' 200
send 'Highest category' '{"prompt": "Which category is highest?"}' 200
send 'Remaining budget' '{"prompt": "How much budget remains?"}' 200
send 'Planned purchase' '{"prompt": "Can I spend another INR 8,000?"}' 200
send 'Saving advice' '{"prompt": "How can I reduce expenses?"}' 200
send 'Unknown category' '{"prompt": "How much did I spend on rent?"}' 200
send 'Add expense (bonus)' '{"prompt": "Add an expense of 300 for food.", "allowWrite": true}' 200

printf '\n%s request(s) returned an unexpected status.\n' "$failures"
[ "$failures" -eq 0 ]
