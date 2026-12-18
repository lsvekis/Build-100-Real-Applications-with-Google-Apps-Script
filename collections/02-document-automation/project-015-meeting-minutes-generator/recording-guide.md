# Project 15 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a meeting minutes generator in Google Apps Script that classifies notes, builds formatted minutes and tracks every action item.

**Learning objectives**

- Classify notes by column or prefix
- Build a document in code
- Sort actions with missing dates
- Append to a tracker safely

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 15
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to copy templates and fill them in.
- Expected result verified: With the sample data, two minutes documents are created in My Drive: Weekly Product Sync (two discussion bullets, one numbered decision, two actions sorted by due date) and Budget Review (an action without an owner shows Unassigned and No date). Four action items are appended below the earlier Kickoff item in Action Items. Hiring Plan has no notes, so it is skipped.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Rewriting notes and copying actions by hand. Expected: The preview paragraph.
2. **Show the notes** — Show: Notes sheet. Click: Data tab → Notes. Explain: Some rows use Type, some a prefix. Expected: Nine notes.
3. **Classification** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Type, then prefix, then discussion. Expected: classifyNote highlighted.
4. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 1. Explain: Ask: which notes are actions? Expected: One row per note with its kind.
5. **Sorting** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: Undated actions last. Expected: sortActions highlighted.
6. **Build the document** — Show: Card 4. Click: Card 4. Highlight: card 4. Explain: Title, sections and table in code. Expected: buildMinutes_ highlighted.
7. **Run it** — Show: Run tab. Click: Run Application. Explain: Open the Weekly Product Sync minutes. Expected: Two minutes documents.
8. **The tracker** — Show: Action Items. Click: Action Items tab. Highlight: card 6. Explain: New rows below the kickoff item. Expected: Five action rows.
9. **Change the data** — Show: Experiment 1. Click: Experiments → Turn a note into an action. Explain: A prefix turns a note into an action. Expected: A third action row.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → More minutes sections. Explain: Add a Risks section, verified by tests. Expected: The prompt with your code.

**Closing takeaway.** We've built a minutes generator that turns quick notes into consistent documents and a reliable action tracker. Adapt the categories to your own meetings.

**Optional extension.** Show investigation 3: why appending must start after the last used row.

## Complete project lesson (18 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a meeting minutes generator in Google Apps Script that classifies notes, builds formatted minutes and tracks every action item.
- Problem: After each meeting someone rewrites rough notes into minutes, copies action items into a tracker by hand and forgets who owns what. Decisions get buried in paragraphs and action items without owners or dates disappear.
- Who uses it: Team leads, project managers, committee secretaries and anyone who writes minutes.

### Architecture — Learn tab, about 2 min

- Click the Meetings and notes stage: Notes link to meetings by ID.
- Click the Classify stage: Type first, then prefix, then discussion.
- Click the Sort actions stage: A comparator decides the order.
- Click the Build the minutes stage: The whole structure is built in code.
- Click the Track actions stage: Append below what is already there.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Notes sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that creates Google Docs.
- Data: Run setupMinutes() once: it creates the Meetings, Notes and Action Items sheets with sample data.

### Build it step by step — Build tab, about 4 min

- Step 1 — Load meetings and notes: Open the Data tab and click Load Sample Data. Expected: Meetings, Notes and Action Items sheets.
- Step 2 — Group notes by meeting: Read Meetings and group Notes by Meeting ID. Click Check Step. Expected: 4 meetings · notes for M-101 (5), M-102 (4).
- Step 3 — Classify and sort: Write classifyNote() and sortActions(). Click Check Step. Expected: M-101: 2 discussion, 1 decision, 2 actions, with Book the demo room first.
- Step 4 — Build the minutes: Write buildMinutes_() and addSection_(). Click Check Step. Expected: Two minutes documents with lists and an action table.
- Step 5 — Record status and track actions: Write Status and Minutes URL and append the action items. Click Check Step (it runs twice). Expected: Four action items under the earlier one; the second run adds nothing.

