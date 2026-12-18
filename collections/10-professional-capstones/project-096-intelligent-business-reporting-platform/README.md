# Project 96 — Intelligent Business Reporting Platform

A weekly reporting platform that combines spreadsheet metrics, automated reports and AI-assisted analysis. Metrics are rows in a sheet (column, sum, average or count, and an optional target). The script calculates every number for this week and the week before, writes a report Doc with tables, and asks Gemini only for a short summary of those numbers. If the summary quotes any number that is not in the tables, it is withheld and the report goes out with the numbers alone. One report per week, recorded in a sheet, built by a Monday trigger.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Capstone Applications (Collection 10), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/96-intelligent-business-reporting-platform/

## Application overview

**Problem.** Weekly reports take a morning to compile, and an AI summary written straight from raw data can quote numbers that are wrong or invented. Managers need numbers they can trust and a summary that only repeats them.

**Who uses it.** Operations, sales and finance teams who report from Google Sheets every week.

**Value.** A report every Monday without copying, numbers calculated by code, and an AI summary that is checked against them before anyone reads it.

Difficulty: Advanced · Learning time: 100 min · Video: 12 min quick / 32 min complete

## Learning objectives

- Define report metrics as configuration rows instead of code.
- Clean data before calculating, and report what was skipped.
- Calculate every number in code: this week, the previous week, the change and the target status.
- Ask AI to summarise numbers it is given, never to calculate them.
- Withhold an AI summary that quotes a number that is not in the tables.
- Build one report per week, recorded in a sheet, with a weekly trigger.

## Required services

- Gemini API
- SpreadsheetApp
- DocumentApp
- DriveApp
- UrlFetchApp
- LockService
- ScriptApp

## Files

