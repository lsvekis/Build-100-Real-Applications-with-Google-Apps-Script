# Project 01 — Recording guide

## Quick demonstration (6 minutes)

**Opening hook.** In this lesson, we're going to use Google Apps Script to transform a simple spreadsheet containing sales records into an automated sales dashboard. We'll read the spreadsheet data, calculate totals by region and generate a new worksheet containing the results. You'll also see how JavaScript arrays and Maps can make spreadsheet automation much easier.

**Learning objectives**

- Read a whole sheet into a 2D array with getValues()
- Skip invalid rows with a clear validation rule
- Group totals by region with a Map
- Write results in one setValues() call

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 01
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Expected result verified: After you run buildSalesDashboard, a Dashboard sheet shows Region | Total Sales with East 1350, West 650 and Grand Total 2000, and the execution log shows {"processed":4,"grandTotal":2000}.

**Recording walkthrough**

1. **Introduce the application** — Show: The Overview tab with the final Dashboard preview. Click: Overview tab. Explain: Automating a repetitive weekly report: turning raw rows into a summary. Expected: The preview table East 1350, West 650, Grand Total 2000.
2. **Show the sample spreadsheet** — Show: The Sales sheet in the virtual Sheets preview. Click: Data tab → Sales sheet tab. Explain: Product, Region and Sales columns; each row is one transaction. Expected: 4 records under a header row.
3. **Predict the result** — Show: The Sales sheet. Explain: Ask viewers to calculate the East and West totals before running anything. Do not reveal them yet. Expected: Viewers pause and add up the numbers.
4. **Open the source code** — Show: Code.gs in the Code tab. Click: Code tab → card 1 Connect to Google Sheets. Highlight: card 1. Explain: SpreadsheetApp.getActiveSpreadsheet() and getSheetByName() connect the script to the Sales tab; the guard stops with a clear error. Expected: Lines highlighted, the rest dimmed.
5. **Explain data retrieval** — Show: Card 2 and the Inspector. Click: Next card, then Step Through Example. Highlight: card 2. Explain: getDataRange().getValues() returns a 2D array; slice(1) removes the header row. Expected: The inspector shows rows with 5 entries and 4 records.
6. **Explain the processing loop** — Show: Card 3. Click: Next card. Highlight: card 3. Explain: for...of with destructuring; invalid rows are skipped with continue. Expected: The loop and validation condition highlighted.
7. **Explain the Map** — Show: Card 4 and the trace. Click: Next card. Highlight: card 4. Explain: Show totals accumulating: East → 1200, then West → 450, East → 1350, West → 650. Expected: The Map state after each record.
8. **Run the application** — Show: The Run tab. Click: Run Application, then the Dashboard sheet tab. Highlight: card 5. Explain: Batch write with setValues() and the execution log. Expected: East 1350, West 650, Grand Total 2000; log {"processed":4,"grandTotal":2000}.
9. **Modify the data** — Show: The Sales sheet. Click: Change cell C2 to 1500, then Run Application. Type: `1500`. Explain: The application processes the current data rather than relying on hardcoded totals. Expected: East 1650, Grand Total 2300.
10. **Show the independent extension** — Show: The AI Prompts tab, prompt 3. Click: AI Prompts tab → Extend the dashboard with more metrics. Explain: AI can add average sales and product summaries; test what it gives you against known values. Expected: The prompt with your current code and data included.

**Closing takeaway.** We've created a reusable Google Apps Script application that reads spreadsheet data, validates records, calculates totals and automatically generates a dashboard. Try adding more products or regions, and then extend the application to calculate additional business metrics.

**Optional extension.** Show the production variation: run buildSalesDashboardSafe twice with a note in column D of Sales Dashboard and show that the note survives.

## Complete project lesson (14 minutes)

### The problem — Overview tab, about 1 min

- In this lesson, we're going to use Google Apps Script to transform a simple spreadsheet containing sales records into an automated sales dashboard. We'll read the spreadsheet data, calculate totals by region and generate a new worksheet containing the results. You'll also see how JavaScript arrays and Maps can make spreadsheet automation much easier.
- Problem: A small team logs every sale in a spreadsheet. Each Monday someone copies the rows into a calculator, adds up the East and West regions by hand and pastes the totals into a summary. It takes time, and one mistyped amount or blank row silently breaks the totals.
- Who uses it: Sales coordinators, small business owners, team leads and anyone who summarizes a list of transactions every week.

### Architecture — Learn tab, about 1 min

- Click the Sales sheet stage: The script finds the Sales tab in the spreadsheet it is bound to.
- Click the Read values stage: One call reads the whole table; slice(1) drops the header row.
- Click the Validate stage: Rows with a missing product, region or non-numeric amount are skipped with continue.
- Click the Group by region stage: Each amount is added to its region's running total and to the grand total.
- Click the Dashboard sheet stage: The result is written in one batch call and a summary is logged.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Sales sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Create a sheet named Sales and paste the CSV from the Data tab into A1 (File → Import → Upload → Replace current sheet also works), or run setupSalesSheet from Setup.gs.

