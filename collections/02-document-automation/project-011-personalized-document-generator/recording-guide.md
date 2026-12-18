# Project 11 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a document generator in Google Apps Script that turns every new row of a sheet into a personalized Google Doc from a template, and keeps track of what it has already made.

**Learning objectives**

- Copy a template into a folder
- Fill {{placeholders}} with replaceText()
- Skip invalid and finished rows
- Record status and links in the sheet

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 11
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- Expected result verified: With the sample data, three letters appear in the Generated Letters folder (Ana Silva, Ben Okafor, Eve Martin). Cara Nguyen is skipped because her email is invalid, Dev Patel was already created, and the Status and Document URL columns show what happened to every row.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Retyping the same letter for every customer. Expected: The preview paragraph.
2. **Show the data** — Show: Recipients. Click: Data tab → Recipients. Explain: One row per letter, plus Status and Document URL. Expected: Five recipients.
3. **Show the template** — Show: Drive and Docs tab. Click: Run tab → Drive and Docs. Explain: Placeholders in double braces match the column names. Expected: Welcome Letter Template.
4. **IDs and columns** — Show: Card 1 and card 6. Click: Code tab → card 1. Highlight: card 1. Explain: Columns by name, IDs from Script Properties. Expected: findColumns highlighted.
5. **Row to fields** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: Every header becomes a placeholder. Expected: buildFields highlighted.
6. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 3. Explain: Ask: how many letters will be made? (3) Expected: ✓ and ✗ rows.
7. **Copy, then fill** — Show: Card 4. Click: Card 4. Highlight: card 4. Explain: makeCopy() into the folder, openById() the copy, replaceText(). Expected: createDocument_ highlighted.
8. **Run it** — Show: Run tab. Click: Run Application. Explain: Three letters appear; open Ana's. Expected: Generated Letters with 3 letters.
9. **Status column** — Show: Recipients after the run. Click: Recipients tab. Highlight: card 5. Explain: Run again: nothing is duplicated. Expected: Created, Skipped: invalid email.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → More fields and rules. Explain: Ask for a new field, then verify with the tests. Expected: The prompt with your code.

**Closing takeaway.** We've built a generator that copies a template, fills it from a sheet, skips rows it should not touch and records what it made. Swap in your own template and columns and it works the same way.

**Optional extension.** Show investigation 3: filling the template instead of the copy, and why every later letter is wrong.

## Complete project lesson (18 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a document generator in Google Apps Script that turns every new row of a sheet into a personalized Google Doc from a template, and keeps track of what it has already made.
- Problem: Welcome letters, confirmations and personalized notes are written by copying a document and retyping names, dates and plans. It is slow, mistakes slip in (the wrong name, an old date), and nobody can tell which people already received their letter.
- Who uses it: Office administrators, trainers, HR and customer success staff who send the same document to many people with small personal changes.

### Architecture — Learn tab, about 2 min

- Click the Read rows and IDs stage: Find the columns by name and open the template and folder from their saved IDs.
- Click the Row to fields stage: Every header becomes a placeholder; dates are formatted for people.
- Click the Skip or continue stage: Blank, finished and invalid rows never produce a document.
- Click the Copy and fill stage: Copy first, then fill the copy, never the template.
- Click the Record results stage: The sheet shows what happened to each row.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Recipients sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs and Drive files.
- Data: Run setupDocumentGenerator() once: it creates the Recipients sheet with sample rows, a Welcome Letter Template document and a Generated Letters folder, and saves their IDs in Script Properties. To use your own template, put its ID in TEMPLATE_ID.

### Build it step by step — Build tab, about 4 min

- Step 1 — Load the recipients and template: Open the Data tab and click Load Sample Data. Then open the Run tab and look at the Drive and Docs tab of the virtual workspace. Expected: Recipients sheet with 5 rows; Welcome Letter Template in the virtual Drive.
- Step 2 — Read the sheet and open the files: Find the columns with findColumns() and open the template and folder from Script Properties. Click Check Step. Expected: 5 rows · template Welcome Letter Template · folder Generated Letters.
- Step 3 — Decide which rows are ready: Write buildFields() and validateFields(), and skip finished and invalid rows. Click Check Step. Expected: Ready 3, skipped 1, already created 1; no documents yet.
- Step 4 — Copy and fill the template: Add createDocument_(): makeCopy() into the folder, openById() the copy, replaceText() every field. Click Check Step. Expected: Three letters in Generated Letters; Ana's letter is fully filled; the template is unchanged.
- Step 5 — Record the results: Write Status and Document URL back to the sheet. Click Check Step (it runs twice). Expected: Status and links filled; the second run creates nothing new.

