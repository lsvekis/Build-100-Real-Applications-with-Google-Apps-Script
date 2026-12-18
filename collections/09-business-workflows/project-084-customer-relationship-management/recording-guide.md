# Project 84 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll turn a contact sheet into a CRM: Gmail history logged once, follow-ups in Google Tasks that never get lost, and a pipeline at a glance.

**Learning objectives**

- Email log by message ID
- Follow-up state
- One task per contact
- Pipeline

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 84
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Create, edit, organize and delete all your tasks (https://www.googleapis.com/auth/tasks), for the Google Tasks advanced service. The application never deletes tasks.
- Expected result verified: With the sample data, logging emails adds four new messages (two were already logged) and updates three Last Contact dates; Luis's January email is outside the 30-day search. Scheduling follow-ups creates tasks for Ana and Ben (due today), notices that Farah's task was completed on 12 March and creates her next one for 19 March, leaves George's open task alone, only schedules Keiko for 30 March and closes Luis (Won). The pipeline shows two follow-ups due.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Forgotten follow-ups. Expected: The preview paragraph.
2. **The contacts** — Show: Contacts. Click: Run tab → Contacts. Highlight: card 3. Explain: Stages and dates. Expected: The sheet.
3. **Log emails** — Show: Run tab. Click: Function menu → Log emails → Run. Highlight: card 2. Explain: Four new messages. Expected: Interactions.
4. **The search** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Both directions. Expected: messagesWith_ highlighted.
5. **Follow-ups** — Show: Run tab. Click: Function menu → Schedule follow-ups → Run. Highlight: card 3. Explain: Created, rescheduled, kept. Expected: Tasks tab.
6. **Pipeline** — Show: Run tab. Click: Function menu → Pipeline summary → Run. Highlight: card 5. Explain: Per stage. Expected: Pipeline sheet.
7. **Debug** — Show: Investigation 2. Click: Debugging → A log that keeps growing. Highlight: card 2. Explain: The missing key check. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the CRM. Explain: A weekly draft. Expected: The prompt with your code.

**Closing takeaway.** Logged once, followed up once, and visible to the whole team.

**Optional extension.** Show the larger dataset: an email typo, a lost contact and a new contact with no history.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll turn a contact sheet into a CRM: Gmail history logged once, follow-ups in Google Tasks that never get lost, and a pipeline at a glance.
- Problem: Small teams keep contacts in a spreadsheet, but the sheet never knows when someone last wrote, and follow-ups live in people's heads. Deals go quiet because nobody remembered to call back.
- Who uses it: Small businesses, freelancers and sales or partnership teams.

### Architecture — Learn tab, about 3 min

- Click the Search Gmail per contact stage: Both directions, 30 days.
- Click the Log new messages once stage: Keyed by message ID.
- Click the Follow-up state stage: Closed, open task, completed, scheduled.
- Click the One task when near stage: Within the horizon only.
- Click the Pipeline summary stage: Per stage, due follow-ups.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Contacts sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Tasks.
- Data: Add the Google Tasks API service, then run setupCrm(): it creates a practice task list and the Settings, Contacts and Interactions sheets with one practice contact using your own address.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the CRM: Open Contacts, Interactions and the Gmail tab. Expected: Which contact is Won?
- Step 2 — Log emails: Write messagesWith_(). Click Check Step. Expected: Logged 4 new email(s) for 3 contact(s). Gmail was only read.
- Step 3 — Schedule follow-ups: Write followUp_(). Click Check Step. Expected: Follow-ups: 3 task(s) created, 1 completed and rescheduled, 1 date(s) set, 0 error(s). Nothing was sent.
- Step 4 — Summarize the pipeline: Write pipelineSummary(). Click Check Step. Expected: Pipeline: Lead 2 · Qualified 1 · Proposal 2 · Won 1 · Lost 0; 2 follow-up(s) due today or overdue.

### Code explanation — Code tab, about 6 min

- Card 1 Both directions in one search (Code.gs lines 64–71): A contact history without your own replies would make every contact look ignored.
- Card 2 An append-only log keyed by message ID (Code.gs lines 47–54): Running the log every hour must not repeat history; the message ID is the natural key.
- Card 3 The follow-up state (Code.gs lines 103–114): The task in Google Tasks is where people work; the sheet follows what happened there.
- Card 4 One task, only when it is near (Code.gs lines 117–118): A task list full of reminders for next month is ignored; one task per contact, when it matters, is acted on.
- Card 5 The pipeline at a glance (Code.gs lines 124–131): A weekly sales meeting starts with this table.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, logging emails adds four new messages (two were already logged) and updates three Last Contact dates; Luis's January email is outside the 30-day search. Scheduling follow-ups creates tasks for Ana and Ben (due today), notices that Farah's task was completed on 12 March and creates her next one for 19 March, leaves George's open task alone, only schedules Keiko for 30 March and closes Luis (Won). The pipeline shows two follow-ups due.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Emails are logged — Gmail is only read.
- A second log adds nothing — Keyed by message ID.
- Follow-ups are scheduled — Three created, one rescheduled.
- A second scheduling run creates nothing — One open task per contact.

### Debugging — Debug tab, about 3 min

- Open Every follow-up failed. Scenario: Schedule follow-ups shows Error on four contacts this morning.
- Click Run the Broken Application. Actual: Follow-ups: 0 task(s) created, 0 completed and rescheduled, 1 date(s) set, 4 error(s). Nothing was sent.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Check settings at the start of a run.

### Independent extension — Overview tab, about 1 min

- A weekly pipeline email draft: Every Monday, prepare one Gmail draft to the team with the pipeline table, the follow-ups due this week and the stale contacts.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add the Google Tasks API service.
4. Add Code.gs, Setup.gs and Tests.gs and paste the manifest.
5. Run setupCrm, then the three menu items.
6. Open Google Tasks.

## Publication resources

**Video title:** Google Apps Script CRM — Log Gmail History, Schedule Follow-ups in Google Tasks and Track a Sales Pipeline in Sheets

**Alternative title:** Build a Spreadsheet CRM With Apps Script: Gmail Log, Google Tasks Follow-ups and a Pipeline

**Thumbnail concept:** A Contacts sheet with stages, a Gmail envelope and a Google Tasks check mark; text "Never forget a follow-up".

**YouTube description:**

```text
A small but complete CRM in Google Sheets. Contacts move through Lead, Qualified, Proposal, Won and Lost. Emails with each contact are found in Gmail and logged once in an Interactions sheet by message ID, so Last Contact stays current without copying anything twice. Open contacts get a follow-up date and, when it is near, exactly one follow-up task in Google Tasks; completing that task schedules the next follow-up. A pipeline summary counts contacts by stage and follow-ups due. Gmail is only read.

In this lesson you will:
• Email log by message ID
• Follow-up state
• One task per contact
• Pipeline

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/84-customer-relationship-management/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/09-business-workflows/project-084-customer-relationship-management

Chapters (add timestamps after recording):
00:00 Forgotten follow-ups
00:00 Contacts and stages
00:00 Search both directions
00:00 Log once by message ID
00:00 Follow-up state
00:00 One task per contact
00:00 Pipeline summary
00:00 Debug a growing log
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Customer Relationship Management System. Small teams keep contacts in a spreadsheet, but the sheet never knows when someone last wrote, and follow-ups live in people's heads. In about 10 minutes you will email log by message ID and pipeline. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/84-customer-relationship-management/ #GoogleAppsScript #Automation
```

