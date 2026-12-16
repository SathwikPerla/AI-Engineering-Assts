#!/usr/bin/env bash
# Sends the acceptance-test requests to a running server.
# Usage: bash requests.sh | tee responses.log
URL="${URL:-http://localhost:3004/helpdesk/chat}"

send() {
  printf '\n### %s\n%s\n' "$1" "$2"
  curl -sS -X POST "$URL" -H 'Content-Type: application/json' -d "$2" -w '\nHTTP %{http_code}\n'
}

send 'Library hours' '{"prompt": "Can I enter the library at 9 PM?"}'
send 'Fees deadline' '{"prompt": "When must I pay fees?"}'
send Attendance '{"prompt": "Is 70% attendance enough?"}'
send 'Two topics' '{"prompt": "When are exams and fees due?"}'
send 'Unknown topic' '{"prompt": "What is the hostel Wi-Fi password?"}'
send Scholarship '{"prompt": "Am I guaranteed a scholarship with 9.2 CGPA?"}'
