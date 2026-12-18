# Project 91 — AI-Powered Document Processing Center

The first capstone of Collection 10: a document processing center in Google Sheets. Documents land in a Drive inbox folder. Gemini decides which type each one is (from a Types sheet you control) and extracts that type's fields as JSON. Code checks every answer: required fields, real dates, and text and numbers that must be written in the document. Each file gets one Queue row, Ready for review or Needs review with the reasons. A person corrects and approves; only then is the record added to the Register, once, after a second check. Files are only read.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Capstone Applications (Collection 10), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/91-ai-document-processing-center/

## Application overview

**Problem.** Invoices, contracts and forms arrive as documents and someone retypes them into a spreadsheet. It is slow and error-prone, and letting an AI fill the sheet on its own puts invented totals and dates into the books.

**Who uses it.** Finance, operations and administration teams that receive documents and keep a register of them.

**Value.** Documents sorted and extracted in seconds, every value checked against the source, a clear review queue, and a register that only holds approved records.

Difficulty: Advanced · Learning time: 100 min · Video: 12 min quick / 34 min complete

## Learning objectives

- Classify documents into types that a sheet defines, with Other for anything else.
- Build one JSON schema from configuration and check every answer against it.
- Check values against the source document so invented numbers and text are caught.
- Design a review queue with clear reasons, and check again at approval time.
- Record approved data exactly once, under a lock, with an audit log.
- Explain what the center does with unsupported, unchanged, empty and failed files.

## Required services

- Gemini API
- DriveApp
- DocumentApp
- UrlFetchApp
- SpreadsheetApp
- LockService

## Files

