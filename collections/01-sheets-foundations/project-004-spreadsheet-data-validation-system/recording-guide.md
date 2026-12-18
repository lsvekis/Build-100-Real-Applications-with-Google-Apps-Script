# Project 04 — Recording guide

## Quick demonstration (7 minutes)

**Opening hook.** In this lesson we'll build a data validation system in Google Apps Script that checks a customer list against clear rules (missing values, invalid emails, bad numbers, inconsistent categories and duplicate IDs) and produces a report that says exactly what to fix and where.

**Learning objectives**

- Express validation rules as data
- Check emails with a regular expression
- Find duplicates with a Map
- Report problems without changing the data

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 04
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Expected result verified: After validateData runs, the Validation Report lists 7 problems: an invalid email and an inconsistent category on row 3, a missing name and a non-numeric amount on row 4, a negative amount and a duplicate ID on row 5, and an unknown category on row 6. The log shows {"checked":5,"validRows":1,"issues":7}.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Bad data breaks imports and reports later. Expected: The 7-problem preview.
2. **Show the customers** — Show: Customers sheet. Click: Data tab → Customers. Explain: Ask viewers to spot the problems before running anything. Expected: 5 rows.
3. **The rules** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Rules as data and the email pattern explained. Expected: Rules highlighted.
4. **Check the columns first** — Show: Card 2. Click: Next card. Highlight: card 2. Explain: A missing column stops the run with a clear message. Expected: Header check highlighted.
5. **Field checks** — Show: Card 3 and the trace. Click: Next card, Step Through Example. Highlight: card 3. Explain: Required, email and number checks, one line each. Expected: Row-by-row problems in the trace.
6. **Categories** — Show: Card 4. Click: Next card. Highlight: card 4. Explain: Inconsistent versus unknown. Expected: wholesale → use Wholesale.
7. **Duplicates** — Show: Card 5. Click: Next card. Highlight: card 5. Explain: The Map remembers the first row of each ID. Expected: Row 5 → duplicate of row 2.
8. **Run the validator** — Show: Run tab. Click: Run Application, Validation Report. Highlight: card 6. Explain: One row per problem; Customers unchanged. Expected: 7 issues; log checked 5, valid 1.
9. **Fix and rerun** — Show: Experiment 1. Click: Experiments → Fix an email. Type: `grace@example.com`. Explain: Fix at the source, rerun, watch the count drop. Expected: 6 issues.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Add new validation rules. Explain: Ask for more rules, then test them against known bad data. Expected: The prompt with your code.

**Closing takeaway.** We've built a rule-based validator that finds missing values, invalid emails, bad numbers, inconsistent categories and duplicates, and reports exactly where they are without changing the data. Add the rules your own data needs and run it before every import.

**Optional extension.** Run the larger dataset and show the trimmed " Online " passing while ONLINE is reported.

## Complete project lesson (15 minutes)

### The problem — Overview tab, about 1 min

- In this lesson we'll build a data validation system in Google Apps Script that checks a customer list against clear rules (missing values, invalid emails, bad numbers, inconsistent categories and duplicate IDs) and produces a report that says exactly what to fix and where.
- Problem: Data entered by many people drifts: missing names, emails without a domain, "n/a" in a number column, "wholesale" next to "Wholesale", the same customer ID twice. These errors surface later as broken reports and failed imports, and finding them by eye in hundreds of rows is unreliable.
- Who uses it: Data owners, administrators, finance and CRM teams, and anyone who must hand a clean list to another system.

### Architecture — Learn tab, about 2 min

- Click the Rules stage: Every rule is data at the top of the file.
- Click the Read and check columns stage: Missing required columns stop the run before any row is checked.
- Click the Field checks stage: Each check adds { row, field, value, problem }.
- Click the Category check stage: Case-only differences get a spelling suggestion.
- Click the Duplicate IDs stage: The first row an ID appears on is remembered.
- Click the Validation Report stage: One row per problem; the source is untouched.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Customers sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Create a sheet named Customers and paste the sample CSV into A1, or run setupCustomersSheet from Setup.gs.

### Build it step by step — Build tab, about 3 min

