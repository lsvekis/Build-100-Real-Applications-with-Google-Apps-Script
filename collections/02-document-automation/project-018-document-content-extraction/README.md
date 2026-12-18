# Project 18 — Document Content Extraction Application

Read every Google Doc in a folder and turn it into one row of a sheet: document metadata (last updated, title, words, tables) plus the fields you list, found in "Label: value" lines or two-column tables. Unchanged documents are not read again, removed ones are flagged, and documents are never modified.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Docs and Document Automation (Collection 2), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/18-document-content-extraction/

## Application overview

**Problem.** Signed contracts, reports and forms arrive as Google Docs. Someone copies the client, value and dates into a tracking sheet by hand, misses documents, mistypes numbers and never notices when a document is updated or removed.

**Who uses it.** Operations, finance and admin staff who track information that lives inside documents.

**Value.** The sheet reflects the folder: every document is listed, values are typed consistently, problems are named per document and only changed documents are read.

Difficulty: Intermediate · Learning time: 70 min · Video: 9 min quick / 20 min complete

## Learning objectives

- Walk a document's body element by element and read paragraphs, list items and tables.
- Extract labelled values from text and from table rows with one set of rules.
- Convert extracted text to numbers and dates, and report values that cannot be converted.
- Use a file's last-updated time to skip documents that have not changed.
- Reconcile a sheet with a folder: new, unchanged, removed and unsupported files.
- Write a sheet whose columns come from configuration.

## Required services

- DocumentApp
- DriveApp
- SpreadsheetApp
- PropertiesService

## Files

- `solution/Code.gs` — Body reader, summary, field extraction, reconciliation
- `solution/Tests.gs` — Unit tests for extraction and conversion
- `setup/Setup.gs` — Optional: creates the Signed Contracts folder, two contracts and the Fields sheet
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
2. Prepare the data: Run setupExtraction() once: it creates a Signed Contracts folder with two sample contracts and the Fields sheet. The folder ID is saved in Script Properties.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: setupExtraction() creates the Signed Contracts folder and saves its ID in Script Properties. You can paste the ID of your own folder instead.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **extractDocuments** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script opens other files, Google lists Docs and Drive access. Read the list before you allow it.
9. Verify: An Extracted sheet appears with one row per contract, typed values and Status Extracted.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Fields**

```csv
Field,Label,Type
Client,Client,text
Contract Value,Contract value,number
Start Date,Start date,date
Account Owner,Account owner,text
```

**Extracted**

```csv
Document,Document ID,Last Updated,Title,Words,Tables,Client,Contract Value,Start Date,Account Owner,Status
Contract - Lakeside Bakery,virtual-doc-lakeside,2026-03-02,Supply Agreement,31,0,Lakeside Bakery,2400,2026-03-15,Cara Nguyen,Extracted
Contract - Old Client,virtual-doc-old,2025-12-01,Service Agreement,40,1,Old Client Ltd,9000,2026-01-01,Ana Silva,Extracted
```

**Contract - Northwind Traders** (Google Docs template (simulated), `data/sample-contract-northwind-traders.txt`)

```text
Service Agreement
Client: Northwind Traders
Account owner: Ana Silva
Terms
Start date: 2026-04-01
Item	Amount
Contract value	$12,000.00
Payment	Monthly
Includes onboarding for two teams
```

**Contract - Blue Harbor Clinic** (Google Docs template (simulated), `data/sample-contract-blue-harbor-clinic.txt`)

```text
Maintenance Agreement
CLIENT:   Blue Harbor Clinic
Contract value: 4,800
Start date: April 15 2026
Account owner: Ben Okafor
```

**Contract - Lakeside Bakery** (Google Docs template (simulated), `data/sample-contract-lakeside-bakery.txt`)

```text
Supply Agreement
Client: Lakeside Bakery
```

## Expected output

**Extracted sheet after the run** (`extractDocuments()` on the sample data)

