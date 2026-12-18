# Project 75 — AI File Information Extractor

An extractor that reads the Google Docs and text files in one Drive folder and pulls the fields listed in a Fields sheet (vendor, value, dates, notice period, or anything you add) into a table, one row per file. The JSON schema and the prompt are built from the Fields sheet, so new fields need no code. Every value is checked: dates must be real dates, and text and numbers must appear in the file. Unchanged files are skipped, unsupported types are listed but never sent, and the files are only read.

Part of **Google Apps Script — 100 Applications Project Academy**, Gemini and AI-Powered Applications (Collection 8), Level 4 Advanced Integrations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/75-ai-file-information-extractor/

## Application overview

**Problem.** Contracts, quotes and order forms arrive as documents, but renewals and budgets need their key details in a table. Copying them by hand is slow and error-prone.

**Who uses it.** Operations, finance and office teams who keep agreements and quotes in a shared Drive folder.

**Value.** A table of key details that keeps itself up to date, with the fields chosen by the team and every value checked against its source file.

Difficulty: Advanced · Learning time: 75 min · Video: 10 min quick / 28 min complete

## Learning objectives

- Build a JSON schema and a prompt from a configuration sheet.
- Read Google Docs and plain text files from a Drive folder and skip other types.
- Check extracted values by type and against the source text.
- Use Drive's last-updated time so unchanged files are never sent twice.
- Keep least-privilege scopes: read-only Drive access.
- Explain why extraction should leave a field empty rather than guess.

## Required services

- Gemini API
- DriveApp
- DocumentApp
- UrlFetchApp
- SpreadsheetApp

## Files

- `solution/Code.gs` — Fields, files, schema, checks and the table
- `solution/Gemini.gs` — Shared Gemini client (same as Project 71)
- `solution/Tests.gs` — Unit tests (no requests, no files)
- `setup/Setup.gs` — Optional: creates Fields and one practice Doc
- `solution/appsscript.json` — Manifest: read-only Drive scope and urlFetchWhitelist
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).

