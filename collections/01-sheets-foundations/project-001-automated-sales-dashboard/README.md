# Project 01 — Automated Sales Dashboard

Turn a sheet of sales transactions into a Dashboard sheet that totals sales by region, skips invalid rows and reports how many records it processed.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Sheets Foundations (Collection 1), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/01-automated-sales-dashboard/

## Application overview

**Problem.** A small team logs every sale in a spreadsheet. Each Monday someone copies the rows into a calculator, adds up the East and West regions by hand and pastes the totals into a summary. It takes time, and one mistyped amount or blank row silently breaks the totals.

**Who uses it.** Sales coordinators, small business owners, team leads and anyone who summarizes a list of transactions every week.

**Value.** One click rebuilds the summary from the current data, invalid rows are skipped instead of corrupting totals, and the same pattern (read, validate, group, write) powers most spreadsheet reports.

Difficulty: Beginner · Learning time: 45 min · Video: 6 min quick / 14 min complete

## Learning objectives

- Open a sheet by name with SpreadsheetApp.getActiveSpreadsheet() and getSheetByName(), and stop with a clear error when it is missing.
- Retrieve every value in a sheet as a two-dimensional array with getDataRange().getValues().
- Separate the header row from the data rows with slice(1).
- Skip rows whose product, region or amount is missing or not a finite number.
- Group amounts by region with a Map and keep a running grand total.
- Write a rectangular result array to a sheet with a single setValues() call.
- Verify the dashboard against known expected values using the provided test cases.

## Required services

- SpreadsheetApp

## Files

- `solution/Code.gs` — Lesson application: buildSalesDashboard()
- `solution/SafeDashboard.gs` — Production variation with a pure summarizeSales() function and a managed output range
- `solution/Tests.gs` — Unit tests for summarizeSales() and toDashboardRows(); run runAllTests
- `setup/Setup.gs` — Optional: creates the Sales sheet with sample data if it does not exist
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Create a sheet named Sales and paste the CSV from the Data tab into A1 (File → Import → Upload → Replace current sheet also works), or run setupSalesSheet from Setup.gs.
3. Add the files: Code.gs, SafeDashboard.gs (optional), Tests.gs (optional), Setup.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **buildSalesDashboard** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name) because you are the developer of this script.
9. Verify: Return to the spreadsheet: a Dashboard tab shows East 1350, West 650 and Grand Total 2000. In the editor, open Execution log to see {processed=4.0, grandTotal=2000.0} (the real log prints numbers with .0 and = signs).

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Sales**

```csv
Product,Region,Sales
Laptop,East,1200
Monitor,West,450
Keyboard,East,150
Headset,West,200
```

## Expected output

**Dashboard sheet from the sample data** (`buildSalesDashboard()` on the sample data)

```csv
Region,Total Sales
East,1350
West,650
Grand Total,2000
```

Execution log:

```
{"processed":4,"grandTotal":2000}
```

**Execution log** (`buildSalesDashboard()` on the sample data)

Execution log:

```
{"processed":4,"grandTotal":2000}
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Sample data produces the expected Dashboard — locally verified in the academy simulator
- Execution log reports processed and grandTotal — locally verified in the academy simulator
- Invalid rows are skipped — locally verified in the academy simulator
- Missing Sales sheet stops with a clear error — locally verified in the academy simulator
- Empty input gives a zero Grand Total — locally verified in the academy simulator
- Running twice does not duplicate rows — locally verified in the academy simulator
- The Sales sheet is never modified — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Production variation refuses a sheet it did not create — locally verified in the academy simulator
- Production variation only clears its own columns — locally verified in the academy simulator
- Setup does not overwrite an existing Sales sheet — locally verified in the academy simulator
- Real Apps Script: authorization prompt and Dashboard creation — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** buildSalesDashboard clears and rewrites the Dashboard, so running it twice gives the same 4 rows (test t6). The production variation clears only its own range.
- **data is missing:** A missing Sales sheet stops with "Sales sheet not found." and writes nothing. A sheet with only headers produces a Dashboard with Grand Total 0. Invalid rows are skipped.
- **a service fails:** If the Spreadsheet service fails mid-run, an exception stops the script. Because clearContents() runs before setValues(), a failure at setValues() can leave the Dashboard empty; rerunning rebuilds it from the unchanged Sales data.
- **permissions:** Spreadsheet access for the bound file only (@OnlyCurrentDoc → scope spreadsheets.currentonly).
- **resources created or modified:** Creates or rewrites the Dashboard sheet. Never changes Sales. The production variation creates or rewrites Sales Dashboard columns A:B and a note in A1.
- **recovery:** Fix the data or sheet name and run again. Delete the Dashboard sheet to start fresh; it is rebuilt on the next run.

## Exercises

See `exercises/README.md`: Read the code; Rename the output sheet; Add a transaction count column; Write a test that catches a bug; Totals by product.

## AI prompts

See `prompts/README.md`: Plan a sales dashboard for your data; Explain the dashboard code line by line; Extend the dashboard with more metrics; Debug and test the dashboard; Refactor for production.

## Troubleshooting

- **Exception: Sales sheet not found.** — Rename the input tab to exactly Sales (capital S, no spaces).
- **The Dashboard shows fewer regions than expected** — Check that the Sales column holds numbers, not text. Text values (left-aligned, or with an apostrophe) are skipped.
- **The number of columns in the data does not match the number of columns in the range** — Every row in output must have exactly 2 values.
- **Script function not found: buildSalesDashboard** — Save the project (Ctrl+S / Cmd+S) and choose buildSalesDashboard in the function menu before clicking Run.

## Reset

Delete the Dashboard (and Sales Dashboard) tabs. They are recreated on the next run. To remove the script, delete the Apps Script project from script.google.com or remove the code from Extensions → Apps Script.

## Extension idea

**Monthly regional dashboard.** Add a Date column to the Sales sheet and build a second dashboard that totals sales by region for each month, with months as columns.

- Add Date as column A (move the other columns right) or column D, and update the destructuring to match.
- Group by region and by month (yyyy-MM) using Utilities.formatDate with the spreadsheet time zone.
- Write a table with one row per region, one column per month and a total column.
- Skip rows without a valid date and count them.
- Keep the original buildSalesDashboard working.

## Official documentation

- [Spreadsheet service overview](https://developers.google.com/apps-script/reference/spreadsheet)
- [Range.getValues() / setValues()](https://developers.google.com/apps-script/reference/spreadsheet/range)
- [Best practices: use batch operations](https://developers.google.com/apps-script/guides/support/best-practices)
- [Authorization scopes and @OnlyCurrentDoc](https://developers.google.com/apps-script/guides/services/authorization)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
