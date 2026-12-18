# Project 20 — Complete Document Production Workflow

Bring the whole collection together: requests in a sheet are validated, drafted from the right template, reviewed by people, versioned when changes are requested and exported to PDF only after a named reviewer approves. Every change of status is recorded in an audit log.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Docs and Document Automation (Collection 2), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/20-document-production-workflow/

## Application overview

**Problem.** Documents go out without anyone checking them, nobody knows which version was approved, PDFs are exported from drafts that still had mistakes and, when a client asks who approved a quote, nobody can say.

**Who uses it.** Teams that produce quotes, letters, contracts or reports that must be reviewed before they leave the organization.

**Value.** Every document follows the same path, a person always approves before anything is exported, versions are counted and the audit log answers who did what and when.

Difficulty: Intermediate · Learning time: 80 min · Video: 10 min quick / 24 min complete

## Learning objectives

- Model a workflow as statuses and allowed transitions.
- Keep people in control: the script prepares and exports, people approve.
- Validate every field and retry requests whose data has been fixed.
- Version documents when changes are requested.
- Export a PDF only from an approved draft with a named reviewer.
- Record every status change in an append-only audit log.

## Required services

- DocumentApp
- DriveApp
- SpreadsheetApp
- PropertiesService
- Utilities

## Files

- `solution/Code.gs` — Validation, drafts, versions, PDF export and the audit log
- `solution/Tests.gs` — Unit tests for validation and formatting
- `setup/Setup.gs` — Optional: creates Drafts and Exports folders, two templates and the sheets
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
2. Prepare the data: Run setupWorkflow() once: it creates Drafts and Exports folders, a Quote and a Letter template, and the Requests, Templates and Audit Log sheets with two sample requests.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: setupWorkflow() creates the folders and templates; folder IDs go in Script Properties and template IDs in the Templates sheet.
5. Script Properties: Set by the setup function (see Configuration).
6. Advanced services: None.
7. Choose **runWorkflow** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Because the script opens other files, Google lists Docs and Drive access. Read the list before you allow it.
9. Verify: Two drafts appear in Drafts and both requests are In review; Audit Log has two Draft created rows. Set one to Approved with your name as Reviewer and run again to get a PDF in Exports.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Requests**

```csv
Request ID,Type,Client,Email,Amount,Due Date,Status,Reviewer,Version,Document URL,PDF URL,Notes
R-101,Quote,Northwind Traders,ana@example.com,5445,2026-03-31,,,,,,
R-102,Letter,Blue Harbor Clinic,ben.example.com,800,2026-03-27,,,,,,
R-103,Quote,Lakeside Bakery,cara@example.com,1950,2026-03-27,Approved,Maya Chen,1,virtual://docs/virtual-draft-lakeside,,
R-104,Quote,Summit Legal,dev@example.com,1250,2026-03-20,Approved,,1,virtual://docs/virtual-draft-summit,,
R-105,Letter,Granite Gym,gus@example.com,300,2026-03-25,Changes requested,Omar Haddad,1,virtual://docs/virtual-draft-granite,,Please add the payment terms
R-100,Quote,Maple Dental,fay@example.com,2200,2026-03-13,Exported,Maya Chen,1,virtual://docs/earlier-maple,virtual://drive/earlier-maple-pdf,Approved by Maya Chen
```

**Templates**

```csv
Type,Template ID
Quote,virtual-template-quote
Letter,virtual-template-letter
```

**Audit Log**

```csv
Timestamp,Request ID,Action,From,To,Details
2026-03-12 14:05,R-100,Exported,Approved,Exported,Quote R-100 - Maple Dental v1.pdf (approved by Maya Chen)
```

**Quote Template** (Google Docs template (simulated), `data/sample-quote-template.txt`)

```text
Quote {{Request ID}} for {{Client}}
Version {{Version}}
Total: {{Amount}}
This quote is valid until {{Due Date}}.
```

**Letter Template** (Google Docs template (simulated), `data/sample-letter-template.txt`)

```text
Letter for {{Client}}
Reference {{Request ID}} · version {{Version}}
Amount due: {{Amount}} by {{Due Date}}.
```

**Quote R-103 - Lakeside Bakery v1** (Google Docs template (simulated), `data/sample-quote-r-103-lakeside-bakery-v1.txt`)

```text
Quote R-103 for Lakeside Bakery
Version 1
Total: $1,950.00
This quote is valid until March 27, 2026.
```

**Quote R-104 - Summit Legal v1** (Google Docs template (simulated), `data/sample-quote-r-104-summit-legal-v1.txt`)

```text
Quote R-104 for Summit Legal
Version 1
Total: $1,250.00
This quote is valid until March 20, 2026.
```

**Letter R-105 - Granite Gym v1** (Google Docs template (simulated), `data/sample-letter-r-105-granite-gym-v1.txt`)

```text
Letter for Granite Gym
Reference R-105 · version 1
Amount due: $300.00 by March 25, 2026.
```

## Expected output

**Requests after one run** (`runWorkflow()` on the sample data)

