# Project 04 — Spreadsheet Data Validation System

Check a customer list against clear rules (required fields, email format, valid numbers, allowed categories and unique IDs) and write one row per problem to a Validation Report that says exactly where each problem is.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Sheets Foundations (Collection 1), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/04-spreadsheet-data-validation-system/

## Application overview

**Problem.** Data entered by many people drifts: missing names, emails without a domain, "n/a" in a number column, "wholesale" next to "Wholesale", the same customer ID twice. These errors surface later as broken reports and failed imports, and finding them by eye in hundreds of rows is unreliable.

**Who uses it.** Data owners, administrators, finance and CRM teams, and anyone who must hand a clean list to another system.

**Value.** A rule-based check that runs in seconds, points to the exact row, field and value, and can be rerun after every fix until the report is empty.

Difficulty: Beginner · Learning time: 50 min · Video: 7 min quick / 15 min complete

## Learning objectives

- Express validation rules as a configuration object.
- Stop early with a clear message when a required column is missing.
- Detect missing values, invalid emails with a regular expression and non-numeric or out-of-range numbers.
- Distinguish an inconsistent value (wrong case) from an unknown one.
- Find duplicate IDs with a Map that remembers the first row each ID appeared on.
- Report problems as row, field, value and message instead of changing the data.
- Unit test the pure validation function with small, targeted cases.

## Required services

- SpreadsheetApp

## Files

- `solution/Code.gs` — VALIDATION_RULES, EMAIL_PATTERN, validateData() and the pure findIssues()
- `solution/Tests.gs` — Unit tests for findIssues() and the email pattern
- `setup/Setup.gs` — Optional: creates Customers with deliberate problems
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Create a sheet named Customers and paste the sample CSV into A1, or run setupCustomersSheet from Setup.gs.
3. Add the files: Code.gs, Tests.gs (optional), Setup.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **validateData** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Validation Report lists 7 problems on rows 3–6. The execution log shows {"checked":5,"validRows":1,"issues":7}.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.

## Sample data

Files in `data/`: `sample`, `larger`, `clean`, `invalid` (one CSV per sheet, plus JSON).

**Customers**

```csv
ID,Name,Email,Amount,Category
C001,Ada Lovelace,ada@example.com,1200,Retail
C002,Grace Hopper,grace@example,450,wholesale
C003,,linus@example.com,n/a,Online
C001,Margaret Hamilton,margaret@example.com,-50,Retail
C005,Alan Turing,alan@example.com,300,Partner
```

## Expected output

**Validation Report** (`validateData()` on the sample data)

```csv
Row,Field,Value,Problem
3,Email,grace@example,Not a valid email address
3,Category,wholesale,Inconsistent category: use Wholesale
4,Name,,Required value is missing
4,Amount,n/a,Not a number
5,Amount,-50,Below minimum 0
5,ID,C001,Duplicate of row 2
6,Category,Partner,Unknown category
```

Execution log:

```
{"checked":5,"validRows":1,"issues":7}
```

**Execution log** (`validateData()` on the sample data)

Execution log:

```
{"checked":5,"validRows":1,"issues":7}
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Sample data produces the expected report — locally verified in the academy simulator
- Log summarizes checked, valid and issues — locally verified in the academy simulator
- Valid data produces an empty report — locally verified in the academy simulator
- Missing Email column stops with a clear error — locally verified in the academy simulator
- Missing Customers sheet stops with a clear error — locally verified in the academy simulator
- Running twice gives the same report — locally verified in the academy simulator
- Larger dataset: 11 issues and Customers unchanged — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Validation never changes the Customers sheet — locally verified in the academy simulator
- Setup does not overwrite an existing Customers sheet — locally verified in the academy simulator
- Setup then validate produces the expected report — locally verified in the academy simulator
- Real Sheets: number and text cells — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each run rewrites the report from the current data, so repeated runs give the same result (test t6).
- **data is missing:** Missing sheet or columns stop the run with a clear message. Blank optional values are skipped; blank required values are reported.
- **a service fails:** An exception stops the run before or during the report write; Customers is never written, so rerunning is always safe.
- **permissions:** Spreadsheet access for the bound file only (@OnlyCurrentDoc).
- **resources created or modified:** Creates or rewrites Validation Report. Never changes Customers (exercise 5's highlightIssues changes backgrounds only).
- **recovery:** Fix the data and run again until the report is empty. Delete the report sheet at any time; it is rebuilt.

## Exercises

See `exercises/README.md`: Read the validator; List the allowed categories; Add a Validation Summary sheet; Test duplicates with stray spaces; Highlight problem cells.

## AI prompts

See `prompts/README.md`: Plan validation system for your data; Explain the validation system code; Add new validation rules; Debug the validation system; Refactor the validation system for production.

## Troubleshooting

- **Exception: Missing columns: …** — Make the header row match ID, Name, Email exactly (or update VALIDATION_RULES).
- **Exception: Customers sheet not found.** — Name the tab exactly Customers.
- **Numbers are reported as Not a number** — The cells contain text. Remove leading apostrophes or use Format → Number, then retype.
- **Script function not found: validateData** — Save the project (Ctrl+S / Cmd+S) and choose validateData in the function menu before clicking Run.

## Reset

Delete the Validation Report tab; it is recreated on the next run. Customers is never changed.

## Extension idea

**Validation with data validation rules.** Prevent new bad data at entry time by adding Sheets data validation rules that match the script's rules.

- Add a function applyEntryRules() that uses SpreadsheetApp.newDataValidation() to require Category from the allowed list and Amount ≥ 0.
- Apply the rules only to the data columns from row 2 down.
- Keep validateData() as the check for existing data.
- Document which rules can be enforced at entry and which (duplicates, email format) still need the script.

## Official documentation

- [Spreadsheet service: Range](https://developers.google.com/apps-script/reference/spreadsheet/range)
- [Data validation builder (for the extension)](https://developers.google.com/apps-script/reference/spreadsheet/data-validation-builder)
- [MDN: Regular expressions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)
- [MDN: Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
