# Project 28 — Batch Document Conversion Utility

Convert a folder of uploaded Word, Excel, CSV, text, HTML and Rich Text files into Google Docs and Sheets with the advanced Drive service. A queue sheet shows what each file becomes, people approve, and converted copies go to a Converted folder while every original stays exactly as it was.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Drive Applications (Collection 3), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/28-batch-document-conversion-utility/

## Application overview

**Problem.** Teams receive Word and Excel files by email and upload them to Drive, where they cannot be edited together, commented in place or searched as well as Google files. Opening and saving each one as a Google file by hand is slow, and it is easy to convert the same file twice or overwrite something.

**Who uses it.** Teams moving to Google Workspace, administrators handling bulk uploads, and anyone with a folder of Office files.

**Value.** A repeatable, reviewable batch conversion that preserves originals, never converts the same file twice and keeps going when one file fails.

Difficulty: Intermediate · Learning time: 60 min · Video: 8 min quick / 20 min complete

## Learning objectives

- Enable and call an advanced Google service from Apps Script.
- Convert uploaded files with Drive.Files.copy() and a Google mimeType, keeping the original.
- Map uploaded types to the Google formats they can be imported into.
- Avoid converting a file twice, or two files into one name.
- Handle a failure for one file without stopping the batch.
- Limit how much one run does and report what is left.

## Required services

- Drive (advanced service, v3)
- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities
- Drive API (advanced service, version v3). In the editor choose Services (+), select Drive API, keep the identifier Drive and the version v3, and click Add. The provided appsscript.json already lists it under dependencies.enabledAdvancedServices.

## Files

