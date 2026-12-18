# Project 95 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this capstone lesson we'll build a lesson studio: Gemini drafts outlines, examples and quizzes, code checks them, and a reviewer decides what reaches learners.

**Learning objectives**

- Requests checked first
- A schema sized to the request
- Checks a schema cannot make
- Approve once, revise with a note

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 95
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; See, edit, create and delete your Drive files (drive), to create, move and rename draft Docs; nothing is shared or deleted.; See and edit your Docs (documents), to write the drafts.; See your email address (userinfo.email) for the Approved by column.
- Expected result verified: With the sample data, Generate drafts writes a draft Doc for L-1 (30 minutes, three objectives, three quiz questions). L-2's draft adds up to 25 minutes instead of 20, so it is marked for checking and no Doc is made. L-3 asks for 120 minutes and is never sent. Apply reviews records L-4 in the Library, removes the not-approved banner and DRAFT from its name, and sends L-5 back; the next Generate drafts writes L-5 version 2 using the reviewer's note.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Hours per lesson, risky AI drafts. Expected: The preview paragraph.
2. **The requests** — Show: Requests. Click: Run tab → Requests. Highlight: card 1. Explain: Topic, minutes, objectives. Expected: The sheet.
3. **Generate** — Show: Run generateDrafts. Click: Run → generateDrafts. Highlight: card 2. Explain: One draft, two to check. Expected: Drafts: 1 ready for review, 2 to check, 0 waiting, 0 failed (1407 tokens). Nothing reaches learners until a reviewer approves.
4. **The checks** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Minutes, coverage, duplicates, links. Expected: lessonProblems_ highlighted.
5. **The draft** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: DRAFT name and banner. Expected: writeDraft_ highlighted.
6. **Review** — Show: Run applyReviews. Click: Run → applyReviews. Highlight: card 5. Explain: Library once, revise with a note. Expected: Reviews: 1 approved, 1 sent back, 0 to check (Revise needs a reviewer note). Nothing was shared or published.
7. **Debug** — Show: Investigation 3. Click: Debugging → L-4 is in the Library twice. Highlight: card 5. Explain: Read the record first. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the studio. Explain: Reading levels and quiz forms. Expected: The prompt with your code.

**Closing takeaway.** AI writes the first draft, code checks what it can, and a person decides what learners see.

**Optional extension.** Show the larger dataset: a review run that stopped halfway does not add the lesson twice.

## Complete project lesson (32 minutes)

### The problem — Overview tab, about 3 min

- In this capstone lesson we'll build a lesson studio: Gemini drafts outlines, examples and quizzes, code checks them, and a reviewer decides what reaches learners.
- Problem: Writing a short lesson with examples and a quiz takes hours. AI can draft one in seconds, but drafts can be too long, skip objectives, repeat answers or point at links that do not exist, and nothing should reach learners before a person has checked it.
- Who uses it: Trainers, learning designers and team leads who write short internal lessons.

### Architecture — Learn tab, about 3 min

- Click the Check the request stage: Nothing is sent for a bad request.
- Click the Ask for a lesson stage: Schema sized to the objectives.
- Click the Check the lesson stage: Totals, coverage, duplicates, links.
- Click the Write the draft stage: Marked as not approved.
- Click the Review stage: Each version recorded once.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Requests sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupStudio() for Requests (with one practice request), Library and Audit Log. Create a folder for drafts and save its ID as LESSON_FOLDER_ID in Script Properties.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the requests: Open Requests and the Drive tab. Expected: Which request can never be met?
- Step 2 — Write the draft Doc: Write writeDraft_(). Click Check Step. Expected: DRAFT L-1 v1 appears with the banner.
- Step 3 — Check the lesson: Write lessonProblems_(). Click Check Step. Expected: L-2 is marked: 25 minutes, not 20.
- Step 4 — Apply reviews: Write applyReviews(). Click Check Step, then run it twice. Expected: L-4 in the Library once; L-5 sent back.

