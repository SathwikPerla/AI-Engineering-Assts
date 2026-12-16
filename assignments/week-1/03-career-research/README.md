# Assignment 03: AI Career Research Assistant

Researches current job requirements and builds a learning roadmap.

**Built with:** LangChain `createAgent()` with Tavily Search, Express  
**Problem statement:** [03-career-research.md](https://github.com/SathwikPerla/L-D_AI-Batch-2028-B/blob/main/assignments/week-1/03-career-research.md)

## Requirements checklist

| Requirement | Where it is handled |
| --- | --- |
| `createAgent()` with Tavily Search | `src/app.js`, `src/search.js` |
| Fields validated; `currentSkills` may be empty | `validate` in `src/app.js`; tests |
| Research before market claims | System prompt; a notice is added in code if nothing was retrieved |
| Compares with the student's skills and location | System prompt and profile input |
| No fabricated links | `removeUnretrievedUrls` in `src/search.js`; tests |
| No fabricated vacancies or statistics | System prompt (prompt-guided) |
| Search failure disclosed | `src/app.js`; tests |
| Only the final agent text is returned | `askAgent` in `src/agent.js` |
| Bonus: `weeksAvailable` | `validate` in `src/app.js` |

## Setup

Requires Node.js 20 or later.

```bash
cd assignments/week-1/03-career-research
npm install
cp .env.example .env   # then add GEMINI_API_KEY and TAVILY_API_KEY
npm start
```

## Endpoint

`POST http://localhost:3003/career/analyze`

| Field | Rules |
| --- | --- |
| `targetRole` | string, required |
| `experienceLevel` | string, required |
| `location` | string, required |
| `currentSkills` | array of strings, required, may be empty |
| `weeksAvailable` | integer 1 to 52, optional, default 4 (bonus) |

Example request:

```bash
curl -X POST http://localhost:3003/career/analyze \
  -H 'Content-Type: application/json' \
  -d '{"targetRole": "Backend Developer", "currentSkills": ["JavaScript", "Node.js"], "experienceLevel": "Fresher", "location": "India"}'
```

| Status | Body | When |
| --- | --- | --- |
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input; the model is not called |
| 502 | `{"error": "AI service failed"}` | Model error or empty answer |

## How it works

- Tavily is wrapped in a `web_search` tool, so a search failure reaches the model as data.
- Links that Tavily did not return are replaced with `[unverified link removed]`. This is done in code, not by the prompt.
- If no search result was retrieved, the response starts with a note saying it is not verified.

## Project layout

```text
src/agent.js
src/app.js
src/http.js
src/model.js
src/search.js
src/server.js
test/app.test.js
test/search.test.js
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
| Backend, Node.js skills | Backend roadmap with sources |
| Frontend, React skills | Frontend roadmap |
| AI Engineer, no skills | Beginner-friendly plan |
| Different location | Location-specific research |
| Eight weeks (bonus) | Eight-week roadmap |
| Missing target role | HTTP 400 |

To test a search failure, set an invalid `TAVILY_API_KEY` and restart. The response should carry the unverified notice.

[Back to Week 1](../README.md)
