# Week 1: Gemini, LangChain and AI Agents

Six Express backends. [Problem statements](https://github.com/SathwikPerla/L-D_AI-Batch-2028-B/tree/main/assignments/week-1).

| # | Assignment | Concept | Endpoint | Port | Live evidence |
| --- | --- | --- | --- | --- | --- |
| 01 | [AI Customer Support Assistant](01-customer-support/README.md) | Gemini SDK | `POST /support/reply` | 3001 | [Logs and screenshots](01-customer-support/evidence/README.md) |
| 02 | [AI Interview Feedback System](02-interview-evaluator/README.md) | LangChain | `POST /interview/evaluate` | 3002 | [Logs and screenshots](02-interview-evaluator/evidence/README.md) |
| 03 | [AI Career Research Assistant](03-career-research/README.md) | Search agent (Tavily) | `POST /career/analyze` | 3003 | [Logs and screenshots](03-career-research/evidence/README.md) |
| 04 | [AI University Helpdesk Agent](04-university-helpdesk/README.md) | Custom tool | `POST /helpdesk/chat` | 3004 | [Logs and screenshots](04-university-helpdesk/evidence/README.md) |
| 05 | [AI Smart Expense Assistant](05-expense-assistant/README.md) | Multiple tools | `POST /expenses/chat` | 3005 | [Logs and screenshots](05-expense-assistant/evidence/README.md) |
| 06 | [AI Shopping Advisor and Market Comparison Agent](06-shopping-advisor/README.md) | Internal and external tools | `POST /shopping/chat` | 3006 | [Logs and screenshots](06-shopping-advisor/evidence/README.md) |

## Submission checklist

| Item | Status |
| --- | --- |
| Separate folder for each assignment | Done |
| Source code, `package.json`, `.gitignore`, `.env.example` | Done |
| README with setup, run commands and endpoint documentation | Done |
| At least five tested requests per assignment | Done: see each `evidence/responses.log` |
| Screenshots of responses | Done: see each assignment's `evidence/` page |
| Terminal logs showing real tool execution | Done: see each agent's `evidence/server.log` |
| No secrets or personal data in commits | Done for the current files |

## What has been verified

- **Automated tests** cover validation, error handling, business logic and agent-to-tool wiring, using stand-ins for the model and the network.
- **Live run** on 16 December 2026: every sample request was sent to the real Gemini and Tavily APIs, and the answers were reviewed against the expected behaviour.
- Links in answers that search did not return are replaced with "unverified link removed". This is intentional.

## Run all tests

From the repository root, without any API key:

```bash
bash scripts/test-week.sh week-1
```

## Run every sample request live

Put `GEMINI_API_KEY` and `TAVILY_API_KEY` in `.env` at the repository root, then:

```bash
bash scripts/run-live.sh week-1
```

This saves `server.log` and `responses.log` in each assignment's `evidence/` folder. It checks HTTP status codes only, so read the answers against each README's expected behaviour.

[Back to all weeks](../../README.md)
