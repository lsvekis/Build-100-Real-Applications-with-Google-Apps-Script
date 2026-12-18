# Project 27 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a document archive in Google Apps Script: rules in a sheet decide what is old enough to archive and where it goes, and nothing moves until a person approves it.

**Learning objectives**

- Write archive rules as data
- Match files in rule order
- Build year folders from a pattern
- Archive with approval and a log

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 27
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to create folders and move, rename or copy files after you approve each change. The application never deletes, trashes or shares files.
- Expected result verified: With the sample data an earlier preview with three approvals is waiting. Archiving moves Northwind contract 2023.pdf to Archive / Contracts / 2023 and the June weekly report to Archive / Reports / 2025, creating those folders. Q3 report 2025 is skipped because someone edited it after the preview. Previewing again proposes three files, shows the starred Contract template as Protected, and does not look inside the Archive folder.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Old files next to current work. Expected: The preview paragraph.
2. **The folders** — Show: Drive and Docs tab. Click: Run tab → Drive and Docs. Explain: Contracts, Reports, Active and Archive. Expected: Projects.
3. **Rules** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Rules are data and are checked. Expected: readRules highlighted.
4. **Matching** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: First match wins. Expected: matchRule highlighted.
5. **Targets** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: Contracts / {year}. Expected: archivePath highlighted.
6. **Preview** — Show: Run tab. Click: Function menu → 1. Preview → Run. Highlight: card 5. Explain: Three proposed, one protected. Expected: Archive Preview.
7. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 4. Explain: Ask: which approved file will be skipped? Expected: One step per row.
8. **Archive** — Show: Run tab. Click: Function menu → 2. Archive → Run. Highlight: card 4. Explain: Two archived, folders created. Expected: Archive / Contracts / 2023 in Drive.
9. **Change a rule** — Show: Experiment 5. Click: Experiments → Rule order matters. Highlight: card 2. Explain: Order decides. Expected: Images / 2023.
10. **Debug** — Show: Investigation 2. Click: Debugging → Archived files come back. Highlight: card 5. Explain: Never search the destination. Expected: The investigation.
11. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Richer archive rules. Explain: Tags and month folders. Expected: The prompt with your code.

**Closing takeaway.** We've built an archive that follows written rules, protects starred files and only moves what people approve. Next, we'll convert uploaded files to Google formats while keeping the originals.

**Optional extension.** Show the larger dataset: a Signed subfolder and a look-alike Contracts 2023 folder.

## Complete project lesson (18 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a document archive in Google Apps Script: rules in a sheet decide what is old enough to archive and where it goes, and nothing moves until a person approves it.
- Problem: Old contracts, reports and images pile up next to current work. People hesitate to clean up because they do not know what is safe to move, and a script that moves files on its own can surprise a colleague who still needs one.
- Who uses it: Office managers, project leads and records keepers who need a regular, explainable archive routine.

### Architecture — Learn tab, about 2 min

- Click the Rules stage: Each row checked.
- Click the List files stage: Archive folder skipped.
- Click the Match stage: Folder, type, name, age.
- Click the Target folder stage: Tokens replaced.
- Click the Archive stage: Never trashed.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Archive Preview sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive files and folders.
- Data: Run setupArchive() once: it creates an Archive Practice folder with Contracts and Reports subfolders and the Archive Rules sheet. New files are never old, so set Not Modified For (Days) to 0 while practising.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the rules: Open the Data tab: Archive Rules and the earlier Archive Preview. Then look at Projects in the Drive and Docs tab. Expected: Which file is protected, and why?
- Step 2 — Match files to rules: Write readRules(), listFiles_() and matchRule(), and log the rule for each file. Click Check Step. Expected: Northwind contract 2023.pdf (1040 days) → Old contracts.
- Step 3 — Write the preview: Build target paths, protect starred files, keep valid approvals and write the preview without changing Drive. Click Check Step. Expected: 3 proposed, 1 protected; Drive unchanged.
- Step 4 — Archive approved files: Write applyApprovedArchive(). Click Check Step (it also runs twice). Expected: Archived 2, skipped 1, waiting 1; the second run archives nothing.

### Code explanation — Code tab, about 4 min

- Card 1 Rules that explain their own errors (Code.gs lines 110–127): An invalid rule could archive far too much; it is better to stop and say which row to fix.
- Card 2 First matching rule (Code.gs lines 142–147): Specific rules (contracts) go first and a general rule (anything untouched for two years) last.
- Card 3 Target folders from a pattern (Code.gs lines 154–158): Year folders keep the archive browsable without anyone filing by hand.
- Card 4 Archive only what is unchanged (Code.gs lines 83–91): Someone editing a report is the clearest sign it is not ready for the archive.
- Card 5 Never search the archive (Code.gs lines 163–177): Archived files must not be proposed again, or moved between year folders.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data an earlier preview with three approvals is waiting. Archiving moves Northwind contract 2023.pdf to Archive / Contracts / 2023 and the June weekly report to Archive / Reports / 2025, creating those folders. Q3 report 2025 is skipped because someone edited it after the preview. Previewing again proposes three files, shows the starred Contract template as Protected, and does not look inside the Archive folder.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- The preview is rebuilt — Matches, targets, protection, kept approvals.
- Previewing never changes Drive — Read-only preview.
- Only approved, unchanged files are archived — Approval plus a change check.
- Moves are logged and nothing is trashed — Reversible.

### Debugging — Debug tab, about 2 min

- Open The preview will not start. Scenario: Someone typed "half a year" into a rule and now the preview stops at once.
- Click Run the Broken Application. Actual: Error: Archive Rules row 3: Not Modified For (Days) must be a positive number.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use data validation: a number greater than 0 in column E.

### Independent extension — Overview tab, about 1 min

- Restore from the archive: Add a function that moves files listed in Archive Log back to where they came from.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupArchive and complete the authorization.
5. Set the rules to 0 days for practice.
6. Star one practice file.
7. Run previewArchive and show the protected row.
8. Approve the other row and run applyApprovedArchive.
9. Show the Archive folder in Drive.
10. Show Archive Log.

## Publication resources

**Video title:** Google Apps Script Tutorial — Archive Old Google Drive Documents with Rules and Approval

**Alternative title:** Build a Google Drive Archive Routine in Apps Script, Safely

**Thumbnail concept:** Old files moving into year folders with a checkmark, text "Archive by rule, with approval".

**YouTube description:**

```text
Keep working folders clear by archiving documents nobody has touched for a while. Rules in a sheet say which folder, type, name and age qualify and where each file goes, such as Archive / Contracts / 2023. A preview lists every candidate, starred files are protected, and only approved, unchanged files are moved.

In this lesson you will:
• Write archive rules as data
• Match files in rule order
• Build year folders from a pattern
• Archive with approval and a log

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/27-document-archive-management/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/03-drive-applications/project-027-document-archive-management

Chapters (add timestamps after recording):
00:00 Old files everywhere
00:00 Rules in a sheet
00:00 Validating rules
00:00 First match wins
00:00 Year folders
00:00 Protected files
00:00 The preview
00:00 Archiving safely
00:00 Debug a searched archive
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Document Archive Management Application. Old contracts, reports and images pile up next to current work. In about 8 minutes you will write archive rules as data and archive with approval and a log. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/27-document-archive-management/ #GoogleAppsScript #Automation
```

