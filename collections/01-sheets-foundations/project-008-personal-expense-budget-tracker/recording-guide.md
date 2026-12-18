# Project 08 — Recording guide

## Quick demonstration (7 minutes)

**Opening hook.** In this lesson we'll build a budget tracker in Google Apps Script that categorizes this month's expenses with keyword rules, compares the totals with your budgets and lists anything it could not categorize.

**Learning objectives**

- Categorize text with keyword rules
- Filter by month with Utilities.formatDate
- Compare actuals with budgets
- Surface unmatched records for review

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 08
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Expected result verified: After buildBudgetReport runs for March 2026, Budget Report shows Groceries 218.15 of 400 (Under), Dining 151.50 of 150 (Over), Transport 113.30 of 120 (Near limit), Utilities 171.20 of 200, Gifts 25 (No budget) and 60 Uncategorized. The Uncategorized sheet lists the concert tickets.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Where did the money go this month? Expected: The report preview.
2. **Show the data** — Show: Expenses and Budgets. Click: Data tab → Expenses. Explain: Mostly blank categories; one February row; one n/a. Expected: 14 rows.
3. **Pick the month** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: formatDate in the spreadsheet time zone. Expected: 2026-03.
4. **Keyword rules** — Show: Card 3 and the trace. Click: Card 3, Step Through Example. Highlight: card 3. Explain: Typed first, then rules, else Uncategorized. Expected: Running totals.
5. **Predict** — Show: Expenses. Explain: Ask: is Dining over budget? (yes, 151.50 of 150) Expected: Viewers predict.
6. **Statuses** — Show: Card 4. Click: Card 4. Highlight: card 4. Explain: Over first, then Near limit. Expected: budgetStatus highlighted.
7. **Every category** — Show: Card 5. Click: Card 5. Highlight: card 5. Explain: No budget and Review rows keep the total honest. Expected: Rows highlighted.
8. **Run the tracker** — Show: Run tab. Click: Run Application, Budget Report. Explain: Read the report. Expected: Dining Over, Transport Near limit.
9. **Add a rule** — Show: Experiment 1. Click: Experiments → Add a category rule. Explain: The concert tickets find a home. Expected: Entertainment row.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Refunds and past months. Explain: Ask for refunds and a month setting, then verify. Expected: The prompt with your code.

**Closing takeaway.** We've built a budget tracker that categorizes expenses with editable rules, respects typed categories, compares each total with its budget and lists what still needs a category. Try it with your own spending.

**Optional extension.** Remove toLowerCase() and show the Uncategorized list explode (investigation 2).

## Complete project lesson (17 minutes)

### The problem — Overview tab, about 1 min

- In this lesson we'll build a budget tracker in Google Apps Script that categorizes this month's expenses with keyword rules, compares the totals with your budgets and lists anything it could not categorize.
- Problem: Spending lives in a long list of transactions. Working out where the money went this month, and which budget is about to run out, means filtering, sorting and adding by hand every time.
- Who uses it: Anyone tracking personal or household spending, freelancers, small teams with a petty-cash or project budget.

### Architecture — Learn tab, about 2 min

- Click the Read and pick the month stage: The month is formatted in the spreadsheet's time zone.
- Click the Filter rows stage: Bad dates and amounts, and other months, are counted and skipped.
- Click the Categorize stage: Typed category first, then keyword rules.
- Click the Compare with budgets stage: Over, Near limit or Under.
- Click the Report and review list stage: Two tables, both rebuilt each run.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Expenses sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Create Expenses and Budgets sheets and paste the sample CSVs into A1, or run setupBudget from Setup.gs. Change the dates to the current month in a real spreadsheet.

### Build it step by step — Build tab, about 4 min

- Step 1 — Load the expenses: Open the Data tab and click Load Sample Data. Expected: Expenses and Budgets sheets.
- Step 2 — Read and pick the month: Read both sheets and format today as yyyy-MM. Click Check Step. Expected: 14 expense rows, 4 budgets, month 2026-03.
- Step 3 — Categorize and total: Skip invalid rows and other months, categorize the rest and total them per category. Click Check Step. Expected: Groceries 218.15, Dining 151.5, …, Uncategorized 60, Gifts 25.
- Step 4 — Compare with budgets: Add budgetStatus(), the comparison rows and the Total row. Click Check Step. Expected: Dining Over, Transport Near limit, Total 739.15 of 870.
- Step 5 — Write the report and review list: Write Budget Report and Uncategorized. Click Check Step (it runs twice). Expected: Both tables match; inputs unchanged.

