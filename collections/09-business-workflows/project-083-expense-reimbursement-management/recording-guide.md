# Project 83 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll check expense claims against a policy sheet, find every receipt in Drive, flag duplicates and prepare a review report, without approving or paying anything.

**Learning objectives**

- Policy as data
- Every reason
- Receipts in Drive
- One report a day

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 83
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.
- Expected result verified: With the sample data, three lines are OK. Ben's $180 team dinner is over the $75 meal limit, Keiko's software purchase has no receipt, her taxi receipt ID does not exist and Luis's lunch from November is older than 90 days. Luis's approved hotel is left alone. The report shows each employee's ready and approved totals and creates Expense review 2026-03-16 with the four lines to check.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Month-end checking. Expected: The preview paragraph.
2. **The claims** — Show: Expenses. Click: Run tab → Expenses. Highlight: card 1. Explain: Eight lines. Expected: The sheet.
3. **Check** — Show: Run tab. Click: Function menu → Check expenses → Run. Highlight: card 1. Explain: OK or Check with reasons. Expected: The Status column.
4. **Receipts** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Exists and in the right folder. Expected: receiptProblems_ highlighted.
5. **Report** — Show: Run tab. Click: Function menu → Prepare review report → Run. Highlight: card 4. Explain: One document per day. Expected: Review sheet and Drive tab.
6. **Policy is data** — Show: Experiment 1. Click: Experiments → A higher meal limit. Highlight: card 1. Explain: Change the sheet, not the code. Expected: EXP-03 OK.
7. **Debug** — Show: Investigation 3. Click: Debugging → The lunch nobody flagged. Highlight: card 3. Explain: Dates and ===. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the expense checker. Explain: A monthly cap. Expected: The prompt with your code.

**Closing takeaway.** The script checks; people decide. Every reason is visible, and the policy lives where finance can change it.

**Optional extension.** Show the larger dataset: a future date, a duplicate, an unknown category, a receipt in Downloads and a text amount.

## Complete project lesson (26 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll check expense claims against a policy sheet, find every receipt in Drive, flag duplicates and prepare a review report, without approving or paying anything.
- Problem: Reviewing expense claims means comparing every line with the policy, hunting for receipts and spotting the lunch claimed twice. It is slow, inconsistent between reviewers and easy to get wrong at month end.
- Who uses it: Finance teams, office managers and team leads who review expense claims.

### Architecture — Learn tab, about 3 min

- Click the Read and validate policy stage: Stops if a limit is text.
- Click the Check the line stage: All reasons, not just the first.
- Click the Find the receipt stage: Exists, in the right folder.
- Click the Possible duplicates stage: Same employee, date and amount.
- Click the Review report stage: One document per day.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Expenses sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
- Data: Run setupExpenses(): it creates Receipts (practice) and Expense reports (practice) folders and the Settings, Policy and Expenses sheets with one practice line.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the data: Open Settings, Policy and Expenses. Expected: What is the Meals limit?
- Step 2 — Check each line: Write lineProblems_(). Click Check Step. Expected: Over the limit and too old are found.
- Step 3 — Check the receipts: Write receiptProblems_(). Click Check Step. Expected: Checked 7 line(s): 3 OK, 4 to check. Nothing was approved or paid.
- Step 4 — Prepare the report: Write summarize_(). Click Check Step. Expected: Review sheet updated for 4 employee(s). Created Expense review 2026-03-16 with 4 line(s) to check. Nothing was approved or paid.

### Code explanation — Code tab, about 5 min

- Card 1 Every reason, not just the first (Code.gs lines 54–67): An employee who sees all the reasons at once fixes the claim in one go.
- Card 2 Is the receipt really there? (Code.gs lines 73–85): A typed ID proves nothing. Checking the file and its folder catches typos and receipts that were never filed.
- Card 3 Possible duplicates (Code.gs lines 89–95): The same lunch claimed twice is the most common expense mistake, and usually an honest one.
- Card 4 One report per day (Code.gs lines 111–124): Approvers expect one report per day; running the menu twice should not create clutter.
- Card 5 Check the policy itself (Code.gs lines 162–167): A limit typed as 75 CAD would otherwise make every meal pass or fail silently.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, three lines are OK. Ben's $180 team dinner is over the $75 meal limit, Keiko's software purchase has no receipt, her taxi receipt ID does not exist and Luis's lunch from November is older than 90 days. Luis's approved hotel is left alone. The report shows each employee's ready and approved totals and creates Expense review 2026-03-16 with the four lines to check.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sample is checked — Receipts are only read.
- A second check gives the same result — Checks are repeatable.
- The review report — Sheet and document agree.
- One document per day — The same-day check.

### Debugging — Debug tab, about 3 min

- Open Nothing was checked. Scenario: Check expenses stops at once with an error about the policy; no line has a status.
- Click Run the Broken Application. Actual: Policy for Meals: limits must be numbers. Fix the Policy sheet; nothing was checked.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use number validation on the Policy columns.

### Independent extension — Overview tab, about 1 min

- A monthly cap per employee: Add a Monthly cap row to Settings and flag lines that push an employee's OK and Approved total for that month over the cap.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Setup.gs and Tests.gs and paste the manifest.
4. Run setupExpenses.
5. Upload a receipt to Receipts (practice) and copy its ID.
6. Run Check expenses and Prepare review report.

## Publication resources

**Video title:** Google Apps Script Expense Reimbursement Checker — Policy Limits, Receipts in Drive, Duplicates and a Daily Review Report

**Alternative title:** Automate Expense Claim Reviews With Apps Script: Policy Sheet, Drive Receipts and Google Docs Reports

**Thumbnail concept:** An Expenses sheet with OK and Check labels, a receipt PDF icon and a report document; text "Every reason, every receipt".

**YouTube description:**

```text
An expense reimbursement checker that reviewers can trust. Every submitted line is checked against a Policy sheet (category limits, when a receipt is needed, how old a claim may be), its receipt is confirmed to exist in the Receipts folder in Drive, and possible duplicates are flagged. Each line gets OK or Check: with every reason, so a person can decide quickly. A review report sums each employee's lines in a Review sheet and in one Google Doc per day. The script never approves, pays, moves or deletes anything.

In this lesson you will:
• Policy as data
• Every reason
• Receipts in Drive
• One report a day

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/83-expense-reimbursement-management/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/09-business-workflows/project-083-expense-reimbursement-management

Chapters (add timestamps after recording):
00:00 Month-end checking
00:00 Policy as data
00:00 Every reason
00:00 Receipts in Drive
00:00 Possible duplicates
00:00 The review report
00:00 One document per day
00:00 Debug a missed duplicate
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Expense Reimbursement Management System. Reviewing expense claims means comparing every line with the policy, hunting for receipts and spotting the lunch claimed twice. In about 10 minutes you will policy as data and one report a day. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/83-expense-reimbursement-management/ #GoogleAppsScript #Automation
```

