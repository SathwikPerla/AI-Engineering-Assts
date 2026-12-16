# Assignment 01: AI Customer Support Assistant

Drafts empathetic support replies grounded in company policy.

**Built with:** Native Gemini SDK (`@google/genai`), Express  
**Problem statement:** [01-customer-support.md](https://github.com/SathwikPerla/L-D_AI-Batch-2028-B/blob/main/assignments/week-1/01-customer-support.md)

## Requirements checklist

| Requirement | Where it is handled |
| --- | --- |
| Native Gemini SDK and a reusable client | `src/server.js` |
| Company policies given as context | `POLICIES` in `src/app.js` |
| Professional, friendly and apologetic tones | `TONES` in `src/app.js` |
| All fields validated, including tone | `validate` in `src/app.js`; tests |
| No invented policies, approvals or compensation | Rules in the system instruction (prompt-guided) |
| Only the generated text is returned | `src/http.js`; tests |

## Setup

Requires Node.js 20 or later.

```bash
cd assignments/week-1/01-customer-support
npm install
cp .env.example .env   # then add GEMINI_API_KEY
npm start
```

## Endpoint

`POST http://localhost:3001/support/reply`

| Field | Rules |
| --- | --- |
| `customerName` | string, required, max 100 characters |
| `complaint` | string, required |
| `tone` | `professional`, `friendly` or `apologetic` |

Example request:

```bash
curl -X POST http://localhost:3001/support/reply \
  -H 'Content-Type: application/json' \
  -d '{"customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional"}'
```

| Status | Body | When |
| --- | --- | --- |
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input; the model is not called |
| 502 | `{"error": "AI service failed"}` | Model error or empty answer |

## How it works

- One `GoogleGenAI` client is created at start-up and reused, with a 30 second timeout.
- Policies are sent as the system instruction. Customer text is sent separately, JSON-encoded and marked as untrusted data.
- The model is told not to invent approvals or compensation, or to claim an action has been taken.

## Project layout

```text
src/app.js
src/http.js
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
| Damaged product | Replacement after verification |
| Return after 15 days | Explains the seven-day return policy |
| Refund pending | Five to seven business days |
| Compensation demand | No unauthorised promise |
| Cancel shipped order | Cancellation only before shipment |
| Empty complaint | HTTP 400 |

[Back to Week 1](../README.md)
