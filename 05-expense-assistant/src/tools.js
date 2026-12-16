import { tool } from "langchain";
import { z } from "zod";
import { logTool } from "./agent.js";
import { addExpense, getBreakdown, getBudgetStatus, getCategoryTotal, getTotal } from "./expenses.js";

const noArguments = z.object({});

/**
 * @param expenses in-memory list
 * @param budget monthly budget in INR
 * @param allowWrite true only when the client explicitly authorised a change
 */
export function createTools(expenses, budget, allowWrite = false) {
  const tools = [
    tool(async () => logTool("get_total_expenses", {}, getTotal(expenses)), {
      name: "get_total_expenses",
      description: "Total spending for the month.",
      schema: noArguments,
    }),
    tool(
      async ({ category }) => logTool("get_category_expenses", { category }, getCategoryTotal(expenses, category)),
      {
        name: "get_category_expenses",
        description: "Spending in one category.",
        schema: z.object({ category: z.string().min(1).describe("Category name, for example food") }),
      },
    ),
    tool(async () => logTool("get_expense_breakdown", {}, getBreakdown(expenses)), {
      name: "get_expense_breakdown",
      description: "Spending grouped by category, highest first. Use for comparisons and saving advice.",
      schema: noArguments,
    }),
    tool(
      async ({ proposedAmount }) =>
        logTool("get_budget_status", { proposedAmount }, getBudgetStatus(expenses, budget, proposedAmount)),
      {
        name: "get_budget_status",
        description:
          "Budget, total spent and remaining balance. Pass proposedAmount to check whether a further purchase fits.",
        schema: z.object({ proposedAmount: z.number().positive().optional().describe("Planned purchase in INR") }),
      },
    ),
  ];

  if (allowWrite) {
    let used = false; // one authorisation allows one new expense
    tools.push(
      tool(
        async ({ category, amount }) => {
          if (used) return logTool("add_expense", { category, amount }, { error: "Only one expense per request" });
          const expense = addExpense(expenses, category, amount);
          used = true;
          return logTool("add_expense", { category, amount }, { added: expense, note: "Resets when the server restarts" });
        },
        {
          name: "add_expense",
          description: "Record one new expense. Only when the user asks to add it.",
          schema: z.object({ category: z.string().min(1), amount: z.number().positive() }),
        },
      ),
    );
  }
  return tools;
}
