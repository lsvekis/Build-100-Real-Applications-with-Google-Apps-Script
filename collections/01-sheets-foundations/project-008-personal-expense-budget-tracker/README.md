# Project 08 — Personal Expense and Budget Tracker

Categorize this month's expenses with keyword rules, total them per category, compare each total with its budget (Under, Near limit, Over) and list the expenses that still need a category.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Sheets Foundations (Collection 1), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/08-personal-expense-budget-tracker/

## Application overview

**Problem.** Spending lives in a long list of transactions. Working out where the money went this month, and which budget is about to run out, means filtering, sorting and adding by hand every time.

**Who uses it.** Anyone tracking personal or household spending, freelancers, small teams with a petty-cash or project budget.

**Value.** Typed categories are respected, the rest are categorized by editable keyword rules, other months and bad rows are skipped and counted, and anything the rules cannot place goes to a review list instead of disappearing.

Difficulty: Beginner · Learning time: 60 min · Video: 7 min quick / 17 min complete

## Learning objectives

- Categorize free-text descriptions with keyword rules kept in configuration.
- Let a typed value override an automatic rule.
- Filter transactions to the current month with Utilities.formatDate().
- Total money values per category without floating-point noise.
- Compare actuals with budgets and derive a status with thresholds.
- Send unmatched records to a review list instead of hiding them.

## Required services

- SpreadsheetApp
- Utilities

## Files

- `solution/Code.gs` — Configuration, keyword rules, buildBudgetReport() and the pure summarizeSpending()
- `solution/Tests.gs` — Unit tests for categorizing, rounding, months and statuses
- `setup/Setup.gs` — Optional: creates the two input sheets with sample data
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Create Expenses and Budgets sheets and paste the sample CSVs into A1, or run setupBudget from Setup.gs. Change the dates to the current month in a real spreadsheet.
3. Add the files: Code.gs, Tests.gs (optional), Setup.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **buildBudgetReport** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Budget Report shows each category with Budget, Spent, Remaining, % Used and Status, and a Total row. With the sample dates in a real sheet, change them to the current month first.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid`, `noExpenses` (one CSV per sheet, plus JSON).

**Expenses**

```csv
Date,Description,Amount,Category
2026-02-27,Grocery run (February),70,
2026-03-02,FreshMart grocery,85.4,
2026-03-03,Cafe Luna,12.5,
2026-03-05,Uber to airport,38,
2026-03-06,City Hydro,96.2,Utilities
2026-03-08,Supermarket weekly shop,132.75,
2026-03-09,Pizza night,41,
2026-03-10,Concert tickets,60,
2026-03-11,Gas station fuel,55.3,
2026-03-11,Bus pass top-up,20,
2026-03-12,Restaurant birthday dinner,98,
2026-03-13,Internet bill,75,
2026-03-14,Birthday gift,25,Gifts
2026-03-15,Refund pending,n/a,
```

**Budgets**

```csv
Category,Monthly Budget
Groceries,400
Dining,150
Transport,120
Utilities,200
```

## Expected output

**Budget Report sheet** (`buildBudgetReport()` on the sample data)

```csv
Category,Budget,Spent,Remaining,% Used,Status
Groceries,400,218.15,181.85,54.5,Under
Dining,150,151.5,-1.5,101,Over
Transport,120,113.3,6.7,94.4,Near limit
Utilities,200,171.2,28.8,85.6,Under
Gifts,,25,,,No budget
Uncategorized,,60,,,Review
Total,870,739.15,130.85,85,
```

Execution log:

```
2026-03 {"expenses":12,"otherMonths":1,"invalid":1,"uncategorized":1,"overBudget":1}
```

**Uncategorized sheet** (`buildBudgetReport()` on the sample data)

```csv
Date,Description,Amount
2026-03-10,Concert tickets,60
```

Execution log:

```
2026-03 {"expenses":12,"otherMonths":1,"invalid":1,"uncategorized":1,"overBudget":1}
```

**Execution log** (`buildBudgetReport()` on the sample data)

Execution log:

```
2026-03 {"expenses":12,"otherMonths":1,"invalid":1,"uncategorized":1,"overBudget":1}
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Sample data produces the expected Budget Report — locally verified in the academy simulator
- Uncategorized list and log — locally verified in the academy simulator
- A duplicate budget category stops the run — locally verified in the academy simulator
- Missing Budgets sheet stops with a clear error — locally verified in the academy simulator
- No expenses: every budget is Under with 0 spent — locally verified in the academy simulator
- Larger dataset: April, zero amount and blank row skipped; inputs unchanged — locally verified in the academy simulator
- Running twice gives the same result — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup does not overwrite existing sheets — locally verified in the academy simulator
- Real Sheets: current month and time zone — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Both output sheets are cleared and rebuilt from the inputs each run (test t7).
- **data is missing:** Missing sheets and duplicate budget categories stop the run. Invalid rows and other months are skipped and counted. No expenses gives 0 spent for every budget.
- **a service fails:** Inputs are never written. If a run fails between the two writes, run it again.
- **permissions:** Spreadsheet access for the bound file only (@OnlyCurrentDoc).
- **resources created or modified:** Creates or rewrites Budget Report and Uncategorized. Never changes Expenses or Budgets.
- **recovery:** Fix the flagged rows or add a rule, then run again.

## Exercises

See `exercises/README.md`: Read the tracker; Warn earlier; Count expenses per category; Test spending exactly the budget; List the top three expenses.

## AI prompts

See `prompts/README.md`: Plan budget tracker for your data; Explain the budget tracker code; Refunds and past months; Debug the budget tracker; Refactor the budget tracker for production.

## Troubleshooting

- **Every expense is counted as another month** — The sample dates are March 2026. Change them to the current month, or use the simulator, which fixes today at 16 March 2026.
- **Exception: Duplicate category in Budgets: …** — Each category must appear once in Budgets.
- **An expense is not counted** — Check the invalid count: a date typed as text or an amount that is not a positive number is skipped.
- **Script function not found: buildBudgetReport** — Save the project (Ctrl+S / Cmd+S) and choose buildBudgetReport in the function menu before clicking Run.

## Reset

Delete Budget Report and Uncategorized; they are rebuilt on the next run. Expenses and Budgets are never changed.

## Extension idea

**Refunds and a month setting.** Accept refunds as negative amounts and report any month chosen in a Settings sheet, with a daily spending table for a chart.

- A refund is a negative amount with "refund" in the description; it reduces its category's total.
- Settings!B1 holds the month to report (yyyy-MM); blank means the current month.
- A Daily Spending sheet lists each day of the month with its total.
- The Budget Report title row shows which month it covers.

## Official documentation

- [Utilities.formatDate()](https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String))
- [Spreadsheet.getSpreadsheetTimeZone()](https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet#getSpreadsheetTimeZone())
- [Range.getValues()](https://developers.google.com/apps-script/reference/spreadsheet/range#getValues())

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
