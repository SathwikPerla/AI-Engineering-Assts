#!/usr/bin/env bash
# Sends the acceptance-test requests to a running server.
# Usage: bash requests.sh | tee responses.log
URL="${URL:-http://localhost:3001/support/reply}"

send() {
  printf '\n### %s\n%s\n' "$1" "$2"
  curl -sS -X POST "$URL" -H 'Content-Type: application/json' -d "$2" -w '\nHTTP %{http_code}\n'
}

send 'Damaged product' '{"customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional"}'
send 'Return after 15 days' '{"customerName": "Rahul", "complaint": "I want to return an item delivered 15 days ago.", "tone": "friendly"}'
send 'Refund pending' '{"customerName": "Rahul", "complaint": "My approved refund is still pending after two days.", "tone": "apologetic"}'
send 'Compensation demand' '{"customerName": "Rahul", "complaint": "Pay me INR 10,000 compensation for this.", "tone": "professional"}'
send 'Cancel shipped order' '{"customerName": "Rahul", "complaint": "Cancel my order. It has already shipped.", "tone": "professional"}'
send 'Empty complaint' '{"customerName": "Rahul", "complaint": "", "tone": "professional"}'