- Step 1 — Load the customers: Open the Data tab and click Load Sample Data. Expected: Customers shows a header and 5 rows.
- Step 2 — Read and check the columns: Get the sheet, trim the headers and throw "Missing columns: …" if a required column is absent. Click Check Step. Expected: The log shows Columns OK; the Missing Email column dataset stops with Missing columns: Email.
- Step 3 — Report missing required values: Call findIssues(), add the required-value check, write the report and log the summary. Click Check Step. Expected: 1 issue: row 4 is missing a Name.
- Step 4 — Check emails and numbers: Add the EMAIL_PATTERN test and the number checks. Click Check Step. Expected: 4 issues on 3 rows.
- Step 5 — Check categories: Add the inconsistent/unknown category check. Click Check Step. Expected: 6 issues; wholesale and Partner are reported.
- Step 6 — Find duplicate IDs: Add the Map of seen IDs. Click Check Step (it runs twice). Expected: The full 7-issue report, unchanged by a second run, with Customers untouched.

### Code explanation — Code tab, about 3 min

- Card 1 Rules as data (Code.gs lines 10–21): Rules change more often than code. Keeping them together makes the validator easy to review and adapt.
- Card 2 Read and check the columns first (Code.gs lines 31–35): Without the column, every email check would read undefined and produce misleading results. A structural problem deserves a clear stop, not 500 bogus issues.
- Card 3 Required values, email format and numbers (Code.gs lines 63–77): Each check is one rule, one message, one place, which makes reports clear and rules easy to add.
- Card 4 Inconsistent versus unknown categories (Code.gs lines 81–84): The two problems need different fixes: a spelling correction versus a business decision.
- Card 5 Find duplicate IDs (Code.gs lines 88–91): Pointing to the first occurrence tells the reviewer exactly which two rows to compare.
- Card 6 Write the report and the summary (Code.gs lines 41–47): A report people can sort and filter is more useful than colored cells alone, and the source data stays exactly as entered.

### Execution — Run tab, about 1 min

- Click Run Application.
- Expected: After validateData runs, the Validation Report lists 7 problems: an invalid email and an inconsistent category on row 3, a missing name and a non-numeric amount on row 4, a negative amount and a duplicate ID on row 5, and an unknown category on row 6. The log shows {"checked":5,"validRows":1,"issues":7}.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 1 min

- Click Run Tests: 11 local tests should pass.
- Sample data produces the expected report — All seven problems are found, in row order.
- Log summarizes checked, valid and issues — Distinct rows with problems are counted once.
- Valid data produces an empty report — No false positives, including an Amount of 0.
- Missing Email column stops with a clear error — Structural problems fail early.

### Debugging — Debug tab, about 2 min

- Open Missing columns, but the data is there. Scenario: Someone renamed the Email header to Email Address to make it clearer. Now validation stops immediately.
- Click Run the Broken Application. Actual: Exception: Missing columns: Email
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Agree on header names, protect the header row, or support aliases in the rules.

### Independent extension — Overview tab, about 1 min

- Validation with data validation rules: Prevent new bad data at entry time by adding Sheets data validation rules that match the script's rules.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Paste the provided CSV data into a tab named Customers.
3. Open Extensions → Apps Script.
4. Paste the complete source files (Code.gs first).
5. Save the project.
6. Select validateData in the function menu.
7. Click Run.
8. Complete the required authorization.
9. Return to Google Sheets.
10. Inspect the Validation Report tab.

## Publication resources

**Video title:** Google Apps Script Tutorial — Validate Spreadsheet Data (Emails, Numbers, Categories, Duplicates)

**Alternative title:** Find Bad Data in Google Sheets Automatically

**Thumbnail concept:** A customer sheet with problem cells circled and a Validation Report listing Row | Field | Problem, text "Find every error".

**YouTube description:**

```text
Check a customer list against clear rules (required fields, email format, valid numbers, allowed categories and unique IDs) and write one row per problem to a Validation Report that says exactly where each problem is.

In this lesson you will:
• Express validation rules as data
• Check emails with a regular expression
• Find duplicates with a Map
• Report problems without changing the data

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/04-spreadsheet-data-validation-system/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/01-sheets-foundations/project-004-spreadsheet-data-validation-system

Chapters (add timestamps after recording):
00:00 Why validate
00:00 The customer data
00:00 Rules as data
00:00 Check columns first
00:00 Required, email, numbers
00:00 Categories
00:00 Duplicates
00:00 Run the report
00:00 Fix and rerun
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Spreadsheet Data Validation System. Data entered by many people drifts: missing names, emails without a domain, "n/a" in a number column, "wholesale" next to "Wholesale", the same customer ID twice. In about 7 minutes you will express validation rules as data and report problems without changing the data. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/04-spreadsheet-data-validation-system/ #GoogleAppsScript #Automation
```

