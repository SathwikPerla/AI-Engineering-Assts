#!/usr/bin/env bash
# Sends the acceptance-test requests to a running server.
# Usage: bash requests.sh | tee responses.log
URL="${URL:-http://localhost:3005/expenses/chat}"

send() {
  printf '\n### %s\n%s\n' "$1" "$2"
  curl -sS -X POST "$URL" -H 'Content-Type: application/json' -d "$2" -w '\nHTTP %{http_code}\n'
}

send 'Total spent' '{"prompt": "How much have I spent?"}'
send Food '{"prompt": "How much did I spend on food?"}'
send 'Highest category' '{"prompt": "Which category is highest?"}'
send 'Remaining budget' '{"prompt": "How much budget remains?"}'
send 'Planned purchase' '{"prompt": "Can I spend another INR 8,000?"}'
send 'Saving advice' '{"prompt": "How can I reduce expenses?"}'
send 'Unknown category' '{"prompt": "How much did I spend on rent?"}'
send 'Add expense (bonus)' '{"prompt": "Add an expense of 300 for food.", "allowWrite": true}'
