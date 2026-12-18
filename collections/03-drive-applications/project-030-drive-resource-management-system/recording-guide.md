# Project 30 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this capstone we'll build a complete Drive management system in Google Apps Script: an inventory, a dashboard, search, a plan and approved moves, all from one menu and one set of rules.

**Learning objectives**

- Combine every Drive skill from the collection
- Drive features from one set of rules
- Search a sheet inventory
- Change Drive only with approval

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 30
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.
- Expected result verified: With the sample data an earlier inventory and plan with four approvals are waiting. Applying the plan moves Budget 2026 into Library / Finance and both invoices into Library / Finance / Invoices, creating the Invoices folder. Northwind contract.pdf is skipped because someone edited it after the plan. Searching for northwind finds the March invoice and the contract. Building the inventory again shows 9 files, 6 of them not yet in their category folder, on the Dashboard.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: An Inbox and a Library nobody maintains. Expected: The preview paragraph.
2. **The workspace** — Show: Drive and Docs tab. Click: Run tab → Drive and Docs. Explain: Nine files, mostly in Inbox. Expected: Shared Workspace.
3. **Categories** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: One set of rules. Expected: readCategories highlighted.
4. **Inventory** — Show: Run tab. Click: Function menu → 1. Build inventory → Run. Highlight: card 2. Explain: Six files out of place. Expected: Dashboard.
5. **Search** — Show: Run tab. Click: Function menu → 2. Search inventory → Run. Highlight: card 3. Explain: No Drive calls. Expected: Search Results.
6. **Plan** — Show: Card 4. Click: Card 4. Highlight: card 4. Explain: Only files out of place. Expected: planOrganization highlighted.
7. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 5. Explain: Ask: which folders will be created? Expected: One step per row.
8. **Apply** — Show: Run tab. Click: Function menu → 4. Apply → Run. Highlight: card 5. Explain: Three moved, one folder created. Expected: Library in Drive.
9. **A new rule** — Show: Experiment 2. Click: Experiments → A new category. Highlight: card 1. Explain: One row changes everything. Expected: Meeting notes is Notes.
10. **Debug** — Show: Investigation 3. Click: Debugging → Two Finance folders. Highlight: card 5. Explain: Find first, create only if missing. Expected: The investigation.
11. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the management system. Explain: Skip folders and undo. Expected: The prompt with your code.

**Closing takeaway.** We've built a complete Drive management system and finished the Drive collection. Next, we move to Gmail, starting with personalized drafts.

**Optional extension.** Show the larger dataset: a client folder and an invoice in capital letters.

## Complete project lesson (24 minutes)

### The problem — Overview tab, about 2 min

- In this capstone we'll build a complete Drive management system in Google Apps Script: an inventory, a dashboard, search, a plan and approved moves, all from one menu and one set of rules.
- Problem: A shared workspace has an Inbox where everything lands and a Library nobody keeps up to date. Separate scripts for listing, searching, creating folders and moving files each solve part of it, but the team needs one tool with one set of categories and one safe way to change things.
- Who uses it: Office managers, operations staff and team leads who look after a shared Drive folder for others.

### Architecture — Learn tab, about 2 min

- Click the Categories stage: One set of rules for everything.
- Click the Inventory stage: In place or not.
- Click the Search stage: No Drive calls.
- Click the Plan stage: Only files out of place.
- Click the Apply stage: Create only what is missing.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Categories sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
- Data: Run setupManager() once: it creates a Managed Workspace folder with an Inbox of three practice files, the Categories sheet and Manager Settings. Reload the spreadsheet to see the Drive Manager menu.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the workspace: Open Categories, Manager Settings and the earlier Organization Plan, then the Drive and Docs tab. Expected: Which file is already in its category folder?
- Step 2 — Build the inventory: Write readCategories(), categorize(), listFiles_(), buildInventory() and dashboardRows(). Click Check Step. Expected: 9 files, 6 not in their category folder.
- Step 3 — Search the inventory: Write searchRows() and searchInventory(). Click Check Step. Expected: 2 of 9 files for northwind.
- Step 4 — Plan the moves: Write planOrganization(): rebuild the inventory, plan moves for files out of place and keep valid approvals. Click Check Step. Expected: 6 moves into 5 folders; the contract approval is dropped; Drive unchanged.
- Step 5 — Apply and add the menu: Write ensurePath_(), applyApprovedPlan() and onOpen(). Click Check Step (it also runs twice). Expected: Moved 3, skipped 1, waiting 2; one folder created; the menu has four items.

