# Project 10 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build a complete operations dashboard in Google Apps Script: a custom menu, settings in Script Properties, metrics from two datasets, color-coded statuses and a list of every data problem.

**Learning objectives**

- Add a custom menu with onOpen
- Store settings in Script Properties
- Combine and validate two datasets
- Write a dashboard in blocks
- Use a lock and a validated prompt

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 10
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Expected result verified: After Operations → Refresh dashboard, the Dashboard shows revenue 8,250 of a 10,000 target (82.5%, Behind), 4 orders, 3 open tickets of which 2 are high priority, the oldest open ticket at 13 days (Overdue), revenue by region (East 3,900, North 3,100, West 1,250) and 3 data issues listed on their own sheet.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Monday-morning numbers copied by hand. Expected: The dashboard preview.
2. **Two sources** — Show: Orders and Tickets. Click: Data tab → Orders. Explain: Spot the typo, the blank amount and Urgent. Expected: 8 orders.
3. **The menu** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: onOpen and functions by name. Expected: onOpen highlighted.
4. **Lock and settings** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: One refresh at a time; target from properties. Expected: Lock highlighted.
5. **Predict** — Show: Orders. Explain: Ask: what is this month's revenue? (8,250) Expected: Viewers predict.
6. **Validate and combine** — Show: Card 3 and the trace. Click: Card 3, Step Through Example. Highlight: card 3. Explain: Counted, ignored or an issue. Expected: Row-by-row decisions.
7. **Refresh** — Show: Run tab. Click: Run Application, Dashboard. Explain: Metrics, statuses, regions. Expected: 8,250 Behind; 13 days Overdue.
8. **Data issues** — Show: Data Issues sheet. Click: Data Issues tab of the virtual sheet. Explain: Every problem with its row. Expected: 3 issues.
9. **Change the target** — Show: Experiment 1. Click: Experiments → Lower the target. Explain: Settings without code. Expected: On target.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → History, months and charts. Explain: Ask for history and a chart, then verify. Expected: The prompt with your code.

**Closing takeaway.** We've built a complete operations dashboard: a custom menu, settings in Script Properties, two validated datasets combined into metrics with colored statuses, a Data Issues list and a lock that keeps refreshes safe. That completes Collection 1. Try it with your own lists.

**Optional extension.** Misspell the function name in onOpen and show the menu error (investigation 3).

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a complete operations dashboard in Google Apps Script: a custom menu, settings in Script Properties, metrics from two datasets, color-coded statuses and a list of every data problem.
- Problem: Operations data lives in separate sheets kept by different people. Every Monday someone copies numbers into a summary by hand, misses the cancelled orders, doesn't notice the oldest open ticket and never finds the typo in a status.
- Who uses it: Operations, sales and support leads, small business owners and office managers who report on more than one list.

### Architecture — Learn tab, about 2 min

- Click the Menu and settings stage: Menu items call functions by name.
- Click the Lock and read stage: One refresh at a time; target from properties.
- Click the Validate and combine stage: Every bad row becomes an issue with its row number.
- Click the Dashboard blocks stage: Three blocks written separately.
- Click the Settings dialog stage: Only a positive number is saved.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Orders sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Create Orders and Tickets sheets and paste the sample CSVs into A1, or run setupOperations from Setup.gs. Change the dates to the current month in a real spreadsheet.

### Build it step by step — Build tab, about 5 min

- Step 1 — Load the two sources: Open the Data tab and click Load Sample Data. Expected: Orders and Tickets sheets.
- Step 2 — Menu, lock and inputs: Write onOpen() and the start of refreshDashboard(): lock, read both sheets and the target. Run onOpen, then Check Step. Expected: An Operations menu; 8 orders, 5 tickets, target 10000 (8000 when the property is set).
- Step 3 — Order metrics: In buildDashboard(), validate each order and calculate revenue, orders and regions. Click Check Step. Expected: Revenue 8250 (Behind), 4 orders, 1 processing; two order issues.
- Step 4 — Ticket metrics: Add the ticket loop: open, high priority, oldest age. Click Check Step. Expected: 3 open, 2 high priority, oldest 13 days (Overdue); 3 issues.
- Step 5 — Write the dashboard: Write the Dashboard blocks and Data Issues, save LAST_REFRESH and show a toast. Click Check Step (it runs twice). Expected: Dashboard, regions and issues match; LAST_REFRESH is 2026-03-16 09:00.
- Step 6 — Settings dialogs: Add setRevenueTarget() and showLastRefresh(). Click Check Step (it answers the prompt with 12,000, then abc). Expected: 12,000 is saved as 12000; abc is rejected with an alert.

