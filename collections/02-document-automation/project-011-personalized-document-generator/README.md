# Project 11 — Personalized Document Generator

Copy a Google Docs template once per spreadsheet row, replace {{placeholders}} such as {{Name}} and {{Start Date}} with that row's values, save each letter in an output folder and record the status and document link back in the sheet, so a second run never creates duplicates.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Docs and Document Automation (Collection 2), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/11-personalized-document-generator/

## Application overview

**Problem.** Welcome letters, confirmations and personalized notes are written by copying a document and retyping names, dates and plans. It is slow, mistakes slip in (the wrong name, an old date), and nobody can tell which people already received their letter.

**Who uses it.** Office administrators, trainers, HR and customer success staff who send the same document to many people with small personal changes.

**Value.** One click produces a correct, consistently formatted document for every new row. Invalid rows are skipped with a reason, finished rows are never repeated, and the template stays untouched for next time.

Difficulty: Beginner · Learning time: 55 min · Video: 8 min quick / 18 min complete

## Learning objectives

- Copy a template file into a folder with File.makeCopy(name, folder).
- Open the copy with DocumentApp.openById() and fill {{placeholders}} with Body.replaceText().
- Build a field object from any header row, formatting dates for people to read.
- Validate rows and skip the ones that cannot produce a correct document.
- Record status and links in the sheet so reruns are safe (idempotency).
- Keep resource IDs in Script Properties instead of the code.

## Required services

- DocumentApp
- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Reads Recipients, copies and fills the template, records status
- `solution/Tests.gs` — Unit tests for fields, validation and placeholders
- `setup/Setup.gs` — Optional: creates the template document, output folder, sheet and Script Properties
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
2. Prepare the data: Run setupDocumentGenerator() once: it creates the Recipients sheet with sample rows, a Welcome Letter Template document and a Generated Letters folder, and saves their IDs in Script Properties. To use your own template, put its ID in TEMPLATE_ID.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: The setup function creates the template document and output folder in your Drive and stores their IDs in Script Properties. You can paste your own IDs there instead.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **generateDocuments** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script opens other files, Google lists Docs and Drive access. Read the list before you allow it.
9. Verify: Three letters appear in the Generated Letters folder in Drive; Status shows Created, Skipped: invalid email and Created for Dev's earlier row; each Document URL opens the right letter.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Recipients**

```csv
Name,Email,Company,Plan,Start Date,Status,Document URL
Ana Silva,ana@example.com,Silva Design,Team,2026-03-23,,
Ben Okafor,ben@example.com,Okafor Logistics,Starter,2026-04-01,,
Cara Nguyen,cara@example,Nguyen Bakery,Pro,2026-03-30,,
Dev Patel,dev@example.com,Patel Clinic,Pro,2026-03-18,Created,virtual://docs/earlier-dev-patel
Eve Martin,eve@example.com,Martin & Co,Team,2026-04-06,,
```

**Welcome Letter Template** (Google Docs template (simulated), `data/sample-welcome-letter-template.txt`)

```text
Welcome to Northwind Learning
Date: {{Today}}
Dear {{Name}},
Thank you for choosing the {{Plan}} plan for {{Company}}. Your access starts on {{Start Date}}.
Your next steps
Sign in with {{Email}}
Book your onboarding call
Kind regards,
The Northwind team
```

## Expected output

**Letter for Ana Silva** (`generateDocuments()` on the sample data)

Document **Welcome Letter - Ana Silva** (Google Docs, in My Drive / Generated Letters):

```text
Welcome to Northwind Learning
Date: March 16, 2026
Dear Ana Silva,
Thank you for choosing the Team plan for Silva Design. Your access starts on March 23, 2026.
Your next steps
Sign in with ana@example.com
Book your onboarding call
Kind regards,
The Northwind team
```

Execution log:

```
Created 3, skipped 1, already created 1
```

**Recipients after the run** (`generateDocuments()` on the sample data)

