# Project 24 — File Naming Standardization Tool

Give every file in a folder a consistent name, "2026-03-02 Invoice Northwind.pdf": preview the new names with dates found in the old ones, catch names that would collide, then rename only approved files whose name has not changed since the preview, logging every old name.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Drive Applications (Collection 3), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/24-file-naming-standardization-tool/

## Application overview

**Problem.** Folders fill with names like FINAL invoice northwind, Copy of meeting_notes and budget v2 (1). Nobody can sort them by date or find the latest version, and renaming hundreds of files by hand is slow and error-prone.

**Who uses it.** Teams with shared client or project folders, administrators and anyone who imports files from many sources.

**Value.** Names that sort by date and read the same way, changed only with approval and fully reversible from the log.

Difficulty: Intermediate · Learning time: 60 min · Video: 8 min quick / 18 min complete

## Learning objectives

- Split a file name into a base name and an extension.
- Find dates in several formats with a regular expression and validate them.
- Clean and recase words using settings from a sheet.
- Detect name conflicts before anything is renamed.
- Rename only approved files with File.setName() after checking the name is unchanged.
- Keep a log of old and new names so every rename can be undone.

## Required services

- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Name rules, preview, conflicts, approved renames and log
- `solution/Tests.gs` — Unit tests for extensions, dates, words, case and settings
- `setup/Setup.gs` — Optional: creates a practice folder with untidy names and the settings sheet
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
2. Prepare the data: Run setupNaming() once: it creates a Naming Practice folder with four untidy text file names and the Naming Settings sheet. The folder ID is saved in Script Properties.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: The setup function creates a practice folder with sample files in your Drive and stores its ID in Script Properties. Point the Script Property at a test folder of your own when you are ready, never at a shared or production folder first.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **previewNames, then approve rows and run applyApprovedRenames** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script works outside its own spreadsheet, Google lists full Drive access. Read the list before you allow it, and run it on a test folder first.
9. Verify: Rename Preview proposes 2026-03-02 Invoice Northwind.txt for the invoice; after approval the file has that name and Rename Log lists the old one.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Naming Settings**

```csv
Setting,Value
Case,Title
Separator, 
Remove Words,copy of; final; draft
```

**Rename Preview**

```csv
Current Name,Proposed Name,Approve,Status,File ID
2026-01-15 Launch Plan.pdf,2026-01-15 Launch Plan.pdf,,Already standard,virtual-file-launch
budget   v2 (1).xlsx,2026-02-20 Budget V2.xlsx,,Proposed,virtual-file-budget
Copy of meeting_notes_20260310,2026-03-10 Meeting Notes,Yes,Proposed,virtual-file-notes
FINAL invoice northwind 2026-03-02.pdf,2026-03-02 Invoice Northwind.pdf,Yes,Proposed,virtual-file-inv1
Invoice Northwind 2026-03-02.pdf,,,Conflict: same name as FINAL invoice northwind 2026-03-02.pdf,virtual-file-inv2
logo.PNG,2025-11-12 Logo.png,Yes,Proposed,virtual-file-logo
```

**Copy of meeting_notes_20260310** (Google Docs template (simulated), `data/sample-copy-of-meeting-notes-20260310.txt`)

```text
Notes
```

## Expected output

**Preview rebuilt** (`previewNames()` on the sample data)

```csv
Current Name,Proposed Name,Approve,Status,File ID
2026-01-15 Launch Plan.pdf,2026-01-15 Launch Plan.pdf,,Already standard,virtual-file-launch
budget   v2 (1).xlsx,2026-02-20 Budget V2.xlsx,,Proposed,virtual-file-budget
Company logo.png,2025-11-12 Company Logo.png,,Proposed,virtual-file-logo
Copy of meeting_notes_20260310,2026-03-10 Meeting Notes,Yes,Proposed,virtual-file-notes
FINAL invoice northwind 2026-03-02.pdf,2026-03-02 Invoice Northwind.pdf,Yes,Proposed,virtual-file-inv1
Invoice Northwind 2026-03-02.pdf,,,Conflict: same name as FINAL invoice northwind 2026-03-02.pdf,virtual-file-inv2
```

Execution log:

```
Proposed 4 renames, 1 already standard, 1 conflict(s). Drive was not changed.
```

**Status after applying approved renames** (`applyApprovedRenames()` on the sample data)

