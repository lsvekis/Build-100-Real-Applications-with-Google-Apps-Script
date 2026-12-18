# Project 30 — Complete Drive Resource Management System

The Drive capstone: one spreadsheet with a Drive Manager menu that inventories a shared folder, sorts every file into a category, searches the inventory, plans moves into a tidy Library with the folders it needs, and applies only the moves people approve, with a dashboard and a full log.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Drive Applications (Collection 3), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/30-drive-resource-management-system/

## Application overview

**Problem.** A shared workspace has an Inbox where everything lands and a Library nobody keeps up to date. Separate scripts for listing, searching, creating folders and moving files each solve part of it, but the team needs one tool with one set of categories and one safe way to change things.

**Who uses it.** Office managers, operations staff and team leads who look after a shared Drive folder for others.

**Value.** A single, menu-driven system that shows the state of the folder at a glance and changes it only with approval, reusing every safety pattern from this collection.

Difficulty: Intermediate · Learning time: 75 min · Video: 10 min quick / 24 min complete

## Learning objectives

- Combine inventory, categorization, search, planning and approved changes in one application.
- Keep one set of category rules that every feature uses.
- Search a sheet inventory without calling Drive again.
- Plan moves and create only the folders that are missing.
- Apply approved changes safely and log them so they can be undone.
- Give people a custom menu and a dashboard instead of the script editor.

## Required services

- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Menu, inventory, dashboard, search, plan, approved moves and log
- `solution/Tests.gs` — Unit tests for categories, search and the dashboard
- `setup/Setup.gs` — Optional: creates a practice workspace, Categories and Manager Settings
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
2. Prepare the data: Run setupManager() once: it creates a Managed Workspace folder with an Inbox of three practice files, the Categories sheet and Manager Settings. Reload the spreadsheet to see the Drive Manager menu.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: The setup function creates a practice folder with sample files in your Drive and stores its ID in Script Properties. Point the Script Property at a test folder of your own when you are ready, never at a shared or production folder first.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **Drive Manager → 1. Build inventory, then 3. Plan organization, approve rows, and 4. Apply approved plan** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script works outside its own spreadsheet, Google lists full Drive access. Read the list before you allow it, and run it on a test folder first.
9. Verify: The Dashboard shows the practice files; after approval the invoice is in Managed Workspace / Library / Finance / Invoices and Manager Log lists the move.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Categories**

```csv
Category,Type,Name Contains,Target Folder
Invoices,PDF,invoice,Library / Finance / Invoices
Contracts,PDF,contract,Library / Legal / Contracts
Reports,Google Docs,report,Library / Reports
Images,Image,,Library / Images
Spreadsheets,Google Sheets,,Library / Finance
```

**Manager Settings**

```csv
Setting,Value
Search Text,northwind
Category,
```

**Inventory**

```csv
Name,Type,Folder,Modified,Size (KB),Category,Target Folder,In Place,ID
Readme,Google Docs,Shared Workspace,2025-01-10 10:00:00,0,Uncategorized,,,virtual-file-readme
Budget 2026,Google Sheets,Shared Workspace / Inbox,2026-03-09 11:00:00,0,Spreadsheets,Library / Finance,No,virtual-file-b26
invoice lakeside feb.pdf,PDF,Shared Workspace / Inbox,2026-02-15 10:00:00,77.2,Invoices,Library / Finance / Invoices,No,virtual-file-inv2
Invoice Northwind 2026-03-02.pdf,PDF,Shared Workspace / Inbox,2026-03-02 10:00:00,82.3,Invoices,Library / Finance / Invoices,No,virtual-file-inv1
Meeting notes,Google Docs,Shared Workspace / Inbox,2026-03-10 11:00:00,0,Uncategorized,,,virtual-file-notes
Northwind contract.pdf,PDF,Shared Workspace / Inbox,2026-03-01 10:00:00,305.2,Contracts,Library / Legal / Contracts,No,virtual-file-con
Q1 report,Google Docs,Shared Workspace / Inbox,2026-03-11 11:00:00,0,Reports,Library / Reports,No,virtual-file-q1
Team photo.jpg,Image,Shared Workspace / Inbox,2025-09-20 11:00:00,1024,Images,Library / Images,No,virtual-file-photo
Budget 2025,Google Sheets,Shared Workspace / Library / Finance,2025-12-20 10:00:00,0,Spreadsheets,Library / Finance,Yes,virtual-file-b25
```

