# Project 09 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a report generator in Google Apps Script that reads its filters from a settings sheet, validates them, and writes a filtered report and a grouped summary that anyone can rerun.

**Learning objectives**

- Read settings from a sheet
- Validate user input with clear messages
- Filter with one predicate function
- Group by a column the user chooses

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 09
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Expected result verified: With the sample settings (1–15 March, East and West, at least 100, grouped by Rep), Filtered Report lists 7 sales in date order and Report Summary shows Ana 3 sales 1,850, Ben 3 sales 1,350, Cara 1 sale 220 and a Total of 3,420.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Every manager wants a different cut of the data. Expected: The report preview.
2. **Show the settings** — Show: Report Settings. Click: Data tab → Report Settings. Explain: Dates, regions, minimum, grouping. Expected: Six settings.
3. **Settings to object** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Labels become keys. Expected: readSettings highlighted.
4. **Validate** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: Plain messages for bad settings. Expected: parseCriteria highlighted.
5. **Predict** — Show: Sales. Click: Data tab → Sales. Explain: Ask: how many rows will match? (7) Expected: Viewers predict.
6. **The predicate** — Show: Card 3 and the trace. Click: Card 3, Step Through Example. Highlight: card 3. Explain: Each row kept or rejected, with the reason. Expected: ✓ and ✗ rows.
7. **Group** — Show: Card 4. Click: Card 4. Highlight: card 4. Explain: Group by the chosen column. Expected: Grouping highlighted.
8. **Run the generator** — Show: Run tab. Click: Run Application, Report Summary. Explain: Report, summary and the criteria log. Expected: Ana 1,850, Ben 1,350, Cara 220.
9. **Change a setting** — Show: Experiment 1. Click: Experiments → Group by category. Explain: No code change, new report. Expected: Software first.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → More criteria and history. Explain: Ask for a pivot and history, then verify. Expected: The prompt with your code.

**Closing takeaway.** We've built a report generator that takes its criteria from a settings sheet, rejects bad settings with clear messages, filters with one predicate and groups by whatever the user chooses. Try it with your own data.

**Optional extension.** Change > to >= on the end date and show the 15 March sale disappear (investigation 2).

## Complete project lesson (18 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a report generator in Google Apps Script that reads its filters from a settings sheet, validates them, and writes a filtered report and a grouped summary that anyone can rerun.
- Problem: Every manager wants the same data cut a different way: this region, last two weeks, only big deals, grouped by rep. Copying and filtering by hand for each request is slow, and nobody can tell afterwards which filters were used.
- Who uses it: Analysts, sales and operations coordinators, administrators who answer "can you pull…" requests from a shared sheet.

### Architecture — Learn tab, about 2 min

- Click the Read settings stage: Labels become keys; values keep their types.
- Click the Validate criteria stage: Bad settings stop the run with a plain message.
- Click the Filter rows stage: One predicate applies every criterion.
- Click the Group and sort stage: Group by the user's chosen column.
- Click the Report, summary, log stage: The log says exactly what was filtered.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Report Settings sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Create Sales and Report Settings sheets and paste the sample CSVs into A1, or run setupReportGenerator from Setup.gs.

### Build it step by step — Build tab, about 4 min

- Step 1 — Load sales and settings: Open the Data tab and click Load Sample Data. Expected: Sales and Report Settings sheets.
- Step 2 — Read the settings: Read both sheets and turn Report Settings into an object. Click Check Step. Expected: Start Date, End Date, Region, Category, Min Amount, Group By | Region East, West.
- Step 3 — Validate the criteria: Add parseCriteria() and describeCriteria(). Click Check Step. Expected: 2026-03-01 to 2026-03-15; region east, west; category all; min 100; by Rep; Group By Month is rejected.
- Step 4 — Filter and group: Add matches() and buildReport(). Click Check Step. Expected: 7 rows; Ana 1850, Ben 1350, Cara 220.
- Step 5 — Write the report: Write Filtered Report and Report Summary and log the criteria. Click Check Step (it runs twice). Expected: Both tables match; inputs unchanged.

### Code explanation — Code tab, about 4 min

- Card 1 Settings sheet to object (Code.gs lines 32–38): Users edit labels and values they can read; the code never depends on which row a setting is in.
- Card 2 Validate before filtering (Code.gs lines 42–56): Settings are typed by people. Checking them first turns a confusing empty report into a clear instruction.
- Card 3 One predicate for every criterion (Code.gs lines 70–77): Keeping all the rules in one small function makes them easy to read, test and extend.
- Card 4 Group by the user's choice (Code.gs lines 87–97): Letting the user pick the grouping removes the need for three nearly identical reports.
- Card 5 Explain the report in the log (Code.gs lines 104–108): When someone asks "where did this number come from?", the log answers it.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample settings (1–15 March, East and West, at least 100, grouped by Rep), Filtered Report lists 7 sales in date order and Report Summary shows Ana 3 sales 1,850, Ben 3 sales 1,350, Cara 1 sale 220 and a Total of 3,420.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- Sample settings produce the expected Filtered Report — Date range, regions, minimum and sort order.
- Summary and criteria log — Grouping by Rep and the criteria line.
- An invalid Group By stops the run — User-facing validation.
- Missing Report Settings sheet stops with a clear error — Missing input.

### Debugging — Debug tab, about 2 min

- Open The report stopped after a settings edit. Scenario: A colleague typed a new start date and now the report fails with a message about Start Date.
- Click Run the Broken Application. Actual: Exception: Report Settings: Start Date must be a date.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Add data validation (is a valid date) to the Start Date and End Date cells.

### Independent extension — Overview tab, about 1 min

- Pivot and report history: Group by two columns (for example Region × Category) as a pivot table, and append each run's criteria and row count to a Report History sheet.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Paste the provided CSV data into a tab named Sales.
3. Open Extensions → Apps Script.
4. Paste the complete source files (Code.gs first).
5. Save the project.
6. Select generateReport in the function menu.
7. Click Run.
8. Complete the required authorization.
9. Return to Google Sheets.
10. Also create Report Settings. Inspect Filtered Report, Report Summary and the execution log.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Dynamic Filtered Report Generator Driven by a Settings Sheet

**Alternative title:** User-Defined Report Filters and Summaries with Apps Script

**Thumbnail concept:** A Report Settings sheet with dates and regions next to a grouped summary, text "Reports on demand".

**YouTube description:**

```text
Let users choose a date range, regions, categories, a minimum amount and a grouping in a Report Settings sheet; validate those settings, filter the data with one predicate function and write a filtered report plus a grouped summary.

In this lesson you will:
• Read settings from a sheet
• Validate user input with clear messages
• Filter with one predicate function
• Group by a column the user chooses

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/09-dynamic-spreadsheet-report-generator/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/01-sheets-foundations/project-009-dynamic-spreadsheet-report-generator

Chapters (add timestamps after recording):
00:00 Report requests
00:00 Sales and settings
00:00 Settings to object
00:00 Validate the criteria
00:00 One predicate
00:00 Group by any column
00:00 Log the criteria
00:00 Run the generator
00:00 Debug the last day
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Dynamic Spreadsheet Report Generator. Every manager wants the same data cut a different way: this region, last two weeks, only big deals, grouped by rep. In about 8 minutes you will read settings from a sheet and group by a column the user chooses. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/09-dynamic-spreadsheet-report-generator/ #GoogleAppsScript #Automation
```