```csv
Current Name,Proposed Name,Approve,Status,File ID
2026-01-15 Launch Plan.pdf,2026-01-15 Launch Plan.pdf,,Already standard,virtual-file-launch
budget   v2 (1).xlsx,2026-02-20 Budget V2.xlsx,,Proposed,virtual-file-budget
Copy of meeting_notes_20260310,2026-03-10 Meeting Notes,Yes,Renamed 2026-03-16 09:00,virtual-file-notes
FINAL invoice northwind 2026-03-02.pdf,2026-03-02 Invoice Northwind.pdf,Yes,Renamed 2026-03-16 09:00,virtual-file-inv1
Invoice Northwind 2026-03-02.pdf,,,Conflict: same name as FINAL invoice northwind 2026-03-02.pdf,virtual-file-inv2
logo.PNG,2025-11-12 Logo.png,Yes,Skipped: renamed since preview,virtual-file-logo
```

Execution log:

```
Renamed 2, skipped 1, waiting for approval 1
```

**Rename Log** (`applyApprovedRenames()` on the sample data)

```csv
Time,File ID,Old Name,New Name
2026-03-16 09:00,virtual-file-notes,Copy of meeting_notes_20260310,2026-03-10 Meeting Notes
2026-03-16 09:00,virtual-file-inv1,FINAL invoice northwind 2026-03-02.pdf,2026-03-02 Invoice Northwind.pdf
```

Execution log:

```
Renamed 2, skipped 1, waiting for approval 1
```

**Execution log of applyApprovedRenames** (`applyApprovedRenames()` on the sample data)

Execution log:

```
Renamed 2, skipped 1, waiting for approval 1
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The preview is rebuilt — locally verified in the academy simulator
- Previewing never changes Drive — locally verified in the academy simulator
- Only approved, unchanged files are renamed — locally verified in the academy simulator
- Renames are logged with the old name — locally verified in the academy simulator
- An unknown Case stops the preview — locally verified in the academy simulator
- Applying twice renames nothing new — locally verified in the academy simulator
- Larger data: underscores, dotted Google names, impossible dates — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates everything once — locally verified in the academy simulator
- Real Drive: links survive a rename — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Previewing again keeps valid approvals; applying again renames nothing, because renamed and skipped rows are closed.
- **data is missing:** Missing sheets, columns or an invalid Case stop the run with a message; files without dates use the created date.
- **a service fails:** If a file was deleted, getFileById() throws and the run stops; earlier renames in that run are logged once Status is written on the next successful run.
- **permissions:** Spreadsheets and full Drive access, because files are renamed. Nothing is deleted, moved or shared.
- **resources created or modified:** Renames approved files in the folder. Writes Rename Preview and Rename Log.
- **recovery:** Every old name is in Rename Log; rename back by hand or with the undo function from exercise 5.

## Exercises

See `exercises/README.md`: Read the preview; Shorter names; A prefix setting; Test other copy markers; Undo renames.

## AI prompts

See `prompts/README.md`: Plan file naming tool for your data; Explain the file naming tool code; A richer naming convention; Debug the file naming tool; Refactor the file naming tool for production.

## Troubleshooting

- **Every name gets today's date** — The files were created today; dates in names are used first, so add one to test.
- **A row says Skipped: renamed since preview** — Someone renamed the file; preview again and approve the new proposal.
- **Exception: No item with the given ID could be found…** — The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/).
- **Script function not found: previewNames, then approve rows and run applyApprovedRenames** — Save the project (Ctrl+S / Cmd+S) and choose previewNames, then approve rows and run applyApprovedRenames in the function menu before clicking Run.

## Reset

Rename files back using Rename Log and delete the preview and log sheets. Delete the practice folder yourself when done.

## Extension idea

**Client codes from a lookup.** Add the client's short code to each name, using a Clients sheet that maps words in the name to codes.

- A Clients sheet with Name and Code (Northwind → NW).
- The first client name found in the old name adds its code after the date.
- Names without a client are unchanged.
- Conflicts are still detected.

## Official documentation

- [File.setName()](https://developers.google.com/apps-script/reference/drive/file#setName(String))
- [File.getDateCreated()](https://developers.google.com/apps-script/reference/drive/file#getDateCreated())
- [Utilities.formatDate()](https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
