#!/usr/bin/env bash
# Sends the acceptance-test requests to a running server.
# Usage: bash requests.sh | tee responses.log
URL="${URL:-http://localhost:3003/career/analyze}"

send() {
  printf '\n### %s\n%s\n' "$1" "$2"
  curl -sS -X POST "$URL" -H 'Content-Type: application/json' -d "$2" -w '\nHTTP %{http_code}\n'
}

send 'Backend, Node.js skills' '{"targetRole": "Backend Developer", "currentSkills": ["JavaScript", "Node.js"], "experienceLevel": "Fresher", "location": "India"}'
send 'Frontend, React skills' '{"targetRole": "Frontend Developer", "currentSkills": ["React", "CSS"], "experienceLevel": "Fresher", "location": "India"}'
send 'AI Engineer, no skills' '{"targetRole": "AI Engineer", "currentSkills": [], "experienceLevel": "Fresher", "location": "India"}'
send 'Different location' '{"targetRole": "Backend Developer", "currentSkills": ["JavaScript", "Node.js"], "experienceLevel": "Fresher", "location": "Germany"}'
send 'Eight weeks (bonus)' '{"targetRole": "Backend Developer", "currentSkills": ["JavaScript", "Node.js"], "experienceLevel": "Fresher", "location": "India", "weeksAvailable": 8}'
send 'Missing target role' '{"targetRole": "", "currentSkills": ["JavaScript", "Node.js"], "experienceLevel": "Fresher", "location": "India"}'
