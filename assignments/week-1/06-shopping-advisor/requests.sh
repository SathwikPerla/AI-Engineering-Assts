#!/usr/bin/env bash
# Sends the acceptance-test requests to a running server.
# Usage: bash requests.sh | tee responses.log
URL="${URL:-http://localhost:3006/shopping/chat}"

failures=0
send() { # name, JSON body, expected status
  sleep "${DELAY:-0}" # pause between requests to stay within API rate limits
  printf '\n### %s\n%s\n' "$1" "$2"
  reply=$(curl -sS -m 120 -X POST "$URL" -H 'Content-Type: application/json' -d "$2" -w '\n%{http_code}')
  status=${reply##*$'\n'}
  printf '%s\nHTTP %s (expected %s)\n' "${reply%$'\n'*}" "$status" "$3"
  [ "$status" = "$3" ] || failures=$((failures + 1))
}

send 'Product price' '{"prompt": "Price of MacBook Air?"}' 200
send 'Budget filter' '{"prompt": "Which laptops cost INR 60,000 or less?"}' 200
send 'Stock check' '{"prompt": "Is Dell Inspiron available?"}' 200
send Recommendation '{"prompt": "Recommend an available 16GB laptop within INR 60,000."}' 200
send 'Online comparison' '{"prompt": "Compare ASUS Vivobook with online prices."}' 200
send Bundle '{"prompt": "Suggest a laptop and accessories within INR 60,000."}' 200
send 'General question' '{"prompt": "What is an operating system?"}' 200

printf '\n%s request(s) returned an unexpected status.\n' "$failures"
[ "$failures" -eq 0 ]
