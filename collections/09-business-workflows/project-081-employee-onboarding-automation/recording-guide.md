# Project 81 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll onboard new employees from a sheet: folder, welcome pack, tasks and a welcome email draft, only for approved hires, and safe to run again after a failure.

**Learning objectives**

- Approval first
- Resumable steps
- Task keys
- Drafts and audit

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 81
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Create, edit, organize and delete all your tasks (https://www.googleapis.com/auth/tasks), for the Google Tasks advanced service. The application never deletes tasks.; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to fill in copied templates.
- Expected result verified: With the sample data, Ana Silva is approved and gets a folder, a welcome pack, four tasks and a welcome draft. Ben is waiting for approval and Keiko's email has a typo, so both are only marked. Luis was onboarded last week and is skipped. Maya's last run stopped at the tasks step: this run keeps her folder and document, adds only the three tasks she is missing and creates her draft. Nothing is sent.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: The same hour of work for every hire. Expected: The preview paragraph.
2. **The employees** — Show: Employees. Click: Run tab → Employees. Highlight: card 1. Explain: Approved, waiting, a typo, complete, stopped. Expected: The sheet.
3. **Onboard** — Show: Run tab. Click: Function menu → Onboard approved employees → Run. Highlight: card 2. Explain: Ana is created; Maya resumes. Expected: Statuses and IDs.
4. **Resumable steps** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Each result is written at once. Expected: onboardOne_ highlighted.
5. **Task keys** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: 3 new of 4 for Maya. Expected: addTasks_ highlighted.
6. **A failure** — Show: Experiment 4. Click: Experiments → A wrong task list. Highlight: card 4. Explain: Stopped at tasks, steps kept. Expected: The status.
7. **Debug** — Show: Investigation 2. Click: Debugging → Two laptop tasks for Maya. Highlight: card 3. Explain: The missing key check. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the onboarding workflow. Explain: More steps, same pattern. Expected: The prompt with your code.

**Closing takeaway.** Approval decides, each step remembers what it did, and a failure is a pause, not a mess.

**Optional extension.** Show the larger dataset: a hire without a manager and two rows with data problems.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll onboard new employees from a sheet: folder, welcome pack, tasks and a welcome email draft, only for approved hires, and safe to run again after a failure.
- Problem: Every new hire needs the same folder, welcome pack, checklist and welcome email. Done by hand it takes an hour and something is always forgotten; done by a careless script, a failure halfway leaves half-created folders and duplicate tasks.
- Who uses it: HR coordinators, office managers and team leads who onboard new people regularly.

### Architecture — Learn tab, about 3 min

- Click the Check the row stage: Approval and data first.
- Click the Folder and document stage: Each result is written at once.
- Click the Fill the welcome pack stage: {{placeholders}} from the row.
- Click the Add missing tasks stage: A key per task prevents duplicates.
- Click the Welcome draft and status stage: Never sent.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Employees sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Tasks, Gmail drafts, Google Drive and Google Docs.
- Data: Add the Google Tasks API service, then run setupOnboarding(): it creates a practice folder, a welcome template, a practice task list and the four sheets with one practice employee using your own address. Make the Approved column checkboxes (Insert → Checkbox).

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the data: Open Settings, Employees and Checklist. Expected: Who is approved?
- Step 2 — Check the rows: Write checkEmployee_(). Click Check Step. Expected: Checked: 2 ready, 1 waiting for approval, 1 to fix. Nothing was created.
- Step 3 — Run the steps: Write onboardOne_(). Click Check Step. Expected: Ana has a folder, a welcome pack and a draft.
- Step 4 — Add tasks once: Write addTasks_(). Click Check Step. Expected: Four tasks for Ana, three more for Maya.

### Code explanation — Code tab, about 6 min

- Card 1 Check before creating anything (Code.gs lines 78–82): Every resource created for a bad row has to be found and cleaned up later. Checking first is cheaper than undoing.
- Card 2 Steps that remember what they did (Code.gs lines 87–105): When a later step fails, the sheet already says which steps are finished, so the next run continues from there instead of creating a second folder.
- Card 3 A key in every task (Code.gs lines 131–137): A task created just before a failure would otherwise be created again on the next run. The key makes the step safe to repeat.
- Card 4 A draft, then Complete — or a clear stop (Code.gs lines 113–124): The status tells a person exactly what happened and what to do: fix the cause and run again.
- Card 5 Fill the welcome pack (Code.gs lines 151–157): The template stays editable by HR without touching code.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, Ana Silva is approved and gets a folder, a welcome pack, four tasks and a welcome draft. Ben is waiting for approval and Keiko's email has a typo, so both are only marked. Luis was onboarded last week and is skipped. Maya's last run stopped at the tasks step: this run keeps her folder and document, adds only the three tasks she is missing and creates her draft. Nothing is sent.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sample is onboarded — Two complete, two only marked, one skipped.
- A second run creates nothing — Complete rows are skipped.
- Checking creates nothing — A preview; a Stopped status is kept.
- A missing task list stops at tasks and keeps earlier steps — No draft before tasks succeed.

### Debugging — Debug tab, about 3 min

- Open Stuck at tasks. Scenario: Ana and Maya both show Stopped at tasks this morning, although their folders and welcome packs exist.
- Click Run the Broken Application. Actual: Stopped at tasks: API call to tasks.tasks.list failed with error: Not Found (task list list-old). Fix it and run again; finished steps are kept.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Check settings at the start of a run, or keep the list ID in a dropdown.

### Independent extension — Overview tab, about 1 min

- Offboarding: Add an Offboarding sheet: when a leaving date is approved, create a handover document in the employee's folder, offboarding tasks and a farewell email draft to the team, with the same resumable steps.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add the Google Tasks API service.
4. Add Code.gs, Setup.gs and Tests.gs and paste the manifest.
5. Run setupOnboarding, tick Approved for E-1, then onboardApproved.
6. Open the folder, Google Tasks and Gmail Drafts.

## Publication resources

**Video title:** Google Apps Script Employee Onboarding Automation — Folders, Welcome Docs, Google Tasks and Gmail Drafts From a Sheet

**Alternative title:** Automate Employee Onboarding With Apps Script: Approval, Resumable Steps and an Audit Log

**Thumbnail concept:** An Employees sheet with arrows to a Drive folder, a welcome doc, a task list and a Gmail draft; text "Approved → onboarded, once".

**YouTube description:**

```text
The first professional workflow: approved rows in an Employees sheet become a personal Drive folder, a welcome pack copied from a template, onboarding tasks in Google Tasks with due dates counted from the start date, and a welcome email draft. Each step writes its result to its own column before the next one starts, so a run that stops halfway resumes where it stopped and never creates anything twice. Rows that are not approved or have bad data are marked, not touched, and every step is recorded in an Audit Log.

In this lesson you will:
• Approval first
• Resumable steps
• Task keys
• Drafts and audit

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/81-employee-onboarding-automation/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/09-business-workflows/project-081-employee-onboarding-automation

Chapters (add timestamps after recording):
00:00 Onboarding by hand
00:00 The sheets
00:00 Check before creating
00:00 Resumable steps
00:00 Task keys
00:00 Welcome draft
00:00 A failure and a rerun
00:00 Debug duplicate tasks
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Employee Onboarding Automation System. Every new hire needs the same folder, welcome pack, checklist and welcome email. In about 10 minutes you will approval first and drafts and audit. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/81-employee-onboarding-automation/ #GoogleAppsScript #Automation
```

