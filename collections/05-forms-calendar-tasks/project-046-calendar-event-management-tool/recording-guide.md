# Project 46 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll manage Google Calendar events from a sheet with Apps Script: preview every change, apply only approved rows, and never delete or send an invitation by accident.

**Learning objectives**

- Plan each row
- Detect conflicts
- Create and update approved events
- Cancel safely

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 46
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, share and permanently delete all the calendars you can access using Google Calendar (https://www.googleapis.com/auth/calendar). CalendarApp needs this scope; the application only reads events, creates approved events and never deletes events or sends invitations.
- Expected result verified: With the sample data the Event Requests sheet has six rows. Two were created before: the onboarding session now ends 30 minutes later, and the product launch prep is marked Cancelled. Preview shows two events to create, one update, one cancellation, a conflict between the team retro and the client review, and a vendor demo that ends before it starts. Apply updates the onboarding, creates the clinic with two guests (no invitations), skips the unapproved budget follow-up, and renames the launch prep to [Cancelled] Product launch prep.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Calendars out of step. Expected: The preview paragraph.
2. **The calendar** — Show: Calendar tab. Click: Run tab → Calendar. Explain: Nine events, two linked. Expected: The simulated calendar.
3. **Rows to specs** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Validation. Expected: toSpec highlighted.
4. **Plan** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Read-only decisions. Expected: planRow highlighted.
5. **Preview** — Show: Run tab. Click: Function menu → Preview changes → Run. Highlight: card 2. Explain: Status for every row. Expected: Event Requests.
6. **Apply** — Show: Run tab. Click: Function menu → Apply approved rows → Run. Highlight: card 4. Explain: Created, updated, cancelled. Expected: The Calendar tab.
7. **Approve the follow-up** — Show: Experiment 2. Click: Experiments → Approve the follow-up. Highlight: card 4. Explain: Approval is the gate. Expected: Two created.
8. **Only what changed** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: getTime(). Expected: differences highlighted.
9. **Debug** — Show: Investigation 3. Click: Debugging → Guests got invitations. Highlight: card 4. Explain: sendInvites. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the event manager. Explain: Relinking by tag. Expected: The prompt with your code.

**Closing takeaway.** We've built an event manager with approval. Next, we'll create and summarise Google Tasks from a sheet.

**Optional extension.** Show the larger dataset: guests with spaces and capitals, and a bad guest address.

## Complete project lesson (24 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll manage Google Calendar events from a sheet with Apps Script: preview every change, apply only approved rows, and never delete or send an invitation by accident.
- Problem: Team events are typed into the calendar by hand from emails and spreadsheets. Times drift out of step, double bookings go unnoticed, nobody knows which calendar event belongs to which request, and cancelling means deleting something that cannot be brought back.
- Who uses it: Office managers, training coordinators, team leads and anyone who runs a shared schedule from a sheet.

### Architecture — Learn tab, about 2 min

- Click the Rows to specs stage: Validated first.
- Click the Plan each row stage: Read-only.
- Click the What changed stage: Only changed fields.
- Click the Apply approved stage: Approved rows only; no invitations.
- Click the Status in the sheet stage: The sheet remembers.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Event Requests sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Calendar.
- Data: Run setupEventSheets() once: it creates Event Settings and Event Requests with one practice row for tomorrow. Leave Calendar ID blank for your main calendar, or use a test calendar's ID.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the requests: Open Event Requests and the Calendar tab. Expected: Which request clashes with the calendar?
- Step 2 — Rows to specs: Write toSpec(). Click Check Step: it runs previewEvents. Expected: Ready to create, a conflict and an error.
- Step 3 — What changed: Write differences(). Click Check Step. Expected: The onboarding row is Ready to update: end time.
- Step 4 — Apply approved rows: Write applyApprovedEvents(). Click Check Step. Expected: One created, one updated, one marked cancelled.
- Step 5 — Apply again: Click Check Step: it applies twice. Expected: Nothing new; still nine plus one events.

### Code explanation — Code tab, about 5 min

- Card 1 A row becomes an event spec (Code.gs lines 97–107): Bad rows are explained in the sheet instead of creating broken events.
- Card 2 Plan the row before doing anything (Code.gs lines 73–93): Preview and apply share the same decision, so what you preview is what you get.
- Card 3 Only what changed (Code.gs lines 111–119): The Status tells you exactly what apply will change; unchanged events are left alone.
- Card 4 Create with a tag, no invitations (Code.gs lines 54–56): Two links, one in each direction: the row knows its event and the event knows its row.
- Card 5 Write the result back (Code.gs lines 66–68): The sheet is the audit trail: you can see what happened to every request.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Event Requests sheet has six rows. Two were created before: the onboarding session now ends 30 minutes later, and the product launch prep is marked Cancelled. Preview shows two events to create, one update, one cancellation, a conflict between the team retro and the client review, and a vendor demo that ends before it starts. Apply updates the onboarding, creates the clinic with two guests (no invitations), skips the unapproved budget follow-up, and renames the launch prep to [Cancelled] Product launch prep.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The preview is right and changes nothing — Read-only preview.
- Apply creates, updates and marks cancelled — Approved rows only.
- No invitations, nothing deleted, repeat runs are safe — Safe to run again.
- A wrong Calendar ID stops the run — Fail fast.

### Debugging — Debug tab, about 3 min

- Open An event that exists is ready to create. Scenario: Someone cleared the Calendar Event ID column while tidying the sheet. Now the preview says Ready to create for the onboarding session, which is already in the calendar.
- Click Run the Broken Application. Actual: Ran without an error, but the onboarding row says Ready to create; applying would put a second Onboarding: Week 1 in the calendar.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Protect the Calendar Event ID column, or extend planRow() to search for the tag when the ID is empty.

### Independent extension — Overview tab, about 1 min

- Find a lost event by its tag: When Calendar Event ID is empty, search the row's date for an event whose sheetEventId tag equals the row's Event ID, and relink it instead of creating a duplicate.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet (ideally with a test calendar).
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupEventSheets and previewEvents.
5. Type Yes in Approved and run applyApprovedEvents.
6. Change the End time, preview and apply again.
7. Type Cancelled and apply.
8. Delete the practice event in Calendar.

## Publication resources

**Video title:** Google Apps Script Tutorial — Manage Google Calendar Events from a Sheet

**Alternative title:** Create and Update Approved Calendar Events with Apps Script

**Thumbnail concept:** A sheet with Ready to create, Conflict and Updated statuses beside a calendar week, text "Preview, approve, apply".

**YouTube description:**

```text
An event manager that keeps Google Calendar in step with a sheet of event requests. Preview checks every row (times, guests, conflicts with other events, what would change) without touching the calendar. Apply then creates or updates only the rows marked Approved, tags each event with its sheet ID, adds guests without sending invitations, and marks cancelled events by renaming them. Nothing is ever deleted.

In this lesson you will:
• Plan each row
• Detect conflicts
• Create and update approved events
• Cancel safely

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/46-calendar-event-management-tool/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/05-forms-calendar-tasks/project-046-calendar-event-management-tool

Chapters (add timestamps after recording):
00:00 Calendars out of step
00:00 Rows to event specs
00:00 Planning each row
00:00 Conflicts
00:00 What changed
00:00 Apply approved rows
00:00 Cancel without deleting
00:00 Debug the invitations
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Google Calendar Event Management Tool. Team events are typed into the calendar by hand from emails and spreadsheets. In about 9 minutes you will plan each row and cancel safely. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/46-calendar-event-management-tool/ #GoogleAppsScript #Automation
```