**Organization Plan**

```csv
File,From,To,Category,Approve,Status,File ID,Modified
Budget 2026,Inbox,Library / Finance,Spreadsheets,Yes,Proposed,virtual-file-b26,2026-03-09 11:00:00
invoice lakeside feb.pdf,Inbox,Library / Finance / Invoices,Invoices,Yes,Proposed,virtual-file-inv2,2026-02-15 10:00:00
Invoice Northwind 2026-03-02.pdf,Inbox,Library / Finance / Invoices,Invoices,Yes,Proposed,virtual-file-inv1,2026-03-02 10:00:00
Northwind contract.pdf,Inbox,Library / Legal / Contracts,Contracts,Yes,Proposed,virtual-file-con,2026-03-01 10:00:00
Q1 report,Inbox,Library / Reports,Reports,,Proposed,virtual-file-q1,2026-03-11 11:00:00
Team photo.jpg,Inbox,Library / Images,Images,,Proposed,virtual-file-photo,2025-09-20 11:00:00
```

**Q1 report** (Google Docs template (simulated), `data/sample-q1-report.txt`)

```text
Q1 report
```

**Meeting notes** (Google Docs template (simulated), `data/sample-meeting-notes.txt`)

```text
Notes
```

**Readme** (Google Docs template (simulated), `data/sample-readme.txt`)

```text
How this folder works
```

## Expected output

**Inventory** (`buildInventory()` on the sample data)

```csv
Name,Type,Folder,Modified,Size (KB),Category,Target Folder,In Place,ID
Readme,Google Docs,Shared Workspace,2025-01-10 10:00:00,0,Uncategorized,,,virtual-file-readme
Budget 2026,Google Sheets,Shared Workspace / Inbox,2026-03-09 11:00:00,0,Spreadsheets,Library / Finance,No,virtual-file-b26
invoice lakeside feb.pdf,PDF,Shared Workspace / Inbox,2026-02-15 10:00:00,77.2,Invoices,Library / Finance / Invoices,No,virtual-file-inv2
Invoice Northwind 2026-03-02.pdf,PDF,Shared Workspace / Inbox,2026-03-02 10:00:00,82.3,Invoices,Library / Finance / Invoices,No,virtual-file-inv1
Meeting notes,Google Docs,Shared Workspace / Inbox,2026-03-10 11:00:00,0,Uncategorized,,,virtual-file-notes
Northwind contract.pdf,PDF,Shared Workspace / Inbox,2026-03-12 11:00:00,305.2,Contracts,Library / Legal / Contracts,No,virtual-file-con
Q1 report,Google Docs,Shared Workspace / Inbox,2026-03-11 11:00:00,0,Reports,Library / Reports,No,virtual-file-q1
Team photo.jpg,Image,Shared Workspace / Inbox,2025-09-20 11:00:00,1024,Images,Library / Images,No,virtual-file-photo
Budget 2025,Google Sheets,Shared Workspace / Library / Finance,2025-12-20 10:00:00,0,Spreadsheets,Library / Finance,Yes,virtual-file-b25
```

Execution log:

```
Inventory: 9 files, 6 not in their category folder.
```

**Dashboard** (`buildInventory()` on the sample data)

```csv
Category,Files,In Place,To Move
Invoices,2,0,2
Contracts,1,0,1
Reports,1,0,1
Images,1,0,1
Spreadsheets,2,1,1
Uncategorized,2,0,0
Total,9,1,6
```

Execution log:

```
Inventory: 9 files, 6 not in their category folder.
```

**Search Results for northwind** (`searchInventory()` on the sample data)

```csv
Name,Type,Folder,Modified,Size (KB),Category,Target Folder,In Place,ID
Invoice Northwind 2026-03-02.pdf,PDF,Shared Workspace / Inbox,2026-03-02 10:00:00,82.3,Invoices,Library / Finance / Invoices,No,virtual-file-inv1
Northwind contract.pdf,PDF,Shared Workspace / Inbox,2026-03-01 10:00:00,305.2,Contracts,Library / Legal / Contracts,No,virtual-file-con
```

Execution log:

```
Search "northwind": 2 of 9 files.
```

**Status after applying the plan** (`applyApprovedPlan()` on the sample data)

