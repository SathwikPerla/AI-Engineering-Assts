# AI Engineering Assignments

Weekly assignments for the AI Engineering (GenAI) course. Each week has its own folder, and each assignment in it is a self-contained project.

| Week | Topics | Assignments | Code | Live evidence |
| --- | --- | --- | --- | --- |
| [Week 1](assignments/week-1/README.md) | Gemini SDK, LangChain, Tavily, custom tools, agents | 6 | Complete | [Logs recorded](assignments/week-1/README.md), screenshots pending |

## For evaluators

1. Open the week from the table above.
2. Open an assignment. Its README starts with a requirements checklist that points to the code.
3. Run every test for a week without API keys: `bash scripts/test-week.sh week-1`

## Layout

```text
assignments/
  week-N/
    README.md            week index and submission checklist
    NN-assignment-name/
      README.md          requirements, setup, endpoint, test scenarios
      src/               source code
      test/              automated tests
      evidence/          logs and screenshots from live runs
      requests.sh        sample requests
      package.json
      .env.example
scripts/
  test-week.sh           installs and tests every assignment in a week
  run-live.sh            runs the sample requests with real keys and saves evidence
```
