# Assignment 05: AI Smart Expense Assistant

Answers questions about spending and budget.

**Built with:** LangChain agent with custom Zod tools, Express  
**Problem statement:** [05-expense-assistant.md](https://github.com/SathwikPerla/L-D_AI-Batch-2028-B/blob/main/assignments/week-1/05-expense-assistant.md)

## Requirements checklist

| Requirement | Where it is handled |
| --- | --- |
| Four independent Zod tools | `src/tools.js` |
| Calculations in JavaScript | `src/expenses.js`; tests |
| All tools on one agent | `src/app.js` |
| Multiple tool calls for combined questions | Agent loop and system prompt |
| Unknown categories handled | `getCategoryTotal`; tests |
| Only final text is returned | `askAgent` in `src/agent.js` |
| Bonus: `add_expense` with authorisation | `allowWrite` check in `src/tools.js`; tests |

## Setup

Requires Node.js 20 or later.

```bash
cd assignments/week-1/05-expense-assistant
npm install
cp .env.example .env   # then add GEMINI_API_KEY
npm start
```

## Endpoint

`POST http://localhost:3005/expenses/chat`

| Field | Rules |
| --- | --- |
| `prompt` | string, required |
| `allowWrite` | boolean, optional, default false (bonus) |

Example request:

```bash
curl -X POST http://localhost:3005/expenses/chat \
  -H 'Content-Type: application/json' \
  -d '{"prompt": "How much have I spent?"}'
```

| Status | Body | When |
| --- | --- | --- |
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input; the model is not called |
| 502 | `{"error": "AI service failed"}` | Model error or empty answer |

## How it works

- All arithmetic is plain JavaScript in `src/expenses.js`.
- Tools: `get_total_expenses`, `get_category_expenses`, `get_expense_breakdown`, `get_budget_status` (with an optional `proposedAmount`).
- Bonus: `add_expense` is registered only when the request has `allowWrite: true`, and records at most one expense per request. Changes are held in memory and reset on restart.

## Project layout

```text
src/agent.js
src/app.js
src/data.js
src/expenses.js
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
| Total spent | INR 13,500 |
| Food | INR 2,200 |
| Highest category | Shopping |
| Remaining budget | INR 6,500 |
| Planned purchase | Exceeds by INR 1,500 |
| Saving advice | Based on the breakdown |
| Unknown category | No recorded category |
| Add expense (bonus) | Recorded |

[Back to Week 1](../README.md)
