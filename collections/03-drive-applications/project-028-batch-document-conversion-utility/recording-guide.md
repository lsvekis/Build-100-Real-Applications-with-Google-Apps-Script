# Project 28 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a batch converter in Google Apps Script that turns a folder of Word and Excel uploads into Google Docs and Sheets with the advanced Drive service, without touching a single original.

**Learning objectives**

- Enable an advanced service
- Convert with Drive.Files.copy()
- Avoid duplicates and conflicts
- Handle errors per file

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 28
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.
- Expected result verified: With the sample data a queue from earlier is waiting with three approvals. Converting creates a Google Sheets file Budget 2026 and a Google Docs file Proposal in Uploads / Converted; Proposal.docx and Budget 2026.xlsx stay in Uploads untouched. Price list.csv is skipped because it was replaced after the preview. Previewing again shows Agenda.docx as Already converted, and Brochure.pdf and Logo.png as not supported.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Office files that nobody can edit together. Expected: The preview paragraph.
2. **The uploads** — Show: Drive and Docs tab. Click: Run tab → Drive and Docs. Explain: Seven uploads, one already converted. Expected: Uploads and Converted.
3. **Conversion table** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Only documented imports. Expected: CONVERSIONS highlighted.
4. **No duplicates** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: Never twice, never one name for two. Expected: The checks highlighted.
5. **Preview** — Show: Run tab. Click: Function menu → 1. Preview → Run. Highlight: card 2. Explain: Four proposed, nothing changed. Expected: Conversion Queue.
6. **The advanced service** — Show: Card 4. Click: Card 4. Highlight: card 4. Explain: Copy with a Google mimeType. Expected: Drive.Files.copy highlighted.
7. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 5. Explain: Ask: which approved file is skipped? Expected: One step per row.
8. **Convert** — Show: Run tab. Click: Function menu → 2. Convert → Run. Highlight: card 4. Explain: Two copies; originals untouched. Expected: Converted in Drive.
9. **Conflicts** — Show: Experiment 5. Click: Experiments → Two files, one name. Highlight: card 3. Explain: Proposal.docx and Proposal.txt. Expected: A conflict row.
10. **Debug** — Show: Investigation 2. Click: Debugging → The budget will not convert. Highlight: card 1. Explain: The target type must fit the source. Expected: The investigation.
11. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → A smarter conversion queue. Explain: Descriptions, links, reconversion. Expected: The prompt with your code.

**Closing takeaway.** We've built a converter that previews, preserves originals and survives a bad file. Next, we'll audit who can see the files in a folder.

**Optional extension.** Show the larger dataset: Rich Text, HTML and an upper-case .DOCX.

## Complete project lesson (20 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a batch converter in Google Apps Script that turns a folder of Word and Excel uploads into Google Docs and Sheets with the advanced Drive service, without touching a single original.
- Problem: Teams receive Word and Excel files by email and upload them to Drive, where they cannot be edited together, commented in place or searched as well as Google files. Opening and saving each one as a Google file by hand is slow, and it is easy to convert the same file twice or overwrite something.
- Who uses it: Teams moving to Google Workspace, administrators handling bulk uploads, and anyone with a folder of Office files.

### Architecture — Learn tab, about 2 min

- Click the List uploads stage: Only the folder itself.
- Click the Plan stage: Documented conversions only.
- Click the No duplicates stage: Never twice, never one name for two files.
- Click the Convert stage: Originals untouched.
- Click the Status and log stage: Every file accounted for.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Conversion Queue sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
- Data: Run setupConversion() once: it creates an Upload Practice folder with a text, a CSV and an HTML file. Upload your own Word or Excel files there to try those conversions.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the uploads: Open the Drive and Docs tab: Uploads and Converted. Then look at the earlier Conversion Queue. Expected: Which file was already converted?
- Step 2 — Plan each conversion: Write conversionPlan() and log what each upload would become. Click Check Step. Expected: Proposal.docx → Google Docs "Proposal"; Brochure.pdf → not supported.
- Step 3 — Write the queue: Sort the files, mark already converted files and name conflicts, keep valid approvals and write the queue without changing Drive. Click Check Step. Expected: 4 proposed, 1 already converted, 2 not supported; Drive unchanged.
- Step 4 — Convert approved files: Write convertApproved() with Drive.Files.copy(). Click Check Step (it also runs twice). Expected: Converted 2, skipped 1, waiting 1; originals unchanged; the second run converts nothing.

