# Project 08 — Guided exercises

## 1. Read the tracker (understand)

**Objective:** Follow the calculation for the sample data.

**Instructions:** Use the trace and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. 12.50 + 41 + 98.
2. Look at the date of the grocery run.
3. Where do the keywords live?

<details><summary>Solution</summary>

151.50; it is from February, not the current month; CATEGORY_RULES.

**Why:** The trace shows the category and running totals for every row.

</details>

## 2. Warn earlier (modify)

**Objective:** Change a configuration value and predict its effect.

**Instructions:** Warn from 80% instead of 90%.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Utilities (85.6%) becomes Near limit; Groceries stays Under.

**Hints:**

1. Find BUDGET_CONFIG.
2. nearLimit: 0.8.
3. Only one line changes.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
nearLimit: 0.9 //
```

with:

```javascript
nearLimit: 0.8 //
```

**Why:** Preferences in configuration can be changed without touching the logic.

</details>

## 3. Count expenses per category (build)

**Objective:** Add a new output column.

**Instructions:** Add a Count column (G) with the number of expenses in each category, and the total count in the Total row.

**Starting point:** the complete solution with the `sample` data

**Expected result:** G1 Count; Groceries 2, Dining 3, Transport 3, Utilities 2, Gifts 1, Uncategorized 1, Total 12.

**Hints:**

1. Keep a counts Map next to spent.
2. After building rows: rows.forEach(row => row.push(counts.get(row[0]) || 0)).
3. The Total row uses stats.expenses.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const spent = new Map();
```

with:

```javascript
  const spent = new Map();
  const counts = new Map();
```

In `Code.gs` replace:

```javascript
    spent.set(category, round2_((spent.get(category) || 0) + amount));
```

with:

```javascript
    spent.set(category, round2_((spent.get(category) || 0) + amount));
    counts.set(category, (counts.get(category) || 0) + 1);
```

In `Code.gs` replace:

```javascript
  const totalBudget = round2_(
```

with:

```javascript
  rows.forEach(row => row.push(counts.get(row[0]) || 0));
  const totalBudget = round2_(
```

In `Code.gs` replace:

```javascript
percent_(totalSpent, totalBudget), ""]);
```

with:

```javascript
percent_(totalSpent, totalBudget), "", stats.expenses]);
```

In `Code.gs` replace:

```javascript
"% Used", "Status"]]
```

with:

```javascript
"% Used", "Status", "Count"]]
```

**Why:** Adding the column after the rows are built keeps the existing logic untouched.

</details>

## 4. Test spending exactly the budget (test)

**Objective:** Protect the Over boundary.

