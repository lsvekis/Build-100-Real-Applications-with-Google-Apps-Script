# Project 49 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build a deadline manager with Apps Script: one reminder draft per owner, calendar markers that move with the dates, and a trigger that does it every morning.

**Learning objectives**

- Count calendar days
- Group reminders by owner
- Keep calendar markers in step
- Schedule the daily run

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 49
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, share and permanently delete all the calendars you can access using Google Calendar (https://www.googleapis.com/auth/calendar). CalendarApp needs this scope; the application only reads events, creates approved events and never deletes events or sends invitations.; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- Expected result verified: With the sample data the Deadlines sheet has eight rows. Preparing reminders makes three drafts: Dana's lists one overdue expense report and the website due today, Sam's the licence due in two days and Keiko's the venue due in four. A bad email and a missing due date are explained in Notes. Updating markers creates three all-day events, moves the venue marker from the 19th to the 20th and renames the finished newsletter's marker to [Done] Due: Send newsletter.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Missed deadlines. Expected: The preview paragraph.
2. **The deadlines** — Show: Data tab. Click: Data tab → Deadlines. Explain: Eight rows. Expected: The sheet.
3. **Days until due** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Calendar days. Expected: daysBetween highlighted.
4. **Prepare reminders** — Show: Run tab. Click: Function menu → Prepare reminder drafts → Run. Highlight: card 3. Explain: Three drafts. Expected: The Gmail tab.
5. **Markers** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Create, move, done. Expected: markerAction highlighted.
6. **Update markers** — Show: Run tab. Click: Function menu → Update calendar markers → Run. Highlight: card 4. Explain: Three new, one moved. Expected: The Calendar tab.
7. **An extension** — Show: Experiment 5. Click: Experiments → An extension. Highlight: card 4. Explain: Dates decide. Expected: A new marker.
8. **Every morning** — Show: Card 5. Click: Code tab → card 5. Highlight: card 5. Explain: A clock trigger. Expected: Triggers.gs highlighted.
9. **Debug** — Show: Investigation 2. Click: Debugging → Reminded twice a day. Highlight: card 3. Explain: The sheet remembers. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the deadline manager. Explain: Weekly summaries. Expected: The prompt with your code.

**Closing takeaway.** We've built a deadline manager. Next, we'll combine Forms, Calendar, Drive, Docs and drafts into one complete event and training system.

**Optional extension.** Show the larger dataset: an owner typed with spaces and capitals.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a deadline manager with Apps Script: one reminder draft per owner, calendar markers that move with the dates, and a trigger that does it every morning.
- Problem: Deadlines live in a spreadsheet that nobody opens until it is too late. Reminders are typed by hand, people get the same nudge twice or not at all, and the calendar shows none of the dates the team actually works to.
- Who uses it: Team leads, office managers, finance and HR teams, and anyone who owns a list of due dates.

### Architecture — Learn tab, about 2 min

- Click the Check rows stage: Problems go to Notes.
- Click the Days until due stage: Time of day ignored.
- Click the Reminder per owner stage: Once a day.
- Click the Calendar markers stage: Create, move, done.
- Click the Every morning stage: Optional, real editor.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Deadlines sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Calendar and Gmail drafts.
- Data: Run setupDeadlines() once: it creates Deadline Settings and Deadlines with two practice deadlines owned by you.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the deadlines: Open Deadlines and the Calendar tab. Expected: Which deadline is overdue?
- Step 2 — Days until due: Write daysBetween(). Click Check Step: it runs prepareReminders (messages come next). Expected: Three drafts, the right rows reminded, problems in Notes.
- Step 3 — Write the reminders: Write reminderFor(). Click Check Step. Expected: Dana's draft lists one overdue and one due today.
- Step 4 — Calendar markers: Write markerAction(). Click Check Step: it updates the markers. Expected: Three created, one moved, one marked done.
- Step 5 — The daily run, twice: Click Check Step: it runs dailyDeadlineRun twice. Expected: Still three drafts and six events.

### Code explanation — Code tab, about 4 min

- Card 1 Check each row (Code.gs lines 110–116): Bad rows are explained where people look, and never produce a broken email or event.
- Card 2 Whole days between dates (Code.gs lines 120–122): "Due today" must mean today, not "less than 24 hours from now".
- Card 3 One reminder per owner (Code.gs lines 58–68): One readable message beats five separate nudges.
- Card 4 Create, move or mark done (Code.gs lines 103–106): The calendar follows the sheet without ever creating duplicates or deleting history.
- Card 5 Every morning (Triggers.gs lines 6–12): Reminders only help if they arrive before people start their day.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the Deadlines sheet has eight rows. Preparing reminders makes three drafts: Dana's lists one overdue expense report and the website due today, Sam's the licence due in two days and Keiko's the venue due in four. A bad email and a missing due date are explained in Notes. Updating markers creates three all-day events, moves the venue marker from the 19th to the 20th and renames the finished newsletter's marker to [Done] Due: Send newsletter.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Reminder drafts are right — One per owner.
- Rows remember the reminder and explain problems — Last Reminder and Notes.
- Running twice prepares nothing new — Once a day.
- Reminder Days of 0 stops the run — Fail fast.

### Debugging — Debug tab, about 3 min

- Open Reminded about finished work. Scenario: Sam renewed the licence and typed Completed in Status, but he still gets a reminder for it.
- Click Run the Broken Application. Actual: Ran without an error, but Sam's draft still lists Renew software licence.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Add data validation with Open and Done to the Status column.

### Independent extension — Overview tab, about 1 min

- A weekly summary for the manager: Add a Manager setting and draftWeeklyDigest(): on Mondays, a draft to the manager listing every overdue deadline and its owner, prepared once per week.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs, Tests.gs and Triggers.gs.
4. Run setupDeadlines.
5. Run prepareReminders and markDeadlinesInCalendar.
6. Check Gmail Drafts and Calendar.
7. Change a due date and update markers again.
8. Remove the practice drafts, markers and trigger.

## Publication resources

**Video title:** Google Apps Script Tutorial — Deadline Reminders and Calendar Markers

**Alternative title:** Prepare Deadline Reminders and Calendar Markers with Apps Script

**Thumbnail concept:** A deadline sheet beside a calendar with Due: markers and a reminder draft, text "Never miss a due date".

**YouTube description:**

```text
A deadline manager for a shared sheet: it finds overdue and upcoming deadlines, prepares one Gmail reminder draft per owner (at most once a day), and keeps an all-day Google Calendar marker for every open deadline, created once, moved when the due date changes and marked [Done] when the work is finished. A daily trigger can run both steps every morning. Nothing is sent and nothing is deleted.

In this lesson you will:
• Count calendar days
• Group reminders by owner
• Keep calendar markers in step
• Schedule the daily run

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/49-reminder-deadline-management/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/05-forms-calendar-tasks/project-049-reminder-deadline-management

Chapters (add timestamps after recording):
00:00 Missed deadlines
00:00 Checking rows
00:00 Calendar days
00:00 One reminder per owner
00:00 Remembering reminders
00:00 Calendar markers
00:00 The daily trigger
00:00 Debug the double reminders
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Reminder and Deadline Management Application. Deadlines live in a spreadsheet that nobody opens until it is too late. In about 9 minutes you will count calendar days and schedule the daily run. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/49-reminder-deadline-management/ #GoogleAppsScript #Automation
```

