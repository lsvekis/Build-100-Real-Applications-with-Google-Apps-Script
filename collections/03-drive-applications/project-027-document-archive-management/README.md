# Project 27 — Document Archive Management Application

Keep working folders clear by archiving documents nobody has touched for a while. Rules in a sheet say which folder, type, name and age qualify and where each file goes, such as Archive / Contracts / 2023. A preview lists every candidate, starred files are protected, and only approved, unchanged files are moved.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Drive Applications (Collection 3), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/27-document-archive-management/

## Application overview

**Problem.** Old contracts, reports and images pile up next to current work. People hesitate to clean up because they do not know what is safe to move, and a script that moves files on its own can surprise a colleague who still needs one.

**Who uses it.** Office managers, project leads and records keepers who need a regular, explainable archive routine.

**Value.** Archiving that follows written rules, that people approve file by file, and that can be undone from the log.

Difficulty: Intermediate · Learning time: 60 min · Video: 8 min quick / 18 min complete

## Learning objectives

- Read archive rules from a sheet and validate each row with a message that names it.
- Match files to the first rule whose folder, type, name and age apply.
- Build target paths from patterns such as Contracts / {year}.
- Protect starred files and leave the Archive folder out of the search.
- Move only approved files that are unchanged since the preview, creating folders as needed.
- Log every archive move so it can be reversed.

## Required services

- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Rules, matching, target paths, protected files, safe moves and log
- `solution/Tests.gs` — Unit tests for rule reading, matching and target paths
- `setup/Setup.gs` — Optional: creates a practice folder and the Archive Rules sheet
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
2. Prepare the data: Run setupArchive() once: it creates an Archive Practice folder with Contracts and Reports subfolders and the Archive Rules sheet. New files are never old, so set Not Modified For (Days) to 0 while practising.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: The setup function creates a practice folder with sample files in your Drive and stores its ID in Script Properties. Point the Script Property at a test folder of your own when you are ready, never at a shared or production folder first.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **previewArchive, then approve rows and run applyApprovedArchive** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script works outside its own spreadsheet, Google lists full Drive access. Read the list before you allow it, and run it on a test folder first.
9. Verify: Archive Preview proposes the practice files; after approval they are in Archive Practice / Archive / Contracts / <year> and Archive Log lists them.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Archive Rules**

```csv
Rule,Folder,Type,Name Contains,Not Modified For (Days),Archive To
Old contracts,Contracts,PDF,,365,Contracts / {year}
Old reports,Reports,,report,180,Reports / {year}
Anything untouched for two years,*,,,730,Untouched / {year}
```

**Archive Preview**

```csv
File,Folder,Modified,Age (Days),Rule,Archive To,Approve,Status,File ID
Northwind contract 2023.pdf,Projects / Contracts,2023-05-10 11:00:00,1033,Old contracts,Contracts / 2023,Yes,Proposed,virtual-file-nwc
Old logo.png,Projects / Active,2023-11-20 10:00:00,839,Anything untouched for two years,Untouched / 2023,,Proposed,virtual-file-logo
Contract template,Projects / Contracts,2024-01-10 10:00:00,788,Anything untouched for two years,Untouched / 2024,,Protected (starred),virtual-file-tpl
Weekly report 2025-06-02.pdf,Projects / Reports,2025-06-02 11:00:00,279,Old reports,Reports / 2025,Yes,Proposed,virtual-file-wk
Q3 report 2025,Projects / Reports,2025-08-01 11:00:00,220,Old reports,Reports / 2025,Yes,Proposed,virtual-file-q3
```

**Contract template** (Google Docs template (simulated), `data/sample-contract-template.txt`)

```text
Contract
Parties
```

**Q3 report 2025** (Google Docs template (simulated), `data/sample-q3-report-2025.txt`)

```text
Q3
Sales
```

**Q4 report 2025** (Google Docs template (simulated), `data/sample-q4-report-2025.txt`)

```text
Q4
Sales
```

**Roadmap** (Google Docs template (simulated), `data/sample-roadmap.txt`)

```text
Roadmap
```

## Expected output

**Preview rebuilt** (`previewArchive()` on the sample data)

```csv
File,Folder,Modified,Age (Days),Rule,Archive To,Approve,Status,File ID
Northwind contract 2023.pdf,Projects / Contracts,2023-05-10 11:00:00,1040,Old contracts,Contracts / 2023,Yes,Proposed,virtual-file-nwc
Old logo.png,Projects / Active,2023-11-20 10:00:00,846,Anything untouched for two years,Untouched / 2023,,Proposed,virtual-file-logo
Contract template,Projects / Contracts,2024-01-10 10:00:00,795,Anything untouched for two years,Untouched / 2024,,Protected (starred),virtual-file-tpl
Weekly report 2025-06-02.pdf,Projects / Reports,2025-06-02 11:00:00,286,Old reports,Reports / 2025,Yes,Proposed,virtual-file-wk
```

