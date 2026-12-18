# Project 21 — Google Drive File Explorer

Explore a Google Drive folder from a spreadsheet: list every file and subfolder level by level with its type, size, last modified time, owner and ID, and summarize the file types, using read-only Drive access.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Drive Applications (Collection 3), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/21-google-drive-file-explorer/

## Application overview

**Problem.** Shared folders grow until nobody knows what is in them. Clicking through Drive one folder at a time is slow, and Drive's own view cannot be sorted, filtered or shared as a report.

**Who uses it.** Anyone who looks after a shared folder: team leads, office managers, teachers and new Apps Script learners.

**Value.** One sheet shows the whole folder, so people can sort it, filter it and decide what to tidy, without anyone changing a file.

Difficulty: Beginner · Learning time: 55 min · Video: 7 min quick / 17 min complete

## Learning objectives

- Open a folder by ID and read its files and subfolders with iterators.
- Walk a folder tree with a recursive function and a depth limit.
- Read file metadata: name, MIME type, size, last updated, owner and ID.
- Turn MIME types into friendly names with a lookup object.
- Write a report and a summary with one setValues() each.
- Limit a script to read-only Drive access with explicit OAuth scopes.

## Required services

- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Folder walk, file metadata, report and type summary
- `solution/Tests.gs` — Unit tests for type names, sizes, rows and the summary
- `setup/Setup.gs` — Optional: creates the sheets and points the explorer at My Drive
- `solution/appsscript.json` — Manifest: time zone, V8 and read-only OAuth scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Google Drive without changing it.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Google Drive without changing it.
2. Prepare the data: Run setupExplorer() once: it creates the two sheets and, if no folder is set, points the explorer at My Drive. To explore a smaller folder, set the Script Property EXPLORER_FOLDER_ID to that folder's ID.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (Project Settings → Show "appsscript.json" manifest file, then paste). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None created. EXPLORER_FOLDER_ID holds the ID of the folder to explore.
5. Script Properties: EXPLORER_FOLDER_ID: the folder to explore.
6. Advanced services: None.
7. Choose **exploreDrive** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because appsscript.json lists the scopes, Google asks only for read-only Drive access.
9. Verify: Drive Explorer lists the folder's files and subfolders with paths; File Types summarizes them.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- See and download all your Google Drive files (https://www.googleapis.com/auth/drive.readonly). The appsscript.json file lists this read-only scope explicitly, so the script cannot change Drive even by mistake.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Drive Explorer**

```csv
Path,Name,Type,Size (KB),Modified,Owner,ID
```

**Team Handbook** (Google Docs template (simulated), `data/sample-team-handbook.txt`)

```text
Team Handbook
How we work.
```

**Website Brief** (Google Docs template (simulated), `data/sample-website-brief.txt`)

```text
Website Brief
```

**Personal notes** (Google Docs template (simulated), `data/sample-personal-notes.txt`)

```text
Notes
```

## Expected output

**Drive Explorer after a run** (`exploreDrive()` on the sample data)

```csv
Path,Name,Type,Size (KB),Modified,Owner,ID
Team Drive Practice,Budget 2026.xlsx,Excel,48,2026-02-20 09:10,learner@example.com,virtual-file-budget
Team Drive Practice,logo.png,PNG image,20,2025-11-12 11:45,learner@example.com,virtual-file-logo
Team Drive Practice,Team Handbook,Google Docs,0,2026-03-02 10:30,learner@example.com,virtual-file-handbook
Team Drive Practice,Projects,Folder,,2026-03-10 11:00,learner@example.com,virtual-folder-projects
Team Drive Practice / Projects,Launch Plan.pdf,PDF,150,2026-01-15 15:00,learner@example.com,virtual-file-launch
Team Drive Practice / Projects,Website Brief,Google Docs,0,2026-03-10 09:20,learner@example.com,virtual-file-brief
Team Drive Practice / Projects,Archive 2025,Folder,,2025-12-19 12:00,learner@example.com,virtual-folder-archive
Team Drive Practice,Shared with clients,Folder,,2026-03-12 14:00,ana@example.com,virtual-folder-clients
Team Drive Practice / Shared with clients,Price List.csv,CSV,2,2026-03-12 14:00,ana@example.com,virtual-file-prices
```

Execution log:

```
Listed 6 files and 3 folders · 5 file types · 1 folder(s) below the depth limit not opened
```

**File Types** (`exploreDrive()` on the sample data)

```csv
Type,Files,Size (KB)
Google Docs,2,0
CSV,1,2
Excel,1,48
PDF,1,150
PNG image,1,20
```

Execution log:

```
Listed 6 files and 3 folders · 5 file types · 1 folder(s) below the depth limit not opened
```

**Execution log** (`exploreDrive()` on the sample data)

Execution log:

```
Listed 6 files and 3 folders · 5 file types · 1 folder(s) below the depth limit not opened
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Drive Explorer after a run — locally verified in the academy simulator
- File Types summary — locally verified in the academy simulator
- Drive is not changed — locally verified in the academy simulator
- Files outside the folder are not listed — locally verified in the academy simulator
- A missing property stops the run — locally verified in the academy simulator
- Running twice gives the same report — locally verified in the academy simulator
- Larger data: shared drive items and unknown types — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup is safe to run twice — locally verified in the academy simulator
- Real Drive: read-only scopes — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Both sheets are cleared and rewritten, so a second run gives the same result.
- **data is missing:** A missing Script Property stops the run with a message naming it; an empty folder gives a report with only the header.
- **a service fails:** A wrong or inaccessible folder ID throws "No item with the given ID could be found"; nothing is written.
- **permissions:** Read-only Drive access and the current spreadsheet only, declared in appsscript.json.
- **resources created or modified:** Writes the Drive Explorer and File Types sheets. Never changes Drive.
- **recovery:** Fix the property or settings and run again.

## Exercises

See `exercises/README.md`: Read the explorer; Rename the report; Add a Link column; Test the rounding in the summary; A large files list.

## AI prompts

See `prompts/README.md`: Plan drive explorer for your data; Explain the drive explorer code; A richer Drive report; Debug the drive explorer; Refactor the drive explorer for production.

## Troubleshooting

- **Exceeded maximum execution time** — Lower maxDepth or maxItems, or explore a smaller folder.
- **TypeError … reading 'getEmail'** — You changed fileInfo_(); keep the null check for shared drive items.
- **Exception: No item with the given ID could be found…** — The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/).
- **Script function not found: exploreDrive** — Save the project (Ctrl+S / Cmd+S) and choose exploreDrive in the function menu before clicking Run.
- **The script asks for more access than read-only Drive** — Check that appsscript.json in the editor (Project Settings → Show "appsscript.json" manifest file) contains the oauthScopes list from the lesson.

## Reset

Delete the Drive Explorer and File Types sheets. Drive itself was never changed.

## Extension idea

**Stale file finder.** Add a Stale Files sheet listing files not modified for more than a number of days set in EXPLORER_CONFIG.

- A staleDays setting (default 180).
- Rows with Name, Path, Modified and Days since change, oldest first.
- Folders are ignored.
- The explorer report itself is unchanged.

## Official documentation

- [DriveApp.getFolderById()](https://developers.google.com/apps-script/reference/drive/drive-app#getFolderById(String))
- [Class Folder](https://developers.google.com/apps-script/reference/drive/folder)
- [Class File](https://developers.google.com/apps-script/reference/drive/file)
- [Authorization scopes (manifest oauthScopes)](https://developers.google.com/apps-script/concepts/scopes)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
