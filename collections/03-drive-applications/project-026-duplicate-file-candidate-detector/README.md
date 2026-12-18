# Project 26 — Duplicate File Candidate Detector

Find files that are probably copies of each other, such as Budget 2026.xlsx, Copy of Budget 2026.xlsx and Budget 2026 (1).xlsx, by comparing cleaned names, types and sizes. A person decides; approved copies move to a Duplicates Review folder, never to the trash.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Drive Applications (Collection 3), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/26-duplicate-file-candidate-detector/

## Application overview

**Problem.** Shared folders collect copies: downloads uploaded twice, Copy of … from templates, (1) files from sync tools. They waste space and, worse, people edit the wrong copy. Deleting "duplicates" automatically is dangerous, because two files with the same name can hold different work.

**Who uses it.** Teams cleaning up shared folders, administrators before a migration, and anyone whose Drive is full.

**Value.** A reviewable list of likely copies with a clear strength for each match, and a reversible clean-up that never deletes anything.

Difficulty: Intermediate · Learning time: 60 min · Video: 8 min quick / 18 min complete

## Learning objectives

- Normalize file names so copies made by Drive, Windows and sync tools compare equal.
- Group files with a Map keyed by type and cleaned name.
- Rate each match honestly from the metadata Drive provides.
- Keep a person's decision only while the file is unchanged.
- Refuse any change that would move every copy of a file.
- Move approved files to a review folder with File.moveTo() and log every move.

## Required services

- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Name rules, grouping, match strength, safe moves and log
- `solution/Tests.gs` — Unit tests for names, groups, match strength and the every-copy guard
- `setup/Setup.gs` — Optional: creates a practice folder with copies
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
2. Prepare the data: Run setupDuplicates() once: it creates a Duplicate Practice folder with Reports and Old subfolders and six small text files, four of them copies. The folder ID is saved in Script Properties.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: The setup function creates a practice folder with sample files in your Drive and stores its ID in Script Properties. Point the Script Property at a test folder of your own when you are ready, never at a shared or production folder first.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **findDuplicateCandidates, then mark rows Yes in Move to Review and run moveApprovedToReview** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script works outside its own spreadsheet, Google lists full Drive access. Read the list before you allow it, and run it on a test folder first.
9. Verify: Duplicate Candidates shows two groups for the practice files; after marking Copy of Budget 2026.txt it is in Duplicate Practice / Duplicates Review and Duplicate Log lists it.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Duplicate Candidates**

```csv
Group,Name,Folder,Size (KB),Created,Modified,Match,Suggestion,Move to Review,Status,File ID
1,Budget 2026.xlsx,Team Share / Reports,20,2026-01-05 10:00:00,2026-01-20 10:00:00,"Same name, type and size",Keep (oldest),,Candidate,virtual-file-b1
1,Copy of Budget 2026.xlsx,Team Share / Old,20,2026-02-01 10:00:00,2026-02-01 10:00:00,"Same name, type and size",Review,Yes,Candidate,virtual-file-b2
1,Budget 2026 (1).xlsx,Team Share,20,2026-02-10 10:00:00,2026-02-10 10:00:00,"Same name, type and size",Review,Yes,Candidate,virtual-file-b3
2,Logo.png,Team Share / Reports,15,2025-07-01 11:00:00,2025-07-01 11:00:00,"Same name, type and size",Keep (oldest),,Candidate,virtual-file-l1
2,logo.PNG,Team Share / Old,15,2025-09-12 11:00:00,2025-09-12 11:00:00,"Same name, type and size",Review,Yes,Candidate,virtual-file-l2
3,Meeting notes,Team Share / Reports,0,2026-01-12 10:00:00,2026-03-02 10:00:00,Same name and type (Google file: compare the content),Keep (oldest),,Candidate,virtual-file-m1
3,Copy of Meeting notes,Team Share / Old,0,2026-02-03 10:00:00,2026-02-03 10:00:00,Same name and type (Google file: compare the content),Review,,Candidate,virtual-file-m2
4,Proposal.docx,Team Share / Reports,44.2,2025-11-03 10:00:00,2025-11-03 10:00:00,"Same name and type, different size",Keep (oldest),,Candidate,virtual-file-p1
4,Proposal (1).docx,Team Share,44.9,2025-11-20 10:00:00,2025-11-20 10:00:00,"Same name and type, different size",Review,,Candidate,virtual-file-p2
```

