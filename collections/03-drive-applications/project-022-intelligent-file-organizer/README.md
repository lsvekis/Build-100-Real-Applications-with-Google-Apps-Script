# Project 22 — Intelligent File Organizer

Organize an Inbox folder in two safe steps: rules in a sheet produce a proposed plan without touching Drive, then only the files a person approved are moved, after checking each file is still where the plan found it, with every move logged.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Drive Applications (Collection 3), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/22-intelligent-file-organizer/

## Application overview

**Problem.** Files pile up in one folder: invoices, photos, budgets and notes. Sorting them by hand takes hours, but a script that moves files on its own can put something in the wrong place before anyone notices.

**Who uses it.** Office managers, small teams and anyone who keeps a shared Inbox or Downloads folder in Drive.

**Value.** The rules do the sorting, a person stays in charge of every move, and the log shows exactly what happened.

Difficulty: Intermediate · Learning time: 65 min · Video: 8 min quick / 19 min complete

## Learning objectives

- Describe matching rules as data in a sheet: keyword, file type and target folder.
- Separate planning (read-only) from applying (changes) in two functions.
- Apply only changes a person approved in the sheet.
- Check that the world still matches the plan before changing it.
- Move files with File.moveTo() and create missing folders on demand.
- Keep an audit log of every change and every skipped change.

## Required services

- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Rules, plan, approvals, moves and log
- `solution/Tests.gs` — Unit tests for rules, matching and approvals
- `setup/Setup.gs` — Optional: creates an Inbox with practice files, the Organized folder and the rules
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
2. Prepare the data: Run setupOrganizer() once: it creates an Organizer Inbox folder with four practice files, an Organized folder with Invoices, and the Organizer Rules sheet. Folder IDs are saved in Script Properties.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: The setup function creates a practice folder with sample files in your Drive and stores its ID in Script Properties. Point the Script Property at a test folder of your own when you are ready, never at a shared or production folder first.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **planOrganization, then approve rows and run applyApprovedMoves** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script works outside its own spreadsheet, Google lists full Drive access. Read the list before you allow it, and run it on a test folder first.
9. Verify: Organization Plan proposes Invoices for the invoice and Finance for the budget notes; after approval the files are in those folders and Organizer Log lists the moves.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Organizer Rules**

```csv
Keyword,Type,Target Folder
invoice,PDF,Invoices
,JPEG image,Images
,PNG image,Images
budget,,Finance
notes,Google Docs,Meeting Notes
```

**Organization Plan**

```csv
File,Type,Proposed Folder,Rule,Approve,Status,File ID
Invoice Feb - Lakeside.pdf,PDF,Invoices,"keyword ""invoice"", type PDF",Yes,Proposed,virtual-file-inv-lk
Invoice March - Northwind.pdf,PDF,Invoices,"keyword ""invoice"", type PDF",Yes,Proposed,virtual-file-inv-nw
Meeting notes 2026-03-10,Google Docs,Meeting Notes,"keyword ""notes"", type Google Docs",,Proposed · new folder,virtual-file-notes
Q1 Budget.xlsx,Excel,Finance,"keyword ""budget""",,Proposed,virtual-file-budget
random.txt,Text,,,,No match,virtual-file-random
Team photo.jpg,JPEG image,Images,type JPEG image,Yes,Proposed,virtual-file-photo
```

**Meeting notes 2026-03-10** (Google Docs template (simulated), `data/sample-meeting-notes-2026-03-10.txt`)

```text
Meeting notes
Decisions and actions.
```

## Expected output

**Plan rebuilt (approvals kept)** (`planOrganization()` on the sample data)

```csv
File,Type,Proposed Folder,Rule,Approve,Status,File ID
Invoice March - Northwind.pdf,PDF,Invoices,"keyword ""invoice"", type PDF",Yes,Proposed,virtual-file-inv-nw
Meeting notes 2026-03-10,Google Docs,Meeting Notes,"keyword ""notes"", type Google Docs",,Proposed · new folder,virtual-file-notes
Q1 Budget.xlsx,Excel,Finance,"keyword ""budget""",,Proposed,virtual-file-budget
random.txt,Text,,,,No match,virtual-file-random
Team photo.jpg,JPEG image,Images,type JPEG image,Yes,Proposed,virtual-file-photo
```

Execution log:

```
Proposed 4 moves, 1 new folder(s), 1 without a rule. Drive was not changed.
```

**Status after applying the approved moves** (`applyApprovedMoves()` on the sample data)