```csv
File,From,To,Category,Approve,Status,File ID,Modified
Budget 2026,Inbox,Library / Finance,Spreadsheets,Yes,Moved 2026-03-16 09:00,virtual-file-b26,2026-03-09 11:00:00
invoice lakeside feb.pdf,Inbox,Library / Finance / Invoices,Invoices,Yes,Moved 2026-03-16 09:00,virtual-file-inv2,2026-02-15 10:00:00
Invoice Northwind 2026-03-02.pdf,Inbox,Library / Finance / Invoices,Invoices,Yes,Moved 2026-03-16 09:00,virtual-file-inv1,2026-03-02 10:00:00
Northwind contract.pdf,Inbox,Library / Legal / Contracts,Contracts,Yes,Skipped: changed since the plan,virtual-file-con,2026-03-01 10:00:00
Q1 report,Inbox,Library / Reports,Reports,,Proposed,virtual-file-q1,2026-03-11 11:00:00
Team photo.jpg,Inbox,Library / Images,Images,,Proposed,virtual-file-photo,2025-09-20 11:00:00
```

Execution log:

```
Moved 3, skipped 1, waiting for approval 2 · created 1 folder(s): Library / Finance / Invoices. Nothing was deleted.
```

**Execution log of applyApprovedPlan** (`applyApprovedPlan()` on the sample data)

Execution log:

```
Moved 3, skipped 1, waiting for approval 2 · created 1 folder(s): Library / Finance / Invoices. Nothing was deleted.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The inventory and dashboard are built — locally verified in the academy simulator
- Search filters the sheet without changing Drive — locally verified in the academy simulator
- Planning never changes Drive — locally verified in the academy simulator
- Only approved, unchanged files are moved and logged — locally verified in the academy simulator
- An invalid category stops the inventory — locally verified in the academy simulator
- Existing folders are reused — locally verified in the academy simulator
- Larger data: client folders, capitals, other types — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Drive: the full cycle — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Building again rewrites the inventory and dashboard; planning again keeps approvals for unchanged files; applying again moves nothing and creates no folders, because closed rows stay closed and existing folders are reused.
- **data is missing:** Missing sheets, columns, folder property or an invalid category stop the run with a message that names it.
- **a service fails:** If a file was deleted, getFileById() throws and the run stops; statuses are written at the end, so plan again first.
- **permissions:** Spreadsheets and full Drive access, because approved files are moved and folders are created. Nothing is trashed, deleted or shared.
- **resources created or modified:** Creates missing category folders below the root and moves approved files into them. Writes Inventory, Dashboard, Search Results, Organization Plan and Manager Log.
- **recovery:** Every move is in Manager Log with the folder it came from; drag files back, or build the undo function from exercise 5.

## Exercises

See `exercises/README.md`: Read the system; Rename the menu; Skip private folders; Test capital letters in names; Undo the moves.

## AI prompts

See `prompts/README.md`: Plan drive management system for your data; Explain the drive management system code; Grow the management system; Debug the drive management system; Refactor the drive management system for production.

## Troubleshooting

- **The Drive Manager menu does not appear** — Reload the spreadsheet; onOpen runs when the file opens, and only for people who can edit it.
- **A row says Skipped: changed since the plan** — The file was edited after the plan; run 3. Plan organization again.
- **Exception: No item with the given ID could be found…** — The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/).
- **Script function not found: Drive Manager → 1. Build inventory, then 3. Plan organization, approve rows, and 4. Apply approved plan** — Save the project (Ctrl+S / Cmd+S) and choose Drive Manager → 1. Build inventory, then 3. Plan organization, approve rows, and 4. Apply approved plan in the function menu before clicking Run.

## Reset

Move files back using Manager Log and delete the built sheets. Delete the practice folder yourself when done.

## Extension idea

**A weekly organization report.** Every Monday, rebuild the inventory and plan, and put a summary at the top of the Dashboard: files to move, oldest unfiled file, and moves waiting for approval.

- An installable time-driven trigger created once by a setup function.
- planOrganization() runs from the trigger; nothing is applied automatically.
- The Dashboard gains a Last Run line and the three numbers.
- Never more than one trigger.

## Official documentation

- [Ui.createMenu()](https://developers.google.com/apps-script/reference/base/ui#createMenu(String))
- [Folder.createFolder()](https://developers.google.com/apps-script/reference/drive/folder#createFolder(String))
- [File.moveTo()](https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
