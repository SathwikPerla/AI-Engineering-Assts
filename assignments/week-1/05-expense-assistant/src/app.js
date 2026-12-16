import { createAgent } from "langchain";
import { askAgent } from "./agent.js";
import { monthlyBudget, starterExpenses } from "./data.js";
import { createJsonApp, requireString, ValidationError } from "./http.js";
import { createTools } from "./tools.js";

const SYSTEM_PROMPT = `You are a personal expense assistant. All amounts are in INR, for one month.

- Get every figure from the tools. Never calculate or guess amounts yourself.
  Do not add or combine figures, even in suggestions. Quote only numbers a tool returned.
- Call several tools when a question has several parts.
- If a category has no records, say so.
- Base saving suggestions on the breakdown, and label them as suggestions.
- You can only add an expense if the add_expense tool is available. If it is not, explain
  that the request must include "allowWrite": true, and do not claim anything was saved.`;

function validate(body) {
  const prompt = requireString(body, "prompt");
  const { allowWrite = false } = body;
  if (typeof allowWrite !== "boolean") throw new ValidationError("allowWrite must be true or false");
  return { prompt, allowWrite };
}

export function createApp({ llm, expenses = structuredClone(starterExpenses), budget = monthlyBudget }) {
  return createJsonApp("/expenses/chat", validate, ({ prompt, allowWrite }) => {
    // Built per request so the write tool exists only when this request authorised it.
    const agent = createAgent({
      model: llm,
      tools: createTools(expenses, budget, allowWrite),
      systemPrompt: SYSTEM_PROMPT,
    });
    return askAgent(agent, prompt);
  });
}
