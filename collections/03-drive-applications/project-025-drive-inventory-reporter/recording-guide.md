# Project 25 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a Drive inventory in Google Apps Script: type a few filters into a sheet and get every matching file, with its folder, age and link, without changing a single file.

**Learning objectives**

- Build a Drive search query from a sheet
- Escape values safely
- Search a whole Drive or one folder tree
- Flag stale files

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 25
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; See and download all your Google Drive files (https://www.googleapis.com/auth/drive.readonly). The appsscript.json file lists this read-only scope explicitly, so the script cannot change Drive even by mistake.
- Expected result verified: With the sample data the search sheet is empty, so the query is just trashed = false. The inventory lists 8 files newest first, with folder paths like My Drive / Clients / Northwind, and marks 4 of them Stale because nobody changed them in 180 days. The invoice in the trash is left out. Inventory Summary lists all 5 folders, including Clients, which holds only subfolders.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: What is actually in this Drive? Expected: The preview paragraph.
2. **The Drive** — Show: Drive and Docs tab. Click: Run tab → Drive and Docs. Explain: Four folders and one file in the trash. Expected: The folder tree.
3. **Filters** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Filters are data. Expected: readSearch highlighted.
4. **The query** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: One term per filter. Expected: buildQuery highlighted.
5. **Escaping** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: Lakeside's needs a backslash. Expected: quote_ highlighted.
6. **Run** — Show: Run tab. Click: Function menu → Build the inventory → Run. Highlight: card 5. Explain: Eight files, four stale. Expected: Drive Inventory.
7. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 2. Explain: Ask: which file is left out, and why? Expected: One step per file.
8. **Summary** — Show: Inventory Summary. Click: Run tab → Inventory Summary. Highlight: card 6. Explain: Paths from getParents(). Expected: Five folders.
9. **Change a filter** — Show: Experiment 4. Click: Experiments → One folder tree. Highlight: card 4. Explain: The queue searches subfolders. Expected: Five files.
10. **Debug** — Show: Investigation 2. Click: Debugging → An apostrophe breaks the search. Highlight: card 3. Explain: Escape what goes into a query. Expected: The investigation.
11. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → More filters and views. Explain: Owners, stars and largest files. Expected: The prompt with your code.

**Closing takeaway.** We've built a read-only Drive inventory driven by a search sheet. Next, we'll use the same metadata to find files that might be duplicates.

**Optional extension.** Show the larger dataset: a third-level folder and a ZIP file.

## Complete project lesson (18 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a Drive inventory in Google Apps Script: type a few filters into a sheet and get every matching file, with its folder, age and link, without changing a single file.
- Problem: Nobody knows what is in the shared Drive: which folders are growing, which files nobody has opened in a year, or where all the invoices are. Drive's own search shows a list on screen, not a table you can sort, filter, share or keep.
- Who uses it: Office managers, team leads and administrators who need an overview of files before cleaning up, auditing or migrating.

### Architecture — Learn tab, about 2 min

- Click the Filters stage: Checked before Drive is touched.
- Click the Query stage: One query string.
- Click the Search stage: Whole Drive or one tree.
- Click the Rows stage: Stale or Active.
- Click the Write and summarize stage: Snapshot, newest first.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Inventory Search sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Google Drive without changing it.
- Data: Run setupInventory() once: it creates Inventory Search with empty filters. Leave the filters empty for a whole-Drive inventory, or paste a folder ID (the part of the folder URL after /folders/) into Folder ID.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the Drive: Open the Drive and Docs tab and the empty filters in Inventory Search. Expected: Which file should not appear in an inventory?
- Step 2 — Build and run the query: Write readSearch() and buildQuery(), then search Drive and log each name. Click Check Step. Expected: Query: trashed = false and 8 files match.
- Step 3 — Write the inventory: Write collectItems_(), pathOf_() and inventoryRow(), sort newest first and write Drive Inventory. Click Check Step. Expected: 8 rows with paths, ages and status.
- Step 4 — Summarize folders: Write summarizeFolders() and the summary sheet. Click Check Step. Expected: 5 folders, 4 stale files.

### Code explanation — Code tab, about 4 min

- Card 1 Filters from a sheet (Code.gs lines 79–99): Filters are data, so anyone can change the inventory without opening the code.
- Card 2 One query string (Code.gs lines 104–109): DriveApp does the filtering on Google's side, so only matching files come back.
- Card 3 Escaping values (Code.gs lines 113–114): File and client names often contain apostrophes.
- Card 4 Search the whole Drive or one tree (Code.gs lines 161–178): A team usually wants one shared folder, not everything the account can see.
- Card 5 Age and status (Code.gs lines 118–128): Stale files are the first candidates for review or archiving (Project 27).
- Card 6 Folder paths with a cache (Code.gs lines 184–194): Paths make a flat inventory readable and sortable.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the search sheet is empty, so the query is just trashed = false. The inventory lists 8 files newest first, with folder paths like My Drive / Clients / Northwind, and marks 4 of them Stale because nobody changed them in 180 days. The invoice in the trash is left out. Inventory Summary lists all 5 folders, including Clients, which holds only subfolders.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- The inventory lists every file that is not trashed — Paths, ages, status, newest first.
- The summary lists every folder — Empty folders too.
- Running the inventory never changes Drive — Read-only.
- Names with apostrophes are searched safely — Escaping.

### Debugging — Debug tab, about 2 min

- Open The inventory will not start. Scenario: A colleague typed a file type into Inventory Search and now the run stops at once.
- Click Run the Broken Application. Actual: Error: Inventory Search: unknown Type "Spreadsheet". Use one of: Google Docs, …
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use a dropdown (data validation) with the type names.

### Independent extension — Overview tab, about 1 min

- A weekly inventory: Run the inventory every Monday morning and keep last week's numbers so growth can be seen.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs, and replace appsscript.json.
4. Run setupInventory.
5. Run runInventory and read the read-only authorization screen.
6. Show Drive Inventory and Inventory Summary.
7. Type a Name Contains filter and run again.
8. Paste a folder ID and run again.
9. Open a link from the Link column.
10. Show the Query line in the execution log.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Searchable Google Drive Inventory in Sheets

**Alternative title:** Search Google Drive with Apps Script and List Every File in a Sheet

**Thumbnail concept:** A Drive folder tree turning into a filtered spreadsheet, text "Your Drive as a table".

**YouTube description:**

```text
Turn Google Drive into a searchable spreadsheet: type filters into a sheet, let the script build one Drive search query, and get every matching file with its folder path, owner, age, size and link, plus a per-folder summary that flags stale files. Read-only.

In this lesson you will:
• Build a Drive search query from a sheet
• Escape values safely
• Search a whole Drive or one folder tree
• Flag stale files

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/25-drive-inventory-reporter/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/03-drive-applications/project-025-drive-inventory-reporter

Chapters (add timestamps after recording):
00:00 What is in this Drive?
00:00 Filters in a sheet
00:00 Building the query
00:00 Escaping names
00:00 Searching one folder tree
00:00 Folder paths
00:00 Stale files
00:00 The folder summary
00:00 Debug an apostrophe
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Google Drive Inventory Reporter. Nobody knows what is in the shared Drive: which folders are growing, which files nobody has opened in a year, or where all the invoices are. In about 8 minutes you will build a Drive search query from a sheet and flag stale files. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/25-drive-inventory-reporter/ #GoogleAppsScript #Automation
```

