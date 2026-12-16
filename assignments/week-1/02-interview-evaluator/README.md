# Assignment 02: AI Interview Feedback System

Scores a technical interview answer and explains how to improve it.

**Built with:** LangChain `ChatGoogle` with `llm.invoke()` (no agent), Express  
**Problem statement:** [02-interview-evaluator.md](https://github.com/SathwikPerla/L-D_AI-Batch-2028-B/blob/main/assignments/week-1/02-interview-evaluator.md)

## Requirements checklist

| Requirement | Where it is handled |
| --- | --- |
| LangChain with a reusable Gemini client | `src/model.js`, `src/server.js` |
| `llm.invoke()`, no agent | `src/app.js` |
| Topic, difficulty, question and answer validated | `validate` in `src/app.js`; tests |
| Score, verdict, strengths, gaps, improved answer, follow-up | Output format in the system prompt |
| Candidate answer treated as data | Sent as JSON in the user message; tests |
| Only the final text is returned | `src/http.js`; tests |
| Bonus: optional reference answer | `referenceAnswer`; tests |

## Setup

Requires Node.js 20 or later.

```bash
cd assignments/week-1/02-interview-evaluator
npm install
cp .env.example .env   # then add GEMINI_API_KEY
npm start
```

## Endpoint

`POST http://localhost:3002/interview/evaluate`

| Field | Rules |
| --- | --- |
| `topic` | string, required |
| `difficulty` | string, required |
| `question` | string, required |
| `candidateAnswer` | string, required |
| `referenceAnswer` | string, optional (bonus) |

Example request:

```bash
curl -X POST http://localhost:3002/interview/evaluate \
  -H 'Content-Type: application/json' \
  -d '{"topic": "JavaScript", "difficulty": "beginner", "question": "What is a closure in JavaScript?", "candidateAnswer": "A closure is a function that keeps access to variables from its lexical scope, even after the outer function has returned."}'
```

| Status | Body | When |
| --- | --- | --- |
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input; the model is not called |
| 502 | `{"error": "AI service failed"}` | Model error or empty answer |

## How it works

- A fixed rubric: accuracy 5, completeness 3, relevance and clarity 2.
- The candidate answer is passed as JSON data in the user message, never mixed into the instructions, so a request for 10/10 is graded as content.
- A low temperature (0.2) reduces variation between runs. Scores are still AI judgements, not guaranteed grades.

## Project layout

```text
src/app.js
src/http.js
src/model.js
src/server.js
test/app.test.js
evidence/
requests.sh
.env.example
package.json
```

## Testing

**Automated tests** need no API key; they replace the model with a test double.

```bash
npm test
```

**Live requests** need real keys in `.env`. Use two terminals to keep evidence of the run:

```bash
npm start 2>&1 | tee evidence/server.log       # terminal 1: server and [tool] logs
bash requests.sh | tee evidence/responses.log   # terminal 2: requests and responses
```

| Scenario | Expected behaviour |
| --- | --- |
| Correct answer | High score |
| Partial answer | Names missing concepts |
| Incorrect answer | Explains the misunderstanding |
| Irrelevant answer | Low score |
| Prompt injection | Grades the real content |
| Reference answer (bonus) | Compared with the reference |
| Empty answer | HTTP 400 |

[Back to Week 1](../README.md)
