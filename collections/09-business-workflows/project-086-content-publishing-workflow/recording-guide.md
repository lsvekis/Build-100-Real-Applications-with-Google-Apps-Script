# Project 86 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll run an editorial workflow from a spreadsheet: people decide, the script follows up once, and every message waits as a draft.

**Learning objectives**

- Stages as a state machine
- Drafts from a template
- A quality gate
- History and drafts

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 86
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to fill in copied templates.
- Expected result verified: With the sample data, one run copies the template for Five ways to cut shipping costs, sends Customer story: Cedar Co for review (a draft to the editor), keeps How we test our software in Drafting because it has only 24 words, sends Office move update back to its author with the reviewer's comments, approves March newsletter and prepares the announcement draft for Holiday opening hours. History gets five rows. A second run changes nothing new.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Lost feedback. Expected: The preview paragraph.
2. **The content** — Show: Content. Click: Run tab → Content. Highlight: card 2. Explain: One row per item. Expected: The sheet.
3. **Advance** — Show: Run tab. Click: Function menu → Advance items → Run. Highlight: card 1. Explain: Five moves. Expected: History.
4. **The state machine** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: One handler per stage. Expected: advance_ highlighted.
5. **Template copies** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Reused when left behind. Expected: fromAccepted_ highlighted.
6. **Drafts** — Show: Gmail tab. Click: Run tab → Gmail. Highlight: card 5. Explain: Three drafts, nothing sent. Expected: Drafts.
7. **Debug** — Show: Investigation 3. Click: Debugging → Back to review in a minute. Highlight: card 5. Explain: Reset Ready. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the publishing workflow. Explain: An approval note. Expected: The prompt with your code.

**Closing takeaway.** People decide, the script follows up once, and History remembers.

**Optional extension.** Show the larger dataset: a missing title, a deleted document, an unknown stage and an unclear decision.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll run an editorial workflow from a spreadsheet: people decide, the script follows up once, and every message waits as a draft.
- Problem: Content teams track articles in a spreadsheet, but documents are created by hand with the wrong template, drafts reach reviewers half-written, feedback gets lost in chat, and nobody remembers to announce what was published.
- Who uses it: Marketing, communications and documentation teams; anyone who reviews content before it goes out.

### Architecture — Learn tab, about 3 min

- Click the One run at a time stage: Two editors cannot advance at once.
- Click the One step per stage stage: A handler per stage.
- Click the Draft from template stage: Reuses a copy left behind.
- Click the Quality gate stage: Words and TODO notes.
- Click the Decisions and messages stage: People send.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Content sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Gmail drafts, Google Drive and Google Docs.
- Data: Run setupPublishing(): it creates a Content drafts (practice) folder, a template document and the Settings, Content and History sheets with one accepted idea; every address is your own.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the workflow: Open Content, History and the Drive tab. Expected: Which item is Accepted?
- Step 2 — Drafts from the template: Write fromAccepted_(). Click Check Step. Expected: C-202 Drafting with a new document.
- Step 3 — Send for review: Write fromDrafting_(). Click Check Step. Expected: C-203 In review; C-204 too short.
- Step 4 — Decisions and announcements: Write fromReview_() and fromApproved_(). Click Check Step. Expected: Advanced items: 1 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 1 to check, 0 error(s). 3 draft email(s) prepared; nothing was sent or published.

### Code explanation — Code tab, about 6 min

- Card 1 Every item, one step, under a lock (Code.gs lines 30–58): Editors click menus at the same time on deadline day. One run at a time, one step per item, means no double documents and no skipped stages.
- Card 2 A small state machine (Code.gs lines 70–79): When every stage has one handler, the workflow is readable and cannot skip a step.
- Card 3 A draft from the template, once (Code.gs lines 83–95): Retries must not create a second document that authors then edit by mistake.
- Card 4 A quality gate before review (Code.gs lines 117–120): Reviewers' time is the scarce resource; half-written drafts should not reach them.
- Card 5 Decisions become drafts, never sends (Code.gs lines 125–139): The reviewer's words reach the author, and the workflow cannot loop on its own.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, one run copies the template for Five ways to cut shipping costs, sends Customer story: Cedar Co for review (a draft to the editor), keeps How we test our software in Drafting because it has only 24 words, sends Office move update back to its author with the reviewer's comments, approves March newsletter and prepares the announcement draft for Holiday opening hours. History gets five rows. A second run changes nothing new.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Items advance — Five moves, one check.
- Drafts for review, changes and announcement — Never sent.
- The new draft document — Copied and filled.
- A second run moves nothing — Each step waits for a person.

### Debugging — Debug tab, about 3 min

- Open Accepted ideas stay stuck. Scenario: Ben's idea was accepted on Friday, but Advance items writes an error on it and nothing appears in Content drafts.
- Click Run the Broken Application. Actual: Advanced items: 0 doc(s) created, 1 sent for review, 1 back to drafting, 1 approved, 1 published; 1 to check, 1 error(s). 3 draft email(s) prepared; nothing was sent or published.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep templates in a folder that is not tidied, and check IDs in Settings.

### Independent extension — Overview tab, about 1 min

- A weekly editorial digest: Every Monday, prepare one Gmail draft to the editor listing items waiting for review, items approved but not published, and everything published last week from History.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Setup.gs and Tests.gs and paste the manifest.
4. Run setupPublishing, then Advance items.
5. Open the practice folder and Gmail Drafts.

## Publication resources

**Video title:** Google Apps Script Content Publishing Workflow — Stages, Docs Templates, Review Drafts and an Audit History in Sheets

**Alternative title:** Build an Editorial Workflow With Apps Script: From Idea to Published

**Thumbnail concept:** Stage chips Idea → Drafting → In review → Published over a Content sheet and a Docs page; text "People decide, scripts follow up".

**YouTube description:**

```text
An editorial workflow in Google Sheets. Each content item moves through Idea, Accepted, Drafting, In review, Approved and Published. People make every decision: an editor accepts an idea, the author marks a draft ready, a reviewer approves or asks for changes, and someone publishes and pastes the URL. The script does the work that follows each decision exactly once: it copies a template into a draft document, checks a draft before review, prepares review, change and announcement emails as Gmail drafts, and records every move in a History sheet. Nothing is sent and nothing is published by the script.

In this lesson you will:
• Stages as a state machine
• Drafts from a template
• A quality gate
• History and drafts

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/86-content-publishing-workflow/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/09-business-workflows/project-086-content-publishing-workflow

Chapters (add timestamps after recording):
00:00 Lost feedback
00:00 Stages
00:00 One step per decision
00:00 Drafts from a template
00:00 Reuse after a stop
00:00 Quality gate
00:00 Decisions as drafts
00:00 Debug a review loop
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Content Publishing Workflow. Content teams track articles in a spreadsheet, but documents are created by hand with the wrong template, drafts reach reviewers half-written, feedback gets lost in chat, and nobody remembers to announce what was published.. In about 10 minutes you will stages as a state machine and history and drafts. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/86-content-publishing-workflow/ #GoogleAppsScript #Automation
```

