# Project 22 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a file organizer in Google Apps Script that proposes where every file should go, and moves only what a person approved.

**Learning objectives**

- Write rules as data
- Plan without changing Drive
- Apply only approved changes
- Log every move

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 22
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.
- Expected result verified: With the sample data a plan from yesterday is waiting, with three approvals. Applying it moves the Northwind invoice to Invoices and the team photo to Images. The Lakeside invoice is skipped because someone already moved it by hand. The budget and the meeting notes stay where they are until somebody approves them. Planning again keeps the approvals and drops the Lakeside row.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Messy folders, risky scripts. Expected: The preview paragraph.
2. **Rules and plan** — Show: Organizer Rules and Organization Plan. Click: Data tab → Organization Plan. Explain: Yesterday's plan with three approvals. Expected: Six plan rows.
3. **The Inbox** — Show: Drive and Docs tab. Click: Run tab → Drive and Docs. Explain: Lakeside is already in Invoices. Expected: The folder tree.
4. **Matching** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: First matching rule wins. Expected: matchRule highlighted.
5. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 4. Explain: Ask: which approved file will be skipped? Expected: One step per plan row.
6. **Apply** — Show: Run tab. Click: Function menu → 2. Apply approved moves → Run. Explain: Two moves, one skip. Expected: Status and Organizer Log.
7. **The log** — Show: Card 5. Click: Card 5. Highlight: card 5. Explain: Every change is recorded. Expected: Move and record highlighted.
8. **A new folder** — Show: Experiment 2. Click: Experiments → Approve a move into a new folder. Explain: Folders appear only when needed. Expected: Meeting Notes created.
9. **Debug** — Show: Investigation 2. Click: Debugging → Every approved file is skipped. Highlight: card 4. Explain: A safety check pointed at the wrong folder. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → A smarter organizer. Explain: More rules, same approvals. Expected: The prompt with your code.

**Closing takeaway.** We've built an organizer where rules propose and people decide. Next, we'll create whole folder structures for new projects.

**Optional extension.** Show investigation 3: normalizing both sides of a comparison.

## Complete project lesson (19 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a file organizer in Google Apps Script that proposes where every file should go, and moves only what a person approved.
- Problem: Files pile up in one folder: invoices, photos, budgets and notes. Sorting them by hand takes hours, but a script that moves files on its own can put something in the wrong place before anyone notices.
- Who uses it: Office managers, small teams and anyone who keeps a shared Inbox or Downloads folder in Drive.

### Architecture — Learn tab, about 2 min

- Click the Rules stage: Sorting rules are data.
- Click the Match stage: First rule wins.
- Click the Plan stage: Read-only: Drive is not changed.
- Click the Approve and check stage: Approved and still in the Inbox.
- Click the Move and log stage: Change, then record.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Organization Plan sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
- Data: Run setupOrganizer() once: it creates an Organizer Inbox folder with four practice files, an Organized folder with Invoices, and the Organizer Rules sheet. Folder IDs are saved in Script Properties.

### Build it step by step — Build tab, about 4 min

- Step 1 — Read the plan and the Inbox: Open the Data tab: Organizer Rules and yesterday's Organization Plan. Then look at the Inbox in the Drive and Docs tab. Expected: Which approved file is no longer in the Inbox?
- Step 2 — Match files to rules: Read the rules, then log the rule each Inbox file matches. Click Check Step. Expected: Team photo.jpg → Images · random.txt → no match.
- Step 3 — Write the plan: Write the plan rows, keep earlier approvals and change nothing in Drive. Click Check Step. Expected: 5 rows; approvals kept; Drive unchanged.
- Step 4 — Apply approved moves: Write applyApprovedMoves(). Click Check Step (it also runs twice). Expected: Moved 2, skipped 1, waiting for approval 2; a second run moves nothing.

### Code explanation — Code tab, about 4 min

- Card 1 Rules as data (Code.gs lines 110–114): People who know the files can change the rules without editing code.
- Card 2 First matching rule (Code.gs lines 118–120): Order gives people control: specific rules go above general ones.
- Card 3 Plan without changing Drive (Code.gs lines 42–60): A plan people can read, sort and approve before anything happens.
- Card 4 Approved and still in the Inbox (Code.gs lines 83–89): A plan is a snapshot; the world can change between planning and applying.
- Card 5 Move and record (Code.gs lines 92–96): Every change can be traced and, if needed, undone by hand.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data a plan from yesterday is waiting, with three approvals. Applying it moves the Northwind invoice to Invoices and the team photo to Images. The Lakeside invoice is skipped because someone already moved it by hand. The budget and the meeting notes stay where they are until somebody approves them. Planning again keeps the approvals and drops the Lakeside row.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- The plan is rebuilt with approvals kept — Approvals are looked up by File ID.
- Planning never changes Drive — Read-only planning.
- Only approved files still in the Inbox are moved — Approval plus a parents check.
- Every action is logged — Audit trail.

### Debugging — Debug tab, about 2 min

- Open Approvals stopped working. Scenario: Someone renamed the Approve column to Approved to make it read better. Now applying the plan fails at once.
- Click Run the Broken Application. Actual: Error: Missing column in Organization Plan: Approve
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Protect the header row in real Sheets (Data → Protect sheets and ranges).

### Independent extension — Overview tab, about 1 min

- Undo from the log: Add undoLastBatch(): move the files of the most recent batch in Organizer Log back to the Inbox, only after a person types Yes in an Undo cell.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupOrganizer and complete the authorization.
5. Run planOrganization and show the plan.
6. Type Yes for the invoice and the budget notes.
7. Run applyApprovedMoves.
8. Open the Organized folder in Drive and show the moved files.
9. Show Organizer Log.
10. Run applyApprovedMoves again and show that nothing moves.

## Publication resources

**Video title:** Google Apps Script Tutorial — Organize Google Drive Files with Rules and Approvals

**Alternative title:** Safely Move Drive Files with a Reviewed Plan in Apps Script

**Thumbnail concept:** A plan sheet with an Approve column next to folders filling up, text "Plan, approve, move".

**YouTube description:**

```text
Organize an Inbox folder in two safe steps: rules in a sheet produce a proposed plan without touching Drive, then only the files a person approved are moved, after checking each file is still where the plan found it, with every move logged.

In this lesson you will:
• Write rules as data
• Plan without changing Drive
• Apply only approved changes
• Log every move

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/22-intelligent-file-organizer/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/03-drive-applications/project-022-intelligent-file-organizer

Chapters (add timestamps after recording):
00:00 Messy folders
00:00 Rules in a sheet
00:00 First matching rule
00:00 A read-only plan
00:00 Keeping approvals
00:00 Checking before moving
00:00 Moving and logging
00:00 New folders on demand
00:00 Debug the safety check
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Intelligent File Organizer. Files pile up in one folder: invoices, photos, budgets and notes. In about 8 minutes you will write rules as data and log every move. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/22-intelligent-file-organizer/ #GoogleAppsScript #Automation
```

