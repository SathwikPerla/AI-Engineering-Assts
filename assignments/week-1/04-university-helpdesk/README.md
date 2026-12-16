# Assignment 04: AI University Helpdesk Agent

Answers student questions from internal university data.

**Built with:** LangChain agent with one custom Zod tool, Express  
**Problem statement:** [04-university-helpdesk.md](https://github.com/SathwikPerla/L-D_AI-Batch-2028-B/blob/main/assignments/week-1/04-university-helpdesk.md)

## Requirements checklist

| Requirement | Where it is handled |
| --- | --- |
| One custom tool with name, description and Zod schema | `src/tools.js` |
| Agent selects the tool itself | `src/app.js`; tests |
| Paraphrases and multiple topics | Tool description and system prompt; two-topic test |
| Missing information is not invented | `findInformation` returns `found: false`; tests |
| Tool executions logged | `logTool` in `src/agent.js` |
| No Tavily; facts come from the tool | `src/data.js`, `src/tools.js` |

## Setup

Requires Node.js 20 or later.

```bash
cd assignments/week-1/04-university-helpdesk
npm install
cp .env.example .env   # then add GEMINI_API_KEY
npm start
```

## Endpoint

`POST http://localhost:3004/helpdesk/chat`

| Field | Rules |
| --- | --- |
| `prompt` | string, required |

Example request:

```bash
curl -X POST http://localhost:3004/helpdesk/chat \
  -H 'Content-Type: application/json' \
  -d '{"prompt": "Can I enter the library at 9 PM?"}'
```

| Status | Body | When |
| --- | --- | --- |
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input; the model is not called |
| 502 | `{"error": "AI service failed"}` | Model error or empty answer |

## How it works

- `get_university_information` is the only source of university facts. The policies are not pasted into the system prompt.
- An unknown topic returns `found: false` with the list of known topics.
- Every tool execution is logged as `[tool] ...`.

## Project layout

```text
src/agent.js
src/app.js
src/data.js
src/http.js
src/model.js
src/server.js
src/tools.js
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
| Library hours | Yes, open until 10 PM |
| Fees deadline | December 5 |
| Attendance | Below the required 75% |
| Two topics | Both retrieved |
| Unknown topic | Information unavailable |
| Scholarship | Eligible to apply, not guaranteed |

[Back to Week 1](../README.md)