1. Create the project: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
2. Prepare the data: Run setupExtractor() for Fields and a practice Doc, move the Doc into a folder and save the folder ID as EXTRACT_FOLDER_ID in Script Properties. Edit Fields to choose what to extract.
3. Add the files: Code.gs, Gemini.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: EXTRACT_FOLDER_ID in Script Properties (the folder's ID from its address).
5. Script Properties: GEMINI_API_KEY (your own key; never in the code, a sheet or browser HTML) and GEMINI_MODEL (a current model name from the Gemini models page). Leave GEMINI_API_KEY out to use bring-your-own-AI mode: prompts go to the AI Exchange sheet and you paste the answers back. Script Properties belong to the script project: everyone who can edit the project can read them, so keep a personal key in your own copy, not in a shared one.
6. Advanced services: None.
7. Choose **extractFiles (or AI Extractor → Extract new and changed files after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. The external-request permission lets the script reach the internet; the manifest's urlFetchWhitelist limits it to the documented API addresses.
9. Verify: Extracted has one row per file; values that are not in the file are empty with a Check: status; a second run reports every file unchanged.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- See and download all your Google Drive files (https://www.googleapis.com/auth/drive.readonly), to list and read the folder. The project never changes files.
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents). DocumentApp.openById needs this scope; this project only reads (Setup creates one practice Doc).

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Fields**

```csv
Field,Type,Required,Description
Vendor,text,true,"Company that provides the service, as written in the file"
Contract value,number,true,"Total value in dollars, digits only"
Start date,date,true,"Date the service starts, yyyy-mm-dd"
End date,date,false,"Date the service ends, yyyy-mm-dd; leave out if there is none"
Notice period (days),number,false,Days of notice needed to cancel
```

**Northwind cleaning contract** (Google Docs template (simulated), `data/sample-northwind-cleaning-contract.txt`)

```text
Service agreement
This agreement is between Riverside Events and Northwind Cleaning Ltd.
Northwind Cleaning Ltd. will clean the main office twice a week.
Total contract value: 18,000 dollars, invoiced monthly.
The agreement starts on 2026-04-01 and ends on 2027-03-31.
Either party may end the agreement with 60 days of written notice.
```

**Fabrikam catering quote** (Google Docs template (simulated), `data/sample-fabrikam-catering-quote.txt`)

```text
Catering quote
From: Fabrikam Catering
Spring conference lunch for 120 people: 9,600 dollars including staff.
Valid for events between 2026-04-15 and 2026-06-30.
Please confirm by 2026-03-31.
```

## Expected output

**Extracted after extractFiles** (`extractFiles()` on the sample data)

```csv
File ID,File name,Last updated,Vendor,Contract value,Start date,End date,Notice period (days),Status
virtual-file-contoso,Contoso IT support.txt,2026-03-11 12:30:00,Contoso IT Services,42500,2026-05-01,,30,Extracted
virtual-doc-fabrikam,Fabrikam catering quote,2026-03-12 05:15:00,,9600,2026-04-15,2026-06-30,,Check: Vendor is not in the file
virtual-doc-northwind,Northwind cleaning contract,2026-03-10 11:00:00,Northwind Cleaning Ltd.,18000,2026-04-01,2027-03-31,60,Extracted
virtual-file-lease,Scanned lease.pdf,2026-03-09 08:00:00,,,,,,Skipped: application/pdf is not read (save it as a Google Doc first)
```

Execution log:

```
Read 4 file(s): 2 extracted, 1 to check, 1 unsupported, 0 unchanged, 0 failed (1027 tokens).
```

**Execution log of extractFiles** (`extractFiles()` on the sample data)

Execution log:

```
Read 4 file(s): 2 extracted, 1 to check, 1 unsupported, 0 unchanged, 0 failed (1027 tokens).
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample is extracted and checked — locally verified in the academy simulator
- A second run sends nothing — locally verified in the academy simulator
- The key is a header; fields are described — locally verified in the academy simulator
- One bad answer fails one row — locally verified in the academy simulator
- Larger: changed, empty, impossible date and Word file — locally verified in the academy simulator
- A missing folder ID stops early — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- Real files — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each file's Last updated time is stored; unchanged files are skipped, so a second run sends nothing. Changed files update their own row.
- **data is missing:** A missing folder ID or a bad field type stops the run before any request. Empty files fail; unsupported types are listed as Skipped; missing optional values stay empty; missing required values set Check:.
- **a service fails:** Each file is handled separately: a failed request (after one retry for 429/5xx) or an answer that breaks the schema marks that row Failed: with empty values. Failed rows have no matching time, so they are read again on the next run.
- **permissions:** The current spreadsheet, read-only Drive access (drive.readonly), Google Docs (to read the text of Docs) and external requests limited by urlFetchWhitelist to generativelanguage.googleapis.com.
- **resources created or modified:** Creates and writes the Extracted sheet and AI Exchange in paste mode. Never changes, moves or shares files. Sends the text of supported files in the folder to the AI service you use.
- **recovery:** Fix Fields, the folder ID or the key and run again. To extract a file again, clear its Last updated cell. Delete Extracted to rebuild the table after changing Fields.

## Exercises

See `exercises/README.md`: Read one run; Names exactly as written; Total value; Test impossible dates; End after start.

## AI prompts

See `prompts/README.md`: Plan ai file information extractor for your data; Explain the ai file information extractor code; Grow the extractor; Debug the ai file information extractor; Refactor the ai file information extractor for production.

## Troubleshooting

- **Gemini answered 400: … model …** — GEMINI_MODEL is not a current model name. Copy one from the Gemini models page into Script Properties.
- **Gemini answered 403 or 401** — The key is wrong, restricted or missing access to the Gemini API. Create a new key in Google AI Studio and paste it into Script Properties.
- **The answer for … does not follow the schema** — The model's JSON did not match. Nothing was written. Run again, simplify the prompt, or check the pasted answer in AI Exchange.
- **Waiting for a pasted answer** — No key is set, so the script is in bring-your-own-AI mode. Copy the prompt from AI Exchange, paste the JSON answer into Response, then run again.
- **Exception: Request failed for … returned code 429** — The provider is limiting how often you call it. Wait, call less often, and cache responses (Project 68).
- **Exception: Address unavailable / DNS error** — Check the address for typos and that the service still exists at that address; the documentation link above shows the current one.
- **Exception: … not allowed by the urlFetchWhitelist** — Add the API's address prefix (ending with /) to urlFetchWhitelist in appsscript.json, or remove the list while testing.
- **Script function not found** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the Extracted and AI Exchange sheets, the practice Doc and folder, and remove your key from Script Properties when done.

## Extension idea

**Renewal reminders.** From the extracted End date and Notice period, list contracts whose notice deadline falls in the next 30 days in a Renewals sheet.

- Notice deadline = End date minus Notice period days.
- Only Extracted rows (not Check:) are used.
- Running twice does not duplicate rows.

## Official documentation

- [DriveApp](https://developers.google.com/apps-script/reference/drive/drive-app)
- [File](https://developers.google.com/apps-script/reference/drive/file)
- [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