### Code explanation — Code tab, about 3 min

- Card 1 Which month is this? (Code.gs lines 29–30): Comparing formatted strings is simpler and safer than comparing getMonth() and getFullYear() separately.
- Card 2 Skip invalid rows and other months (Code.gs lines 60–65): The two counts answer different questions: invalid means fix the data; other months means expected history.
- Card 3 Categorize with keyword rules (Code.gs lines 103–108): Rules in data are easy to extend; typed categories let a person correct the rules for one row.
- Card 4 Compare with the budget (Code.gs lines 111–114): Statuses turn numbers into an action: stop spending, slow down, or carry on.
- Card 5 Rows for every category (Code.gs lines 84–92): Every euro, dollar or pound spent appears in exactly one row, so the Total matches the expense list.

### Execution — Run tab, about 1 min

- Click Run Application.
- Expected: After buildBudgetReport runs for March 2026, Budget Report shows Groceries 218.15 of 400 (Under), Dining 151.50 of 150 (Over), Transport 113.30 of 120 (Near limit), Utilities 171.20 of 200, Gifts 25 (No budget) and 60 Uncategorized. The Uncategorized sheet lists the concert tickets.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 1 min

- Click Run Tests: 9 local tests should pass.
- Sample data produces the expected Budget Report — Totals, remaining, % used, statuses and Total row.
- Uncategorized list and log — Review list and counts.
- A duplicate budget category stops the run — Ambiguous master data.
- Missing Budgets sheet stops with a clear error — Missing input.

### Debugging — Debug tab, about 2 min

- Open A coffee that does not count. Scenario: The Cafe Luna expense is in the sheet, but Dining shows 139 instead of 151.50 and the log reports 2 invalid rows.
- Click Run the Broken Application. Actual: Ran without an error, but Dining shows 139 and the log says invalid 2.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Format the Date column as a date, add date validation, and check the invalid count after each import.

### Independent extension — Overview tab, about 1 min

- Refunds and a month setting: Accept refunds as negative amounts and report any month chosen in a Settings sheet, with a daily spending table for a chart.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Paste the provided CSV data into a tab named Expenses.
3. Open Extensions → Apps Script.
4. Paste the complete source files (Code.gs first).
5. Save the project.
6. Select buildBudgetReport in the function menu.
7. Click Run.
8. Complete the required authorization.
9. Return to Google Sheets.
10. Also create Budgets. Change the sample dates to the current month. Inspect Budget Report and Uncategorized.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Monthly Expense and Budget Tracker with Automatic Categories in Google Sheets

**Alternative title:** Categorize Expenses and Compare Budgets with Apps Script

**Thumbnail concept:** A Budget Report with Under, Near limit and Over statuses next to an expense list, text "Where did it go?"

**YouTube description:**

```text
Categorize this month's expenses with keyword rules, total them per category, compare each total with its budget (Under, Near limit, Over) and list the expenses that still need a category.

In this lesson you will:
• Categorize text with keyword rules
• Filter by month with Utilities.formatDate
• Compare actuals with budgets
• Surface unmatched records for review

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/08-personal-expense-budget-tracker/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/01-sheets-foundations/project-008-personal-expense-budget-tracker

Chapters (add timestamps after recording):
00:00 Where did the money go?
00:00 Expenses and budgets
00:00 This month only
00:00 Keyword rules
00:00 Totals per category
00:00 Over, Near limit, Under
00:00 Run the tracker
00:00 Add a rule
00:00 Debug a case-sensitive match
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Personal Expense and Budget Tracker. Spending lives in a long list of transactions. In about 7 minutes you will categorize text with keyword rules and surface unmatched records for review. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/08-personal-expense-budget-tracker/ #GoogleAppsScript #Automation
```

