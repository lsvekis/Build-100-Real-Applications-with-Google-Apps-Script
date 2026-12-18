/**
 * Project 08 — Personal Expense and Budget Tracker
 * Categorizes this month's expenses (typed category first, then keyword rules),
 * totals them per category, compares the totals with the budgets and lists
 * expenses that still need a category. Expenses and Budgets are never changed.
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const expenses = readTable_(ss, BUDGET_CONFIG.expensesSheet);
  const budgets = readTable_(ss, BUDGET_CONFIG.budgetsSheet);
  const tz = ss.getSpreadsheetTimeZone();
  const month = Utilities.formatDate(new Date(), tz, "yyyy-MM");

  const result = summarizeSpending(expenses, budgets, month, tz);
  writeTable_(ss, BUDGET_CONFIG.reportSheet, [["Category", "Budget", "Spent", "Remaining", "% Used", "Status"]].concat(result.rows));
  writeTable_(ss, BUDGET_CONFIG.reviewSheet, [["Date", "Description", "Amount"]].concat(result.uncategorized));

  console.log(month + " " + JSON.stringify(result.stats));
}

/**
 * Pure calculation. expenses and budgets include their header rows; month is "yyyy-MM".
 * Returns { rows, uncategorized, stats }.
 */
function summarizeSpending(expenses, budgets, month, tz) {
  const budgetFor = new Map();
  for (const [category, amount] of budgets.slice(1)) {
    const name = String(category).trim();
    if (!name) continue;
    if (budgetFor.has(name)) {
      throw new Error("Duplicate category in Budgets: " + name);
    }
    budgetFor.set(name, Number(amount) || 0);
  }

  const spent = new Map();
  const uncategorized = [];
  const stats = { expenses: 0, otherMonths: 0, invalid: 0, uncategorized: 0, overBudget: 0 };

  for (const [date, description, amount, typed] of expenses.slice(1)) {
    if (!description && amount === "") continue;
    if (!(date instanceof Date) || typeof amount !== "number" || amount <= 0) {
      stats.invalid++;
      continue;
    }
    if (Utilities.formatDate(date, tz, "yyyy-MM") !== month) {
      stats.otherMonths++;
      continue;
    }
    const category = categorize(description, typed, CATEGORY_RULES);
    stats.expenses++;
    spent.set(category, round2_((spent.get(category) || 0) + amount));
    if (category === "Uncategorized") {
      stats.uncategorized++;
      uncategorized.push([date, description, amount]);
    }
  }

  // Budgeted categories first, then categories without a budget, Uncategorized last.
  const order = Array.from(budgetFor.keys());
  spent.forEach((value, category) => {
    if (!budgetFor.has(category) && category !== "Uncategorized") order.push(category);
  });
  if (spent.has("Uncategorized")) order.push("Uncategorized");

  const rows = order.map(category => {
    const total = spent.get(category) || 0;
    if (!budgetFor.has(category)) {
      return [category, "", total, "", "", category === "Uncategorized" ? "Review" : "No budget"];
    }
    const budget = budgetFor.get(category);
    const status = budgetStatus(total, budget, BUDGET_CONFIG.nearLimit);
    if (status === "Over") stats.overBudget++;
    return [category, budget, total, round2_(budget - total), percent_(total, budget), status];
  });

  const totalBudget = round2_(Array.from(budgetFor.values()).reduce((a, b) => a + b, 0));
  const totalSpent = round2_(Array.from(spent.values()).reduce((a, b) => a + b, 0));
  rows.push(["Total", totalBudget, totalSpent, round2_(totalBudget - totalSpent), percent_(totalSpent, totalBudget), ""]);

  return { rows, uncategorized, stats };
}

/** Typed category wins; otherwise the first rule with a keyword in the description. */
function categorize(description, typed, rules) {
  const given = String(typed || "").trim();
  if (given) return given;
  const text = String(description).toLowerCase();
  const match = Object.keys(rules).find(category => rules[category].some(word => text.includes(word)));
  return match || "Uncategorized";
}

function budgetStatus(spent, budget, nearLimit) {
  if (spent > budget) return "Over";
  if (spent >= budget * nearLimit) return "Near limit";
  return "Under";
}

function percent_(part, whole) {
  return whole > 0 ? Math.round(part / whole * 1000) / 10 : "";
}

function round2_(n) {
  return Math.round(n * 100) / 100;
}

function readTable_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error(name + " sheet not found.");
  }
  return sheet.getDataRange().getValues();
}

function writeTable_(ss, name, table) {
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  sheet.clearContents();
  sheet.getRange(1, 1, table.length, table[0].length).setValues(table);
  sheet.getRange(1, 1, 1, table[0].length).setFontWeight("bold");
}