**Instructions:** Add a test: spending exactly the budget (100 of 100) is Near limit, not Over. Verify runs your tests on the real code and on a version that treats reaching the budget as Over.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 7 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the status thresholds test.
2. assertEqual_(budgetStatus(100, 100, 0.9), "Near limit");
3. The broken version uses spent >= budget.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("cents are added without floating-point noise"
```

with:

```javascript
    test_("spending exactly the budget is not over", () => {
      assertEqual_(budgetStatus(100, 100, 0.9), "Near limit");
    }),
    test_("cents are added without floating-point noise"
```

**Why:** Boundary rules are easy to change by accident; a test documents the decision.

</details>

## 5. List the top three expenses (extend)

**Objective:** Reuse categorize() for a second view.

**Instructions:** Add topExpenses(): write Description | Category | Amount for this month's three largest valid expenses to a Top Expenses sheet, largest first.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Supermarket weekly shop 132.75, Restaurant birthday dinner 98, City Hydro 96.2.

**Hints:**

1. Filter the rows with the same date, amount and month checks.
2. sort((a, b) => b[2] - a[2]).slice(0, 3).
3. categorize(description, typed, CATEGORY_RULES) gives the category.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function budgetStatus(spent, budget, nearLimit) {
```

with:

```javascript
/** Writes this month's three largest expenses with their category. */
function topExpenses() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const month = Utilities.formatDate(new Date(), tz, "yyyy-MM");
  const rows = readTable_(ss, BUDGET_CONFIG.expensesSheet).slice(1)
    .filter(([date, description, amount]) => date instanceof Date && typeof amount === "number" && amount > 0 && Utilities.formatDate(date, tz, "yyyy-MM") === month)
    .sort((a, b) => b[2] - a[2])
    .slice(0, 3)
    .map(([date, description, amount, typed]) => [description, categorize(description, typed, CATEGORY_RULES), amount]);
  writeTable_(ss, "Top Expenses", [["Description", "Category", "Amount"]].concat(rows));
}

function budgetStatus(spent, budget, nearLimit) {
```

**Why:** Small pure helpers like categorize() are easy to reuse in new reports.

</details>

## Debugging investigations

### A coffee that does not count

The Cafe Luna expense is in the sheet, but Dining shows 139 instead of 151.50 and the log reports 2 invalid rows.

**Expected:** Dining 151.5; 1 invalid row.

**Actual:** Ran without an error, but Dining shows 139 and the log says invalid 2.

**Symptoms:**

- Only Dining is affected.
- Expenses!A4 looks like 2026-03-03.
- The invalid count went from 1 to 2.

**Hints:**

1. Which check produces invalid?
2. date instanceof Date…
3. The cell holds the text '2026-03-03, not a date.

<details><summary>Cause and fix</summary>

The date in A4 is text, so date instanceof Date is false and the row is invalid

Dates pasted from other systems often arrive as text. The invalid count was the clue.

**Prevention:** Format the Date column as a date, add date validation, and check the invalid count after each import.

</details>

### Almost everything is Uncategorized

After a refactor of categorize(), the Uncategorized sheet suddenly lists six expenses, including Cafe Luna, Uber and Pizza night.

**Expected:** Only the concert tickets are Uncategorized.

**Actual:** Ran without an error, but Cafe Luna, Uber to airport, Pizza night, Bus pass top-up, Restaurant birthday dinner and Internet bill are Uncategorized.

**Symptoms:**

- FreshMart grocery and Gas station fuel are still categorized.
- Every failing description starts with a capital letter that matches a keyword.
- Typed categories still work.

**Hints:**

1. Compare "Cafe Luna" with the keyword "cafe".
2. includes() is case-sensitive.
3. What did the refactor remove?

<details><summary>Cause and fix</summary>

The description is no longer lower-cased, so "Cafe" does not contain "cafe"

Text matching should normalize both sides. Keywords are lower case, so the description must be too.

**Prevention:** Keep the case-insensitive test in Tests.gs and compare the Uncategorized count after changes.

</details>

### Overspending reported as Near limit

Dining is 1.50 over budget, but the report says Near limit and the log shows overBudget 0.

**Expected:** Dining Over; overBudget 1.

**Actual:** Ran without an error, but Dining shows Near limit (101% used) and overBudget is 0.

**Symptoms:**

- % Used for Dining is 101.
- Transport is correctly Near limit.
- No category is ever Over.

**Hints:**

1. Walk through budgetStatus with 151.5 and 150.
2. Is 151.5 ≥ 135?
3. Which return runs first?

<details><summary>Cause and fix</summary>

Near limit is checked first, and every overspent amount is also above 90%, so Over is unreachable

With overlapping ranges, check the most specific (most severe) condition first.

**Prevention:** Test each status with a value in its range, as the status thresholds test does.

</details>

## Experiments

1. **Add a category rule** — Add an Entertainment rule to CATEGORY_RULES. Predict: Add Entertainment: ["concert", "cinema"] to CATEGORY_RULES. Where do the concert tickets appear? Expected: An Entertainment row (60, No budget); the Uncategorized list is empty.
2. **Raise a budget** — Set Budgets!B3 to 200. Predict: Raise the Dining budget from 150 to 200. What is Dining's status? Expected: Dining Under; no category is over budget.
3. **Tighten the warning** — Edit BUDGET_CONFIG.nearLimit. Predict: Change nearLimit from 0.9 to 0.95. What is Transport's status (94.4% used)? Expected: Transport Under.
4. **Override a rule by typing** — Set Expenses!D9 to Gifts. Predict: Type Gifts in the Category cell of the concert tickets row. What is the Gifts total? Expected: Gifts 85; no Uncategorized row.
5. **Record one more ride** — Append 2026-03-16, Uber home, 15 to Expenses. Predict: Add an Uber ride of 15 today. What is Transport's status? Expected: Transport 128.30 of 120, Over; 2 categories over budget.
