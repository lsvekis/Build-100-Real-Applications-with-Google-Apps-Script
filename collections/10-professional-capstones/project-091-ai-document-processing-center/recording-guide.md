# Project 91 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this capstone lesson we'll build a document processing center: Gemini sorts and reads documents, code checks every value against the source, and a person approves before anything is recorded.

**Learning objectives**

- Types from a sheet
- Checks against the document
- A review queue
- Record once

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 91
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; See your Drive files (drive.readonly) and see and edit your Docs (documents): DocumentApp needs this scope to open a Doc; the project only reads.; See your email address (userinfo.email) for the Recorded by column.
- Expected result verified: With the sample data the inbox holds five files. The Adatum invoice was processed before and is unchanged, so it is not sent again. The photo is not a type the script reads and is reported, not sent. The Northwind invoice and the cleaning contract are Ready for review. The Fabrikam invoice has no due date and the answer is only Medium confidence, so it Needs review. Nothing reaches the Register until a person approves: the Adatum row that was already approved is recorded once.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Documents retyped by hand. Expected: The preview paragraph.
2. **The inbox** — Show: Drive tab and Types. Click: Run tab → Types. Highlight: card 3. Explain: Invoices, contracts, a photo. Expected: The sheet.
3. **Process** — Show: Run tab. Click: Function menu → Process the inbox → Run. Highlight: card 1. Explain: Three requests, one photo reported. Expected: Queue rows.
4. **Checks** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Values must be in the document. Expected: notInText_ highlighted.
5. **Record** — Show: Run tab. Click: Function menu → Record decisions → Run. Highlight: card 5. Explain: Once, after a second check. Expected: Register row.
6. **Lower the bar** — Show: Experiment 3. Click: Experiments → A lower bar. Highlight: card 2. Explain: Confidence is an opinion. Expected: The experiment.
7. **Debug** — Show: Investigation 2. Click: Debugging → Every big total needs review. Highlight: card 4. Explain: Separators. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the center. Explain: More types. Expected: The prompt with your code.

**Closing takeaway.** Gemini reads, code checks, people approve, and the register only holds what a person accepted.

**Optional extension.** Show the larger dataset: a note that tries to approve itself is only classified as Other, and a wrong total is caught.

## Complete project lesson (34 minutes)

### The problem — Overview tab, about 3 min

- In this capstone lesson we'll build a document processing center: Gemini sorts and reads documents, code checks every value against the source, and a person approves before anything is recorded.
- Problem: Invoices, contracts and forms arrive as documents and someone retypes them into a spreadsheet. It is slow and error-prone, and letting an AI fill the sheet on its own puts invented totals and dates into the books.
- Who uses it: Finance, operations and administration teams that receive documents and keep a register of them.

### Architecture — Learn tab, about 3 min

- Click the Read the inbox stage: Unchanged and decided files are skipped.
- Click the Classify and extract stage: One schema from the Types sheet.
- Click the Check against the document stage: Values must be written in the document.
- Click the Review queue stage: Ready for review or Needs review.
- Click the A person decides stage: Correct Type or Data first.
- Click the Record once stage: Checked again, recorded once.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Queue sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupCenter() for the four sheets and a practice invoice Doc. Create an inbox folder, move the Doc into it and save the folder's ID as INBOX_FOLDER_ID in Script Properties.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the center: Open Types, Queue and the Drive tab. Expected: Which types can a document have?
- Step 2 — Read and ask: Write processFile_(). Click Check Step. Expected: Three files sent, the photo reported.
- Step 3 — Check the answer: Write fieldProblems_() and notInText_(). Click Check Step. Expected: Fabrikam needs review: no due date.
- Step 4 — Record decisions: Write recordDecisions(). Click Check Step. Expected: The approved Adatum invoice is recorded once.

### Code explanation — Code tab, about 7 min

- Card 1 One Queue row per file (Code.gs lines 33–61): Running the center again costs nothing and changes nothing for files that are done, and a corrected file replaces its old row instead of adding a second one.
- Card 2 Read, ask and judge one file (Code.gs lines 69–82): The model proposes; code decides how much to trust it. A person still approves even a Ready row.
- Card 3 A schema built from the Types sheet (Code.gs lines 90–99): Adding a type or field is a sheet edit, not a code change, and the answer is still checked by code.
- Card 4 Values must be in the document (Code.gs lines 122–130): A model can produce a perfectly formatted total that the document never states. Looking for it in the source catches that.
- Card 5 Approve, check again, record once (Code.gs lines 134–168): The person's decision is the only path into the Register, the data that enters it is checked at that moment, and a second approval never records a file twice.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data the inbox holds five files. The Adatum invoice was processed before and is unchanged, so it is not sent again. The photo is not a type the script reads and is reported, not sent. The Northwind invoice and the cleaning contract are Ready for review. The Fabrikam invoice has no due date and the answer is only Medium confidence, so it Needs review. Nothing reaches the Register until a person approves: the Adatum row that was already approved is recorded once.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 8 local tests should pass.
- The sample inbox is queued — Nothing is recorded by processing.
- A second run sends nothing — Unchanged files are skipped.
- The key is a header and the text is fenced — Secrets and prompt injection.
- One bad answer fails one file — The others are queued.

### Debugging — Debug tab, about 4 min

- Open Purchase order is not a type. Scenario: The Northwind invoice shows Failed this morning; the other files are queued.
- Click Run the Broken Application. Actual: Failed: The answer for INV-2026-031 Northwind does not follow the schema: answer.type must be one of Invoice, Contract, Other.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Review Failed rows each day; a type that keeps appearing belongs in the sheet.

### Independent extension — Overview tab, about 2 min

- Duplicate invoices: Flag an invoice whose Vendor and Invoice number are already in the Register, so it is not recorded twice under a different file.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupCenter, create the inbox folder and save INBOX_FOLDER_ID.
6. Process the inbox, approve a row and record decisions.

## Publication resources

**Video title:** Google Apps Script + Gemini Capstone — AI Document Processing Center With Review and a Register

**Alternative title:** Process Invoices and Contracts With Gemini in Google Sheets: Classify, Extract, Check, Approve

**Thumbnail concept:** A Drive folder of documents flowing into a Queue sheet with Ready and Needs review labels, text "AI reads, people approve".

**YouTube description:**

```text
The first capstone of Collection 10: a document processing center in Google Sheets. Documents land in a Drive inbox folder. Gemini decides which type each one is (from a Types sheet you control) and extracts that type's fields as JSON. Code checks every answer: required fields, real dates, and text and numbers that must be written in the document. Each file gets one Queue row, Ready for review or Needs review with the reasons. A person corrects and approves; only then is the record added to the Register, once, after a second check. Files are only read.

In this lesson you will:
• Types from a sheet
• Checks against the document
• A review queue
• Record once

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/91-ai-document-processing-center/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/10-professional-capstones/project-091-ai-document-processing-center

Chapters (add timestamps after recording):
00:00 Documents retyped by hand
00:00 Types in a sheet
00:00 Read the inbox
00:00 Classify and extract
00:00 Check against the document
00:00 The review queue
00:00 Record once
00:00 Debug a separator
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: AI-Powered Document Processing Center. Invoices, contracts and forms arrive as documents and someone retypes them into a spreadsheet. In about 12 minutes you will types from a sheet and record once. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/91-ai-document-processing-center/ #GoogleAppsScript #Automation
```

