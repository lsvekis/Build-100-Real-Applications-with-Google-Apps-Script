# Project 08 — Personal Expense and Budget Tracker

Categorize this month's expenses with keyword rules, total them per category, compare each total with its budget (Under, Near limit, Over) and list the expenses that still need a category.

## Architecture

- **Read and pick the month** — The month is formatted in the spreadsheet's time zone. (input: Expenses, Budgets, today; output: Two tables and "2026-03")
- **Filter rows** — Bad dates and amounts, and other months, are counted and skipped. (input: Expense rows; output: This month's valid expenses)
- **Categorize** — Typed category first, then keyword rules. (input: Description + typed category; output: Groceries, Dining, … or Uncategorized)
- **Compare with budgets** — Over, Near limit or Under. (input: Totals per category + budgets; output: Remaining, % used, status)
- **Report and review list** — Two tables, both rebuilt each run. (input: Rows, uncategorized; output: Budget Report and Uncategorized)

## Code walkthrough

### 1. Which month is this? (Code.gs lines 29–30)

```javascript
  const tz = ss.getSpreadsheetTimeZone();
  const month = Utilities.formatDate(new Date(), tz, "yyyy-MM");
```

new Date() is the current moment (in the simulator, Monday 16 March 2026, 09:00 in Toronto). Utilities.formatDate formats it in the spreadsheet's time zone with the pattern yyyy-MM, giving "2026-03". Every expense date is formatted the same way and compared with this string, so year and month are both checked and the time zone decides which side of midnight an expense falls on.

- **Why:** Comparing formatted strings is simpler and safer than comparing getMonth() and getFullYear() separately.
- **Input:** new Date() → 16 March 2026 09:00
- **Output:** "2026-03"
- **Watch out:** Using the script's time zone when the spreadsheet's differs can move late-night expenses into the wrong day or month.
- **Modify it:** Read the month from a Settings cell instead, so past months can be reported (Project 09 does this).

### 2. Skip invalid rows and other months (Code.gs lines 60–65)

```javascript
    if (!(date instanceof Date) || typeof amount !== "number" || amount <= 0) {
      stats.invalid++;
      continue;
    }
    if (Utilities.formatDate(date, tz, "yyyy-MM") !== month) {
      stats.otherMonths++;
```

A row is invalid if its date is not a real Date (text that looks like a date is still text) or its amount is not a positive number, such as "n/a". Valid rows from another month, such as the February grocery run, are counted separately. Both counts appear in the log, so nothing is dropped silently.

- **Why:** The two counts answer different questions: invalid means fix the data; other months means expected history.
- **Input:** ["2026-02-27", "Grocery run (February)", 70, ""]
- **Output:** otherMonths 1
- **Watch out:** A date typed with an apostrophe is text, so the expense is counted as invalid (investigation 1).
- **Modify it:** Allow refunds: accept negative amounts when the description contains "refund".

### 3. Categorize with keyword rules (Code.gs lines 103–108)

```javascript
function categorize(description, typed, rules) {
  const given = String(typed || "").trim();
  if (given) return given;
  const text = String(description).toLowerCase();
  const match = Object.keys(rules).find(category => rules[category].some(word => text.includes(word)));
  return match || "Uncategorized";
```

If the Category cell has a value, it wins: City Hydro is Utilities because it was typed. Otherwise the description is lower-cased and find() walks through the categories in CATEGORY_RULES; some() checks whether any of that category's keywords appears in the text. "supermarket weekly shop" contains "supermarket" → Groceries. If no rule matches, the expense is Uncategorized.

- **Why:** Rules in data are easy to extend; typed categories let a person correct the rules for one row.
- **Input:** ("Gas station fuel", "")
- **Output:** "Transport"
- **Watch out:** Without toLowerCase(), "Cafe" no longer matches "cafe" and many expenses become Uncategorized (investigation 2).
- **Modify it:** Add Entertainment: ["concert", "cinema"] to CATEGORY_RULES (experiment 1).

### 4. Compare with the budget (Code.gs lines 111–114)

```javascript
function budgetStatus(spent, budget, nearLimit) {
  if (spent > budget) return "Over";
  if (spent >= budget * nearLimit) return "Near limit";
  return "Under";
```

Over is checked first: spending above the budget is the most urgent. Then Near limit, from nearLimit × budget (90%). Otherwise Under. Dining spent 151.50 of 150 → Over; Transport 113.30 of 120 is 94.4% → Near limit. Remaining and % Used are calculated next to the status, rounded to cents and one decimal.

- **Why:** Statuses turn numbers into an action: stop spending, slow down, or carry on.
- **Input:** (113.3, 120, 0.9)
- **Output:** "Near limit"
- **Watch out:** Checking Near limit first returns Near limit for overspent categories too (investigation 3).
- **Modify it:** Add a fourth status, "Not started", when spent is 0.

### 5. Rows for every category (Code.gs lines 84–92)

```javascript
  const rows = order.map(category => {
    const total = spent.get(category) || 0;
    if (!budgetFor.has(category)) {
      return [category, "", total, "", "", category === "Uncategorized" ? "Review" : "No budget"];
    }
    const budget = budgetFor.get(category);
    const status = budgetStatus(total, budget, BUDGET_CONFIG.nearLimit);
    if (status === "Over") stats.overBudget++;
    return [category, budget, total, round2_(budget - total), percent_(total, budget), status];
```

order lists the budgeted categories first (in the Budgets sheet order), then categories that only appear in Expenses (Gifts), then Uncategorized. A category without a budget gets blanks for Budget, Remaining and % Used and the status No budget, or Review for Uncategorized. Budgeted categories get the full comparison, and overspent ones are counted.

- **Why:** Every euro, dollar or pound spent appears in exactly one row, so the Total matches the expense list.
- **Input:** spent: Groceries 218.15, Dining 151.5, …, Gifts 25, Uncategorized 60
- **Output:** 7 rows including Total
- **Watch out:** Leaving out categories without a budget would make the Total smaller than what was spent.
- **Modify it:** Sort the budgeted rows by % Used, highest first.

## Guided build

1. **Load the expenses** — Open the Data tab and click Load Sample Data. Expected: Expenses and Budgets sheets. Checkpoint: Both sheets are loaded
2. **Read and pick the month** — Read both sheets and format today as yyyy-MM. Click Check Step. Expected: 14 expense rows, 4 budgets, month 2026-03. Checkpoint: Reads both sheets and the month
3. **Categorize and total** — Skip invalid rows and other months, categorize the rest and total them per category. Click Check Step. Expected: Groceries 218.15, Dining 151.5, …, Uncategorized 60, Gifts 25. Checkpoint: Totals per category are correct
4. **Compare with budgets** — Add budgetStatus(), the comparison rows and the Total row. Click Check Step. Expected: Dining Over, Transport Near limit, Total 739.15 of 870. Checkpoint: Statuses and totals are correct
5. **Write the report and review list** — Write Budget Report and Uncategorized. Click Check Step (it runs twice). Expected: Both tables match; inputs unchanged. Checkpoint: Report and review list match

## Reflection

- Which of your own expenses would the keyword rules get wrong?
- Who should review the Uncategorized list, and how often?
- Would you rather warn at 80% or 90%? Why?
- What would you do with an expense that belongs to two categories?
- How would you keep the rules from growing out of control?

