# Project 18 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build an extractor in Google Apps Script that turns a folder of Google Docs into a clean, typed sheet, and only reads what changed.

**Learning objectives**

- Read paragraphs, lists and tables
- Extract labelled values
- Convert and report values
- Skip unchanged documents

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 18
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- Expected result verified: With the sample data, two contracts are read. Northwind Traders' value comes from a table row ($12,000.00 → 12000) and every field is found. Blue Harbor Clinic's start date is written "April 15 2026", so it is left empty with an issue. Lakeside Bakery has not changed since the last run and keeps its row; Old Client is no longer in the folder; the scanned PDF is skipped because only Google Docs can be read.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Copying values out of documents by hand. Expected: The preview paragraph.
2. **Show the folder** — Show: Drive and Docs tab. Click: Contract - Northwind Traders. Explain: A value in a table, others in paragraphs. Expected: Document preview.
3. **Show the fields** — Show: Fields sheet. Click: Data tab → Fields. Explain: Labels and types. Expected: Four fields.
4. **Reading the body** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Elements become plain records. Expected: readBody_ highlighted.
5. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 5. Explain: Ask: which documents will be opened? Expected: The rules in order.
6. **Extraction** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: Text and tables, first match wins. Expected: extractFields highlighted.
7. **Run it** — Show: Run tab. Click: Run Application. Explain: Read each Status. Expected: Extracted, Unchanged, Removed, Skipped.
8. **Unchanged documents** — Show: Card 5. Click: Card 5. Highlight: card 5. Explain: getTime() comparison. Expected: The skip highlighted.
9. **Change a field** — Show: Experiment 1. Click: Experiments → Extract one more field. Explain: Columns come from configuration. Expected: A Payment column.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → A smarter extractor. Explain: Headers, footers and date formats. Expected: The prompt with your code.

**Closing takeaway.** We've built an extractor that turns documents into data you can sort, sum and trust, while leaving the documents untouched. Adapt the fields to your own documents.

**Optional extension.** Show investigation 2: why === never finds two equal dates.

## Complete project lesson (20 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build an extractor in Google Apps Script that turns a folder of Google Docs into a clean, typed sheet, and only reads what changed.
- Problem: Signed contracts, reports and forms arrive as Google Docs. Someone copies the client, value and dates into a tracking sheet by hand, misses documents, mistypes numbers and never notices when a document is updated or removed.
- Who uses it: Operations, finance and admin staff who track information that lives inside documents.

### Architecture — Learn tab, about 2 min

- Click the Fields and history stage: What to look for and what is already known.
- Click the Read the body stage: Paragraphs, list items and tables.
- Click the Extract fields stage: Label: value or a table row.
- Click the Convert stage: Typed values or a clear issue.
- Click the Reconcile stage: Read only what changed.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Fields sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
- Data: Run setupExtraction() once: it creates a Signed Contracts folder with two sample contracts and the Fields sheet. The folder ID is saved in Script Properties.

### Build it step by step — Build tab, about 4 min

- Step 1 — Load the fields and folder: Open the Data tab and click Load Sample Data. Look at the Signed Contracts folder in the Drive and Docs tab. Expected: Fields and Extracted sheets.
- Step 2 — Read the fields and history: Read the Fields sheet and the previous Extracted rows. Click Check Step. Expected: 4 fields … · 2 earlier rows.
- Step 3 — Read each document's body: Write readBody_() and list what each document contains. Click Check Step. Expected: Northwind: 5 paragraphs, 1 list item, 1 table; the PDF is not a Google Doc.
- Step 4 — Extract, convert and reconcile: Write summarize(), extractFields() and convertValue(), and handle unchanged and removed documents. Click Check Step. Expected: Extracted 2, unchanged 1, removed 1, skipped 1.
- Step 5 — Write the Extracted sheet: Rewrite the sheet with the header and sorted rows. Click Check Step (it runs twice). Expected: Five rows; on the second run every Google Doc is Unchanged.

### Code explanation — Code tab, about 4 min

- Card 1 Previous rows by document ID (Code.gs lines 167–178): The sheet itself is the memory between runs; no extra storage is needed.
- Card 2 The body as plain records (Code.gs lines 86–107): After this step, extraction is ordinary JavaScript on arrays and objects that unit tests can build by hand.
- Card 3 Labels in text and in tables (Code.gs lines 131–150): People write "Client: …" in a paragraph, a list or a table; all three work the same way.
- Card 4 Convert or report (Code.gs lines 154–163): A typed sheet can be summed and sorted; a clear issue is better than a wrong guess such as reading 04/05 as April or May.
- Card 5 Skip what has not changed (Code.gs lines 39–42): Opening documents is the slow part; most documents in a folder do not change between runs.
- Card 6 Reconcile and rewrite (Code.gs lines 55–60): The sheet always matches the folder, and nothing disappears without a trace.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, two contracts are read. Northwind Traders' value comes from a table row ($12,000.00 → 12000) and every field is found. Blue Harbor Clinic's start date is written "April 15 2026", so it is left empty with an issue. Lakeside Bakery has not changed since the last run and keeps its row; Old Client is no longer in the folder; the scanned PDF is skipped because only Google Docs can be read.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- Extracted sheet after the run — Metadata, fields, statuses and sort order.
- A value in a table is found and converted — Two-column table rows.
- A value that cannot be converted is reported — Strict dates.
- Log counts — Extracted, unchanged, removed, skipped.

### Debugging — Debug tab, about 2 min

- Open Contract values are never found. Scenario: Someone tidied the Fields sheet. Now every new contract says "Contract Value not found", even Northwind, which clearly has one.
- Click Run the Broken Application. Actual: Ran without an error, but Status says "Extracted with issues: Contract Value not found".
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Add a note to the Label header, or strip a trailing colon in readFields().

### Independent extension — Overview tab, about 1 min

- Renewal reminders sheet: Add an End Date field and build a Renewals sheet listing contracts that end within 60 days, with days remaining.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs and Setup.gs (and Tests.gs).
4. Save the project.
5. Run setupExtraction and complete the authorization (Sheets, Docs and Drive).
6. Open the Signed Contracts folder and show one contract.
7. Run extractDocuments.
8. Show the Extracted sheet.
9. Edit one contract's value in Google Docs.
10. Run extractDocuments again and show that only that contract changed.

## Publication resources

**Video title:** Google Apps Script Tutorial — Extract Data from Google Docs into Google Sheets

**Alternative title:** Turn a Folder of Google Docs into a Spreadsheet with Apps Script

**Thumbnail concept:** A contract document with highlighted labels flowing into a sheet, text "Documents in, data out".

**YouTube description:**

```text
Read every Google Doc in a folder and turn it into one row of a sheet: document metadata (last updated, title, words, tables) plus the fields you list, found in "Label: value" lines or two-column tables. Unchanged documents are not read again, removed ones are flagged, and documents are never modified.

In this lesson you will:
• Read paragraphs, lists and tables
• Extract labelled values
• Convert and report values
• Skip unchanged documents

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/18-document-content-extraction/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/02-document-automation/project-018-document-content-extraction

Chapters (add timestamps after recording):
00:00 Copying from documents
00:00 Fields and folder
00:00 Reading the body
00:00 Labels in text and tables
00:00 Converting values
00:00 Unchanged documents
00:00 Removed and skipped files
00:00 Writing the sheet
00:00 Debug equal dates
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Document Content Extraction Application. Signed contracts, reports and forms arrive as Google Docs. In about 9 minutes you will read paragraphs, lists and tables and skip unchanged documents. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/18-document-content-extraction/ #GoogleAppsScript #Automation
```

