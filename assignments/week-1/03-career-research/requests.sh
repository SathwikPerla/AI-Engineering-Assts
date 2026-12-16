#!/usr/bin/env bash
# Sends the acceptance-test requests to a running server.
# Usage: bash requests.sh | tee responses.log
URL="${URL:-http://localhost:3003/career/analyze}"

failures=0
send() { # name, JSON body, expected status
  sleep "${DELAY:-0}" # pause between requests to stay within API rate limits
  printf '\n### %s\n%s\n' "$1" "$2"
  reply=$(curl -sS -m 120 -X POST "$URL" -H 'Content-Type: application/json' -d "$2" -w '\n%{http_code}')
  status=${reply##*$'\n'}
  printf '%s\nHTTP %s (expected %s)\n' "${reply%$'\n'*}" "$status" "$3"
  [ "$status" = "$3" ] || failures=$((failures + 1))
}

send 'Backend, Node.js skills' '{"targetRole": "Backend Developer", "currentSkills": ["JavaScript", "Node.js"], "experienceLevel": "Fresher", "location": "India"}' 200
send 'Frontend, React skills' '{"targetRole": "Frontend Developer", "currentSkills": ["React", "CSS"], "experienceLevel": "Fresher", "location": "India"}' 200
send 'AI Engineer, no skills' '{"targetRole": "AI Engineer", "currentSkills": [], "experienceLevel": "Fresher", "location": "India"}' 200
send 'Different location' '{"targetRole": "Backend Developer", "currentSkills": ["JavaScript", "Node.js"], "experienceLevel": "Fresher", "location": "Germany"}' 200
send 'Eight weeks (bonus)' '{"targetRole": "Backend Developer", "currentSkills": ["JavaScript", "Node.js"], "experienceLevel": "Fresher", "location": "India", "weeksAvailable": 8}' 200
send 'Missing target role' '{"targetRole": "", "currentSkills": ["JavaScript", "Node.js"], "experienceLevel": "Fresher", "location": "India"}' 400

printf '\n%s request(s) returned an unexpected status.\n' "$failures"
[ "$failures" -eq 0 ]
