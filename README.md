# AI Engineering Assignments

Week 1 solutions: six Express backends using Gemini, LangChain and Tavily.

| # | Assignment | Concept | Endpoint | Port |
| --- | --- | --- | --- | --- |
| 01 | [AI Customer Support Assistant](01-customer-support/README.md) | Native Gemini SDK (`@google/genai`) | `POST /support/reply` | 3001 |
| 02 | [AI Interview Feedback System](02-interview-evaluator/README.md) | LangChain `ChatGoogle` with `llm.invoke()` (no agent) | `POST /interview/evaluate` | 3002 |
| 03 | [AI Career Research Assistant](03-career-research/README.md) | LangChain `createAgent()` with Tavily Search | `POST /career/analyze` | 3003 |
| 04 | [AI University Helpdesk Agent](04-university-helpdesk/README.md) | LangChain agent with one custom Zod tool | `POST /helpdesk/chat` | 3004 |
| 05 | [AI Smart Expense Assistant](05-expense-assistant/README.md) | LangChain agent with custom Zod tools | `POST /expenses/chat` | 3005 |
| 06 | [AI Shopping Advisor and Market Comparison Agent](06-shopping-advisor/README.md) | LangChain agent with custom Zod tools and Tavily | `POST /shopping/chat` | 3006 |

## Quick start

Each folder is a self-contained project with its own dependencies.

```bash
cd 01-customer-support
npm install
cp .env.example .env   # add your keys
npm test               # works without keys
npm start
```

You need a Gemini API key for all six, and a Tavily API key for assignments 03 and 06.

## Conventions

- Request fields are validated before any model call (HTTP 400).
- Model failures and empty answers return HTTP 502.
- Success returns HTTP 200 with a single non-empty `response` string.
- Agents return only the final answer; tool calls are logged on the server.
- Secrets stay in `.env`, which Git ignores.

## Verification status

The automated tests cover validation, error handling, business logic and agent-to-tool wiring using test doubles. They do not measure the quality of real Gemini or Tavily answers. Live responses, screenshots and terminal logs from real runs are not yet included.

## Source

Problem statements come from the [course repository](https://github.com/SathwikPerla/L-D_AI-Batch-2028-B/tree/main/assignments/week-1).
