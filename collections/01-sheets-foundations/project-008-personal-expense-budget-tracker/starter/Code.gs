/**
 * Project 08 — Personal Expense and Budget Tracker (starter)
 * Follow the Build tab. Each TODO matches one build step.
 *
 * @OnlyCurrentDoc
 */
const BUDGET_CONFIG = {
  expensesSheet: "Expenses",
  budgetsSheet: "Budgets",
  reportSheet: "Budget Report",
  reviewSheet: "Uncategorized",
  nearLimit: 0.9 // "Near limit" from 90% of the budget
};

// Category → keywords looked for in the description (lower case).
const CATEGORY_RULES = {
  Groceries: ["grocery", "supermarket", "market"],
  Dining: ["cafe", "restaurant", "pizza"],
  Transport: ["uber", "bus", "fuel", "gas"],
  Utilities: ["hydro", "internet", "phone"]
};

function buildBudgetReport() {
  // TODO Step 2: read Expenses and Budgets and work out the current month ("yyyy-MM").
  // TODO Step 5: write the Budget Report and Uncategorized sheets.
}

function summarizeSpending(expenses, budgets, month, tz) {
  // TODO Step 3: skip invalid rows and other months; total this month's spending per category.
  // TODO Step 4: compare each total with its budget and add a Total row.
  return { rows: [], uncategorized: [], stats: {} };
}

function categorize(description, typed, rules) {
  // TODO Step 3: return the typed category, else the first rule whose keyword is in the description, else "Uncategorized".
}

function budgetStatus(spent, budget, nearLimit) {
  // TODO Step 4: "Over" above the budget, "Near limit" from nearLimit × budget, else "Under".
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
}
