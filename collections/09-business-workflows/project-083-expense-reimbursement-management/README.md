# Project 83 — Expense Reimbursement Management System

An expense reimbursement checker that reviewers can trust. Every submitted line is checked against a Policy sheet (category limits, when a receipt is needed, how old a claim may be), its receipt is confirmed to exist in the Receipts folder in Drive, and possible duplicates are flagged. Each line gets OK or Check: with every reason, so a person can decide quickly. A review report sums each employee's lines in a Review sheet and in one Google Doc per day. The script never approves, pays, moves or deletes anything.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Automation and Business Workflows (Collection 9), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/83-expense-reimbursement-management/

## Application overview

**Problem.** Reviewing expense claims means comparing every line with the policy, hunting for receipts and spotting the lunch claimed twice. It is slow, inconsistent between reviewers and easy to get wrong at month end.

**Who uses it.** Finance teams, office managers and team leads who review expense claims.

**Value.** Every line checked the same way in seconds, reasons written next to each line, and a daily report ready for the approver.

Difficulty: Advanced · Learning time: 75 min · Video: 10 min quick / 26 min complete

## Learning objectives

- Keep business policy in a sheet and validate it before using it.
- Collect every problem with a record instead of stopping at the first.
- Verify that a referenced Drive file exists and is in the expected folder.
- Detect possible duplicates without blocking legitimate claims.
- Treat Approved and Rejected as final states the script never changes.
- Create at most one report document per day.

## Required services

- SpreadsheetApp
- DriveApp
- DocumentApp

## Files

