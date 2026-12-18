# Project 19 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build a weekly report in Google Apps Script that knows which week to report, which direction is good for each metric, and runs itself every Monday.

**Learning objectives**

- Configure metrics in a sheet
- Find the last full week
- Judge changes by direction
- Schedule with a trigger

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 19
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- Expected result verified: With the simulated clock on Monday, March 16, 2026, the report covers March 9–15 and compares it with March 2–8. Orders rose from 359 to 375 (+4.5% ▲, improved). Support tickets rose from 95 to 96, which is reported as "got worse" because fewer tickets is better. A By team table shows North and South, and the run is recorded in Report Log so a second run that week does nothing.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: An hour of copying every Monday. Expected: The preview paragraph.
2. **Show the configuration** — Show: Metrics sheet. Click: Data tab → Metrics. Explain: Column, aggregation, format, direction. Expected: Four metrics.
3. **The weeks** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Last full Monday to Sunday. Expected: reportWeeks highlighted.
4. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 4. Explain: Ask: is the ticket change good? Expected: Each metric with its verdict.
5. **Direction** — Show: Card 4. Click: Card 4. Highlight: card 4. Explain: (change > 0) === higherIsBetter. Expected: compare highlighted.
6. **Run it** — Show: Run tab. Click: Run Application. Explain: Open the report. Expected: Weekly Report in Weekly Reports.
7. **Once per week** — Show: Report Log. Click: Report Log tab. Highlight: card 6. Explain: Run again: nothing new. Expected: One new row.
8. **The trigger** — Show: Code tab, Triggers.gs. Click: Triggers.gs. Explain: Installed once, by you. Expected: installWeeklyTrigger.
9. **Change the configuration** — Show: Experiment 2. Click: Experiments → Add an average metric. Explain: A new metric without code. Expected: A new Summary row.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Smarter weekly metrics. Explain: Targets and ratios, verified by tests. Expected: The prompt with your code.

**Closing takeaway.** We've built a weekly report that picks the right week, understands which changes are good and runs on its own. Configure your own metrics and install the trigger when you're happy with it.

**Optional extension.** Show investigation 2: how < instead of <= drops Sundays.

## Complete project lesson (21 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a weekly report in Google Apps Script that knows which week to report, which direction is good for each metric, and runs itself every Monday.
- Problem: Every Monday someone filters last week's rows, adds up the numbers, compares them with the week before in a calculator, pastes them into a document and writes a few sentences. It takes an hour, the date range is sometimes wrong, and fewer support tickets get reported as a decline.
- Who uses it: Team leads, operations and sales managers, and anyone who sends a weekly numbers report.

### Architecture — Learn tab, about 2 min

- Click the Metrics configuration stage: The report is described in a sheet.
- Click the Report weeks stage: Monday to Sunday, in the right time zone.
- Click the Split rows stage: Inclusive ranges with date keys.
- Click the Compare stage: Direction-aware.
- Click the Report and log stage: Once per week.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Daily Metrics sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
- Data: Run setupWeeklyReport() once: it creates the Weekly Reports folder and Metrics and Daily Metrics sheets with two full weeks of sample data ending yesterday. Then run generateWeeklyReport() by hand. When the report looks right, run installWeeklyTrigger() once.

### Build it step by step — Build tab, about 5 min

- Step 1 — Load two weeks of metrics: Open the Data tab and click Load Sample Data. Expected: Daily Metrics, Metrics and Report Log sheets.
- Step 2 — Read the configuration: Read Metrics and check every configured column exists. Click Check Step. Expected: 4 metrics … · 28 data rows.
- Step 3 — Find the weeks and compare: Write reportWeeks(), splitRows(), aggregate() and compare(). Click Check Step. Expected: 14 rows in each week; tickets got worse.
- Step 4 — Build the report: Write buildReport_(). Click Check Step. Expected: The report in Weekly Reports with two tables and highlights.
- Step 5 — Log the week: Check Report Log first and append the week after the report. Click Check Step (it runs twice). Expected: One report; the second run says it already exists.