```csv
Document,Document ID,Last Updated,Title,Words,Tables,Client,Contract Value,Start Date,Account Owner,Status
Contract - Blue Harbor Clinic,virtual-doc-blueharbor,2026-03-12,Maintenance Agreement,18,0,Blue Harbor Clinic,4800,,Ben Okafor,Extracted with issues: Start Date is not a date (yyyy-mm-dd)
Contract - Lakeside Bakery,virtual-doc-lakeside,2026-03-02,Supply Agreement,31,0,Lakeside Bakery,2400,2026-03-15,Cara Nguyen,Unchanged
Contract - Northwind Traders,virtual-doc-northwind,2026-03-10,Service Agreement,25,1,Northwind Traders,12000,2026-04-01,Ana Silva,Extracted
Contract - Old Client,virtual-doc-old,2025-12-01,Service Agreement,40,1,Old Client Ltd,9000,2026-01-01,Ana Silva,Removed from folder
Scanned contract.pdf,virtual-file-scan,2026-03-11,,,,,,,,Skipped: not a Google Doc
```

Execution log:

```
Extracted 2, unchanged 1, removed 1, skipped 1
```

**Execution log** (`extractDocuments()` on the sample data)

Execution log:

```
Extracted 2, unchanged 1, removed 1, skipped 1
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Extracted sheet after the run — locally verified in the academy simulator
- A value in a table is found and converted — locally verified in the academy simulator
- A value that cannot be converted is reported — locally verified in the academy simulator
- Log counts — locally verified in the academy simulator
- A missing column stops the run — locally verified in the academy simulator
- Running twice reads nothing new — locally verified in the academy simulator
- No document is modified — locally verified in the academy simulator
- Larger data: a changed document, fields in a list, a document with no fields — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates everything once — locally verified in the academy simulator
- Real Drive: edit a document and rerun — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Unchanged documents are not read again and their rows are kept (test t6).
- **data is missing:** Missing Fields columns or the folder property stop the run. Missing or unconvertible values are left empty and listed in Status; files that are not Google Docs are skipped.
- **a service fails:** If a document cannot be opened, the run stops with Apps Script's error; fix the access or move the file out of the folder, then run again (earlier rows are still in the sheet).
- **permissions:** Spreadsheets, Google Docs and Google Drive access, used read-only for documents. It never changes, moves, shares or deletes a document.
- **resources created or modified:** Rewrites the Extracted sheet. Creates nothing in Drive.
- **recovery:** Fix the document or the Fields sheet; to force a re-read of a document, clear its Last Updated cell.

## Exercises

See `exercises/README.md`: Read the extractor; A friendlier status; Count headings; Test an empty number; Totals per account owner.

## AI prompts

See `prompts/README.md`: Plan document extractor for your data; Explain the document extractor code; A smarter extractor; Debug the document extractor; Refactor the document extractor for production.

## Troubleshooting

- **A field is never found** — The Label must match the text before the colon in the documents, without the colon.
- **A document is not re-read after you changed Fields** — Clear its Last Updated cell; unchanged documents are skipped on purpose.
- **Status says Skipped: not a Google Doc** — Convert the file to Google Docs (File → Save as Google Docs) or keep it out of the folder.
- **Exception: No item with the given ID could be found…** — The ID in Script Properties is wrong or the file was deleted. Run the setup function again, or paste the ID from the file's URL (the part between /d/ and /edit).
- **Script function not found: extractDocuments** — Save the project (Ctrl+S / Cmd+S) and choose extractDocuments in the function menu before clicking Run.

## Reset

Delete the Extracted sheet to start again. The script never changes documents.

## Extension idea

**Renewal reminders sheet.** Add an End Date field and build a Renewals sheet listing contracts that end within 60 days, with days remaining.

- End Date is extracted like Start Date.
- Renewals lists Document, Client, End Date and Days Left for contracts ending in the next 60 days.
- Rows are sorted by End Date.
- Removed and skipped documents are not listed.

## Official documentation

- [Element.getType()](https://developers.google.com/apps-script/reference/document/element#getType())
- [Table class](https://developers.google.com/apps-script/reference/document/table)
- [File.getLastUpdated()](https://developers.google.com/apps-script/reference/drive/file#getLastUpdated())
- [Folder.getFiles()](https://developers.google.com/apps-script/reference/drive/folder#getFiles())

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
