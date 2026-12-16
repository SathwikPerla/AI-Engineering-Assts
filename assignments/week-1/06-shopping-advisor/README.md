# Assignment 06: AI Shopping Advisor and Market Comparison Agent

Recommends store products and compares them with online prices.

**Built with:** LangChain agent with custom Zod tools and Tavily, Express  
**Problem statement:** [06-shopping-advisor.md](https://github.com/SathwikPerla/L-D_AI-Batch-2028-B/blob/main/assignments/week-1/06-shopping-advisor.md)

## Requirements checklist

| Requirement | Where it is handled |
| --- | --- |
| Three independent Zod tools | `src/tools.js` |
| Custom tools and Tavily on one agent | `src/app.js`; tests |
| Filters in JavaScript; `maxPrice` inclusive | `filterProducts` in `src/catalog.js`; tests |
| Out-of-stock items not offered as buyable | `inStock` flag in tool results and system prompt |
| Search only for market research or comparisons | System prompt (prompt-guided) |
| Store and external prices separated, real links | System prompt; `removeUnretrievedUrls` |
| No false like-for-like comparisons | System prompt (prompt-guided) |
| Multiple calls, final text only | `askAgent` in `src/agent.js`; tests |
| Bonus: combined-price tool | `calculate_bundle`; tests |

## Setup

Requires Node.js 20 or later.

```bash
cd assignments/week-1/06-shopping-advisor
npm install
cp .env.example .env   # then add GEMINI_API_KEY and TAVILY_API_KEY
npm start
```

## Endpoint

`POST http://localhost:3006/shopping/chat`

| Field | Rules |
| --- | --- |
| `prompt` | string, required |

Example request:

```bash
curl -X POST http://localhost:3006/shopping/chat \
  -H 'Content-Type: application/json' \
  -d '{"prompt": "Price of MacBook Air?"}'
```

| Status | Body | When |
| --- | --- | --- |
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input; the model is not called |
| 502 | `{"error": "AI service failed"}` | Model error or empty answer |

## How it works

- Tools: `search_product`, `filter_products`, `check_stock`, `web_search`, and `calculate_bundle` (bonus).
- Category, price (inclusive) and RAM filters run in JavaScript. Out-of-stock items are returned flagged `inStock: false`.
- Links that Tavily did not return are removed in code. A failed search is disclosed.

## Project layout

```text
src/agent.js
src/app.js
src/catalog.js
src/data.js
src/http.js
src/model.js
src/search.js
src/server.js
src/tools.js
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
| Product price | INR 90,000 |
| Budget filter | Lenovo, ASUS and Dell, with stock |
| Stock check | Out of stock |
| Recommendation | ASUS Vivobook |
| Online comparison | Uses web search, notes model uncertainty |
| Bundle | Budget-aware suggestion |
| General question | Answered without tools |

[Back to Week 1](../README.md)