- `solution/Code.gs` — Conversion table, queue, duplicate checks, conversion with the advanced Drive service and log
- `solution/Tests.gs` — Unit tests for the conversion plan
- `setup/Setup.gs` — Optional: creates a practice folder with text, CSV and HTML files
- `solution/appsscript.json` — Manifest: enables the Drive API advanced service v3
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
2. Prepare the data: Run setupConversion() once: it creates an Upload Practice folder with a text, a CSV and an HTML file. Upload your own Word or Excel files there to try those conversions.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), appsscript.json (replace the editor's copy so the Drive API service is listed). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: The setup function creates a practice folder with sample files in your Drive and stores its ID in Script Properties. Point the Script Property at a test folder of your own when you are ready, never at a shared or production folder first.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: Drive API (advanced service, version v3). In the editor choose Services (+), select Drive API, keep the identifier Drive and the version v3, and click Add. The provided appsscript.json already lists it under dependencies.enabledAdvancedServices.
7. Choose **previewConversions, then approve rows and run convertApproved** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script works outside its own spreadsheet, Google lists full Drive access. Read the list before you allow it, and run it on a test folder first.
9. Verify: Conversion Queue proposes the three practice files; after approval Upload Practice / Converted has a Google Docs Meeting notes, a Google Sheets Price list and a Google Docs Welcome, and the originals are still there.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Conversion Queue**

```csv
File,Type,Converts To,New Name,Approve,Status,File ID,Modified
Agenda.docx,Word,Google Docs,Agenda,,Already converted,virtual-file-agenda,2026-02-01 10:00:00
Brochure.pdf,application/pdf,,,,Not supported: kept as it is,virtual-file-brochure,2026-02-20 10:00:00
Budget 2026.xlsx,Excel,Google Sheets,Budget 2026,Yes,Proposed,virtual-file-budget,2026-03-10 11:00:00
Logo.png,image/png,,,,Not supported: kept as it is,virtual-file-logo,2026-01-10 10:00:00
notes.txt,Text,Google Docs,notes,,Proposed,virtual-file-notes,2026-03-11 11:00:00
Price list.csv,CSV,Google Sheets,Price list,Yes,Proposed,virtual-file-prices,2026-03-02 10:00:00
Proposal.docx,Word,Google Docs,Proposal,Yes,Proposed,virtual-file-prop,2026-03-09 11:00:00
```

**Agenda** (Google Docs template (simulated), `data/sample-agenda.txt`)

```text
Agenda
Welcome
```

## Expected output

**Queue rebuilt** (`previewConversions()` on the sample data)

```csv
File,Type,Converts To,New Name,Approve,Status,File ID,Modified
Agenda.docx,Word,Google Docs,Agenda,,Already converted,virtual-file-agenda,2026-02-01 10:00:00
Brochure.pdf,application/pdf,,,,Not supported: kept as it is,virtual-file-brochure,2026-02-20 10:00:00
Budget 2026.xlsx,Excel,Google Sheets,Budget 2026,Yes,Proposed,virtual-file-budget,2026-03-10 11:00:00
Logo.png,image/png,,,,Not supported: kept as it is,virtual-file-logo,2026-01-10 10:00:00
notes.txt,Text,Google Docs,notes,,Proposed,virtual-file-notes,2026-03-11 11:00:00
Price list.csv,CSV,Google Sheets,Price list,,Proposed,virtual-file-prices,2026-03-13 11:00:00
Proposal.docx,Word,Google Docs,Proposal,Yes,Proposed,virtual-file-prop,2026-03-09 11:00:00
```

Execution log:

```
Proposed 4 conversions, 1 already converted, 2 not supported. Drive was not changed.
```

**Status after converting** (`convertApproved()` on the sample data)

```csv
File,Type,Converts To,New Name,Approve,Status,File ID,Modified
Agenda.docx,Word,Google Docs,Agenda,,Already converted,virtual-file-agenda,2026-02-01 10:00:00
Brochure.pdf,application/pdf,,,,Not supported: kept as it is,virtual-file-brochure,2026-02-20 10:00:00
Budget 2026.xlsx,Excel,Google Sheets,Budget 2026,Yes,Converted 2026-03-16 09:00,virtual-file-budget,2026-03-10 11:00:00
Logo.png,image/png,,,,Not supported: kept as it is,virtual-file-logo,2026-01-10 10:00:00
notes.txt,Text,Google Docs,notes,,Proposed,virtual-file-notes,2026-03-11 11:00:00
Price list.csv,CSV,Google Sheets,Price list,Yes,Skipped: changed since the preview,virtual-file-prices,2026-03-02 10:00:00
Proposal.docx,Word,Google Docs,Proposal,Yes,Converted 2026-03-16 09:00,virtual-file-prop,2026-03-09 11:00:00
```

Execution log:

```
Converted 2, failed 0, skipped 1, waiting for approval 1. Originals were not changed.
```

**Conversion Log** (`convertApproved()` on the sample data)

```csv
Time,Original ID,Original,New File ID,New Name,Format
2026-03-16 09:00,virtual-file-budget,Budget 2026.xlsx,virtual-sheet-0001,Budget 2026,Google Sheets
2026-03-16 09:00,virtual-file-prop,Proposal.docx,virtual-doc-0002,Proposal,Google Docs
```

Execution log:

```
Converted 2, failed 0, skipped 1, waiting for approval 1. Originals were not changed.
```

**Execution log of convertApproved** (`convertApproved()` on the sample data)

Execution log:

```
Converted 2, failed 0, skipped 1, waiting for approval 1. Originals were not changed.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The queue is rebuilt — locally verified in the academy simulator
- Previewing never changes Drive — locally verified in the academy simulator
- Approved files are converted into Converted — locally verified in the academy simulator
- Originals are preserved — locally verified in the academy simulator
- A missing folder ID stops the run — locally verified in the academy simulator
- Converting twice converts nothing new — locally verified in the academy simulator
- Larger data: Rich Text, HTML, capitals and ZIP — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates the practice folder once — locally verified in the academy simulator
- Real Drive: a Word file converts — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Previewing again keeps approvals for unchanged files and marks finished files Already converted; converting again converts nothing, because closed rows stay closed.
- **data is missing:** A missing folder property or queue sheet stops the run with a message; unsupported types are listed and left alone.
- **a service fails:** A failed conversion is written to its row as Failed: … and the batch continues. If the advanced service is not enabled the run stops with instructions.
- **permissions:** Spreadsheets and full Drive access, through DriveApp and the Drive API advanced service. The script creates copies and one folder; it never deletes, moves or shares files.
- **resources created or modified:** Creates the Converted folder inside the upload folder and Google copies in it. Writes Conversion Queue and Conversion Log.
- **recovery:** Originals are untouched. Delete any copy in Converted yourself; Conversion Log lists every new file ID.

## Exercises

See `exercises/README.md`: Read the queue; Another output folder; Say where the copy came from; Test upper-case extensions; Links in the log.

## AI prompts

See `prompts/README.md`: Plan batch conversion for your data; Explain the batch conversion code; A smarter conversion queue; Debug the batch conversion; Refactor the batch conversion for production.

## Troubleshooting

- **ReferenceError: Drive is not defined, or the run says the Drive API advanced service is not enabled** — In the editor choose Services (+), select Drive API, keep the identifier Drive and version v3, and click Add.
- **A row says Failed: … Conversion from … is not supported** — That file type cannot be imported into the target Google type; check the CONVERSIONS table.
- **Exception: No item with the given ID could be found…** — The folder ID in Script Properties is wrong, or the folder is not shared with you. Run the setup function again, or paste the ID from the folder's URL (the part after /folders/).
- **Script function not found: previewConversions, then approve rows and run convertApproved** — Save the project (Ctrl+S / Cmd+S) and choose previewConversions, then approve rows and run convertApproved in the function menu before clicking Run.

## Reset

Delete the Converted folder and the queue and log sheets. The originals were not changed. Delete the practice folder yourself when done.

## Extension idea

**Reconvert newer originals.** When someone uploads a new version of a file that was already converted, offer to convert it again into a dated copy.

- Compare the original's last-updated time with the Converted copy's.
- If the original is newer, mark the row Newer original and propose a copy named Name (yyyy-MM-dd).
- Never overwrite or delete the old copy.
- Keep every existing check.

## Official documentation

- [Advanced Drive service](https://developers.google.com/apps-script/advanced/drive)
- [Drive API v3 files.copy](https://developers.google.com/workspace/drive/api/reference/rest/v3/files/copy)
- [Drive import and export formats](https://developers.google.com/workspace/drive/api/guides/ref-export-formats)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
