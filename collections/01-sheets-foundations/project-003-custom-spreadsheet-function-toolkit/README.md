# Project 03 — Custom Spreadsheet Function Toolkit

Build five custom spreadsheet functions you can type into any cell (LINE_TOTAL, PROPER_NAME, INITIALS, COUNT_ABOVE and WEIGHTED_AVERAGE) with input validation, range support and JSDoc so they show up in autocomplete.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Sheets Foundations (Collection 1), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/03-custom-spreadsheet-function-toolkit/

## Application overview

**Problem.** The same long formulas get copied across sheets: quantity times price minus a discount, names tidied with nested TRIM and PROPER, counts with complicated conditions. They are hard to read, easy to break and impossible to fix in one place.

**Who uses it.** Spreadsheet power users, analysts, finance and operations staff who want readable, reusable formulas.

**Value.** A named function replaces a long formula, validates its input with a clear message, works on a whole column at once and is fixed in one place for every sheet that uses it.

Difficulty: Beginner · Learning time: 50 min · Video: 7 min quick / 16 min complete

## Learning objectives

- Write a custom function that a spreadsheet cell can call with arguments.
- Document functions with JSDoc and @customfunction so they appear in formula autocomplete.
- Validate arguments and throw errors that the cell shows as #ERROR! with a readable message.
- Accept a range argument (a 2D array) and return a 2D array that spills into neighboring cells.
- Keep helpers private by ending their names with an underscore.
- Explain the custom function restrictions: read-only, no authorization, recalculated automatically.
- Test custom functions by calling them directly from Tests.gs.

## Required services

- SpreadsheetApp (only in insertToolkitExamples)

## Files

- `solution/Code.gs` — The five custom functions, their private helpers and insertToolkitExamples()
- `solution/Tests.gs` — Unit tests that call the custom functions directly
- `setup/Setup.gs` — Optional: creates the Orders sheet with sample data
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Create a sheet named Orders and paste the sample CSV into A1, or run setupOrdersSheet from Setup.gs. Then type =LINE_TOTAL(B2, C2, D2) into F2.
3. Add the files: Code.gs, Tests.gs (optional), Setup.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **insertToolkitExamples** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: F2 shows 2160. The Toolkit sheet shows 2160, Ada Lovelace, GH, 2, 372.73 and the spilled totals 2160, 1350, 120, 189.99. Typing =LIN shows LINE_TOTAL in autocomplete.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.

## Sample data

Files in `data/`: `sample`, `formulas`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Orders**

```csv
Item,Qty,Unit Price,Discount %,Customer
Laptop,2,1200,10,  ada   lovelace 
Monitor,3,450,0,GRACE HOPPER
Keyboard,5,30,20,linus torvalds
Headset,1,199.99,5,margaret hamilton
```

## Expected output

**Toolkit sheet after insertToolkitExamples** (`insertToolkitExamples()` on the sample data)

```csv
Example,Result,,Line totals (spill)
Line total for Laptop,2160,,2160
Customer name cleaned,Ada Lovelace,,1350
Customer initials,GH,,120
Orders with Qty above 2,2,,189.99
Average price weighted by Qty,372.73,,
```

Execution log:

```
Wrote 5 example formulas to Toolkit.
```

**Execution log** (`insertToolkitExamples()` on the sample data)

Execution log:

```
Wrote 5 example formulas to Toolkit.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- insertToolkitExamples writes the expected Toolkit sheet — locally verified in the academy simulator
- LINE_TOTAL formulas in every row — locally verified in the academy simulator
- Range formula spills one total per row — locally verified in the academy simulator
- Invalid inputs show clear cell errors — locally verified in the academy simulator
- insertToolkitExamples needs the Orders sheet — locally verified in the academy simulator
- Running insertToolkitExamples twice does not duplicate rows — locally verified in the academy simulator
- Orders is never modified — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Private helpers cannot be used in a cell — locally verified in the academy simulator
- Setup does not overwrite an existing Orders sheet — locally verified in the academy simulator
- Setup then examples produces the expected Toolkit — locally verified in the academy simulator
- Real Sheets: autocomplete, Loading… and recalculation — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Custom functions have no side effects, so recalculating any number of times gives the same results. insertToolkitExamples rewrites Toolkit each run (test t6).
- **data is missing:** Blank discount defaults to 0; blank or text quantities and prices show a clear #ERROR!. insertToolkitExamples stops without the Orders sheet.
- **a service fails:** Custom functions use no services. If Google's servers time out (30-second limit), the cell shows an error and retries on the next recalculation.
- **permissions:** Custom functions need no authorization. insertToolkitExamples needs access to the bound spreadsheet only (@OnlyCurrentDoc).
- **resources created or modified:** Only insertToolkitExamples changes anything: it creates or rewrites the Toolkit sheet.
- **recovery:** Fix the input cell and the formula recalculates. Delete Toolkit and rerun insertToolkitExamples to rebuild it.

## Exercises

See `exercises/README.md`: Read the toolkit; Count values at or above the threshold; Add a TAX function; Test the discount limit; Find the top item.

## AI prompts

See `prompts/README.md`: Plan custom function toolkit for your data; Explain the custom function toolkit code; Add new custom functions; Debug the custom function toolkit; Refactor the custom function toolkit for production.

## Troubleshooting

- **#NAME? Unknown function** — Check the spelling, save the script project, and make sure the function name does not end with _. Reload the spreadsheet if a new function is not found.
- **#ERROR! You do not have permission to call setValue** — A custom function tried to change the sheet. Remove the write; custom functions can only return values.
- **#REF! Array result was not expanded** — Clear the cells below the formula so the results can spill.
- **Loading… stays for a long time** — Custom functions run on Google's servers; very large ranges or slow code can hit the 30-second limit. Pass smaller ranges.
- **Script function not found: insertToolkitExamples** — Save the project (Ctrl+S / Cmd+S) and choose insertToolkitExamples in the function menu before clicking Run.

## Reset

Delete the Toolkit tab and any formulas you typed. Remove the functions from Code.gs to remove them from autocomplete.

## Extension idea

**Currency and date toolkit.** Extend the toolkit with functions your team actually repeats: currency conversion with a rate table, business days between dates and a status label from a date.

- CONVERT_CURRENCY(amount, rateRange, code) looks the rate up in a two-column range you pass in (no external API).
- BUSINESS_DAYS(start, end) counts Monday–Friday days between two dates.
- DUE_STATUS(date) returns Overdue, Due soon (within 7 days) or OK.
- Every function validates input, has JSDoc with @customfunction and works on ranges.
- Tests.gs covers each function, including a boundary case.

## Official documentation

- [Custom functions in Google Sheets](https://developers.google.com/apps-script/guides/sheets/functions)
- [Custom function restrictions and optimization](https://developers.google.com/apps-script/guides/sheets/functions#optimization)
- [JSDoc @customfunction autocomplete](https://developers.google.com/apps-script/guides/sheets/functions#autocomplete)
- [Private functions (trailing underscore)](https://developers.google.com/apps-script/guides/html/communication#private_functions)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
