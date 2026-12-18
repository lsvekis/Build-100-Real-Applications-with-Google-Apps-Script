# Project 25 — Google Drive Inventory Reporter

Turn Google Drive into a searchable spreadsheet: type filters into a sheet, let the script build one Drive search query, and get every matching file with its folder path, owner, age, size and link, plus a per-folder summary that flags stale files. Read-only.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Drive Applications (Collection 3), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/25-drive-inventory-reporter/

## Application overview

**Problem.** Nobody knows what is in the shared Drive: which folders are growing, which files nobody has opened in a year, or where all the invoices are. Drive's own search shows a list on screen, not a table you can sort, filter, share or keep.

**Who uses it.** Office managers, team leads and administrators who need an overview of files before cleaning up, auditing or migrating.

**Value.** A repeatable inventory in a sheet, filtered the way you need, that changes nothing in Drive.

Difficulty: Intermediate · Learning time: 60 min · Video: 8 min quick / 18 min complete

## Learning objectives

- Build a Drive search query from filters typed into a sheet.
- Escape quotes so names like Lakeside's are searched safely.
- Search the whole Drive with DriveApp.searchFiles() or one folder tree with Folder.searchFiles().
- Compute folder paths by walking up getParents(), with a cache.
- Flag stale files from the last-updated date and a configurable limit.
- Summarize files per folder, including empty folders.

## Required services

- DriveApp
- SpreadsheetApp
- Utilities

## Files

