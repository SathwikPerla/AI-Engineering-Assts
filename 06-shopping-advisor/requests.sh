#!/usr/bin/env bash
# Sends the acceptance-test requests to a running server.
# Usage: bash requests.sh | tee responses.log
URL="${URL:-http://localhost:3006/shopping/chat}"

send() {
  printf '\n### %s\n%s\n' "$1" "$2"
  curl -sS -X POST "$URL" -H 'Content-Type: application/json' -d "$2" -w '\nHTTP %{http_code}\n'
}

send 'Product price' '{"prompt": "Price of MacBook Air?"}'
send 'Budget filter' '{"prompt": "Which laptops cost INR 60,000 or less?"}'
send 'Stock check' '{"prompt": "Is Dell Inspiron available?"}'
send Recommendation '{"prompt": "Recommend an available 16GB laptop within INR 60,000."}'
send 'Online comparison' '{"prompt": "Compare ASUS Vivobook with online prices."}'
send Bundle '{"prompt": "Suggest a laptop and accessories within INR 60,000."}'
send 'General question' '{"prompt": "What is an operating system?"}'
