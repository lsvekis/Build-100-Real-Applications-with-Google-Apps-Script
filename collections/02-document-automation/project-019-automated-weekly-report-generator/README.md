# Project 19 — Automated Weekly Report Generator

Turn a sheet of daily metrics into a formatted Google Docs report every Monday: the metrics to report come from a configuration sheet, each one is compared with the previous week (with "higher is better" or "lower is better"), broken down by team and summarized in highlights. A time-driven trigger runs it, and a log makes sure each week is reported once.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Docs and Document Automation (Collection 2), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/19-automated-weekly-report-generator/

## Application overview

**Problem.** Every Monday someone filters last week's rows, adds up the numbers, compares them with the week before in a calculator, pastes them into a document and writes a few sentences. It takes an hour, the date range is sometimes wrong, and fewer support tickets get reported as a decline.

**Who uses it.** Team leads, operations and sales managers, and anyone who sends a weekly numbers report.

**Value.** The report arrives on time with the right week, consistent formatting and comparisons that understand which direction is good.

Difficulty: Intermediate · Learning time: 70 min · Video: 9 min quick / 21 min complete

## Learning objectives

- Describe a report with a configuration sheet: column, aggregation, format and direction.
- Calculate the last full Monday–Sunday week, and the week before, in the spreadsheet's time zone.
- Compare two values as a percentage and decide whether the change is good or bad.
- Build a report document with tables, a bulleted list and data notes.
- Run a function on a schedule with a time-driven trigger, installed once.
- Prevent duplicate reports with a log sheet.

## Required services

- DocumentApp
- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities
- ScriptApp (trigger, real Apps Script only)

## Files

- `solution/Code.gs` — Configuration, weeks, comparison and the report document
- `solution/Triggers.gs` — Install or remove the Monday trigger (real Apps Script only)
- `solution/Tests.gs` — Unit tests for weeks, aggregation, comparison and formatting
- `setup/Setup.gs` — Optional: creates the Weekly Reports folder and sample sheets
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
2. Prepare the data: Run setupWeeklyReport() once: it creates the Weekly Reports folder and Metrics and Daily Metrics sheets with two full weeks of sample data ending yesterday. Then run generateWeeklyReport() by hand. When the report looks right, run installWeeklyTrigger() once.
3. Add the files: Code.gs, Triggers.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: setupWeeklyReport() creates the Weekly Reports folder and saves its ID in Script Properties.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **generateWeeklyReport** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script opens other files, Google lists Docs and Drive access. Read the list before you allow it.
9. Verify: A Weekly Report document appears in Weekly Reports and Report Log has a row for last week. After installWeeklyTrigger(), the Triggers page lists one weekly trigger.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Daily Metrics**

```csv
Date,Team,Orders,Revenue,Tickets,Satisfaction
2026-03-02,North,35,1680,8,4.4
2026-03-02,South,25,1300,6,4.2
2026-03-03,North,28,1344,7,4.6
2026-03-03,South,20,1040,8,4.1
2026-03-04,North,32,1536,6,4.3
2026-03-04,South,24,1248,5,4
2026-03-05,North,25,1200,9,4.5
2026-03-05,South,19,988,7,4.5
2026-03-06,North,29,1392,8,4.2
2026-03-06,South,23,1196,4,4.4
2026-03-07,North,33,1584,7,4.4
2026-03-07,South,18,936,6,4.3
2026-03-08,North,26,1248,6,4.6
2026-03-08,South,22,1144,8,4.2
2026-03-09,North,30,1440,9,4.3
2026-03-09,South,26,1352,5,4.1
2026-03-10,North,34,1632,8,4.5
2026-03-10,South,21,1092,7,4
2026-03-11,North,27,1296,7,4.2
2026-03-11,South,25,1300,4,4.5
2026-03-12,North,31,1488,6,4.4
2026-03-12,South,20,1040,6,4.4
2026-03-13,North,35,1680,9,4.6
2026-03-13,South,24,1248,8,4.3
2026-03-14,North,28,1344,8,4.3
2026-03-14,South,19,988,5,4.2
2026-03-15,North,32,1536,7,4.5
2026-03-15,South,23,1196,7,4.1
```

**Metrics**

```csv
Metric,Column,Aggregation,Format,Higher Is Better
Orders,Orders,sum,number,yes
Revenue,Revenue,sum,money,yes
Support tickets,Tickets,sum,number,no
Satisfaction,Satisfaction,average,decimal,yes
```

**Report Log**

```csv
Week Start,Week End,Document URL,Status
2026-03-02,2026-03-08,virtual://docs/earlier-week,Created
```

## Expected output

**Weekly report for March 9–15 (simulated Google Doc)** (`generateWeeklyReport()` on the sample data)

Document **Weekly Report 2026-03-09 to 2026-03-15** (Google Docs, in My Drive / Weekly Reports):