### Code explanation — Code tab, about 4 min

- Card 1 Documented conversions only (Code.gs lines 23–29): Drive can only import some formats; offering only those avoids errors and surprises.
- Card 2 The plan for one file (Code.gs lines 135–138): A pure function decides what happens, so it can be tested with plain strings.
- Card 3 Never twice, never one name for two files (Code.gs lines 52–61): Running the tool every week must not fill Converted with copies of copies.
- Card 4 Convert with the advanced Drive service (Code.gs lines 109–115): A copy keeps the original exactly as it was; the catch keeps one bad file from stopping fifty good ones.
- Card 5 Check, limit, then convert (Code.gs lines 98–107): Conversions take seconds each; a limit keeps a run inside the six-minute execution limit.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data a queue from earlier is waiting with three approvals. Converting creates a Google Sheets file Budget 2026 and a Google Docs file Proposal in Uploads / Converted; Proposal.docx and Budget 2026.xlsx stay in Uploads untouched. Price list.csv is skipped because it was replaced after the preview. Previewing again shows Agenda.docx as Already converted, and Brochure.pdf and Logo.png as not supported.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- The queue is rebuilt — Plans, already converted, not supported, kept approvals.
- Previewing never changes Drive — Read-only preview.
- Approved files are converted into Converted — Copy with a Google type.
- Originals are preserved — Nothing moved, renamed or deleted.

### Debugging — Debug tab, about 2 min

- Open The preview will not start. Scenario: In a copy of the spreadsheet, the preview stops immediately.
- Click Run the Broken Application. Actual: Error: Script Property CONVERT_SOURCE_ID is missing. Run setupConversion() first.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Run setupConversion() in every copy, or set the property in Project Settings.

### Independent extension — Overview tab, about 1 min

- Reconvert newer originals: When someone uploads a new version of a file that was already converted, offer to convert it again into a dated copy.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs, and replace appsscript.json.
4. Open Services and confirm Drive API v3 is listed.
5. Run setupConversion and complete the authorization.
6. Upload a real Word file to the practice folder.
7. Run previewConversions and approve the rows.
8. Run convertApproved.
9. Open a converted copy and the original side by side.
10. Show Conversion Log.

## Publication resources

**Video title:** Google Apps Script Tutorial — Batch Convert Word and Excel Files to Google Docs and Sheets

**Alternative title:** Convert Office Files in Google Drive with the Advanced Drive Service, Keeping Originals

**Thumbnail concept:** Word and Excel icons turning into Docs and Sheets icons with the originals kept, text "Convert, keep the originals".

**YouTube description:**

```text
Convert a folder of uploaded Word, Excel, CSV, text, HTML and Rich Text files into Google Docs and Sheets with the advanced Drive service. A queue sheet shows what each file becomes, people approve, and converted copies go to a Converted folder while every original stays exactly as it was.

In this lesson you will:
• Enable an advanced service
• Convert with Drive.Files.copy()
• Avoid duplicates and conflicts
• Handle errors per file

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/28-batch-document-conversion-utility/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/03-drive-applications/project-028-batch-document-conversion-utility

Chapters (add timestamps after recording):
00:00 Office files in Drive
00:00 Enabling the advanced service
00:00 The conversion table
00:00 Planning names
00:00 Never twice
00:00 The queue
00:00 Drive.Files.copy()
00:00 Errors per file
00:00 Debug a wrong target type
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Batch Document Conversion Utility. Teams receive Word and Excel files by email and upload them to Drive, where they cannot be edited together, commented in place or searched as well as Google files. In about 8 minutes you will enable an advanced service and handle errors per file. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/28-batch-document-conversion-utility/ #GoogleAppsScript #Automation
```