```csv
File,Type,Proposed Folder,Rule,Approve,Status,File ID
Invoice Feb - Lakeside.pdf,PDF,Invoices,"keyword ""invoice"", type PDF",Yes,Skipped: no longer in Inbox,virtual-file-inv-lk
Invoice March - Northwind.pdf,PDF,Invoices,"keyword ""invoice"", type PDF",Yes,Moved 2026-03-16 09:00,virtual-file-inv-nw
Meeting notes 2026-03-10,Google Docs,Meeting Notes,"keyword ""notes"", type Google Docs",,Proposed · new folder,virtual-file-notes
Q1 Budget.xlsx,Excel,Finance,"keyword ""budget""",,Proposed,virtual-file-budget
random.txt,Text,,,,No match,virtual-file-random
Team photo.jpg,JPEG image,Images,type JPEG image,Yes,Moved 2026-03-16 09:00,virtual-file-photo
```

Execution log:

```
Moved 2, skipped 1, waiting for approval 2
```

**Organizer Log** (`applyApprovedMoves()` on the sample data)

```csv
Time,File,From,To,Result
2026-03-16 09:00,Invoice Feb - Lakeside.pdf,,Invoices,skipped: no longer in Inbox
2026-03-16 09:00,Invoice March - Northwind.pdf,Inbox,Invoices,moved
2026-03-16 09:00,Team photo.jpg,Inbox,Images,moved
```

Execution log:

```
Moved 2, skipped 1, waiting for approval 2
```

**Execution log of applyApprovedMoves** (`applyApprovedMoves()` on the sample data)

Execution log:

```
Moved 2, skipped 1, waiting for approval 2
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The plan is rebuilt with approvals kept — locally verified in the academy simulator
- Planning never changes Drive — locally verified in the academy simulator
- Only approved files still in the Inbox are moved — locally verified in the academy simulator
- Every action is logged — locally verified in the academy simulator
- A missing rules column stops planning — locally verified in the academy simulator
- Applying twice moves nothing new — locally verified in the academy simulator
- Larger data: capitals, a PNG, a Word template and a sheet — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates everything once — locally verified in the academy simulator
- Real Drive: moves keep sharing — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Planning rebuilds the plan and keeps approvals; applying again moves nothing, because moved and skipped rows are closed.
- **data is missing:** Missing sheets or columns stop the run with a message; files without a rule are listed as No match.
- **a service fails:** If a file ID no longer exists, getFileById() throws and the run stops before later moves; earlier moves are already logged in Status after the next successful run.
- **permissions:** Spreadsheets and full Drive access, because files are moved and folders created. Nothing is deleted, renamed or shared.
- **resources created or modified:** Moves approved files and may create target folders inside the Organized folder. Writes the plan, Status and Organizer Log.
- **recovery:** Use Organizer Log to move files back by hand; fix the rules and plan again.

## Exercises

See `exercises/README.md`: Read the plan; A friendlier no-match status; Rejected rows; Test a keyword-only rule description; A plan summary.

## AI prompts

See `prompts/README.md`: Plan file organizer for your data; Explain the file organizer code; A smarter organizer; Debug the file organizer; Refactor the file organizer for production.

## Troubleshooting

- **Every row says No match** — Check the rule keywords and types; types use the names in TYPE_NAMES, such as PDF or Text.
- **Approved rows do not move** — Approve must say Yes (or be a ticked checkbox) and Status must still start with Proposed.
- **Exception: No item with the given ID could be found…** — The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/).
- **Script function not found: planOrganization, then approve rows and run applyApprovedMoves** — Save the project (Ctrl+S / Cmd+S) and choose planOrganization, then approve rows and run applyApprovedMoves in the function menu before clicking Run.

## Reset

Move the practice files back to Organizer Inbox and delete the Organization Plan and Organizer Log sheets. Delete the practice folders yourself when you are done.

## Extension idea

**Undo from the log.** Add undoLastBatch(): move the files of the most recent batch in Organizer Log back to the Inbox, only after a person types Yes in an Undo cell.

- Rows of the latest Time in Organizer Log with Result moved form the batch.
- Nothing happens unless an Undo Approval cell on a Settings sheet says Yes.
- Each file is checked to still be in the folder it was moved to.
- Undo actions are logged too.

## Official documentation

- [File.moveTo()](https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder))
- [File.getParents()](https://developers.google.com/apps-script/reference/drive/file#getParents())
- [Folder.createFolder()](https://developers.google.com/apps-script/reference/drive/folder#createFolder(String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