### Code explanation — Code tab, about 6 min

- Card 1 Check the request first (Code.gs lines 83–92): A request that cannot be met costs money and produces a draft nobody can use. Checking first means L-3 is never sent.
- Card 2 Ask for a lesson (Code.gs lines 62–79): Every outcome is visible in the sheet, and nothing half-checked is written.
- Card 3 What the schema cannot check (Code.gs lines 116–128): A schema checks shapes, not sums or coverage. Links invented by a model may not exist, so resources are titles a person looks up.
- Card 4 A draft that says it is a draft (Code.gs lines 133–148): Anyone who opens the Doc sees at once that it has not been reviewed, and versions never overwrite each other.
- Card 5 Approve once, revise with a note (Code.gs lines 172–210): The Library only holds reviewed lessons, each once, even if a run stopped halfway; a Revise without a note would only produce the same draft again.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data, Generate drafts writes a draft Doc for L-1 (30 minutes, three objectives, three quiz questions). L-2's draft adds up to 25 minutes instead of 20, so it is marked for checking and no Doc is made. L-3 asks for 120 minutes and is never sent. Apply reviews records L-4 in the Library, removes the not-approved banner and DRAFT from its name, and sends L-5 back; the next Generate drafts writes L-5 version 2 using the reviewer's note.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 10 local tests should pass.
- A request that fits becomes a draft Doc — One Doc, in the drafts folder.
- A request that cannot be met is never sent — Checked first.
- A sent-back lesson is drafted again with the note — Version 2 follows the note.
- Reviews are applied once — Approved rows are not reviewed again.

### Debugging — Debug tab, about 4 min

- Open L-1 needs checking. Scenario: This morning L-1 came back as Check instead of Ready for review.
- Click Run the Broken Application. Actual: Check: objective 3 has no quiz question; links are not accepted; resources are titles to look up
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the checks strict and show the reason in the status.

### Independent extension — Overview tab, about 2 min

- A quiz form from an approved lesson: Add makeQuizForm(id): for an Approved lesson, create a Google Form with the quiz questions as multiple-choice items, store the form ID in a new Library column, and never publish or share it.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupStudio, create the drafts folder, add LESSON_FOLDER_ID.
6. Generate, review and apply.

## Publication resources

**Video title:** Google Apps Script + Gemini Capstone — An AI Lesson Studio With Code Checks and Human Review

**Alternative title:** Draft Lessons, Examples and Quizzes With Gemini in Google Sheets, Checked in Code and Approved by a Reviewer

**Thumbnail concept:** A draft lesson Doc with a red not-approved banner beside a Requests sheet, text "AI drafts, people approve".

**YouTube description:**

```text
A lesson studio in Google Sheets. Each Requests row asks for a lesson: topic, audience, minutes and two to five objectives. Gemini drafts an outline, worked examples, a quiz and resources to look up; code checks that the minutes add up, that every objective is quizzed, that no question repeats a choice and that no links were invented, then writes a draft Doc marked as not approved. A reviewer writes Approve or Revise with a note: approved lessons go to the Library once, and sent-back lessons are drafted again with the note.

In this lesson you will:
• Requests checked first
• A schema sized to the request
• Checks a schema cannot make
• Approve once, revise with a note

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/95-ai-learning-content-generator/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/10-professional-capstones/project-095-ai-learning-content-generator

Chapters (add timestamps after recording):
00:00 Lessons take hours
00:00 Check the request
00:00 Ask for a lesson
00:00 What the schema cannot check
00:00 A draft that says it is a draft
00:00 Approve or revise
00:00 Debug a duplicate
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: AI-Assisted Learning Content Generator. Writing a short lesson with examples and a quiz takes hours. In about 12 minutes you will requests checked first and approve once, revise with a note. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/95-ai-learning-content-generator/ #GoogleAppsScript #Automation
```

