# Project 21 — Recording guide

## Quick demonstration (7 minutes)

**Opening hook.** In this lesson we'll build a Drive explorer in Google Apps Script that lists a whole folder tree into a spreadsheet, without changing a single file.

**Learning objectives**

- Read a folder with iterators
- Walk a tree with recursion
- Read file metadata
- Use read-only scopes

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 21
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; See and download all your Google Drive files (https://www.googleapis.com/auth/drive.readonly). The appsscript.json file lists this read-only scope explicitly, so the script cannot change Drive even by mistake.
- Expected result verified: With the sample data the explorer opens Team Drive Practice and lists 6 files and 3 folders with their paths. Archive 2025 is two levels down, so it is listed but not opened because of the depth limit. A File Types sheet shows 2 Google Docs and one CSV, Excel, PDF and PNG file. Personal notes, which is outside the folder, is not listed.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Shared folders grow until nobody knows what is in them. Expected: The preview paragraph.
2. **The folder** — Show: Drive and Docs tab. Click: Run tab → Drive and Docs. Explain: Four folders, eight files, one outside. Expected: The folder tree.
3. **Open by ID** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: The folder ID is a Script Property. Expected: exploreDrive highlighted.
4. **The walk** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: Files, then subfolders, then recursion. Expected: listFolder_ highlighted.
5. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 2. Explain: Ask: which folder will not be opened? Expected: One step per folder.
6. **Metadata** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: Read once; owners can be null. Expected: fileInfo_ highlighted.
7. **Run it** — Show: Run tab. Click: Run Application. Explain: Read the paths and types. Expected: Ten rows in Drive Explorer.
8. **Go deeper** — Show: Experiment 1. Click: Experiments → Open one more level. Explain: One setting changes the reach. Expected: Old Proposal.docx appears.
9. **Debug** — Show: Investigation 2. Click: Debugging → The same files under every folder. Highlight: card 2. Explain: One wrong variable in the recursive call. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → A richer Drive report. Explain: More columns, same safety. Expected: The prompt with your code.

**Closing takeaway.** We've built a read-only Drive explorer. Next, we'll use reports like this one to organize files safely.

**Optional extension.** Show the larger dataset: a shared drive folder without an owner.

## Complete project lesson (17 minutes)

### The problem — Overview tab, about 1 min

- In this lesson we'll build a Drive explorer in Google Apps Script that lists a whole folder tree into a spreadsheet, without changing a single file.
- Problem: Shared folders grow until nobody knows what is in them. Clicking through Drive one folder at a time is slow, and Drive's own view cannot be sorted, filtered or shared as a report.
- Who uses it: Anyone who looks after a shared folder: team leads, office managers, teachers and new Apps Script learners.

### Architecture — Learn tab, about 2 min

- Click the Open the folder stage: One folder is the starting point.
- Click the Walk the tree stage: Files, then subfolders, level by level.
- Click the Describe each item stage: Read once, then work with plain values.
- Click the Format the row stage: Friendly type, KB and local time.
- Click the Report and summary stage: Two sheets, two writes.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Drive Explorer sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Google Drive without changing it.
- Data: Run setupExplorer() once: it creates the two sheets and, if no folder is set, points the explorer at My Drive. To explore a smaller folder, set the Script Property EXPLORER_FOLDER_ID to that folder's ID.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the folder: Open the Run tab, choose the Drive and Docs view and open Team Drive Practice. Expected: The folder tree.
- Step 2 — List one folder: Open the folder from the Script Property and write a row for each of its files. Click Check Step. Expected: Three rows: Budget 2026.xlsx, logo.png and Team Handbook.
- Step 3 — Walk the subfolders: Add subfolders and call listFolder_() for each one within the depth limit. Click Check Step. Expected: Nine rows; Archive 2025 is listed but not opened.
- Step 4 — Summarize the types: Write summarizeTypes(). Click Check Step. Expected: File Types: Google Docs 2, then CSV, Excel, PDF and PNG image.

### Code explanation — Code tab, about 3 min

- Card 1 Open the starting folder (Code.gs lines 32–37): Keeping the ID in a property lets each person point the same script at their own folder.
- Card 2 Walk the folder tree (Code.gs lines 62–77): A recursive function handles any number of levels with the same few lines.
- Card 3 Read metadata once (Code.gs lines 83–91): Plain objects can be tested and formatted without Drive, and each Drive call is made once.
- Card 4 Format one row (Code.gs lines 96–103): People read "PDF" and "150", not application/pdf and 153600.
- Card 5 Summarize the types (Code.gs lines 118–129): A summary answers "what kinds of files do we keep?" at a glance.

### Execution — Run tab, about 1 min

- Click Run Application.
- Expected: With the sample data the explorer opens Team Drive Practice and lists 6 files and 3 folders with their paths. Archive 2025 is two levels down, so it is listed but not opened because of the depth limit. A File Types sheet shows 2 Google Docs and one CSV, Excel, PDF and PNG file. Personal notes, which is outside the folder, is not listed.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 1 min

- Click Run Tests: 9 local tests should pass.
- Drive Explorer after a run — Paths, types, sizes, times, owners and IDs.
- File Types summary — Folders are not counted.
- Drive is not changed — Read-only.
- Files outside the folder are not listed — Only the starting folder.

### Debugging — Debug tab, about 2 min

- Open No item with the given ID. Scenario: A colleague set the explorer up for their own folder by copying the folder's address from the browser. Now the script stops immediately.
- Click Run the Broken Application. Actual: Exception: No item with the given ID could be found. Possibly because you have not edited this item or you do not have permission to access it.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Accept URLs too: extract the ID with /folders\/([\w-]+)/ before opening.

### Independent extension — Overview tab, about 1 min

- Stale file finder: Add a Stale Files sheet listing files not modified for more than a number of days set in EXPLORER_CONFIG.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Show appsscript.json and paste the provided manifest with its oauthScopes.
5. Run setupExplorer, then set EXPLORER_FOLDER_ID to a small test folder.
6. Run exploreDrive and complete the authorization: point out the read-only Drive scope.
7. Show Drive Explorer and File Types.
8. Add a file to the folder in Drive.
9. Run again and show the new row.
10. Sort the sheet by Size (KB).

## Publication resources

**Video title:** Google Apps Script Tutorial — List Every File in a Google Drive Folder into Sheets

**Alternative title:** Build a Read-Only Google Drive Explorer with Apps Script

**Thumbnail concept:** A folder tree next to a spreadsheet of files with paths and types, text "See your whole Drive folder".

**YouTube description:**

```text
Explore a Google Drive folder from a spreadsheet: list every file and subfolder level by level with its type, size, last modified time, owner and ID, and summarize the file types, using read-only Drive access.

In this lesson you will:
• Read a folder with iterators
• Walk a tree with recursion
• Read file metadata
• Use read-only scopes

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/21-google-drive-file-explorer/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/03-drive-applications/project-021-google-drive-file-explorer

Chapters (add timestamps after recording):
00:00 Folders nobody understands
00:00 Open a folder by ID
00:00 Iterators
00:00 Recursion and depth
00:00 File metadata
00:00 Friendly types
00:00 The report and summary
00:00 Read-only scopes
00:00 Debug the recursive call
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Google Drive File Explorer. Shared folders grow until nobody knows what is in them. In about 7 minutes you will read a folder with iterators and use read-only scopes. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/21-google-drive-file-explorer/ #GoogleAppsScript #Automation
```