### Code explanation — Code tab, about 4 min

- Card 1 Classify a note (Code.gs lines 74–82): People type notes quickly. Accepting a column or a prefix lets both styles work and keeps the text clean.
- Card 2 Group notes by meeting (Code.gs lines 86–98): One pass over Notes gives every meeting its notes, instead of searching the sheet once per meeting.
- Card 3 Undated actions last (Code.gs lines 102–105): The most urgent action should be the first row people see.
- Card 4 Build the document in code (Code.gs lines 110–134): Minutes always have the same shape, so a template adds nothing; code guarantees the structure.
- Card 5 A section with a fallback (Code.gs lines 138–144): An empty heading looks like a mistake; a sentence makes it clear nothing was decided.
- Card 6 Append to the tracker (Code.gs lines 61–63): The tracker keeps history from earlier meetings; new items must never overwrite them.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, two minutes documents are created in My Drive: Weekly Product Sync (two discussion bullets, one numbered decision, two actions sorted by due date) and Budget Review (an action without an owner shows Unassigned and No date). Four action items are appended below the earlier Kickoff item in Action Items. Hiring Plan has no notes, so it is skipped.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 10 local tests should pass.
- Weekly Product Sync minutes have the exact expected text — Sections, sorting and prefixes removed.
- Budget Review: Unassigned and No date, listed last — Defaults and the comparator.
- Document structure: title, headings and list types — Built in code, element by element.
- Action items are appended below existing rows — getLastRow() + 1.

### Debugging — Debug tab, about 2 min

- Open Budget Review has no minutes. Scenario: Eve typed the Budget Review notes. The run says Budget Review was skipped because it has no notes, but the notes are right there.
- Click Run the Broken Application. Actual: Ran without an error, but Meetings!E3 says "Skipped: no notes".
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use a dropdown (data validation from Meetings!A:A) for the Meeting ID column in Notes.

### Independent extension — Overview tab, about 1 min

- Weekly action digest document: Create one "Action digest - <week>" document listing every Open action item grouped by owner, with overdue items marked.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs and Setup.gs (and Tests.gs).
4. Save the project.
5. Run setupMinutes and complete the authorization (Sheets and Docs).
6. Show the Notes sheet.
7. Run generateMinutes.
8. Open a minutes document from the Minutes URL column.
9. Point out the numbered decisions and the action table.
10. Return to Action Items and show the appended rows.

## Publication resources

**Video title:** Google Apps Script Tutorial — Generate Meeting Minutes and Track Action Items from Google Sheets

**Alternative title:** Automated Meeting Minutes in Google Docs with Apps Script

**Thumbnail concept:** A minutes document with a shaded action table next to an action tracker sheet, text "Notes in, minutes out".

**YouTube description:**

```text
Turn structured meeting notes in a sheet into formatted Google Docs minutes: classify each note as discussion, decision or action, build bulleted and numbered sections and an action-item table sorted by due date, and append every new action item to a tracking sheet.

In this lesson you will:
• Classify notes by column or prefix
• Build a document in code
• Sort actions with missing dates
• Append to a tracker safely

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/15-meeting-minutes-generator/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/02-document-automation/project-015-meeting-minutes-generator

Chapters (add timestamps after recording):
00:00 Minutes by hand
00:00 Meetings and notes
00:00 Classifying notes
00:00 Grouping by meeting
00:00 Sorting actions
00:00 Building the document
00:00 The action table
00:00 Appending to the tracker
00:00 Debug a lost action
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Meeting Minutes Generator. After each meeting someone rewrites rough notes into minutes, copies action items into a tracker by hand and forgets who owns what. In about 8 minutes you will classify notes by column or prefix and append to a tracker safely. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/15-meeting-minutes-generator/ #GoogleAppsScript #Automation
```