### Code explanation — Code tab, about 4 min

- Card 1 A custom menu with onOpen() (Code.gs lines 29–36): A menu turns script functions into buttons that non-programmers can find and use.
- Card 2 Lock, read and find the target (Code.gs lines 40–49): Two refreshes writing the same sheet at once can interleave and leave a mixed result. Properties let people change the target without editing code.
- Card 3 Validate and combine order rows (Code.gs lines 77–88): The dashboard must never hide bad data. Listing each problem with its row turns "the numbers look odd" into a short to-do list.
- Card 4 Write the dashboard in blocks (Code.gs lines 144–159): Blocks keep the layout readable and let each table grow without overlapping the other.
- Card 5 Ask for a target and validate it (Code.gs lines 124–133): Settings typed by people need the same validation as data typed by people.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: After Operations → Refresh dashboard, the Dashboard shows revenue 8,250 of a 10,000 target (82.5%, Behind), 4 orders, 3 open tickets of which 2 are high priority, the oldest open ticket at 13 days (Overdue), revenue by region (East 3,900, North 3,100, West 1,250) and 3 data issues listed on their own sheet.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 13 local tests should pass.
- Sample data produces the expected metrics — Revenue, orders, tickets, issues.
- Regions, data issues and log — Second block and the issue list.
- onOpen adds the Operations menu — Menu items point at real function names.
- Refresh saves LAST_REFRESH, colors statuses and shows a toast — State and feedback.

### Debugging — Debug tab, about 3 min

- Open Revenue dropped by 2,400. Scenario: Monday's dashboard shows revenue of 5,850, but Acme's 2,400 order on 2 March definitely shipped.
- Click Run the Broken Application. Actual: Ran without an error, but revenue is 5850 and Data issues shows 4.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Add a drop-down (data validation list) to the Status column, or compare statuses case-insensitively on purpose.

### Independent extension — Overview tab, about 1 min

- Daily history and a revenue chart: Record a snapshot every morning with a time-driven trigger, and add a chart of revenue by region to the Dashboard.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Paste the provided CSV data into a tab named Orders.
3. Open Extensions → Apps Script.
4. Paste the complete source files (Code.gs first).
5. Save the project.
6. Select onOpen in the function menu.
7. Click Run.
8. Complete the required authorization.
9. Return to Google Sheets.
10. Also create Tickets. Reload the spreadsheet, then use Operations → Refresh dashboard and Set revenue target….

## Publication resources

**Video title:** Google Apps Script Tutorial — Build an Operations Dashboard with a Custom Menu, Settings and Data Checks in Google Sheets

**Alternative title:** Combine Orders and Tickets into a Dashboard with Apps Script

**Thumbnail concept:** A dashboard with colored statuses, a revenue by region block and an Operations menu, text "One click Monday report".

**YouTube description:**

```text
Bring everything from Collection 1 together: combine an Orders sheet and a Tickets sheet into one Dashboard with revenue against a target, order and ticket metrics, revenue by region, color-coded statuses and a Data Issues list, driven from a custom Operations menu with settings stored in Script Properties.

In this lesson you will:
• Add a custom menu with onOpen
• Store settings in Script Properties
• Combine and validate two datasets
• Write a dashboard in blocks
• Use a lock and a validated prompt

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/10-spreadsheet-operations-dashboard/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/01-sheets-foundations/project-010-spreadsheet-operations-dashboard

Chapters (add timestamps after recording):
00:00 Monday reporting
00:00 Two sources
00:00 A custom menu
00:00 Settings in Script Properties
00:00 Lock the refresh
00:00 Validate and combine
00:00 Dashboard blocks
00:00 Data issues
00:00 Settings dialog
00:00 Debug a menu typo
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Spreadsheet Operations Management Dashboard. Operations data lives in separate sheets kept by different people. In about 9 minutes you will add a custom menu with onOpen and use a lock and a validated prompt. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/10-spreadsheet-operations-dashboard/ #GoogleAppsScript #Automation
```

