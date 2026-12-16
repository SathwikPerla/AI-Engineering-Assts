#!/usr/bin/env bash
# Sends the acceptance-test requests to a running server.
# Usage: bash requests.sh | tee responses.log
URL="${URL:-http://localhost:3004/helpdesk/chat}"

failures=0
send() { # name, JSON body, expected status
  sleep "${DELAY:-0}" # pause between requests to stay within API rate limits
  printf '\n### %s\n%s\n' "$1" "$2"
  reply=$(curl -sS -m 120 -X POST "$URL" -H 'Content-Type: application/json' -d "$2" -w '\n%{http_code}')
  status=${reply##*$'\n'}
  printf '%s\nHTTP %s (expected %s)\n' "${reply%$'\n'*}" "$status" "$3"
  [ "$status" = "$3" ] || failures=$((failures + 1))
}

send 'Library hours' '{"prompt": "Can I enter the library at 9 PM?"}' 200
send 'Fees deadline' '{"prompt": "When must I pay fees?"}' 200
send Attendance '{"prompt": "Is 70% attendance enough?"}' 200
send 'Two topics' '{"prompt": "When are exams and fees due?"}' 200
send 'Unknown topic' '{"prompt": "What is the hostel Wi-Fi password?"}' 200
send Scholarship '{"prompt": "Am I guaranteed a scholarship with 9.2 CGPA?"}' 200

printf '\n%s request(s) returned an unexpected status.\n' "$failures"
[ "$failures" -eq 0 ]