### Code explanation — Code tab, about 5 min

- Card 1 One set of category rules (Code.gs lines 133–144): Inventory, dashboard, plan and moves all use these rules, so they can never disagree.
- Card 2 Inventory with categories (Code.gs lines 46–59): The inventory is the shared picture that search and planning build on.
- Card 3 Search the sheet, not Drive (Code.gs lines 160–165): Searching a sheet is instant and costs no Drive calls; the inventory is already there.
- Card 4 Plan only what is out of place (Code.gs lines 76–82): People should only see decisions that are needed, and only make them for the file as it is.
- Card 5 Create only missing folders (Code.gs lines 209–219): Two folders with the same name split files between them and confuse everyone.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data an earlier inventory and plan with four approvals are waiting. Applying the plan moves Budget 2026 into Library / Finance and both invoices into Library / Finance / Invoices, creating the Invoices folder. Northwind contract.pdf is skipped because someone edited it after the plan. Searching for northwind finds the March invoice and the contract. Building the inventory again shows 9 files, 6 of them not yet in their category folder, on the Dashboard.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- The inventory and dashboard are built — Categories, targets, in place.
- Search filters the sheet without changing Drive — Read-only search.
- Planning never changes Drive — Fresh plan, kept approvals.
- Only approved, unchanged files are moved and logged — Approval plus a change check.

### Debugging — Debug tab, about 3 min

- Open The inventory will not start. Scenario: Someone typed Spreadsheet as a category type and now every feature stops.
- Click Run the Broken Application. Actual: Error: Categories row 6: unknown Type "Spreadsheet".
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use a dropdown with the type names in column B.

### Independent extension — Overview tab, about 1 min

- A weekly organization report: Every Monday, rebuild the inventory and plan, and put a summary at the top of the Dashboard: files to move, oldest unfiled file, and moves waiting for approval.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupManager and complete the authorization.
5. Reload the spreadsheet and open the Drive Manager menu.
6. Build the inventory and show the Dashboard.
7. Type a search and run Search inventory.
8. Plan organization and approve two rows.
9. Apply the approved plan and show Library in Drive.
10. Show Manager Log.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Complete Google Drive Management System

**Alternative title:** Inventory, Search, Categorize and Organize Google Drive with One Apps Script Tool

**Thumbnail concept:** A messy Inbox turning into a tidy Library with a dashboard, text "Your Drive, managed".

**YouTube description:**

```text
The Drive capstone: one spreadsheet with a Drive Manager menu that inventories a shared folder, sorts every file into a category, searches the inventory, plans moves into a tidy Library with the folders it needs, and applies only the moves people approve, with a dashboard and a full log.

In this lesson you will:
• Combine every Drive skill from the collection
• Drive features from one set of rules
• Search a sheet inventory
• Change Drive only with approval

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/30-drive-resource-management-system/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/03-drive-applications/project-030-drive-resource-management-system

Chapters (add timestamps after recording):
00:00 One tool for a shared folder
00:00 Categories as rules
00:00 The inventory
00:00 The dashboard
00:00 Searching the sheet
00:00 Planning moves
00:00 Creating only missing folders
00:00 Applying approved moves
00:00 Debug duplicate folders
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Complete Drive Resource Management System. A shared workspace has an Inbox where everything lands and a Library nobody keeps up to date. In about 10 minutes you will combine every Drive skill from the collection and change Drive only with approval. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/30-drive-resource-management-system/ #GoogleAppsScript #Automation
```