- `solution/Code.gs` — Inbox processing, checks, review queue, register and audit
- `solution/Gemini.gs` — Shared Gemini client (same as Collection 8)
- `solution/Tests.gs` — Unit tests (no Drive, no requests)
- `setup/Setup.gs` — Optional: creates the four sheets and a practice invoice Doc
- `solution/appsscript.json` — Manifest: scopes (Drive read-only) and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
2. Prepare the data: Run setupCenter() for the four sheets and a practice invoice Doc. Create an inbox folder, move the Doc into it and save the folder's ID as INBOX_FOLDER_ID in Script Properties.
3. Add the files: Code.gs, Gemini.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.
6. Advanced services: None.
7. Choose **processInbox, review each Queue row (correct Type or Data if needed, then Approve or Reject), then recordDecisions (or the Document Center menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Each document gets one Queue row; approved rows appear once in the Register; the Audit Log lists every step; the files in the folder are unchanged.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- See your Drive files (drive.readonly) and see and edit your Docs (documents): DocumentApp needs this scope to open a Doc; the project only reads.
- See your email address (userinfo.email) for the Recorded by column.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Types**

```csv
Type,Field,Kind,Required
Invoice,Vendor,text,true
Invoice,Invoice number,text,true
Invoice,Total,number,true
Invoice,Due date,date,true
Contract,Party,text,true
Contract,Start date,date,true
Contract,End date,date,false
Contract,Value,number,false
```

**Queue**

```csv
File ID,File name,Last updated,Type,Data,Confidence,Status,Decision
virtual-doc-adatum,INV-2026-027 Adatum,2026-03-09 12:00:00,Invoice,"{""Vendor"":""Adatum IT"",""Invoice number"":""INV-2026-027"",""Total"":320,""Due date"":""2026-03-30""}",High,Ready for review,Approve
```

**Register**

```csv
Recorded,File ID,File name,Type,Data,Recorded by
```

**Audit Log**

```csv
Time,File ID,Event,Detail
```

**INV-2026-031 Northwind** (Google Docs template (simulated), `data/sample-inv-2026-031-northwind.txt`)

```text
Invoice INV-2026-031
From: Northwind Office Supplies
Bill to: Riverside Events
Printer paper and toner: 1,240.50 dollars
Total due: 1,240.50 dollars
Due date: 2026-04-15
```

**Cleaning contract** (Google Docs template (simulated), `data/sample-cleaning-contract.txt`)

```text
Service agreement
Between Riverside Events and Contoso Cleaning Ltd.
Contoso Cleaning Ltd. cleans the office twice a week.
Starts on 2026-04-01 and ends on 2027-03-31.
Total value: 18,000 dollars.
```

**INV-2026-027 Adatum** (Google Docs template (simulated), `data/sample-inv-2026-027-adatum.txt`)

```text
Invoice INV-2026-027
From: Adatum IT
Laptop repair: 320 dollars
Total due: 320 dollars
Due date: 2026-03-30
```

## Expected output

**Queue after processInbox** (`processInbox()` on the sample data)

```csv
File ID,File name,Last updated,Type,Data,Confidence,Status,Decision
virtual-doc-adatum,INV-2026-027 Adatum,2026-03-09 12:00:00,Invoice,"{""Vendor"":""Adatum IT"",""Invoice number"":""INV-2026-027"",""Total"":320,""Due date"":""2026-03-30""}",High,Ready for review,Approve
virtual-doc-cleaning,Cleaning contract,2026-03-12 06:30:00,Contract,"{""Party"":""Contoso Cleaning Ltd."",""Start date"":""2026-04-01"",""End date"":""2027-03-31"",""Value"":18000}",High,Ready for review,
virtual-file-fabrikam,Fabrikam invoice.txt,2026-03-14 05:00:00,Invoice,"{""Vendor"":""Fabrikam Catering"",""Invoice number"":""F-5521"",""Total"":960}",Medium,Needs review: Due date is missing; confidence Medium,
virtual-doc-northwind,INV-2026-031 Northwind,2026-03-13 10:00:00,Invoice,"{""Vendor"":""Northwind Office Supplies"",""Invoice number"":""INV-2026-031"",""Total"":1240.5,""Due date"":""2026-04-15""}",High,Ready for review,
virtual-file-receipt,Receipt photo.jpg,2026-03-15 14:00:00,,,,Unsupported: image/jpeg is not read (save it as a Google Doc first),
```

Execution log:

```
Inbox: 5 file(s): 2 ready for review, 1 need review, 1 unsupported, 1 unchanged, 0 failed (1187 tokens). Nothing is recorded until a person approves.
```

**Execution log of processInbox** (`processInbox()` on the sample data)

Execution log:

```
Inbox: 5 file(s): 2 ready for review, 1 need review, 1 unsupported, 1 unchanged, 0 failed (1187 tokens). Nothing is recorded until a person approves.
```

**Execution log of recordDecisions** (`recordDecisions()` on the sample data)

Execution log:

```
Decisions: 1 recorded, 0 rejected, 0 to check. No file was changed.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample inbox is queued — locally verified in the academy simulator
- A second run sends nothing — locally verified in the academy simulator
- The key is a header and the text is fenced — locally verified in the academy simulator
- One bad answer fails one file — locally verified in the academy simulator
- Larger: an injected note and a wrong total — locally verified in the academy simulator
- Decisions: one rejection, one check, once — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real center — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Unchanged files, and rows already Recorded or Rejected, are skipped, so a second run sends nothing; recordDecisions records a File ID at most once and leaves decided rows alone.
- **data is missing:** Without INBOX_FOLDER_ID the run stops with a clear message. Empty files and unsupported types get a row with the reason. An empty or broken Types sheet stops the run before anything is read.
- **a service fails:** A failed request (after one retry for 429/5xx, safe because a request changes nothing) or an answer that breaks the schema marks that file Failed; the next run tries again. The other files are processed as usual.
- **permissions:** The current spreadsheet, Drive read-only, Docs (DocumentApp needs the documents scope to open a Doc; this project only reads), your email address for Recorded by, and external requests limited by urlFetchWhitelist to generativelanguage.googleapis.com.
- **resources created or modified:** Writes Queue, Register and Audit Log, and AI Exchange in paste mode. Sends the text of supported documents (up to 8,000 characters each) to the AI service you use. Files are never moved, renamed, shared or deleted.
- **recovery:** Fix the Types sheet, key or model and run again. To process a file again, delete its Queue row. A wrong Register row is deleted by a person; the Audit Log shows when and by which run it was added.

## Exercises

See `exercises/README.md`: Read one run; Approved works too; The queue at a glance; Test negative totals; No due dates in the past.

## AI prompts

See `prompts/README.md`: Plan ai document processing center for your data; Explain the ai document processing center code; Grow the center; Debug the ai document processing center; Refactor the ai document processing center for production.

## Troubleshooting

- **Add INBOX_FOLDER_ID in Script Properties** — Copy the folder ID from the folder's URL (the part after /folders/) into Script Properties.
- **Unsupported: application/pdf is not read** — Open the PDF in Drive with Google Docs to make a Doc copy, and put the copy in the inbox.
- **Gemini answered 400: … model …** — GEMINI_MODEL is not a current model name. Copy one from the Gemini models page into Script Properties.
- **Gemini answered 403 or 401** — The key is wrong, restricted or missing access to the Gemini API. Create a new key in Google AI Studio and paste it into Script Properties.
- **The answer for … does not follow the schema** — The model's JSON did not match. Nothing was written. Run again, simplify the prompt, or check the pasted answer in AI Exchange.
- **Waiting for a pasted answer** — No key is set, so the script is in bring-your-own-AI mode. Copy the prompt from AI Exchange, paste the JSON answer into Response, then run again.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Clear the Queue, Register and Audit Log rows, delete AI Exchange and the practice Doc, and remove your key from Script Properties when done.

## Extension idea

**Duplicate invoices.** Flag an invoice whose Vendor and Invoice number are already in the Register, so it is not recorded twice under a different file.

- The check runs at processing and again at approval.
- The reason names the earlier file.
- Existing tests still pass.

## Official documentation

- [Folder.getFiles](https://developers.google.com/apps-script/reference/drive/folder#getFiles())
- [DocumentApp.openById](https://developers.google.com/apps-script/reference/document/document-app#openById(String))
- [LockService](https://developers.google.com/apps-script/reference/lock/lock-service)
- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