**Meeting notes** (Google Docs template (simulated), `data/sample-meeting-notes.txt`)

```text
Notes
Agenda
```

**Copy of Meeting notes** (Google Docs template (simulated), `data/sample-copy-of-meeting-notes.txt`)

```text
Notes
Agenda
```

## Expected output

**Candidates found again** (`findDuplicateCandidates()` on the sample data)

```csv
Group,Name,Folder,Size (KB),Created,Modified,Match,Suggestion,Move to Review,Status,File ID
1,Budget 2026.xlsx,Team Share / Reports,20,2026-01-05 10:00:00,2026-01-20 10:00:00,"Same name, type and size",Keep (oldest),,Candidate,virtual-file-b1
1,Copy of Budget 2026.xlsx,Team Share / Old,20,2026-02-01 10:00:00,2026-02-01 10:00:00,"Same name, type and size",Review,Yes,Candidate,virtual-file-b2
1,Budget 2026 (1).xlsx,Team Share,20,2026-02-10 10:00:00,2026-02-10 10:00:00,"Same name, type and size",Review,Yes,Candidate,virtual-file-b3
2,Logo.png,Team Share / Reports,15,2025-07-01 11:00:00,2025-07-01 11:00:00,"Same name, type and size",Keep (oldest),,Candidate,virtual-file-l1
2,logo.PNG,Team Share / Old,15,2025-09-12 11:00:00,2026-03-14 11:00:00,"Same name, type and size",Review,,Candidate,virtual-file-l2
3,Meeting notes,Team Share / Reports,0,2026-01-12 10:00:00,2026-03-02 10:00:00,Same name and type (Google file: compare the content),Keep (oldest),,Candidate,virtual-file-m1
3,Copy of Meeting notes,Team Share / Old,0,2026-02-03 10:00:00,2026-02-03 10:00:00,Same name and type (Google file: compare the content),Review,,Candidate,virtual-file-m2
4,Proposal.docx,Team Share / Reports,44.2,2025-11-03 10:00:00,2025-11-03 10:00:00,"Same name and type, different size",Keep (oldest),,Candidate,virtual-file-p1
4,Proposal (1).docx,Team Share,44.9,2025-11-20 10:00:00,2025-11-20 10:00:00,"Same name and type, different size",Review,,Candidate,virtual-file-p2
```

Execution log:

```
Found 4 groups with 9 files: 2 same name, type and size, 2 to compare by hand. Drive was not changed.
```

**Status after moving approved files** (`moveApprovedToReview()` on the sample data)

```csv
Group,Name,Folder,Size (KB),Created,Modified,Match,Suggestion,Move to Review,Status,File ID
1,Budget 2026.xlsx,Team Share / Reports,20,2026-01-05 10:00:00,2026-01-20 10:00:00,"Same name, type and size",Keep (oldest),,Candidate,virtual-file-b1
1,Copy of Budget 2026.xlsx,Team Share / Old,20,2026-02-01 10:00:00,2026-02-01 10:00:00,"Same name, type and size",Review,Yes,Moved to review 2026-03-16 09:00,virtual-file-b2
1,Budget 2026 (1).xlsx,Team Share,20,2026-02-10 10:00:00,2026-02-10 10:00:00,"Same name, type and size",Review,Yes,Moved to review 2026-03-16 09:00,virtual-file-b3
2,Logo.png,Team Share / Reports,15,2025-07-01 11:00:00,2025-07-01 11:00:00,"Same name, type and size",Keep (oldest),,Candidate,virtual-file-l1
2,logo.PNG,Team Share / Old,15,2025-09-12 11:00:00,2025-09-12 11:00:00,"Same name, type and size",Review,Yes,Skipped: changed since the list was made,virtual-file-l2
3,Meeting notes,Team Share / Reports,0,2026-01-12 10:00:00,2026-03-02 10:00:00,Same name and type (Google file: compare the content),Keep (oldest),,Candidate,virtual-file-m1
3,Copy of Meeting notes,Team Share / Old,0,2026-02-03 10:00:00,2026-02-03 10:00:00,Same name and type (Google file: compare the content),Review,,Candidate,virtual-file-m2
4,Proposal.docx,Team Share / Reports,44.2,2025-11-03 10:00:00,2025-11-03 10:00:00,"Same name and type, different size",Keep (oldest),,Candidate,virtual-file-p1
4,Proposal (1).docx,Team Share,44.9,2025-11-20 10:00:00,2025-11-20 10:00:00,"Same name and type, different size",Review,,Candidate,virtual-file-p2
```

