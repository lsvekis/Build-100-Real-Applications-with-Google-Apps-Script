# Project 24 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a file naming tool in Google Apps Script that gives every file a name that sorts by date, without ever renaming something nobody approved.

**Learning objectives**

- Parse dates and extensions
- Build names from settings
- Catch conflicts
- Rename with approval and a log

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 24
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.
- Expected result verified: With the sample data a preview from earlier is waiting with three approvals. Applying it renames the meeting notes and the FINAL invoice. The logo is skipped because someone renamed it to Company logo.png after the preview. Previewing again proposes 2026-03-10-style names for four files, finds that Invoice Northwind 2026-03-02.pdf would get the same name as the other invoice and reports it as a conflict, and changes nothing in Drive.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: FINAL, Copy of, (1). Expected: The preview paragraph.
2. **The folder** — Show: Drive and Docs tab. Click: Run tab → Drive and Docs. Explain: Six untidy names. Expected: Client Files.
3. **Settings** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: The convention is data. Expected: readSettings highlighted.
4. **Dates** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: Three date formats, one pattern. Expected: findDate highlighted.
5. **The new name** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: Date, words, extension. Expected: standardName highlighted.
6. **Preview** — Show: Run tab. Click: Function menu → 1. Preview → Run. Highlight: card 4. Explain: One conflict, nothing renamed. Expected: Rename Preview.
7. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 5. Explain: Ask: which approved row will be skipped? Expected: One step per row.
8. **Change the convention** — Show: Experiment 3. Click: Experiments → Underscores between words. Explain: Standard names change too. Expected: Launch_Plan.
9. **Debug** — Show: Investigation 2. Click: Debugging → A rename that copies a name. Highlight: card 4. Explain: Reserve the names that stay. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → A richer naming convention. Explain: Prefixes and smarter conflicts. Expected: The prompt with your code.

**Closing takeaway.** We've built a naming tool with preview, conflict checks, approvals and a full log. Next, we'll turn a whole Drive into a searchable inventory.

**Optional extension.** Show the larger dataset: a Google Doc with a dot in its name.

## Complete project lesson (18 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a file naming tool in Google Apps Script that gives every file a name that sorts by date, without ever renaming something nobody approved.
- Problem: Folders fill with names like FINAL invoice northwind, Copy of meeting_notes and budget v2 (1). Nobody can sort them by date or find the latest version, and renaming hundreds of files by hand is slow and error-prone.
- Who uses it: Teams with shared client or project folders, administrators and anyone who imports files from many sources.

### Architecture — Learn tab, about 2 min

- Click the Settings stage: The convention is data.
- Click the Read the old name stage: Extension and date first.
- Click the Build the new name stage: Date, words, extension.
- Click the Conflicts stage: No two files get one name.
- Click the Rename and log stage: Only if the name is unchanged.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Rename Preview sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
- Data: Run setupNaming() once: it creates a Naming Practice folder with four untidy text file names and the Naming Settings sheet. The folder ID is saved in Script Properties.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the names: Open the Data tab: Naming Settings and the earlier Rename Preview. Then look at Client Files in the Drive and Docs tab. Expected: Which file has a different name now than in the preview?
- Step 2 — Compute standard names: Write findDate(), cleanWords() and standardName(), and log each proposal. Click Check Step. Expected: Copy of meeting_notes_20260310 → 2026-03-10 Meeting Notes.
- Step 3 — Write the preview: Sort the files, detect conflicts, keep valid approvals and write the preview without changing Drive. Click Check Step. Expected: 4 proposed, 1 standard, 1 conflict; Drive unchanged.
- Step 4 — Apply approved renames: Write applyApprovedRenames(). Click Check Step (it also runs twice). Expected: Renamed 2, skipped 1, waiting for approval 1; the second run renames nothing.

### Code explanation — Code tab, about 4 min

- Card 1 The convention as settings (Code.gs lines 131–140): Teams disagree about naming; settings let them change the convention without code.
- Card 2 Dates in old names (Code.gs lines 111–114): A date already in the name is usually the document's real date, which is better than the upload date.
- Card 3 Build the standard name (Code.gs lines 93–101): One pure function decides every name, so it can be tested with plain strings.
- Card 4 Catch conflicts first (Code.gs lines 35–46): Two files with the same name are confusing in Drive, and the second rename would hide which is which.
- Card 5 Rename only what is unchanged (Code.gs lines 69–77): An approval applies to the name the person saw, not to whatever the file is called today.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data a preview from earlier is waiting with three approvals. Applying it renames the meeting notes and the FINAL invoice. The logo is skipped because someone renamed it to Company logo.png after the preview. Previewing again proposes 2026-03-10-style names for four files, finds that Invoice Northwind 2026-03-02.pdf would get the same name as the other invoice and reports it as a conflict, and changes nothing in Drive.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- The preview is rebuilt — Proposals, standard names, conflicts and kept approvals.
- Previewing never changes Drive — Read-only preview.
- Only approved, unchanged files are renamed — Approval plus a name check.
- Renames are logged with the old name — Undo is possible by hand.

### Debugging — Debug tab, about 2 min

- Open The preview will not start. Scenario: A colleague changed the Case setting and now the preview stops immediately.
- Click Run the Broken Application. Actual: Error: Naming Settings: Case must be Title, Lower or Upper.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use a dropdown with Title, Lower and Upper for the Case value.

### Independent extension — Overview tab, about 1 min

- Client codes from a lookup: Add the client's short code to each name, using a Clients sheet that maps words in the name to codes.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupNaming and complete the authorization.
5. Run previewNames and show the proposals.
6. Approve two rows.
7. Run applyApprovedRenames.
8. Show the new names in Drive.
9. Show Rename Log.
10. Run previewNames again and show the new Already standard rows.

## Publication resources

**Video title:** Google Apps Script Tutorial — Standardize Google Drive File Names Safely

**Alternative title:** Rename Drive Files with Preview and Approval in Apps Script

**Thumbnail concept:** Messy file names turning into dated names, text "Rename with a preview".

**YouTube description:**

```text
Give every file in a folder a consistent name, "2026-03-02 Invoice Northwind.pdf": preview the new names with dates found in the old ones, catch names that would collide, then rename only approved files whose name has not changed since the preview, logging every old name.

In this lesson you will:
• Parse dates and extensions
• Build names from settings
• Catch conflicts
• Rename with approval and a log

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/24-file-naming-standardization-tool/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/03-drive-applications/project-024-file-naming-standardization-tool

Chapters (add timestamps after recording):
00:00 Untidy names
00:00 The convention as settings
00:00 Extensions
00:00 Finding dates
00:00 Cleaning words
00:00 Conflicts
00:00 Keeping approvals
00:00 Renaming safely
00:00 Debug a duplicate name
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: File Naming Standardization Tool. Folders fill with names like FINAL invoice northwind, Copy of meeting_notes and budget v2 (1). In about 8 minutes you will parse dates and extensions and rename with approval and a log. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/24-file-naming-standardization-tool/ #GoogleAppsScript #Automation
```