```text
Weekly Report
March 9 – March 15, 2026 · compared with March 2 – March 8
Summary
Metric	This week	Last week	Change
Orders	375	359	+4.5% ▲
Revenue	$18,632	$17,836	+4.5% ▲
Support tickets	96	95	+1.1% ▲
Satisfaction	4.3	4.3	-0.5% ▼
By team
Team	Orders	Revenue	Support tickets	Satisfaction
North	217	$10,416	54	4.4
South	158	$8,216	42	4.2
Highlights
Revenue improved (+4.5%)
Orders improved (+4.5%)
Support tickets got worse (+1.1%)
Satisfaction got worse (-0.5%)
Data notes
All rows were used.
```

Execution log:

```
Created report for 2026-03-09 to 2026-03-15 · 14 rows this week, 14 last week, 0 skipped
```

**Report Log after the run** (`generateWeeklyReport()` on the sample data)

```csv
Week Start,Week End,Document URL,Status
2026-03-02,2026-03-08,virtual://docs/earlier-week,Created
2026-03-09,2026-03-15,virtual://docs/virtual-doc-0001,Created
```

Execution log:

```
Created report for 2026-03-09 to 2026-03-15 · 14 rows this week, 14 last week, 0 skipped
```

**Execution log** (`generateWeeklyReport()` on the sample data)

Execution log:

```
Created report for 2026-03-09 to 2026-03-15 · 14 rows this week, 14 last week, 0 skipped
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The report has the exact expected text — locally verified in the academy simulator
- Summary table values — locally verified in the academy simulator
- Report Log records the week — locally verified in the academy simulator
- Log names the week and row counts — locally verified in the academy simulator
- A missing column stops the run — locally verified in the academy simulator
- Running twice creates one report — locally verified in the academy simulator
- Table headers are shaded — locally verified in the academy simulator
- Larger data: a new team, a text date, a text value, a blank row — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the sheets once and a report can be built from them — locally verified in the academy simulator
- Real Apps Script: the Monday trigger — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Report Log is checked first, so a week is reported once (test t6).
- **data is missing:** Missing sheets, columns, an unknown aggregation or the folder property stop the run before anything is created. Rows with invalid dates or values are skipped and counted in Data notes. A metric with no data shows "no data" and no comparison.
- **a service fails:** If the run fails, nothing is logged, so the next trigger or a manual run tries again. Failed trigger runs are emailed to the trigger's owner by Google.
- **permissions:** Spreadsheets, Google Docs and Google Drive access, plus permission to run when you are not present (for the trigger). It never emails or shares the report.
- **resources created or modified:** Creates one Google Doc per week in Weekly Reports and one Report Log row. installWeeklyTrigger() creates one trigger.
- **recovery:** Fix the data or configuration and run generateWeeklyReport by hand. To rebuild a week, delete its Report Log row (and the old document if you want).

## Exercises

See `exercises/README.md`: Read the weekly report; A different report name; Say how much data was used; Test an unchanged value; Weekly trend sheet.

## AI prompts

See `prompts/README.md`: Plan weekly report generator for your data; Explain the weekly report generator code; Smarter weekly metrics; Debug the weekly report generator; Refactor the weekly report generator for production.

## Troubleshooting

- **Missing column in Daily Metrics: …** — A Metrics row names a column that is not a Daily Metrics header; fix the spelling.
- **Report for the week of … already exists** — That week is in Report Log. Delete its row to rebuild it.
- **The report runs twice every Monday** — Two triggers are installed; run removeWeeklyTrigger() and then installWeeklyTrigger() once.
- **Exception: No item with the given ID could be found…** — The ID in Script Properties is wrong or the file was deleted. Run the setup function again, or paste the ID from the file's URL (the part between /d/ and /edit).
- **Script function not found: generateWeeklyReport** — Save the project (Ctrl+S / Cmd+S) and choose generateWeeklyReport in the function menu before clicking Run.

## Reset

Delete Report Log rows to rebuild weeks and run removeWeeklyTrigger() to stop the schedule. The script never deletes reports.

## Extension idea

**Targets and traffic lights.** Add a Target column to Metrics and show, for each metric, whether this week met its target, with a coloured Status cell in the Summary table.

- Target is optional; empty means no target.
- Met when the value is on the right side of the target for its direction.
- The Status cell is green (#d9ead3) when met and red (#f4cccc) when not.
- Highlights mention missed targets first.

## Official documentation

- [ScriptApp.newTrigger()](https://developers.google.com/apps-script/reference/script/script-app#newTrigger(String))
- [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)
- [ClockTriggerBuilder](https://developers.google.com/apps-script/reference/script/clock-trigger-builder)
- [Body.appendTable()](https://developers.google.com/apps-script/reference/document/body#appendTable(String[][]))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