- `solution/Code.gs` — Metrics, cleaning, calculation, summary check and the report Doc
- `solution/Gemini.gs` — Shared Gemini client (same as Collection 8)
- `solution/Tests.gs` — Unit tests (no sheets, no requests)
- `setup/Setup.gs` — Optional: creates Sales, Metrics and Reports
- `solution/appsscript.json` — Manifest: scopes and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
2. Prepare the data: Run setupReporting() for Sales (with practice rows), Metrics and Reports. Create a folder for reports and save its ID as REPORT_FOLDER_ID in Script Properties.
3. Add the files: Code.gs, Gemini.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.
6. Advanced services: None.
7. Choose **buildWeeklyReport (or Reports → Build this week's report after reloading); installWeeklyTrigger when it works.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: A Doc named Weekly report <date> appears with both tables; the AI summary is either checked or absent with the reason; a second run does nothing.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- See, edit, create and delete your Drive files (drive), to create and move report Docs; nothing is shared or deleted.
- See and edit your Docs (documents), to write the reports.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Sales**

```csv
Date,Region,Product,Units,Revenue
2026-03-02,North,Laptops,18,16200
2026-03-03,South,Laptops,12,10800
2026-03-04,North,Monitors,30,6000
2026-03-05,South,Keyboards,40,2000
2026-03-06,North,Keyboards,50,2500
2026-03-07,South,Monitors,20,4000
2026-03-09,North,Laptops,20,18000
2026-03-10,South,Laptops,15,13500
2026-03-11,North,Monitors,40,8000
2026-03-11,North,Laptops,3,n/a
2026-03-12,South,Monitors,25,5000
2026-03-12,North,Keyboards,60,3000
2026-03-13,South,Keyboards,50,2500
next week,South,Monitors,5,1000
2026-03-14,North,Laptops,5,4500
2026-03-15,South,Monitors,10,2000
```

**Metrics**

```csv
Metric ID,Label,Column,Aggregate,Target
M1,Revenue,Revenue,sum,50000
M2,Units sold,Units,sum,250
M3,Average order,Revenue,average,
M4,Orders,Revenue,count,
```

**Reports**

```csv
Week starting,Doc ID,AI summary,Tokens,Built
2026-03-02,virtual-doc-week0302,Checked,690,2026-03-09 07:00:00
```

**Weekly report 2026-03-02** (Google Docs template (simulated), `data/sample-weekly-report-2026-03-02.txt`)

```text
Weekly business report: 2026-03-02 to 2026-03-08
Numbers are calculated by the script from the Sales sheet.
```

## Expected output

**Execution log of buildWeeklyReport** (`buildWeeklyReport()` on the sample data)

Execution log:

```
Report for 2026-03-09 to 2026-03-15: 4 metric(s), 2 row(s) skipped, AI summary Checked (503 tokens). Nothing was sent.
```

**The metrics table in the report (simulated Doc)** (`buildWeeklyReport()` on the sample data)

Execution log:

```
Report for 2026-03-09 to 2026-03-15: 4 metric(s), 2 row(s) skipped, AI summary Checked (503 tokens). Nothing was sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The weekly report — locally verified in the academy simulator
- A second run does nothing — locally verified in the academy simulator
- An invented number withholds the summary — locally verified in the academy simulator
- Only calculated numbers are sent — locally verified in the academy simulator
- A built week is skipped — locally verified in the academy simulator
- A failed week is rebuilt into the same Doc and row — locally verified in the academy simulator
- An unsupported aggregate stops the run — locally verified in the academy simulator
- One weekly trigger — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real report — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** A week with a Checked or Withheld summary is never built again; a Waiting or Failed week is rebuilt into the same Doc and Reports row.
- **data is missing:** An unsupported aggregate or a metric column missing from Sales stops the run with a message. Rows without a date or with text in a metric column are skipped and counted in the report. Missing REPORT_FOLDER_ID stops the run.
- **a service fails:** A failed request (after one retry for 429/5xx) or an answer that breaks the schema leaves the report without a summary, with the reason; the next run asks again. A lock stops two runs building at once.
- **permissions:** The current spreadsheet, Drive (create, move and find report Docs), Docs (write them), triggers, and external requests limited by urlFetchWhitelist to generativelanguage.googleapis.com.
- **resources created or modified:** Creates one report Doc per week in your folder and writes Reports and AI Exchange. Sends only the calculated metric lines and region totals to the AI service you use. Nothing is sent to people.
- **recovery:** Delete a week's Reports row to build that week again (the Doc is rewritten). Fix Metrics and run again after an error.

## Exercises

See `exercises/README.md`: Read the report; Shorter status words; Which weeks are built?; Test decimals; The largest order.

## AI prompts

See `prompts/README.md`: Plan weekly reporting platform for your data; Explain the weekly reporting platform code; Grow the reports; Debug the weekly reporting platform; Refactor the weekly reporting platform for production.

## Troubleshooting

- **Add REPORT_FOLDER_ID in Script Properties** — Copy the folder ID from the folder's URL (the part after /folders/) into Script Properties.
- **Metrics: the column … is not in Sales.** — Use a column header exactly as it appears in row 1 of Sales.
- **Gemini answered 400: … model …** — GEMINI_MODEL is not a current model name. Copy one from the Gemini models page into Script Properties.
- **Gemini answered 403 or 401** — The key is wrong, restricted or missing access to the Gemini API. Create a new key in Google AI Studio and paste it into Script Properties.
- **The answer for … does not follow the schema** — The model's JSON did not match. Nothing was written. Run again, simplify the prompt, or check the pasted answer in AI Exchange.
- **Waiting for a pasted answer** — No key is set, so the script is in bring-your-own-AI mode. Copy the prompt from AI Exchange, paste the JSON answer into Response, then run again.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Remove the weekly trigger, delete the report Docs you made, delete the Sales, Metrics, Reports and AI Exchange sheets, and remove your key from Script Properties when done.

## Extension idea

**A chart in the report.** Add a bar chart of revenue by region to the report: build it from a temporary range with Charts or an embedded sheet chart, insert it as an image, and remove the temporary range.

- The chart uses the calculated region totals.
- The Doc is still written if the chart fails.
- Existing tests pass.

## Official documentation

- [Body.appendTable](https://developers.google.com/apps-script/reference/document/body#appendTable(String))
- [ClockTriggerBuilder.onWeekDay](https://developers.google.com/apps-script/reference/script/clock-trigger-builder#onWeekDay(Weekday))
- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
