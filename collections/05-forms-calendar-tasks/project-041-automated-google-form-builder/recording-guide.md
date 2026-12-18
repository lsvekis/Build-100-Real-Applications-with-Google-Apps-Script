# Project 41 — Recording guide

## Quick demonstration (8 minutes)

**Opening hook.** In this lesson we'll build a Google Form from a spreadsheet with Apps Script: every question checked first, then built in seconds, exactly once.

**Learning objectives**

- Describe a form as a table
- Check every row
- Build with FormApp
- Build once

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 41
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.
- Expected result verified: With the sample data the Questions sheet holds a section and six questions for a customer feedback survey. Check questions explains every row in Form Preview. Build the form creates the survey with a multiple-choice, checkbox, dropdown and 1–5 scale question, writes its Form ID and links back to Form Settings, and running it again only says the form already exists.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Forms built by hand drift apart. Expected: The preview paragraph.
2. **The question table** — Show: Questions. Click: Run tab → Questions. Explain: One row per question. Expected: 7 rows.
3. **Types from words** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: A lookup object. Expected: normalizeType highlighted.
4. **Check every row** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Problems are collected. Expected: checkAll highlighted.
5. **Preview** — Show: Run tab. Click: Function menu → Check the questions → Run. Highlight: card 1. Explain: OK on every row. Expected: Form Preview.
6. **Build** — Show: Run tab. Click: Function menu → Build the form → Run. Highlight: card 5. Explain: Seven items, ID written back. Expected: The Forms tab.
7. **A 0–10 scale** — Show: Experiment 3. Click: Experiments → A 0–10 scale. Highlight: card 3. Explain: The table is the form. Expected: New bounds.
8. **Debug** — Show: Investigation 3. Click: Debugging → Two identical forms. Highlight: card 5. Explain: Read the same cell you write. Expected: The investigation.
9. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the form builder. Explain: Quiz scoring. Expected: The prompt with your code.

**Closing takeaway.** We've built a form factory. Next, we'll process the responses that come back: validate them and turn them into structured results.

**Optional extension.** Show the larger dataset: choices on separate lines and a 0–10 scale.

## Complete project lesson (20 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a Google Form from a spreadsheet with Apps Script: every question checked first, then built in seconds, exactly once.
- Problem: Building a long survey by clicking in the Forms editor is slow, easy to get wrong, and impossible to review. Two people end up with two slightly different copies of the same form.
- Who uses it: Trainers, HR and operations teams, teachers and anyone who builds the same kind of form again and again.

### Architecture — Learn tab, about 2 min

- Click the Settings and questions stage: One object per row, blank rows skipped.
- Click the Item types stage: A lookup object.
- Click the Check every row stage: Explained in Form Preview.
- Click the Build once stage: The ID stops a second form.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Questions sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms.
- Data: Run setupFormBuilder() once: it creates Form Settings and Questions with a three-question practice survey. Replace them with your own questions when you are ready.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the questions: Open Form Settings and Questions. Expected: Which question has a scale?
- Step 2 — Item types and choices: Write normalizeType() and parseChoices(). Click Check Step (it runs previewForm). Expected: SECTION_HEADER, TEXT, MULTIPLE_CHOICE … with their choices.
- Step 3 — Check every row: Write checkAll(). Click Check Step: it runs the preview on the invalid data. Expected: Six problems, one per row, and one OK.
- Step 4 — Build the form: Write addQuestion_() and buildForm(). Click Check Step. Expected: A form with seven items; Form ID written back.
- Step 5 — Run it again: Click Check Step: it builds twice. Expected: Still one form.

### Code explanation — Code tab, about 4 min

- Card 1 Every row is checked (Code.gs lines 109–130): People fix a sheet faster when they see every problem in one place.
- Card 2 Words become item types (Code.gs lines 135–136): People type "multiple choice", "Multiple Choice" or "Multiple  choice"; all should work.
- Card 3 Scales Forms allows (Code.gs lines 145–150): Checking the limits first gives a clear message instead of an error halfway through building.
- Card 4 One method per item type (Code.gs lines 159–171): The switch is the only place that knows about FormApp item classes.
- Card 5 Built exactly once (Code.gs lines 50–63): The ID in the sheet is the memory that stops a second, slightly different copy.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Questions sheet holds a section and six questions for a customer feedback survey. Check questions explains every row in Form Preview. Build the form creates the survey with a multiple-choice, checkbox, dropdown and 1–5 scale question, writes its Form ID and links back to Form Settings, and running it again only says the form already exists.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The preview explains every question — Read-only preview.
- The form matches the table — Every row becomes an item.
- Building twice makes one form — Idempotent.
- Invalid questions stop the build — Nothing half-built.

### Debugging — Debug tab, about 2 min

- Open The builder refuses to start. Scenario: Someone trimmed the choices of the first multiple-choice question, and Build the form now stops with an error.
- Click Run the Broken Application. Actual: Error: Fix 1 question(s) first: row 4: Needs at least 2 choices
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Run Check questions after every edit to the table.

### Independent extension — Overview tab, about 1 min

- Quiz mode: Add a Correct Answer and Points column. When Form Settings says Quiz: Yes, the form is built as a quiz and multiple-choice questions get their correct answer and points.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupFormBuilder and complete the authorization.
5. Run previewForm and read Form Preview.
6. Run buildForm and open the Edit URL.
7. Run buildForm again: no second form.
8. Delete the practice form.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Google Form from a Spreadsheet

**Alternative title:** Create Google Forms Automatically from Google Sheets with Apps Script

**Thumbnail concept:** A spreadsheet of questions with an arrow to a finished Google Form, text "Table in, form out".

**YouTube description:**

```text
A form factory in a spreadsheet: each row of a Questions sheet becomes a Google Forms question, with its type, choices, scale, help text and required flag. Every row is checked and explained first; the form is built only when all of them pass, and its ID is written back so it is built exactly once.

In this lesson you will:
• Describe a form as a table
• Check every row
• Build with FormApp
• Build once

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/41-automated-google-form-builder/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/05-forms-calendar-tasks/project-041-automated-google-form-builder

Chapters (add timestamps after recording):
00:00 Forms by hand
00:00 The question table
00:00 Types from words
00:00 Check every row
00:00 Scales and limits
00:00 Build with FormApp
00:00 Build once
00:00 Debug the duplicate form
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Automated Google Form Builder. Building a long survey by clicking in the Forms editor is slow, easy to get wrong, and impossible to review. In about 8 minutes you will describe a form as a table and build once. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/41-automated-google-form-builder/ #GoogleAppsScript #Automation
```

