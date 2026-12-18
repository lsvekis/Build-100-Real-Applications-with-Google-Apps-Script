# Project 23 — Automated Project Folder Creator

Create a standard folder structure for every new project listed in a sheet: one project folder with the subfolders its template describes and a README, reusing folders that already exist so running it again never creates duplicates.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Drive Applications (Collection 3), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/23-automated-project-folder-creator/

## Application overview

**Problem.** Every new project needs the same folders, but people create them by hand with slightly different names, forget Final or Delivery, or create a second folder for a project that already has one. Files then end up in different places for every project.

**Who uses it.** Project coordinators, agencies, teachers setting up classes and anyone who starts similar projects often.

**Value.** Every project gets the same, predictable structure in seconds, and the Projects sheet links straight to it.

Difficulty: Beginner · Learning time: 55 min · Video: 7 min quick / 17 min complete

## Learning objectives

- Describe a folder structure as data: one path per row, with / for subfolders.
- Turn a list of paths into every folder that must exist, parents first.
- Create nested folders and reuse those that already exist.
- Validate rows with a regular expression and named rules before creating anything.
- Write the folder URL back to the sheet so a second run skips the row.
- Create a small text file with Folder.createFile().

## Required services

- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Validation, templates, nested folders and README
- `solution/Tests.gs` — Unit tests for templates, paths, validation and names
- `setup/Setup.gs` — Optional: creates the Projects root folder and the two sheets
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
2. Prepare the data: Run setupProjectFolders() once: it creates a Projects folder in My Drive and the Projects and Folder Templates sheets with two example projects. The folder ID is saved in Script Properties.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: The setup function creates a practice folder with sample files in your Drive and stores its ID in Script Properties. Point the Script Property at a test folder of your own when you are ready, never at a shared or production folder first.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **createProjectFolders** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script works outside its own spreadsheet, Google lists full Drive access. Read the list before you allow it, and run it on a test folder first.
9. Verify: P-101 shows Created with a Folder URL; the folder contains 01 Admin, 02 Design (Drafts, Final), 03 Delivery and README.txt.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Projects**

```csv
Project Code,Project Name,Client,Template,Status,Folder URL,Created
P-099,Old Project,Acme,Standard,Created,virtual://drive/folders/virtual-folder-p099,2026-01-10 10:00
P-101,Website Redesign,Northwind,Standard,Ready,,
P-102,Spring Campaign,Lakeside,Marketing,Ready,,
P-103,Office Move,Internal,Standard,Ready,,
P-10,Typo Project,Acme,Standard,Ready,,
P-104,Annual Report,Acme,Unknown,Ready,,
P-105,Draft idea,,Standard,Draft,,
```

**Folder Templates**

```csv
Template,Path
Standard,01 Admin
Standard,02 Design/Drafts
Standard,02 Design/Final
Standard,03 Delivery
Marketing,Briefs
Marketing,Assets/Images
Marketing,Assets/Video
Marketing,Reports
```

## Expected output

**Projects after a run** (`createProjectFolders()` on the sample data)

```csv
Project Code,Project Name,Client,Template,Status,Folder URL,Created
P-099,Old Project,Acme,Standard,Created,virtual://drive/folders/virtual-folder-p099,2026-01-10 10:00
P-101,Website Redesign,Northwind,Standard,Created,virtual://drive/folders/virtual-folder-0001,2026-03-16 09:00
P-102,Spring Campaign,Lakeside,Marketing,Created,virtual://drive/folders/virtual-folder-0008,2026-03-16 09:00
P-103,Office Move,Internal,Standard,Linked existing folder (4 subfolders added),virtual://drive/folders/virtual-folder-p103,2026-03-16 09:00
P-10,Typo Project,Acme,Standard,Invalid: code must look like P-123,,
P-104,Annual Report,Acme,Unknown,Invalid: unknown template Unknown,,
P-105,Draft idea,,Standard,Draft,,
```

Execution log:

```
Created 2, linked 1, invalid 2, not ready or done 2 · 14 subfolders created
```

**Execution log** (`createProjectFolders()` on the sample data)

Execution log:

```
Created 2, linked 1, invalid 2, not ready or done 2 · 14 subfolders created
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Projects after a run — locally verified in the academy simulator
- New projects get the full structure — locally verified in the academy simulator
- An existing project folder is reused — locally verified in the academy simulator
- Log counts — locally verified in the academy simulator
- A missing template column stops the run — locally verified in the academy simulator
- Running twice creates nothing new — locally verified in the academy simulator
- Larger data: slashes, empty names and spaces — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates everything once — locally verified in the academy simulator
- Real Drive: links open the folders — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Rows with a Folder URL are skipped and existing folders are reused, so a second run creates nothing.
- **data is missing:** Missing sheets or columns stop the run before Drive is changed; invalid rows get a reason in Status.
- **a service fails:** If Drive fails halfway, the row has no URL yet; the next run reuses what was created and adds the rest.
- **permissions:** Spreadsheets and full Drive access, because folders and README files are created. Nothing is deleted, renamed or shared.
- **resources created or modified:** Creates project folders, subfolders and README.txt files inside the Projects root. Writes Status, Folder URL and Created.
- **recovery:** Fix the row and set Status back to Ready; existing folders are reused.

## Exercises

See `exercises/README.md`: Read the run; Approved instead of Ready; Describe the folder; Test a three-level path; A folder summary.

## AI prompts

See `prompts/README.md`: Plan project folder creator for your data; Explain the project folder creator code; A richer folder creator; Debug the project folder creator; Refactor the project folder creator for production.

## Troubleshooting

- **Invalid: unknown template** — Check spelling and capitals; template names must match Folder Templates exactly.
- **A project is skipped** — Status must be exactly Ready and Folder URL must be empty.
- **Exception: No item with the given ID could be found…** — The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/).
- **Script function not found: createProjectFolders** — Save the project (Ctrl+S / Cmd+S) and choose createProjectFolders in the function menu before clicking Run.

## Reset

Delete the practice project folders in Drive yourself and clear Status, Folder URL and Created.

## Extension idea

**Starter documents per folder.** Let the template also list documents to copy into specific subfolders, such as a Brief template into 01 Admin.

- A Template Files sheet with Template, Folder Path and Source File ID.
- Each source file is copied with makeCopy() into its folder, named with the project code.
- Copies are not made twice when the run is repeated.
- Missing source files are reported in Status, not thrown.

## Official documentation

- [Folder.createFolder()](https://developers.google.com/apps-script/reference/drive/folder#createFolder(String))
- [Folder.getFoldersByName()](https://developers.google.com/apps-script/reference/drive/folder#getFoldersByName(String))
- [Folder.createFile(name, content, mimeType)](https://developers.google.com/apps-script/reference/drive/folder#createFile(String,String,String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