Execution log:

```
Proposed 3 files for the archive, 1 protected by a star. Drive was not changed.
```

**Status after archiving** (`applyApprovedArchive()` on the sample data)

```csv
File,Folder,Modified,Age (Days),Rule,Archive To,Approve,Status,File ID
Northwind contract 2023.pdf,Projects / Contracts,2023-05-10 11:00:00,1033,Old contracts,Contracts / 2023,Yes,Archived 2026-03-16 09:00,virtual-file-nwc
Old logo.png,Projects / Active,2023-11-20 10:00:00,839,Anything untouched for two years,Untouched / 2023,,Proposed,virtual-file-logo
Contract template,Projects / Contracts,2024-01-10 10:00:00,788,Anything untouched for two years,Untouched / 2024,,Protected (starred),virtual-file-tpl
Weekly report 2025-06-02.pdf,Projects / Reports,2025-06-02 11:00:00,279,Old reports,Reports / 2025,Yes,Archived 2026-03-16 09:00,virtual-file-wk
Q3 report 2025,Projects / Reports,2025-08-01 11:00:00,220,Old reports,Reports / 2025,Yes,Skipped: changed since the preview,virtual-file-q3
```

Execution log:

```
Archived 2, skipped 1, waiting for approval 1. Nothing was deleted.
```

**Archive Log** (`applyApprovedArchive()` on the sample data)

```csv
Time,File ID,File,From Folder,Archived To,Rule
2026-03-16 09:00,virtual-file-nwc,Northwind contract 2023.pdf,Projects / Contracts,Archive / Contracts / 2023,Old contracts
2026-03-16 09:00,virtual-file-wk,Weekly report 2025-06-02.pdf,Projects / Reports,Archive / Reports / 2025,Old reports
```

Execution log:

```
Archived 2, skipped 1, waiting for approval 1. Nothing was deleted.
```

**Execution log of applyApprovedArchive** (`applyApprovedArchive()` on the sample data)

Execution log:

```
Archived 2, skipped 1, waiting for approval 1. Nothing was deleted.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The preview is rebuilt — locally verified in the academy simulator
- Previewing never changes Drive — locally verified in the academy simulator
- Only approved, unchanged files are archived — locally verified in the academy simulator
- Moves are logged and nothing is trashed — locally verified in the academy simulator
- An invalid rule stops the preview — locally verified in the academy simulator
- Archiving twice moves nothing new — locally verified in the academy simulator
- Larger data: subfolders, look-alike folders, images — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates everything once — locally verified in the academy simulator
- Real Drive: a starred file stays — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Previewing again keeps approvals for unchanged files; archiving again moves nothing, because archived and skipped rows are closed and the Archive folder is not searched.
- **data is missing:** A missing sheet, column, folder property or an invalid rule stops the run with a message that names it.
- **a service fails:** If a file was deleted, getFileById() throws and the run stops; statuses are written at the end, so re-run the preview first.
- **permissions:** Spreadsheets and full Drive access, because approved files are moved and archive folders are created. Nothing is trashed, deleted or shared.
- **resources created or modified:** Creates folders inside the Archive folder below the root and moves approved files there. Writes Archive Preview and Archive Log.
- **recovery:** Every move is in Archive Log with the folder it came from; drag files back, or build the restore function from the extension.

## Exercises

See `exercises/README.md`: Read the preview; A different archive folder; A #keep tag; Test look-alike folder names; Say where it came from.

## AI prompts

See `prompts/README.md`: Plan document archive for your data; Explain the document archive code; Richer archive rules; Debug the document archive; Refactor the document archive for production.

## Troubleshooting

- **The preview is empty** — No file is old enough for any rule. Lower Not Modified For (Days) to test, then set it back.
- **A row says Skipped: changed since the preview** — The file was edited, starred or trashed after the preview; preview again.
- **Exception: No item with the given ID could be found…** — The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/).
- **Script function not found: previewArchive, then approve rows and run applyApprovedArchive** — Save the project (Ctrl+S / Cmd+S) and choose previewArchive, then approve rows and run applyApprovedArchive in the function menu before clicking Run.

## Reset

Move files back using Archive Log and delete the preview and log sheets. Delete the practice folder yourself when done.

## Extension idea

**Restore from the archive.** Add a function that moves files listed in Archive Log back to where they came from.

- Store the From Folder ID in Archive Log.
- restoreFromArchive() moves logged files still in the archive back.
- Mark restored log rows so a second run does nothing.
- Never trash anything.

## Official documentation

- [File.moveTo()](https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder))
- [File.isStarred()](https://developers.google.com/apps-script/reference/drive/file#isStarred())
- [Folder.createFolder()](https://developers.google.com/apps-script/reference/drive/folder#createFolder(String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
