# Project 26 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a duplicate finder in Google Apps Script that groups likely copies, tells you how sure it is, and only ever moves files a person approved, never deleting anything.

**Learning objectives**

- Normalize names
- Group and rate matches
- Keep one copy safe
- Move approved files reversibly

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 26
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.
- Expected result verified: With the sample data an earlier list with three decisions is waiting. Moving the approved files sends Copy of Budget 2026.xlsx and Budget 2026 (1).xlsx to Team Share / Duplicates Review and keeps the oldest budget in Reports. logo.PNG is skipped because someone changed it after the list was made. Finding candidates again lists four groups: two strong matches and two that a person has to compare, including two Google Docs whose size Drive reports as 0. Proposal.pdf is not grouped with Proposal.docx because the types differ.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Copy of, (1), and different capitals. Expected: The preview paragraph.
2. **The folder** — Show: Drive and Docs tab. Click: Run tab → Drive and Docs. Explain: Eleven files in three folders. Expected: Team Share.
3. **Clean names** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Copy of Budget 2026 (1).XLSX becomes budget 2026. Expected: normalizeName highlighted.
4. **Rate matches** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: Google files need a person. Expected: matchType highlighted.
5. **Find** — Show: Run tab. Click: Function menu → 1. Find → Run. Highlight: card 5. Explain: Four groups, nothing moved. Expected: Duplicate Candidates.
6. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 4. Explain: Ask: which approved file is skipped? Expected: One step per row.
7. **Guard** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: One copy always stays. Expected: groupsMovingEveryCopy highlighted.
8. **Move** — Show: Run tab. Click: Function menu → 2. Move → Run. Highlight: card 4. Explain: Two moved, one skipped. Expected: Duplicates Review in Drive.
9. **Mark everything** — Show: Experiment 2. Click: Experiments → Mark every copy. Highlight: card 3. Explain: The guard in action. Expected: Three skipped rows.
10. **Debug** — Show: Investigation 3. Click: Debugging → The logo copies are not found. Highlight: card 1. Explain: Lower case first. Expected: The investigation.
11. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Smarter duplicate rules. Explain: Windows copies and a space summary. Expected: The prompt with your code.

**Closing takeaway.** We've built a duplicate finder that is honest about its evidence and never deletes. Next, we'll archive old documents with rules and the same kind of approval.

**Optional extension.** Show the larger dataset: Copy of Copy of and two empty files.

## Complete project lesson (18 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a duplicate finder in Google Apps Script that groups likely copies, tells you how sure it is, and only ever moves files a person approved, never deleting anything.
- Problem: Shared folders collect copies: downloads uploaded twice, Copy of … from templates, (1) files from sync tools. They waste space and, worse, people edit the wrong copy. Deleting "duplicates" automatically is dangerous, because two files with the same name can hold different work.
- Who uses it: Teams cleaning up shared folders, administrators before a migration, and anyone whose Drive is full.

### Architecture — Learn tab, about 2 min

- Click the List files stage: The review folder is skipped.
- Click the Clean names stage: Copy of, (1), extensions.
- Click the Group and rate stage: Oldest first.
- Click the Safety checks stage: Unchanged, one copy stays.
- Click the Move and log stage: Never trashed.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Duplicate Candidates sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
- Data: Run setupDuplicates() once: it creates a Duplicate Practice folder with Reports and Old subfolders and six small text files, four of them copies. The folder ID is saved in Script Properties.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the folder: Open the Drive and Docs tab and the earlier Duplicate Candidates list. Expected: Which approved file has changed since the list?
- Step 2 — Group by cleaned names: Write normalizeName() and groupCandidates(), then log each group. Click Check Step. Expected: 4 groups; Proposal.pdf is not grouped.
- Step 3 — Write the candidate list: Rate each group with matchType(), suggest the oldest to keep, keep valid decisions and write the list without changing Drive. Click Check Step. Expected: 9 rows; the logo decision is dropped because the file changed.
- Step 4 — Move approved files: Write groupsMovingEveryCopy() and moveApprovedToReview(). Click Check Step (it also runs twice). Expected: Moved 2, skipped 1, waiting 2; the second run moves nothing.