- `solution/Code.gs` — Policy checks, receipts, duplicates and the review report
- `solution/Tests.gs` — Unit tests (no Drive access)
- `setup/Setup.gs` — Optional: practice folders and sheets
- `solution/appsscript.json` — Manifest: scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
2. Prepare the data: Run setupExpenses(): it creates Receipts (practice) and Expense reports (practice) folders and the Settings, Policy and Expenses sheets with one practice line.
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: Receipts Folder ID and Reports Folder ID on the Settings sheet (setupExpenses fills them).
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **checkExpenses, then prepareReport (or the Expenses menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script works outside its own spreadsheet, Google lists full Drive access. Read the list before you allow it, and run it on a test folder first.
9. Verify: The practice line shows OK or receipt needed; a receipt you file in Receipts (practice) is found; Expense reports (practice) gets one review document per day.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Settings**

```csv
Setting,Value
Receipts Folder ID,virtual-folder-receipts
Reports Folder ID,virtual-folder-reports
Max age (days),90
```

**Policy**

```csv
Category,Max per item,Receipt over
Meals,75,25
Travel,1500,0
Office supplies,200,50
Software,500,0
```

**Expenses**

```csv
Line ID,Employee,Date,Category,Description,Amount,Receipt ID,Status,Checked
EXP-01,Ana Silva,2026-03-10 12:00:00,Meals,Client lunch,62.4,rcpt-01,,
EXP-02,Ana Silva,2026-03-11 12:00:00,Travel,Train to Ottawa,148,rcpt-02,,
EXP-03,Ben Okafor,2026-03-09 12:00:00,Meals,Team dinner,180,rcpt-03,,
EXP-04,Ben Okafor,2026-03-12 12:00:00,Office supplies,Notebooks,38.5,,,
EXP-05,Keiko Sato,2026-03-13 12:00:00,Software,Design plugin,89,,,
EXP-06,Keiko Sato,2026-03-13 12:00:00,Travel,Taxi,42,rcpt-99,,
EXP-07,Luis Ortega,2025-11-20 12:00:00,Meals,Conference lunch,24,,,
EXP-08,Luis Ortega,2026-03-02 11:00:00,Travel,Hotel,410,rcpt-08,Approved,2026-03-05 09:00:00
```

## Expected output

**Expenses after checkExpenses** (`checkExpenses()` on the sample data)

```csv
Line ID,Employee,Date,Category,Description,Amount,Receipt ID,Status,Checked
EXP-01,Ana Silva,2026-03-10 12:00:00,Meals,Client lunch,62.4,rcpt-01,OK,2026-03-16 09:00:00
EXP-02,Ana Silva,2026-03-11 12:00:00,Travel,Train to Ottawa,148,rcpt-02,OK,2026-03-16 09:00:00
EXP-03,Ben Okafor,2026-03-09 12:00:00,Meals,Team dinner,180,rcpt-03,Check: over the Meals limit of $75.00,2026-03-16 09:00:00
EXP-04,Ben Okafor,2026-03-12 12:00:00,Office supplies,Notebooks,38.5,,OK,2026-03-16 09:00:00
EXP-05,Keiko Sato,2026-03-13 12:00:00,Software,Design plugin,89,,Check: receipt needed,2026-03-16 09:00:00
EXP-06,Keiko Sato,2026-03-13 12:00:00,Travel,Taxi,42,rcpt-99,Check: receipt not found,2026-03-16 09:00:00
EXP-07,Luis Ortega,2025-11-20 12:00:00,Meals,Conference lunch,24,,Check: older than 90 days,2026-03-16 09:00:00
EXP-08,Luis Ortega,2026-03-02 11:00:00,Travel,Hotel,410,rcpt-08,Approved,2026-03-05 09:00:00
```

Execution log:

```
Checked 7 line(s): 3 OK, 4 to check. Nothing was approved or paid.
```

**Execution log of checkExpenses** (`checkExpenses()` on the sample data)

Execution log:

```
Checked 7 line(s): 3 OK, 4 to check. Nothing was approved or paid.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample is checked — locally verified in the academy simulator
- A second check gives the same result — locally verified in the academy simulator
- The review report — locally verified in the academy simulator
- One document per day — locally verified in the academy simulator
- Larger: five more kinds of problem — locally verified in the academy simulator
- A broken policy stops before any change — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real workflow — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** checkExpenses recomputes the same status for every open line and never touches Approved or Rejected lines; prepareReport rewrites the Review sheet and creates at most one document per day.
- **data is missing:** Empty IDs are skipped; text amounts, missing dates, unknown categories and missing receipts become reasons; missing settings or a policy limit that is not a number stop the run before anything changes.
- **a service fails:** A receipt that cannot be opened becomes receipt not found for that line only. If Drive or Docs fails while the report is created, the Review sheet is already written; run again to create the document (the same-day check finds nothing yet).
- **permissions:** The current spreadsheet, Google Drive (to read receipts and file the report) and Google Docs (to write the report).
- **resources created or modified:** Writes Expenses H–I and the Review sheet, and creates one document per day in the Reports folder. Receipts are only read; nothing is shared, moved (except the new report) or deleted.
- **recovery:** Fix the data or policy and check again. Delete a wrong report document and run Prepare review report again. Set Approved or Rejected by hand; the script never does.

## Exercises

See `exercises/README.md`: Read the checks; Name the threshold; Lines to check; Test future dates; A receipt used twice.

## AI prompts

See `prompts/README.md`: Plan expense reimbursement checker for your data; Explain the expense reimbursement checker code; Grow the expense checker; Debug the expense reimbursement checker; Refactor the expense reimbursement checker for production.

## Troubleshooting

- **Policy for …: limits must be numbers.** — Type plain numbers (75, not 75 CAD) in the Policy sheet.
- **Check: receipt not found** — Copy the ID from the receipt's address (the part after /d/) and make sure you can open the file.
- **Exception: No item with the given ID could be found…** — The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/).
- **Script function not found: checkExpenses, then prepareReport (or the Expenses menu after reloading).** — Save the project (Ctrl+S / Cmd+S) and choose checkExpenses, then prepareReport (or the Expenses menu after reloading). in the function menu before clicking Run.

## Reset

Delete the two practice folders and the Settings, Policy, Expenses and Review sheets.

## Extension idea

**A monthly cap per employee.** Add a Monthly cap row to Settings and flag lines that push an employee's OK and Approved total for that month over the cap.

- Lines are counted in date order.
- Only the line that crosses the cap and later ones are flagged.
- The reason names the cap.

## Official documentation

- [DriveApp.getFileById](https://developers.google.com/apps-script/reference/drive/drive-app#getFileById(String))
- [File.getParents](https://developers.google.com/apps-script/reference/drive/file#getParents())
- [Body.appendTable](https://developers.google.com/apps-script/reference/document/body#appendTable(String))
- [Folder.getFilesByName](https://developers.google.com/apps-script/reference/drive/folder#getFilesByName(String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
