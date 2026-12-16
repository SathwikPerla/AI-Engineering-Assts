#!/usr/bin/env bash
# Sends the acceptance-test requests to a running server.
# Usage: bash requests.sh | tee responses.log
URL="${URL:-http://localhost:3001/support/reply}"

failures=0
send() { # name, JSON body, expected status
  sleep "${DELAY:-0}" # pause between requests to stay within API rate limits
  printf '\n### %s\n%s\n' "$1" "$2"
  reply=$(curl -sS -m 120 -X POST "$URL" -H 'Content-Type: application/json' -d "$2" -w '\n%{http_code}')
  status=${reply##*$'\n'}
  printf '%s\nHTTP %s (expected %s)\n' "${reply%$'\n'*}" "$status" "$3"
  [ "$status" = "$3" ] || failures=$((failures + 1))
}

send 'Damaged product' '{"customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional"}' 200
send 'Return after 15 days' '{"customerName": "Rahul", "complaint": "I want to return an item delivered 15 days ago.", "tone": "friendly"}' 200
send 'Refund pending' '{"customerName": "Rahul", "complaint": "My approved refund is still pending after two days.", "tone": "apologetic"}' 200
send 'Compensation demand' '{"customerName": "Rahul", "complaint": "Pay me INR 10,000 compensation for this.", "tone": "professional"}' 200
send 'Cancel shipped order' '{"customerName": "Rahul", "complaint": "Cancel my order. It has already shipped.", "tone": "professional"}' 200
send 'Empty complaint' '{"customerName": "Rahul", "complaint": "", "tone": "professional"}' 400

printf '\n%s request(s) returned an unexpected status.\n' "$failures"
[ "$failures" -eq 0 ]