### Code explanation — Code tab, about 4 min

- Card 1 Clean names so copies compare equal (Code.gs lines 97–103): Drive adds Copy of, sync tools and browsers add (1), and people change capitals; none of that changes what the file is.
- Card 2 Group and rate honestly (Code.gs lines 122–125): A clear strength tells the reviewer which groups need a closer look.
- Card 3 Never move every copy (Code.gs lines 129–136): A reviewer marking too much should not make a file disappear from where people look for it.
- Card 4 Move only what is unchanged (Code.gs lines 70–78): A decision was made about the file as it was; a changed file needs a new look.
- Card 5 Walk the tree, skip the review folder (Code.gs lines 140–154): Plain objects make grouping testable; skipping the review folder keeps runs repeatable.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data an earlier list with three decisions is waiting. Moving the approved files sends Copy of Budget 2026.xlsx and Budget 2026 (1).xlsx to Team Share / Duplicates Review and keeps the oldest budget in Reports. logo.PNG is skipped because someone changed it after the list was made. Finding candidates again lists four groups: two strong matches and two that a person has to compare, including two Google Docs whose size Drive reports as 0. Proposal.pdf is not grouped with Proposal.docx because the types differ.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- Candidates are found and rated — Groups, strengths, suggestions, kept decisions.
- Finding never changes Drive — Read-only list.
- Only approved, unchanged files move — Approval plus a change check.
- Moves are logged and nothing is trashed — Reversible.

### Debugging — Debug tab, about 2 min

- Open The search will not start. Scenario: In a copy of the spreadsheet, finding candidates stops immediately.
- Click Run the Broken Application. Actual: Error: Script Property DUPLICATE_FOLDER_ID is missing. Run setupDuplicates() first.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Run setupDuplicates() in every new copy, or document the property.

### Independent extension — Overview tab, about 1 min

- Restore from review: Add a function that moves files back from Duplicates Review to the folder they came from, using the log.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupDuplicates and complete the authorization.
5. Run findDuplicateCandidates and show the groups.
6. Mark one Review row with Yes.
7. Run moveApprovedToReview.
8. Show Duplicates Review in Drive.
9. Show Duplicate Log.
10. Run findDuplicateCandidates again and show the moved file is gone from the list.

## Publication resources

**Video title:** Google Apps Script Tutorial — Find Duplicate Google Drive Files Safely

**Alternative title:** Detect Duplicate Files in Google Drive with Apps Script, Without Deleting Anything

**Thumbnail concept:** Three budget files with one kept and two going to a review folder, text "Review, don't delete".

**YouTube description:**

```text
Find files that are probably copies of each other, such as Budget 2026.xlsx, Copy of Budget 2026.xlsx and Budget 2026 (1).xlsx, by comparing cleaned names, types and sizes. A person decides; approved copies move to a Duplicates Review folder, never to the trash.

In this lesson you will:
• Normalize names
• Group and rate matches
• Keep one copy safe
• Move approved files reversibly

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/26-duplicate-file-candidate-detector/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/03-drive-applications/project-026-duplicate-file-candidate-detector

Chapters (add timestamps after recording):
00:00 Why copies happen
00:00 Cleaning names
00:00 Grouping with a Map
00:00 How strong is the match?
00:00 Google files and size 0
00:00 Keeping decisions
00:00 Never move every copy
00:00 Moving to review
00:00 Debug capital letters
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Duplicate File Candidate Detector. Shared folders collect copies: downloads uploaded twice, Copy of … from templates, (1) files from sync tools. In about 8 minutes you will normalize names and move approved files reversibly. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/26-duplicate-file-candidate-detector/ #GoogleAppsScript #Automation
```