### Build it step by step — Build tab, about 3 min

- Step 1 — Load the sample data: Open the Data tab and click Load Sample Data. Expected: The Sales sheet shows 4 records under a header row.
- Step 2 — Connect to the Sales sheet: In the Build tab editor, replace the Step 2 TODO with the connection code, then click Check Step. Expected: The function runs without an error. With the Sales sheet missing it stops with "Sales sheet not found."
- Step 3 — Read the rows: Add the getDataRange().getValues() and slice(1) lines and log the record count. Click Check Step. Expected: The execution log shows 4 records.
- Step 4 — Validate and total by region: Add the Map, the for...of loop with the validation condition and the totals.set line. Log the Map. Click Check Step. Expected: The log shows Map(2) [["East",1350],["West",650]].
- Step 5 — Write the Dashboard sheet: Build the output array, get or create the Dashboard sheet, clear it and write with setValues(). Click Check Step. Expected: A Dashboard sheet appears with East 1350, West 650 and Grand Total 2000.
- Step 6 — Log the summary and run twice: Add the console.log({ processed, grandTotal }) call. Click Check Step, which runs the function twice. Expected: The log shows {"processed":4,"grandTotal":2000} and the second run leaves the same 4-row Dashboard.

### Code explanation — Code tab, about 3 min

- Card 1 Connect to Google Sheets (Code.gs lines 8–12): Every later step needs the Sales sheet. Failing early with a readable message is what a user can act on.
- Card 2 Retrieve spreadsheet data (Code.gs lines 15–16): Reading everything in one call is much faster than reading cell by cell, and arrays are easy to process with JavaScript.
- Card 3 Validate and process records (Code.gs lines 22–29): One bad row should not ruin every total. Skipping invalid rows keeps the dashboard correct for the valid data.
- Card 4 Aggregate sales (Code.gs lines 32–38): Grouping is the heart of most reports: total by region, by product, by month. A Map makes the grouping key explicit.
- Card 5 Write results (Code.gs lines 41–60): One batch write is fast and keeps the sheet consistent. Logging gives a quick check without opening the sheet.

### Execution — Run tab, about 1 min

- Click Run Application.
- Expected: After you run buildSalesDashboard, a Dashboard sheet shows Region | Total Sales with East 1350, West 650 and Grand Total 2000, and the execution log shows {"processed":4,"grandTotal":2000}.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 1 min

- Click Run Tests: 11 local tests should pass.
- Sample data produces the expected Dashboard — Normal input: totals by region and a grand total.
- Execution log reports processed and grandTotal — The log is how you verify a run without opening the sheet.
- Invalid rows are skipped — Text amounts, blank products, blank regions and blank amounts must not affect totals.
- Missing Sales sheet stops with a clear error — Missing configuration must fail early and change nothing.

### Debugging — Debug tab, about 2 min

- Open The dashboard that cannot find its data. Scenario: A colleague renamed the input tab to "sales" while tidying the spreadsheet. Now the dashboard will not build.
- Click Run the Broken Application. Actual: Exception: Sales sheet not found.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep sheet names in one constant, document them in the README, and consider protecting the input tab name. The production variation reads the name from SALES_CONFIG.

### Independent extension — Overview tab, about 1 min

- Monthly regional dashboard: Add a Date column to the Sales sheet and build a second dashboard that totals sales by region for each month, with months as columns.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Paste the provided CSV data into a tab named Sales.
3. Open Extensions → Apps Script.
4. Paste the complete Code.gs source.
5. Save the project.
6. Select buildSalesDashboard in the function menu.
7. Click Run.
8. Complete the required authorization.
9. Return to Google Sheets.
10. Inspect the generated Dashboard worksheet.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build an Automated Sales Dashboard in Google Sheets

**Alternative title:** Apps Script Sales Dashboard in 6 Minutes

**Thumbnail concept:** Split screen: a messy Sales sheet on the left, a clean Dashboard with East 1350 / West 650 / 2000 on the right, the text "Automate it" and the Apps Script logo.

**YouTube description:**

```text
Turn a sheet of sales transactions into a Dashboard sheet that totals sales by region, skips invalid rows and reports how many records it processed.

In this lesson you will:
• Read a whole sheet into a 2D array with getValues()
• Skip invalid rows with a clear validation rule
• Group totals by region with a Map
• Write results in one setValues() call

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/01-automated-sales-dashboard/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/01-sheets-foundations/project-001-automated-sales-dashboard

Chapters (add timestamps after recording):
00:00 The problem
00:00 The Sales data
00:00 Connect to the sheet
00:00 Read values as a 2D array
00:00 Validate records
00:00 Group with a Map
00:00 Write with setValues
00:00 Run and change the data
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Automated Sales Dashboard. A small team logs every sale in a spreadsheet. In about 6 minutes you will read a whole sheet into a 2D array with getValues() and write results in one setValues() call. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/01-automated-sales-dashboard/ #GoogleAppsScript #Automation
```