- `solution/Code.gs` — Filters, query, search, inventory rows and folder summary
- `solution/Tests.gs` — Unit tests for the filters, query, escaping, rows and summary
- `setup/Setup.gs` — Optional: creates the Inventory Search sheet with empty filters
- `solution/appsscript.json` — Manifest: read-only Drive and current-spreadsheet scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Google Drive without changing it.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Google Drive without changing it.
2. Prepare the data: Run setupInventory() once: it creates Inventory Search with empty filters. Leave the filters empty for a whole-Drive inventory, or paste a folder ID (the part of the folder URL after /folders/) into Folder ID.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (replace the editor's copy so read-only scopes are used). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: No IDs are needed. Folder ID in Inventory Search is optional; use a test folder first if your Drive is large.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **runInventory** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because appsscript.json lists the scopes, Google asks only for read-only Drive access.
9. Verify: Drive Inventory lists your files newest first with folder paths and links; Inventory Summary lists your folders.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- See and download all your Google Drive files (https://www.googleapis.com/auth/drive.readonly). The appsscript.json file lists this read-only scope explicitly, so the script cannot change Drive even by mistake.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Inventory Search**

```csv
Setting,Value
Name Contains,
Type,
Modified After,
Folder ID,
Stale After Days,180
```

**Northwind meeting notes** (Google Docs template (simulated), `data/sample-northwind-meeting-notes.txt`)

```text
Notes
Kickoff agenda
```

## Expected output

**Drive Inventory** (`runInventory()` on the sample data)

```csv
Name,Type,Folder,Owner,Modified,Size (KB),Age (Days),Status,Link,ID
Northwind meeting notes,Google Docs,My Drive / Clients / Northwind,learner@example.com,2026-03-12 10:20:00,0,3,Active,virtual://docs/virtual-file-notes,virtual-file-notes
Budget 2026,Google Sheets,My Drive / Finance,learner@example.com,2026-03-09 14:00:00,0,6,Active,virtual://drive/virtual-file-budget,virtual-file-budget
Invoice Northwind 2026-03-02.pdf,PDF,My Drive / Clients / Northwind,learner@example.com,2026-03-02 10:30:00,82.3,13,Active,virtual://drive/virtual-file-inv,virtual-file-inv
Invoice Lakeside 2026-02-15.pdf,PDF,My Drive / Clients / Lakeside,learner@example.com,2026-02-15 10:10:00,77.2,28,Active,virtual://drive/virtual-file-inv2,virtual-file-inv2
Expenses 2025.xlsx,Excel,My Drive / Finance,(shared drive),2025-08-30 11:00:00,20,197,Stale,virtual://drive/virtual-file-exp,virtual-file-exp
Lakeside's proposal.docx,Word,My Drive / Clients / Lakeside,learner@example.com,2025-06-20 09:00:00,44.2,269,Stale,virtual://drive/virtual-file-prop,virtual-file-prop
Northwind contract 2025.pdf,PDF,My Drive / Clients / Northwind,learner@example.com,2025-02-03 11:00:00,305.2,405,Stale,virtual://drive/virtual-file-contract,virtual-file-contract
Logo.png,PNG image,My Drive,design@example.com,2024-10-01 11:00:00,15,530,Stale,virtual://drive/virtual-file-logo,virtual-file-logo
```

Execution log:

```
Query: trashed = false
Inventory: 8 files in 5 folders · 4 stale
```

**Inventory Summary** (`runInventory()` on the sample data)

```csv
Folder,Files,Stale,Size (KB)
My Drive,1,1,15
My Drive / Clients,0,0,0
My Drive / Clients / Lakeside,2,1,121.4
My Drive / Clients / Northwind,3,1,387.5
My Drive / Finance,2,1,20
```

Execution log:

```
Query: trashed = false
Inventory: 8 files in 5 folders · 4 stale
```

**Execution log** (`runInventory()` on the sample data)

Execution log:

```
Query: trashed = false
Inventory: 8 files in 5 folders · 4 stale
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The inventory lists every file that is not trashed — locally verified in the academy simulator
- The summary lists every folder — locally verified in the academy simulator
- Running the inventory never changes Drive — locally verified in the academy simulator
- Names with apostrophes are searched safely — locally verified in the academy simulator
- An unknown type stops the run — locally verified in the academy simulator
- A folder ID searches that folder tree only — locally verified in the academy simulator
- Larger data: deeper folders and other types — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the search sheet once — locally verified in the academy simulator
- Real Drive: read-only scopes — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each run clears and rewrites Drive Inventory and Inventory Summary, so the result is the same until Drive changes.
- **data is missing:** A missing Inventory Search sheet, an unknown Type, a Modified After that is not a date or a stale limit that is not positive stop the run with a message.
- **a service fails:** An unknown Folder ID stops the run with No item with the given ID; a very large Drive stops at maxItems with a note in the log.
- **permissions:** Read-only Drive and current-spreadsheet access, declared in appsscript.json.
- **resources created or modified:** Reads Drive. Writes Drive Inventory and Inventory Summary in this spreadsheet only.
- **recovery:** Nothing in Drive changes; delete the two output sheets to start over.

## Exercises

See `exercises/README.md`: Read the inventory; Show the time too; An Owner filter; Test backslashes; Largest files.

## AI prompts

See `prompts/README.md`: Plan drive inventory for your data; Explain the drive inventory code; More filters and views; Debug the drive inventory; Refactor the drive inventory for production.

## Troubleshooting

- **Exceeded maximum execution time** — Your Drive is large. Fill in Folder ID or Name Contains, or lower INVENTORY_CONFIG.maxItems.
- **Invalid argument: q** — Read the Query line in the log; check Modified After is a date and Type is one of the listed names.
- **Exception: No item with the given ID could be found…** — The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/).
- **Script function not found: runInventory** — Save the project (Ctrl+S / Cmd+S) and choose runInventory in the function menu before clicking Run.
- **The script asks for more access than read-only Drive** — Check that appsscript.json in the editor (Project Settings → Show "appsscript.json" manifest file) contains the oauthScopes list from the lesson.

## Reset

Delete the Drive Inventory and Inventory Summary sheets. Nothing in Drive was changed.

## Extension idea

**A weekly inventory.** Run the inventory every Monday morning and keep last week's numbers so growth can be seen.

- An installable time-driven trigger created by a setup function, once.
- Before writing, copy Inventory Summary's totals into an Inventory History sheet with the date.
- Never more than one trigger for the function.
- Still read-only for Drive.

## Official documentation

- [DriveApp.searchFiles()](https://developers.google.com/apps-script/reference/drive/drive-app#searchFiles(String))
- [Folder.searchFiles()](https://developers.google.com/apps-script/reference/drive/folder#searchFiles(String))
- [Drive API v2 search query terms](https://developers.google.com/workspace/drive/api/guides/ref-search-terms)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
