# Project 09 — Dynamic Spreadsheet Report Generator

Let users choose a date range, regions, categories, a minimum amount and a grouping in a Report Settings sheet; validate those settings, filter the data with one predicate function and write a filtered report plus a grouped summary.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Sheets Foundations (Collection 1), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/09-dynamic-spreadsheet-report-generator/

## Application overview

**Problem.** Every manager wants the same data cut a different way: this region, last two weeks, only big deals, grouped by rep. Copying and filtering by hand for each request is slow, and nobody can tell afterwards which filters were used.

**Who uses it.** Analysts, sales and operations coordinators, administrators who answer "can you pull…" requests from a shared sheet.

**Value.** Non-programmers change the report by editing a settings sheet; bad settings are rejected with a clear message; the log records exactly which criteria produced the report.

Difficulty: Intermediate · Learning time: 65 min · Video: 8 min quick / 18 min complete

## Learning objectives

- Read user-defined settings from a sheet into an object.
- Validate settings and stop with a message a non-programmer understands.
- Write one predicate function that applies every criterion, with blank meaning "all".
- Filter by an inclusive date range and by case-insensitive lists.
- Group filtered rows by a user-chosen column and sort groups by total.
- Record the criteria used in the log so every report can be explained.

## Required services

- SpreadsheetApp
- Utilities

## Files

- `solution/Code.gs` — Settings, validation, the matches() predicate and the pure buildReport()
- `solution/Tests.gs` — Unit tests for settings, criteria and grouping
- `setup/Setup.gs` — Optional: creates the two input sheets with sample data
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Create Sales and Report Settings sheets and paste the sample CSVs into A1, or run setupReportGenerator from Setup.gs.
3. Add the files: Code.gs, Tests.gs (optional), Setup.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **generateReport** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Filtered Report lists 7 sales from 2 to 15 March; Report Summary shows Ana 1,850, Ben 1,350, Cara 220 and Total 3,420. The log shows the criteria line.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid`, `noMatches` (one CSV per sheet, plus JSON).

**Sales**

```csv
Date,Region,Category,Rep,Amount
2026-02-26,East,Hardware,Ana,400
2026-03-02,East,Software,Ana,1200
2026-03-03,West,Hardware,Ben,300
2026-03-04,East,Hardware,Cara,80
2026-03-05,North,Services,Dev,950
2026-03-06,West,Software,Ben,640
2026-03-09,East,Services,Cara,220
2026-03-10,West,Hardware,Ana,150
2026-03-12,East,Software,Ana,500
2026-03-15,west,Services,Ben,410
2026-03-16,East,Software,Cara,700
```

**Report Settings**

```csv
Setting,Value
Start Date,2026-03-01
End Date,2026-03-15
Region,"East, West"
Category,
Min Amount,100
Group By,Rep
```

## Expected output

**Filtered Report sheet** (`generateReport()` on the sample data)

```csv
Date,Region,Category,Rep,Amount
2026-03-02,East,Software,Ana,1200
2026-03-03,West,Hardware,Ben,300
2026-03-06,West,Software,Ben,640
2026-03-09,East,Services,Cara,220
2026-03-10,West,Hardware,Ana,150
2026-03-12,East,Software,Ana,500
2026-03-15,west,Services,Ben,410
```

Execution log:

```
2026-03-01 to 2026-03-15; region east, west; category all; min 100; by Rep → 7 rows
```

**Report Summary sheet** (`generateReport()` on the sample data)

```csv
Rep,Count,Total,Average
Ana,3,1850,616.67
Ben,3,1350,450
Cara,1,220,220
Total,7,3420,488.57
```

Execution log:

```
2026-03-01 to 2026-03-15; region east, west; category all; min 100; by Rep → 7 rows
```

**Execution log** (`generateReport()` on the sample data)

Execution log:

```
2026-03-01 to 2026-03-15; region east, west; category all; min 100; by Rep → 7 rows
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Sample settings produce the expected Filtered Report — locally verified in the academy simulator
- Summary and criteria log — locally verified in the academy simulator
- An invalid Group By stops the run — locally verified in the academy simulator
- Missing Report Settings sheet stops with a clear error — locally verified in the academy simulator
- No matching rows: header and Total 0 — locally verified in the academy simulator
- Larger dataset: blank rows, missing amounts and spacing; inputs unchanged — locally verified in the academy simulator
- Running twice gives the same result — locally verified in the academy simulator
- Changing a setting changes the next run — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup does not overwrite existing sheets — locally verified in the academy simulator
- Real Sheets: typed dates and time zone — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Both output sheets are cleared and rebuilt from the inputs each run (tests t7 and t8).
- **data is missing:** Missing sheets and invalid settings stop the run with "Report Settings: …" messages. Rows without a date or amount never match. No matches gives a header and Total 0.
- **a service fails:** Inputs are never written. If a run fails between the two writes, run it again.
- **permissions:** Spreadsheet access for the bound file only (@OnlyCurrentDoc).
- **resources created or modified:** Creates or rewrites Filtered Report and Report Summary. Never changes Sales or Report Settings.
- **recovery:** Correct the setting named in the error and run again.

## Exercises

See `exercises/README.md`: Read the generator; Largest sales first; Add a Rep filter; Test the inclusive end date; List the available options.

## AI prompts

See `prompts/README.md`: Plan report generator for your data; Explain the report generator code; More criteria and history; Debug the report generator; Refactor the report generator for production.

## Troubleshooting

- **Exception: Report Settings: Start Date must be a date.** — Type the date in a format your spreadsheet recognizes (for example 2026-03-01); it should be right-aligned.
- **The report is empty** — Read the criteria line in the log. A misspelled region or category, or a Min Amount that is too high, matches nothing.
- **Exception: Missing column in Sales: …** — The Sales headers must be Date, Region, Category, Rep and Amount.
- **Script function not found: generateReport** — Save the project (Ctrl+S / Cmd+S) and choose generateReport in the function menu before clicking Run.

## Reset

Delete Filtered Report and Report Summary; they are rebuilt on the next run. Sales and Report Settings are never changed.

## Extension idea

**Pivot and report history.** Group by two columns (for example Region × Category) as a pivot table, and append each run's criteria and row count to a Report History sheet.

- A Then By setting adds a second grouping column; blank keeps one level.
- The pivot has one row per first-level value and one column per second-level value, plus totals.
- Each run appends timestamp, criteria line and row count to Report History.
- Report History is never cleared by the report.

## Official documentation

- [Range.getValues()](https://developers.google.com/apps-script/reference/spreadsheet/range#getValues())
- [Utilities.formatDate()](https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String))
- [Best practices: batch operations](https://developers.google.com/apps-script/guides/support/best-practices)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