```csv
Name,Email,Company,Plan,Start Date,Status,Document URL
Ana Silva,ana@example.com,Silva Design,Team,2026-03-23,Created,virtual://docs/virtual-doc-0001
Ben Okafor,ben@example.com,Okafor Logistics,Starter,2026-04-01,Created,virtual://docs/virtual-doc-0002
Cara Nguyen,cara@example,Nguyen Bakery,Pro,2026-03-30,Skipped: invalid email,
Dev Patel,dev@example.com,Patel Clinic,Pro,2026-03-18,Created,virtual://docs/earlier-dev-patel
Eve Martin,eve@example.com,Martin & Co,Team,2026-04-06,Created,virtual://docs/virtual-doc-0003
```

Execution log:

```
Created 3, skipped 1, already created 1
```

**Execution log** (`generateDocuments()` on the sample data)

Execution log:

```
Created 3, skipped 1, already created 1
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Ana's letter is fully and correctly filled — locally verified in the academy simulator
- Status and Document URL are recorded for every row — locally verified in the academy simulator
- Letters are saved in the output folder — locally verified in the academy simulator
- A missing column stops the run before any document is made — locally verified in the academy simulator
- A wrong template ID gives a clear message — locally verified in the academy simulator
- Running twice creates no duplicates — locally verified in the academy simulator
- The template is never modified — locally verified in the academy simulator
- Larger list: blanks, spaces and a missing name — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup does nothing when everything exists — locally verified in the academy simulator
- Setup creates the template, folder and properties in a new spreadsheet — locally verified in the academy simulator
- Real Docs: formatting and authorization — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Rows with Status Created are skipped, so a second run creates nothing new (test t6).
- **data is missing:** Missing columns, missing Script Properties and wrong IDs stop the run before any document is created. Blank rows are ignored; rows with no name or an invalid email are skipped with a reason.
- **a service fails:** If Drive or Docs fails in the middle of a run, the documents already created exist but their status is not written yet; the next run would create them again. The extension's batch size keeps runs short; for strict guarantees write each row's status immediately (see Project 20).
- **permissions:** Spreadsheets, Google Docs and Google Drive access (it copies files). It never deletes or shares files.
- **resources created or modified:** Creates one Google Doc per valid new row in the output folder and writes Status and Document URL. Never modifies the template or other columns.
- **recovery:** Fix the data or template named in Status and run again. To recreate a document, clear that row's Status.

## Exercises

See `exercises/README.md`: Read the generator; Name documents by company; Add a {{First Name}} field; Test the email rule; Check the template's fields.

## AI prompts

See `prompts/README.md`: Plan document generator for your data; Explain the document generator code; More fields and rules; Debug the document generator; Refactor the document generator for production.

## Troubleshooting

- **Exception: Script Property TEMPLATE_ID is missing.** — Run setupDocumentGenerator() first, or add the property in Project Settings → Script Properties.
- **Status says Review: {{…}} not filled** — The template uses a placeholder with no matching column. Fix the spelling in the template or add the column.
- **Letters appear in My Drive instead of the folder** — Check OUTPUT_FOLDER_ID and that makeCopy() receives the folder.
- **Exception: No item with the given ID could be found…** — The ID in Script Properties is wrong or the file was deleted. Run the setup function again, or paste the ID from the file's URL (the part between /d/ and /edit).
- **Script function not found: generateDocuments** — Save the project (Ctrl+S / Cmd+S) and choose generateDocuments in the function menu before clicking Run.

## Reset

Clear the Status and Document URL cells to generate again. Generated documents are never deleted by the script; remove them in Drive if you no longer need them.

## Extension idea

**Batches and a generation log.** Process at most a set number of rows per run, so very long lists finish within Apps Script's time limit, and append each run's counts to a Generation Log sheet.

- A BATCH_SIZE setting limits how many documents one run creates.
- Rows beyond the limit stay unprocessed and are picked up by the next run.
- Each run appends date, created, skipped and remaining counts to Generation Log.
- The log is never cleared by the generator.

## Official documentation

- [File.makeCopy()](https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder))
- [Body.replaceText()](https://developers.google.com/apps-script/reference/document/body#replaceText(String,String))
- [DocumentApp](https://developers.google.com/apps-script/reference/document/document-app)
- [Properties Service guide](https://developers.google.com/apps-script/guides/properties)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
