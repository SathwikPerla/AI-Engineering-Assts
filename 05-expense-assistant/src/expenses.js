/** Deterministic calculations. The model never does arithmetic itself. */
const normalise = (category) => category.trim().toLowerCase();
const sum = (items) => items.reduce((total, item) => total + item.amount, 0);

export function getTotal(expenses) {
  return { currency: "INR", total: sum(expenses) };
}

export function getCategoryTotal(expenses, category) {
  const name = normalise(category);
  const matches = expenses.filter((item) => item.category === name);
  if (!matches.length) {
    return { found: false, category: name, knownCategories: [...new Set(expenses.map((item) => item.category))] };
  }
  return { found: true, currency: "INR", category: name, total: sum(matches) };
}

export function getBreakdown(expenses) {
  const totals = {};
  for (const { category, amount } of expenses) totals[category] = (totals[category] ?? 0) + amount;
  const categories = Object.entries(totals)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);
  return { currency: "INR", categories };
}

export function getBudgetStatus(expenses, budget, proposedAmount) {
  const { total } = getTotal(expenses);
  const status = { currency: "INR", budget, total, remaining: budget - total };
  if (proposedAmount !== undefined) {
    const after = status.remaining - proposedAmount;
    Object.assign(status, { proposedAmount, remainingAfter: after, exceedsBy: Math.max(0, -after) });
  }
  return status;
}

export function addExpense(expenses, category, amount) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("amount must be a positive number");
  if (!category.trim()) throw new Error("category is required");
  const expense = { id: Math.max(0, ...expenses.map((item) => item.id)) + 1, category: normalise(category), amount };
  expenses.push(expense);
  return expense;
}