### Code explanation — Code tab, about 4 min

- Card 1 The report described in a sheet (Code.gs lines 56–68): Adding, removing or renaming a metric is a sheet edit, not a code change.
- Card 2 The last full week (Code.gs lines 74–80): Whether it runs on Monday at 7 a.m. or is run by hand on Thursday, the report covers the same complete week.
- Card 3 Sort rows into weeks (Code.gs lines 85–98): Bad rows are counted and reported instead of silently changing the totals.
- Card 4 Good or bad change (Code.gs lines 109–113): Ten more support tickets is not an improvement; the report must say so.
- Card 5 Numbers people can read (Code.gs lines 126–130): Readers scan arrows and signs before they read numbers.
- Card 6 One report per week (Code.gs lines 33–37): Triggers can fire twice, and people press Run by hand; the week is still reported once.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the simulated clock on Monday, March 16, 2026, the report covers March 9–15 and compares it with March 2–8. Orders rose from 359 to 375 (+4.5% ▲, improved). Support tickets rose from 95 to 96, which is reported as "got worse" because fewer tickets is better. A By team table shows North and South, and the run is recorded in Report Log so a second run that week does nothing.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- The report has the exact expected text — Weeks, values, changes, highlights.
- Summary table values — Aggregation and formatting.
- Report Log records the week — appendRow().
- Log names the week and row counts — 14 rows per week.

### Debugging — Debug tab, about 2 min

- Open Monday's report failed. Scenario: Someone renamed a metric's column in the Metrics sheet. The Monday trigger failed and no report was created.
- Click Run the Broken Application. Actual: Error: Missing column in Daily Metrics: Ticket
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use a dropdown on Metrics!B:B with the Daily Metrics headers.

### Independent extension — Overview tab, about 1 min

- Targets and traffic lights: Add a Target column to Metrics and show, for each metric, whether this week met its target, with a coloured Status cell in the Summary table.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Triggers.gs and Setup.gs (and Tests.gs).
4. Save the project.
5. Run setupWeeklyReport and complete the authorization (Sheets, Docs and Drive).
6. Run generateWeeklyReport and open the report.
7. Run it again and show the "already exists" message.
8. Run installWeeklyTrigger and authorize it.
9. Open the Triggers page (clock icon) and show the Monday trigger.
10. Explain how to remove it with removeWeeklyTrigger.

## Publication resources

**Video title:** Google Apps Script Tutorial — Automatic Weekly Reports in Google Docs from Sheets Data

**Alternative title:** Scheduled Weekly Metrics Report with Apps Script Triggers

**Thumbnail concept:** A weekly report with ▲ ▼ changes next to a clock icon, text "Every Monday, automatically".

**YouTube description:**

```text
Turn a sheet of daily metrics into a formatted Google Docs report every Monday: the metrics to report come from a configuration sheet, each one is compared with the previous week (with "higher is better" or "lower is better"), broken down by team and summarized in highlights. A time-driven trigger runs it, and a log makes sure each week is reported once.

In this lesson you will:
• Configure metrics in a sheet
• Find the last full week
• Judge changes by direction
• Schedule with a trigger

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/19-automated-weekly-report-generator/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/02-document-automation/project-019-automated-weekly-report-generator

Chapters (add timestamps after recording):
00:00 The Monday report
00:00 Metrics configuration
00:00 The last full week
00:00 Splitting rows
00:00 Comparing weeks
00:00 Good or bad change
00:00 Building the report
00:00 Once per week
00:00 The trigger
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Automated Weekly Report Generator. Every Monday someone filters last week's rows, adds up the numbers, compares them with the week before in a calculator, pastes them into a document and writes a few sentences. In about 9 minutes you will configure metrics in a sheet and schedule with a trigger. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/19-automated-weekly-report-generator/ #GoogleAppsScript #Automation
```