### Code explanation — Code tab, about 4 min

- Card 1 Find columns by name (Code.gs lines 65–74): People rearrange and rename columns. Looking them up by name keeps the script working, and stopping early avoids half-finished runs.
- Card 2 One row becomes the fields (Code.gs lines 78–86): The template and the sheet meet in this object. Keeping it generic means the code does not need to know which letter it is producing.
- Card 3 Skip finished and invalid rows (Code.gs lines 39–48): This is what makes the generator safe to run again and again: it only ever works on new, valid rows.
- Card 4 Copy the template, then fill the copy (Code.gs lines 97–107): The copy-then-fill pattern keeps the template reusable, and the leftover check catches typos in the template before the letter is sent.
- Card 5 Write status and links back (Code.gs lines 56–60): The sheet becomes the record of what was produced. Writing whole columns at once is much faster than one cell at a time.
- Card 6 IDs from Script Properties (Code.gs lines 125–133): IDs differ in every account. Keeping them out of the code means the same code works for every user, and good errors make setup problems quick to solve.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, three letters appear in the Generated Letters folder (Ana Silva, Ben Okafor, Eve Martin). Cara Nguyen is skipped because her email is invalid, Dev Patel was already created, and the Status and Document URL columns show what happened to every row.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 11 local tests should pass.
- Ana's letter is fully and correctly filled — Every placeholder, the date format and Today.
- Status and Document URL are recorded for every row — Created, skipped and already created rows.
- Letters are saved in the output folder — makeCopy(name, folder).
- A missing column stops the run before any document is made — Fail fast.

### Debugging — Debug tab, about 2 min

- Open Letters still show {{Start date}}. Scenario: A colleague tidied the template. Now new letters say "Your access starts on {{Start date}}." and Status says Review.
- Click Run the Broken Application. Actual: Ran without an error, but Status says "Review: {{Start date}} not filled" and the letters show {{Start date}}.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Run the template check from exercise 5 after editing a template.

### Independent extension — Overview tab, about 1 min

- Batches and a generation log: Process at most a set number of rows per run, so very long lists finish within Apps Script's time limit, and append each run's counts to a Generation Log sheet.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs and Setup.gs (and Tests.gs if you want the unit tests).
4. Save the project.
5. Run setupDocumentGenerator and complete the authorization (Sheets, Docs and Drive).
6. Open the Welcome Letter Template it created and show the placeholders.
7. Run generateDocuments.
8. Open the Generated Letters folder in Drive and open Ana Silva's letter.
9. Return to the sheet and show Status and Document URL.
10. Run generateDocuments again and show that nothing new is created.

## Publication resources

**Video title:** Google Apps Script Tutorial — Generate Personalized Google Docs from a Sheet and a Template

**Alternative title:** Mail Merge to Google Docs with Apps Script, Safely Rerunnable

**Thumbnail concept:** A sheet of names with arrows to three personalized letters, text "One template, many documents".

**YouTube description:**

```text
Copy a Google Docs template once per spreadsheet row, replace {{placeholders}} such as {{Name}} and {{Start Date}} with that row's values, save each letter in an output folder and record the status and document link back in the sheet, so a second run never creates duplicates.

In this lesson you will:
• Copy a template into a folder
• Fill {{placeholders}} with replaceText()
• Skip invalid and finished rows
• Record status and links in the sheet

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/11-personalized-document-generator/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/02-document-automation/project-011-personalized-document-generator

Chapters (add timestamps after recording):
00:00 Retyping letters
00:00 Recipients and template
00:00 Columns and IDs
00:00 Row to fields
00:00 Skip invalid and finished rows
00:00 Copy then fill
00:00 Record status
00:00 Run it twice
00:00 Debug the template
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Personalized Document Generator. Welcome letters, confirmations and personalized notes are written by copying a document and retyping names, dates and plans. In about 8 minutes you will copy a template into a folder and record status and links in the sheet. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/11-personalized-document-generator/ #GoogleAppsScript #Automation
```

