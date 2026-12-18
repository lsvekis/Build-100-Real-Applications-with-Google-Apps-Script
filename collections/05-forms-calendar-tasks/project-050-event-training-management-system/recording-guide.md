# Project 50 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this lesson we'll build a complete event and training system with Apps Script: sign-ups from a form, sessions in Calendar, folders and briefs in Drive and Docs, confirmation drafts in Gmail and an audit log.

**Learning objectives**

- Import sign-ups and give seats
- Keep the calendar in step
- Build session packs from a template
- Prepare confirmations and audit every step

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 50
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.; See, edit, share and permanently delete all the calendars you can access using Google Calendar (https://www.googleapis.com/auth/calendar). CalendarApp needs this scope; the application only reads events, creates approved events and never deletes events or sends invitations.; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to fill in copied templates.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- Expected result verified: With the sample data the form has nine responses, two already imported. Running everything imports seven sign-ups (Keiko, Maya and Dev get seats, Priya finds Sheets Basics full, Ana's second sign-up is a duplicate, Omar picked a session that is only proposed and Luis typed (at) in his email). The calendar gets a new Sheets Basics event, Apps Script Intro moves from Room C to Room B and Calendar Tips is renamed [Cancelled]. Training Packs gains a folder and two session briefs listing the participants, Gmail has four drafts, and the Audit Log has five new rows.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Five places, one programme. Expected: The preview paragraph.
2. **The data** — Show: Data tab. Click: Data tab → Sessions. Explain: Five sessions. Expected: The sheet.
3. **Seats** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: In sign-up order. Expected: seatFor highlighted.
4. **Import** — Show: Run tab. Click: Function menu → 1. Import sign-ups → Run. Highlight: card 1. Explain: Seven new rows. Expected: Registrations.
5. **Calendar** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Create, update, cancel. Expected: eventAction highlighted.
6. **Briefs** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Template and list. Expected: fillBrief highlighted.
7. **Run everything** — Show: Run tab. Click: Function menu → Run everything → Run. Highlight: card 5. Explain: Four steps, five audit rows. Expected: The Audit Log.
8. **A bigger room** — Show: Experiment 5. Click: Experiments → A bigger room. Highlight: card 1. Explain: One setting, every service. Expected: Priya confirmed.
9. **Debug** — Show: Investigation 2. Click: Debugging → Empty briefs. Highlight: card 3. Explain: Join on IDs. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the training system. Explain: Waiting lists and refreshes. Expected: The prompt with your code.

**Closing takeaway.** We've finished Collection 5 with a complete event and training system. Next, Collection 6 moves into user interfaces and web apps.

**Optional extension.** Show the larger dataset: a lower-case status and an answer without a session ID.

## Complete project lesson (30 minutes)

### The problem — Overview tab, about 3 min

- In this lesson we'll build a complete event and training system with Apps Script: sign-ups from a form, sessions in Calendar, folders and briefs in Drive and Docs, confirmation drafts in Gmail and an audit log.
- Problem: A training programme lives in five places: a sign-up form, a spreadsheet, a calendar, a shared folder and someone's inbox. Each new sign-up means copying a row, checking seats, updating the calendar, editing the attendee list and writing an email, and one missed step leaves someone without a seat or a session without a room.
- Who uses it: Training coordinators, HR and learning teams, event organizers, community groups and anyone who runs sessions people sign up for.

### Architecture — Learn tab, about 3 min

- Click the Import sign-ups stage: New responses only, oldest first.
- Click the Schedule sessions stage: Create, update, cancel.
- Click the Session packs stage: Built once, reused folders.
- Click the Confirmations stage: Never sent.
- Click the Audit and trigger stage: What happened, when.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Registrations sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms, Google Calendar, Gmail drafts, Google Drive and Google Docs.
- Data: Run setupTrainingSystem() once: it creates a practice form, a Training Packs (practice) folder, a brief template and the four sheets with one practice session next week.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the system: Open the Data tab: System Settings, Sessions, Registrations, then the Forms, Calendar and Drive tabs. Expected: Which sessions are approved?
- Step 2 — Give seats: Write seatFor(). Click Check Step: it runs importRegistrations. Expected: Three Confirmed, Priya Full and three explained refusals.
- Step 3 — Schedule the sessions: Write eventAction(). Click Check Step: it runs scheduleSessions. Expected: One created, one updated, one marked cancelled.
- Step 4 — Build the session packs: Write fillBrief(). Click Check Step: it imports sign-ups, then builds the packs. Expected: Two briefs; Sheets Basics lists three participants.
- Step 5 — Prepare the drafts: Write messageFor(). Click Check Step: it runs everything. Expected: Four drafts, remembered in the Draft column.
- Step 6 — Run it twice: Click Check Step: it runs runEventSystem twice. Expected: Still 4 drafts, 4 events and 2 briefs.

### Code explanation — Code tab, about 6 min

- Card 1 A seat for each sign-up (Code.gs lines 72–80): Seats go fairly, in the order people signed up, and every refusal has a reason people understand.
- Card 2 Create, update or cancel (Code.gs lines 130–136): The calendar follows the sheet without duplicates and without deleting anything.
- Card 3 Fill in the brief (Code.gs lines 165–179): Trainers get a ready document in the session folder without copying anything by hand.
- Card 4 The right message (Code.gs lines 201–212): People hear back once, with the details they need.
- Card 5 Run on every sign-up (Triggers.gs lines 6–14): Each step is safe to repeat, so running everything after each sign-up keeps every service up to date.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data the form has nine responses, two already imported. Running everything imports seven sign-ups (Keiko, Maya and Dev get seats, Priya finds Sheets Basics full, Ana's second sign-up is a duplicate, Omar picked a session that is only proposed and Luis typed (at) in his email). The calendar gets a new Sheets Basics event, Apps Script Intro moves from Room C to Room B and Calendar Tips is renamed [Cancelled]. Training Packs gains a folder and two session briefs listing the participants, Gmail has four drafts, and the Audit Log has five new rows.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 9 local tests should pass.
- Sign-ups are imported with the right statuses — In order, with reasons.
- Sessions are scheduled without invitations — Create, update, cancel.
- Folders and briefs are built — Template copied, folder reused.
- Everything: drafts and the audit log — Four drafts, five audit rows.

### Debugging — Debug tab, about 4 min

- Open Nobody can sign up for Sheets Basics. Scenario: Someone retyped S-201's Session ID as S201. Now every new sign-up for Sheets Basics says Unknown session.
- Click Run the Broken Application. Actual: Ran without an error, but Keiko, Maya, Priya and Ana are all Unknown session.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Protect the Session ID column, or build the form choices from the Sessions sheet as in Project 41.

### Independent extension — Overview tab, about 2 min

- Refresh briefs after late sign-ups: Add refreshBriefs(): for each session with a Brief URL, rewrite the participant list and the Seats line in the existing document instead of creating a new one.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs, Tests.gs and Triggers.gs.
4. Run setupTrainingSystem.
5. Sign up on the practice form.
6. Run runEventSystem.
7. Check Calendar, Drive, Docs, Gmail Drafts and the Audit Log.
8. Remove the practice resources and trigger.

## Publication resources

**Video title:** Google Apps Script Tutorial — Complete Event and Training Management System

**Alternative title:** Run Sign-ups, Calendar, Folders, Briefs and Confirmations with Apps Script

**Thumbnail concept:** A sign-up form, a calendar, a folder with a brief and a draft email joined by arrows to one sheet, text "One sheet runs the programme".

**YouTube description:**

```text
The capstone of Collection 5: one spreadsheet runs a training programme from sign-up to session day. It imports sign-ups from a Google Form and gives seats in the order people signed up, schedules approved sessions in Google Calendar, builds a Drive folder and a Google Docs brief for each session from a template, prepares confirmation and "session full" drafts in Gmail, and writes every step to an audit log. An optional form-submit trigger runs the whole workflow. Nothing is sent, shared or deleted, and no invitations go out.

In this lesson you will:
• Import sign-ups and give seats
• Keep the calendar in step
• Build session packs from a template
• Prepare confirmations and audit every step

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/50-event-training-management-system/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/05-forms-calendar-tasks/project-050-event-training-management-system

Chapters (add timestamps after recording):
00:00 Five places, one programme
00:00 Importing sign-ups
00:00 Giving seats
00:00 Scheduling sessions
00:00 Session folders and briefs
00:00 Confirmation drafts
00:00 The audit log
00:00 The form-submit trigger
00:00 Debug the empty briefs
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Complete Event and Training Management System. A training programme lives in five places: a sign-up form, a spreadsheet, a calendar, a shared folder and someone's inbox. In about 12 minutes you will import sign-ups and give seats and prepare confirmations and audit every step. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/50-event-training-management-system/ #GoogleAppsScript #Automation
```