Execution log:

```
Moved 2 to Duplicates Review, skipped 1, waiting for a decision 2. Nothing was deleted.
```

**Duplicate Log** (`moveApprovedToReview()` on the sample data)

```csv
Time,File ID,Name,From Folder,Moved To
2026-03-16 09:00,virtual-file-b2,Copy of Budget 2026.xlsx,Team Share / Old,Team Share / Duplicates Review
2026-03-16 09:00,virtual-file-b3,Budget 2026 (1).xlsx,Team Share,Team Share / Duplicates Review
```

Execution log:

```
Moved 2 to Duplicates Review, skipped 1, waiting for a decision 2. Nothing was deleted.
```

**Execution log of moveApprovedToReview** (`moveApprovedToReview()` on the sample data)

Execution log:

```
Moved 2 to Duplicates Review, skipped 1, waiting for a decision 2. Nothing was deleted.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Candidates are found and rated — locally verified in the academy simulator
- Finding never changes Drive — locally verified in the academy simulator
- Only approved, unchanged files move — locally verified in the academy simulator
- Moves are logged and nothing is trashed — locally verified in the academy simulator
- A missing folder ID stops the run — locally verified in the academy simulator
- A group where every copy is marked is not moved — locally verified in the academy simulator
- Larger data: Copy of Copy of, capitals, empty files — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the practice folder once — locally verified in the academy simulator
- Real Drive: moved files keep their links — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Finding again keeps decisions for unchanged files; moving again moves nothing, because moved and skipped rows are closed and the review folder is not searched.
- **data is missing:** A missing folder property or list sheet stops the run with a message; missing columns name the column.
- **a service fails:** If a file was deleted, getFileById() throws and the run stops; statuses written so far are kept on the next run.
- **permissions:** Spreadsheets and full Drive access, because approved files are moved and the review folder is created. Nothing is trashed, deleted or shared.
- **resources created or modified:** Creates one Duplicates Review folder inside the searched folder and moves approved files into it. Writes Duplicate Candidates and Duplicate Log.
- **recovery:** Every move is in Duplicate Log with the folder it came from; drag files back from Duplicates Review, or build the restore function from the extension.

## Exercises

See `exercises/README.md`: Read the list; Rename the review folder; Windows copies; Test repeated Copy of; Space used by copies.

## AI prompts

See `prompts/README.md`: Plan duplicate file finder for your data; Explain the duplicate file finder code; Smarter duplicate rules; Debug the duplicate file finder; Refactor the duplicate file finder for production.

## Troubleshooting

- **Every row says Skipped: changed since the list was made** — The files were edited or re-uploaded; run findDuplicateCandidates again and review the new list.
- **Google Docs never show Same name, type and size** — That is expected: Drive reports size 0 for Google files, so compare them by opening both.
- **Exception: No item with the given ID could be found…** — The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/).
- **Script function not found: findDuplicateCandidates, then mark rows Yes in Move to Review and run moveApprovedToReview** — Save the project (Ctrl+S / Cmd+S) and choose findDuplicateCandidates, then mark rows Yes in Move to Review and run moveApprovedToReview in the function menu before clicking Run.

## Reset

Drag files back from Duplicates Review using Duplicate Log, and delete the list and log sheets. Delete the practice folder yourself when done.

## Extension idea

**Restore from review.** Add a function that moves files back from Duplicates Review to the folder they came from, using the log.

- Store the From Folder ID in Duplicate Log.
- restoreFromReview() moves every logged file still in the review folder back.
- Mark restored log rows so a second run does nothing.
- Never trash anything.

## Official documentation

- [File.moveTo()](https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder))
- [File.getSize()](https://developers.google.com/apps-script/reference/drive/file#getSize())
- [Folder.createFolder()](https://developers.google.com/apps-script/reference/drive/folder#createFolder(String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
