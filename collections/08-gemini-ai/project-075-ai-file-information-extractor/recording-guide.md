# Project 75 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll pull the key details out of contracts in a Drive folder with Gemini, with the fields chosen in a sheet and every value checked against its file.

**Learning objectives**

- Schema from a sheet
- Reading Docs and text files
- Checking values
- Skipping unchanged files

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 75
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; See and download all your Google Drive files (https://www.googleapis.com/auth/drive.readonly), to list and read the folder. The project never changes files.; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents). DocumentApp.openById needs this scope; this project only reads (Setup creates one practice Doc).
- Expected result verified: With the sample data the folder holds four files. Two are extracted. For the Fabrikam quote the model wrote Fabrikam Foods Inc., but the file says Fabrikam Catering, so the vendor is left empty and the Status says Check. The scanned PDF is listed as not read and is never sent. A second run sends nothing.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Details locked in documents. Expected: The preview paragraph.
2. **The fields** — Show: Fields. Click: Run tab → Fields. Highlight: card 1. Explain: The team decides. Expected: The sheet.
3. **Extract** — Show: Run tab. Click: Function menu → Extract new and changed files → Run. Highlight: card 3. Explain: Fabrikam needs a check. Expected: Extracted.
4. **The schema** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Built from the sheet. Expected: fieldSchema highlighted.
5. **The checks** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Only what the file says. Expected: checkValues highlighted.
6. **Change a type** — Show: Experiment 1. Click: Experiments → Change a field's type. Highlight: card 1. Explain: No code change. Expected: The schema changes.
7. **Debug** — Show: Investigation 3. Click: Debugging → Everything read again. Highlight: card 5. Explain: A comparison that never matches. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the extractor. Explain: Renewal reminders. Expected: The prompt with your code.

**Closing takeaway.** Our table is built by the AI but trusted because of the checks. Next, we'll analyze customer feedback, including feedback that tries to give the AI orders.

**Optional extension.** Show the larger dataset: an unchanged file, an updated one, an empty Doc, an impossible date and a Word file.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll pull the key details out of contracts in a Drive folder with Gemini, with the fields chosen in a sheet and every value checked against its file.
- Problem: Contracts, quotes and order forms arrive as documents, but renewals and budgets need their key details in a table. Copying them by hand is slow and error-prone.
- Who uses it: Operations, finance and office teams who keep agreements and quotes in a shared Drive folder.

### Architecture — Learn tab, about 3 min

- Click the Read Fields stage: A wrong type stops the run with the row number.
- Click the List the folder stage: Unchanged files are skipped.
- Click the Read the text stage: Only Docs and text files.
- Click the Extract stage: Schema from Fields.
- Click the Check values stage: Type and presence in the file.
- Click the Write the row stage: Same row for the same file.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Fields sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupExtractor() for Fields and a practice Doc, move the Doc into a folder and save the folder ID as EXTRACT_FOLDER_ID in Script Properties. Edit Fields to choose what to extract.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the fields: Open Fields, then the Drive tab. Expected: Which file can the script not read?
- Step 2 — Extract one file: Write extractFile_(). Click Check Step. Expected: Three files sent, the PDF skipped.
- Step 3 — Check the values: Write checkValues(). Click Check Step. Expected: Fabrikam needs a check.
- Step 4 — Describe the answer: Write fieldSchema(). Click Check Step: one answer uses Supplier instead of Vendor. Expected: The Northwind row fails; the others are extracted.

### Code explanation — Code tab, about 6 min

- Card 1 The schema comes from a sheet (Code.gs lines 92–97): The people who know which details matter can change them in a sheet. No code change, no developer.
- Card 2 Read only what can be read (Code.gs lines 70–75): getDataAsString() on a PDF or Word file returns unreadable characters. Sending them would cost tokens and invite invented answers.
- Card 3 Every value must be in the file (Code.gs lines 101–115): An empty cell with a reason is safe; a confident wrong vendor in a finance table is not.
- Card 4 Impossible dates are refused (Code.gs lines 124–127): A model asked for a date may produce one that has the right shape but does not exist.
- Card 5 Unchanged files cost nothing (Code.gs lines 41–52): Contract folders change slowly. Reading only new and changed files keeps cost and data sharing to a minimum.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the folder holds four files. Two are extracted. For the Fabrikam quote the model wrote Fabrikam Foods Inc., but the file says Fabrikam Catering, so the vendor is left empty and the Status says Check. The scanned PDF is listed as not read and is never sent. A second run sends nothing.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sample is extracted and checked — Two extracted, one check, one skipped.
- A second run sends nothing — Last updated.
- The key is a header; fields are described — Secrets and the generated prompt.
- One bad answer fails one row — Isolation.

### Debugging — Debug tab, about 3 min

- Open Supplier instead of Vendor. Scenario: The Northwind contract shows Failed this morning, while the other files were extracted.
- Click Run the Broken Application. Actual: Failed: The answer for Northwind cleaning contract does not follow the schema: answer.Vendor is missing.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep "Use exactly these keys" in the instructions.

### Independent extension — Overview tab, about 1 min

- Renewal reminders: From the extracted End date and Notice period, list contracts whose notice deadline falls in the next 30 days in a Renewals sheet.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupExtractor, move the Doc into a folder and save its ID.
6. Run extractFiles and read Extracted.

## Publication resources

**Video title:** Google Apps Script + Gemini Tutorial — Extract Contract Details From Drive Files Into Sheets (Checked)

**Alternative title:** AI Document Data Extraction in Google Sheets: Fields You Choose, Values You Can Trust

**Thumbnail concept:** A Fields sheet beside an Extracted table with one empty vendor marked Check, text "Only what the file says".

**YouTube description:**

```text
An extractor that reads the Google Docs and text files in one Drive folder and pulls the fields listed in a Fields sheet (vendor, value, dates, notice period, or anything you add) into a table, one row per file. The JSON schema and the prompt are built from the Fields sheet, so new fields need no code. Every value is checked: dates must be real dates, and text and numbers must appear in the file. Unchanged files are skipped, unsupported types are listed but never sent, and the files are only read.

In this lesson you will:
• Schema from a sheet
• Reading Docs and text files
• Checking values
• Skipping unchanged files

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/75-ai-file-information-extractor/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/08-gemini-ai/project-075-ai-file-information-extractor

Chapters (add timestamps after recording):
00:00 Details locked in documents
00:00 Fields in a sheet
00:00 Schema from the sheet
00:00 Reading Docs and text files
00:00 Checking values
00:00 Impossible dates
00:00 Unchanged files
00:00 Debug a cache that never hits
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: AI File Information Extractor. Contracts, quotes and order forms arrive as documents, but renewals and budgets need their key details in a table. In about 10 minutes you will schema from a sheet and skipping unchanged files. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/75-ai-file-information-extractor/ #GoogleAppsScript #Automation
```