```csv
Request ID,Type,Client,Email,Amount,Due Date,Status,Reviewer,Version,Document URL,PDF URL,Notes
R-101,Quote,Northwind Traders,ana@example.com,5445,2026-03-31,In review,,1,virtual://docs/virtual-doc-0001,,
R-102,Letter,Blue Harbor Clinic,ben.example.com,800,2026-03-27,Invalid,,,,,email address is not valid
R-103,Quote,Lakeside Bakery,cara@example.com,1950,2026-03-27,Exported,Maya Chen,1,virtual://docs/virtual-draft-lakeside,virtual://drive/virtual-pdf-0002,Approved by Maya Chen
R-104,Quote,Summit Legal,dev@example.com,1250,2026-03-20,In review,,1,virtual://docs/virtual-draft-summit,,Approval needs a reviewer name
R-105,Letter,Granite Gym,gus@example.com,300,2026-03-25,In review,Omar Haddad,2,virtual://docs/virtual-doc-0003,,Version 2 created after changes were requested
R-100,Quote,Maple Dental,fay@example.com,2200,2026-03-13,Exported,Maya Chen,1,virtual://docs/earlier-maple,virtual://drive/earlier-maple-pdf,Approved by Maya Chen
```

Execution log:

```
Drafted 2, invalid 1, exported 1, returned 1, unchanged 1
```

**Audit Log after one run** (`runWorkflow()` on the sample data)

```csv
Timestamp,Request ID,Action,From,To,Details
2026-03-12 14:05,R-100,Exported,Approved,Exported,Quote R-100 - Maple Dental v1.pdf (approved by Maya Chen)
2026-03-16 09:00,R-101,Draft created,New,In review,Quote R-101 - Northwind Traders v1
2026-03-16 09:00,R-102,Validation failed,New,Invalid,email address is not valid
2026-03-16 09:00,R-103,Exported,Approved,Exported,Quote R-103 - Lakeside Bakery v1.pdf (approved by Maya Chen)
2026-03-16 09:00,R-104,Approval returned,Approved,In review,reviewer name is required
2026-03-16 09:00,R-105,New version,Changes requested,In review,Letter R-105 - Granite Gym v2
```

Execution log:

```
Drafted 2, invalid 1, exported 1, returned 1, unchanged 1
```

**Draft for R-101 (simulated Google Doc)** (`runWorkflow()` on the sample data)

Document **Quote R-101 - Northwind Traders v1** (Google Docs, in My Drive / Drafts):

```text
Quote R-101 for Northwind Traders
Version 1
Total: $5,445.00
This quote is valid until March 31, 2026.
```

Execution log:

```
Drafted 2, invalid 1, exported 1, returned 1, unchanged 1
```

**Execution log** (`runWorkflow()` on the sample data)

Execution log:

```
Drafted 2, invalid 1, exported 1, returned 1, unchanged 1
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Requests after one run — locally verified in the academy simulator
- Audit Log rows — locally verified in the academy simulator
- Draft text for R-101 — locally verified in the academy simulator
- Only the approved, reviewed request is exported — locally verified in the academy simulator
- A missing column stops the run — locally verified in the academy simulator
- Running twice changes nothing — locally verified in the academy simulator
- Templates are never modified — locally verified in the academy simulator
- Larger data: every validation rule and a retried Invalid row — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup creates everything once and the workflow runs on it — locally verified in the academy simulator
- Real Docs and Drive: the full cycle — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Requests in review or exported are untouched and unchanged Invalid rows are not logged again (test t6).
- **data is missing:** Missing sheets, columns or folder properties stop the run before any change. Bad request data makes the row Invalid with a reason; Approved without a reviewer goes back to review.
- **a service fails:** Rows are written once at the end; if the run stops part-way, files already created exist but the sheet and Audit Log are not updated, and the next run would create them again. Check Drafts and Exports before rerunning.
- **permissions:** Spreadsheets, Google Docs and Google Drive access. It never approves, shares, sends or deletes anything.
- **resources created or modified:** Creates draft documents in Drafts, PDFs in Exports, updates Requests and appends to Audit Log.
- **recovery:** Fix the data named in Notes and run again. To redo an export, set Status back to Approved; a new PDF is created and logged.

## Exercises

See `exercises/README.md`: Read the workflow; Day-first due dates; Record the approval date; Test an email with a space; Status summary.

## AI prompts

See `prompts/README.md`: Plan document production workflow for your data; Explain the document production workflow code; More workflow rules; Debug the document production workflow; Refactor the document production workflow for production.

## Troubleshooting

- **An approved request is not exported** — Status must be exactly Approved and Reviewer must contain a name.
- **A request stays Invalid** — Read Notes, fix that field and run again.
- **Two drafts with the same version** — Only set Changes requested once per review round; each run creates the next version.
- **Exception: No item with the given ID could be found…** — The ID in Script Properties is wrong or the file was deleted. Run the setup function again, or paste the ID from the file's URL (the part between /d/ and /edit).
- **Script function not found: runWorkflow** — Save the project (Ctrl+S / Cmd+S) and choose runWorkflow in the function menu before clicking Run.

## Reset

Clear Status, Version, Document URL, PDF URL and Notes to start a request again. Audit Log rows and files are never deleted by the script.

## Extension idea

**Review reminders.** Add a Review Since column and list, in a Waiting sheet, every request that has been In review for more than 2 days, oldest first.

- Review Since is set whenever a request enters In review.
- Waiting lists Request ID, Client, Version and days waiting.
- Exported and Invalid requests are not listed.
- No email is sent; the sheet is the reminder.

## Official documentation

- [DocumentApp.openByUrl()](https://developers.google.com/apps-script/reference/document/document-app#openByUrl(String))
- [Document.getAs()](https://developers.google.com/apps-script/reference/document/document#getAs(String))
- [Folder.createFile(blob)](https://developers.google.com/apps-script/reference/drive/folder#createFile(BlobSource))
- [File.makeCopy()](https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
