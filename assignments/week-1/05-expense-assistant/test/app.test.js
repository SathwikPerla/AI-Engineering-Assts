import assert from "node:assert/strict";
import { test } from "node:test";
import { AIMessage } from "@langchain/core/messages";
import { fakeModel } from "langchain";
import { createApp } from "../src/app.js";
import { monthlyBudget, starterExpenses } from "../src/data.js";
import { getBreakdown, getBudgetStatus, getCategoryTotal, getTotal } from "../src/expenses.js";
import { createTools } from "../src/tools.js";
import { post } from "./helpers.js";

test("matches the assignment reference values", () => {
  assert.equal(getTotal(starterExpenses).total, 13500);
  assert.equal(getCategoryTotal(starterExpenses, " Food ").total, 2200);
  assert.deepEqual(getBreakdown(starterExpenses).categories[0], { category: "shopping", total: 5500 });
  assert.equal(getBudgetStatus(starterExpenses, monthlyBudget).remaining, 6500);
  assert.equal(getBudgetStatus(starterExpenses, monthlyBudget, 8000).exceedsBy, 1500);
  assert.equal(getCategoryTotal(starterExpenses, "rent").found, false);
});

test("add_expense exists only with authorisation", () => {
  const names = (allow) => createTools([], 100, allow).map((t) => t.name);
  assert.equal(names(false).includes("add_expense"), false);
  assert.equal(names(true).includes("add_expense"), true);
});

const addingModel = () =>
  fakeModel()
    .respondWithTools([{ name: "add_expense", args: { category: "food", amount: 100 }, id: "1" }])
    .respond(new AIMessage("Done"));

test("writes only when the request allows it", async () => {
  for (const [allowWrite, expected] of [[false, 10], [true, 11]]) {
    const expenses = structuredClone(starterExpenses);
    await post(createApp({ llm: addingModel(), expenses }), "/expenses/chat", { prompt: "Add 100 food", allowWrite });
    assert.equal(expenses.length, expected);
  }
});

test("rejects invalid input", async () => {
  const app = createApp({ llm: fakeModel() });
  for (const body of [{}, { prompt: "" }, { prompt: "x", allowWrite: "yes" }]) {
    assert.equal((await post(app, "/expenses/chat", body)).status, 400);
  }
});
