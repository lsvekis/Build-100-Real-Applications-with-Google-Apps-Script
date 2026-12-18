# Project 02 — Smart Spreadsheet Data Cleaner

Clean a messy contact list: trim stray spaces, normalize capitalization, drop blank rows and flag missing required values, writing a Clean Data sheet and a Cleaning Report while the original sheet stays untouched.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Sheets Foundations (Collection 1), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/02-smart-spreadsheet-data-cleaner/

## Application overview

**Problem.** Contact lists collected from forms, exports and copy-paste are full of leading spaces, double spaces, ALL CAPS cities, mixed-case emails and empty rows. Lookups and duplicate checks fail on them, and cleaning by hand is slow and easy to get wrong.

**Who uses it.** Office administrators, event organizers, sales and support staff, and anyone who receives spreadsheet data from other people.

**Value.** One run produces a consistent copy of the data and a report of exactly what changed, so the cleaning is repeatable and auditable and the original stays available for comparison.

Difficulty: Beginner · Learning time: 50 min · Video: 7 min quick / 15 min complete

## Learning objectives

- Keep cleaning rules in a configuration object instead of scattering column names through the code.
- Use rows[0] as headers so rules follow column names, not fixed column positions.
- Detect and remove rows where every cell is blank with Array.every().
- Trim and collapse whitespace with trim() and a regular expression, and normalize case.
- Count every change so a report can show exactly what the cleaner did.
- Flag missing required values instead of silently dropping the row.
- Write cleaned data to a new sheet and never modify the source sheet.

## Required services

- SpreadsheetApp

## Files

- `solution/Code.gs` — Application: CLEAN_CONFIG, cleanData(), the pure cleanRows() and helpers
- `solution/Tests.gs` — Unit tests for cleanRows(); run runAllTests
- `setup/Setup.gs` — Optional: creates Raw Data with the messy sample if it does not exist
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Create a sheet named Raw Data and paste the sample CSV into A1, or run setupRawData from Setup.gs (it formats the cells as plain text so phone numbers stay as typed).
3. Add the files: Code.gs, Tests.gs (optional), Setup.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **cleanData** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Clean Data shows Ada Lovelace, ada@example.com, London… with no blank row and Linus Torvalds flagged in the Missing column. The Cleaning Report shows 5, 1, 4, 6, 1, 4. The execution log shows the stats JSON.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Raw Data**

```csv
Name,Email,City,Phone
  ada lovelace ,ADA@Example.com ,london,555-0101
Grace  Hopper,grace@example.com, new york,555-0102
,,,
linus torvalds,,HELSINKI,555-0103
Margaret Hamilton,margaret@example.com,Boston,
```

## Expected output

**Clean Data sheet** (`cleanData()` on the sample data)

```csv
Name,Email,City,Phone,Missing
Ada Lovelace,ada@example.com,London,555-0101,
Grace Hopper,grace@example.com,New York,555-0102,
Linus Torvalds,,Helsinki,555-0103,Email
Margaret Hamilton,margaret@example.com,Boston,,
```

Execution log:

```
{"rowsRead":5,"blankRows":1,"trimmed":4,"recased":6,"missingRows":1}
```

**Cleaning Report sheet** (`cleanData()` on the sample data)

```csv
Metric,Count
Rows read,5
Blank rows removed,1
Cells trimmed,4
Cells re-cased,6
Rows with missing values,1
Rows written,4
```

Execution log:

```
{"rowsRead":5,"blankRows":1,"trimmed":4,"recased":6,"missingRows":1}
```

**Execution log** (`cleanData()` on the sample data)

Execution log:

```
{"rowsRead":5,"blankRows":1,"trimmed":4,"recased":6,"missingRows":1}
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Sample data produces the expected Clean Data — locally verified in the academy simulator
- Cleaning Report counts every change — locally verified in the academy simulator
- Execution log contains the stats — locally verified in the academy simulator
- Unexpected values: numbers, spaces-only cells and padded headers — locally verified in the academy simulator
- Missing Raw Data sheet stops with a clear error — locally verified in the academy simulator
- Headers only gives an empty clean table — locally verified in the academy simulator
- Raw Data is never modified (larger dataset) — locally verified in the academy simulator
- Running twice gives the same output — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup does not overwrite an existing Raw Data sheet — locally verified in the academy simulator
- Setup then clean produces the expected result — locally verified in the academy simulator
- Real Apps Script: authorization and outputs — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each run rebuilds Clean Data and the Cleaning Report from the untouched Raw Data, so repeated runs give the same result (test t8).
- **data is missing:** A missing Raw Data sheet stops with "Raw Data sheet not found." and creates nothing. Headers only gives an empty clean table and zero counts. Missing values are flagged, never invented.
- **a service fails:** An exception stops the run. Raw Data is never written, so nothing is lost; rerun after fixing the cause.
- **permissions:** Spreadsheet access for the bound file only (@OnlyCurrentDoc).
- **resources created or modified:** Creates or rewrites Clean Data and Cleaning Report. Never changes Raw Data.
- **recovery:** Delete the two output sheets and run again; they are rebuilt from Raw Data.

## Exercises

See `exercises/README.md`: Read the cleaner; Rename the output sheet; Add a Source Row column; Test hyphenated and apostrophe names; Count contacts by city.

## AI prompts

See `prompts/README.md`: Plan data cleaner for your data; Explain the data cleaner code; Add new cleaning rules; Debug the data cleaner; Refactor the data cleaner for production.

## Troubleshooting

- **Exception: Raw Data sheet not found.** — Name the input tab exactly Raw Data (capital R and D, one space).
- **Phone numbers became dates or lost their dashes** — Sheets parsed the pasted text. Format the column as Plain text (Format → Number → Plain text) before pasting, or use setupRawData.
- **A rule does not seem to apply to a column** — Check that the header in row 1 matches the name in CLEAN_CONFIG exactly.
- **Script function not found: cleanData** — Save the project (Ctrl+S / Cmd+S) and choose cleanData in the function menu before clicking Run.

## Reset

Delete the Clean Data and Cleaning Report tabs; they are recreated on the next run. Raw Data is never changed by the script.

## Extension idea

**Configurable cleaning rules sheet.** Move the rules out of code into a Rules sheet so a non-developer can change them.

- Read a Rules sheet with columns Column | Required | Case (lower, title or none).
- Build the config object from that sheet at the start of cleanData().
- Report rules that name a column not present in Raw Data.
- Keep CLEAN_CONFIG as the fallback when the Rules sheet is missing.

## Official documentation

- [Spreadsheet service: Range.getValues / setValues](https://developers.google.com/apps-script/reference/spreadsheet/range)
- [Best practices: batch operations](https://developers.google.com/apps-script/guides/support/best-practices)
- [MDN: String.prototype.trim()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim)
- [MDN: Regular expressions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
