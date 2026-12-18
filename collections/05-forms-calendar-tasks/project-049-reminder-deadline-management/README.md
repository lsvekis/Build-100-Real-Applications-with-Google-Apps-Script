# Project 49 — Reminder and Deadline Management Application

A deadline manager for a shared sheet: it finds overdue and upcoming deadlines, prepares one Gmail reminder draft per owner (at most once a day), and keeps an all-day Google Calendar marker for every open deadline, created once, moved when the due date changes and marked [Done] when the work is finished. A daily trigger can run both steps every morning. Nothing is sent and nothing is deleted.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Forms, Calendar and Tasks (Collection 5), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/49-reminder-deadline-management/

## Application overview

**Problem.** Deadlines live in a spreadsheet that nobody opens until it is too late. Reminders are typed by hand, people get the same nudge twice or not at all, and the calendar shows none of the dates the team actually works to.

**Who uses it.** Team leads, office managers, finance and HR teams, and anyone who owns a list of due dates.

**Value.** Every owner gets one clear reminder of what is late and what is coming, and every deadline shows up in the calendar where people already look.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Calculate whole days between dates in the script's time zone.
- Group deadlines by owner and prepare one reminder draft each.
- Remember what was reminded today so repeated runs do not nag twice.
- Create all-day calendar markers with tags and move them when dates change.
- Mark finished work in the calendar without deleting anything.
- Schedule the whole run every morning with a time-driven trigger.

## Required services

- SpreadsheetApp
- GmailApp
- CalendarApp
- Utilities
- ScriptApp (optional trigger)

## Files

- `solution/Code.gs` — Reminders and calendar markers
- `solution/Tests.gs` — Unit tests for days, messages and markers
- `solution/Triggers.gs` — Optional: runs dailyDeadlineRun every morning (real Apps Script only)
- `setup/Setup.gs` — Optional: creates the sheets with two practice deadlines
- `solution/appsscript.json` — Manifest: time zone, V8 and the scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Calendar and Gmail drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Calendar and Gmail drafts.
2. Prepare the data: Run setupDeadlines() once: it creates Deadline Settings and Deadlines with two practice deadlines owned by you.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), Triggers.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **prepareReminders and markDeadlinesInCalendar (or the Deadlines menu after reloading). Run installDailyDeadlineTrigger once to do both every morning.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first. Events are created without invitations; guests are only notified if you later choose to in Google Calendar. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: Gmail Drafts has one reminder to you; Calendar shows an all-day Due: marker; the sheet shows Last Reminder and Calendar Event ID.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, share and permanently delete all the calendars you can access using Google Calendar (https://www.googleapis.com/auth/calendar). CalendarApp needs this scope; the application only reads events, creates approved events and never deletes events or sends invitations.
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Deadline Settings**

```csv
Setting,Value
Reminder Days,7
Calendar ID,learner@example.com
```

**Deadlines**

```csv
Deadline ID,Item,Owner,Due,Status,Calendar Event ID,Last Reminder,Notes
D-101,Submit expense report,dana.kim@example.com,2026-03-13,Open,,,
D-102,Renew software licence,sam.rivera@example.com,2026-03-18,Open,,,
D-103,Quarterly tax filing,sam.rivera@example.com,2026-03-31,Open,,,
D-104,Book venue,keiko@sato.example,2026-03-20,Open,ev-d104@virtual.calendar,,
D-105,Send newsletter,dana.kim@example.com,2026-03-17,Done,ev-d105@virtual.calendar,,
D-106,Order supplies,keiko(at)sato.example,2026-03-19,Open,,,
D-107,Update website,dana.kim@example.com,2026-03-16,Open,,,
D-108,Prepare slides,keiko@sato.example,,Open,,,
```

## Expected output

**Dana's reminder draft** (`prepareReminders()` on the sample data)

Execution log:

```
Prepared 3 reminder draft(s) for 4 deadline(s): 1 overdue, 3 due within 7 days. Nothing was sent.
```

**Execution log of markDeadlinesInCalendar** (`markDeadlinesInCalendar()` on the sample data)

Execution log:

```
Calendar markers: 3 created, 1 moved, 1 marked done, 0 unchanged. Nothing was deleted and no invitations were sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Reminder drafts are right — locally verified in the academy simulator
- Rows remember the reminder and explain problems — locally verified in the academy simulator
- Running twice prepares nothing new — locally verified in the academy simulator
- Reminder Days of 0 stops the run — locally verified in the academy simulator
- Calendar markers are right — locally verified in the academy simulator
- Larger data: messy owners and lower-case done — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Gmail and Calendar: your own deadlines — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Last Reminder stops a second draft on the same day, and stored event IDs with tags mean markers are moved or left alone, never duplicated.
- **data is missing:** Rows without an ID or item, with a bad owner email or no due date are explained in Notes and skipped; a wrong Calendar ID or Reminder Days stops the run.
- **a service fails:** Each owner's rows are stamped right after their draft, and each marker's ID right after it is created, so a failure part-way leaves a consistent sheet for the next run.
- **permissions:** The current spreadsheet, Gmail (drafts), Google Calendar (create and edit events) and script.scriptapp for the optional trigger.
- **resources created or modified:** Writes Last Reminder, Notes and Calendar Event ID; creates Gmail drafts and all-day events; renames and moves its own markers. Never sends, never deletes, never invites.
- **recovery:** Clear Last Reminder to remind again today; clear a Calendar Event ID to create a new marker; remove [Done] from a marker title by hand if needed.

## Exercises

See `exercises/README.md`: Read the run; Another marker label; Deadlines by week; Test the day count; Red for urgent.

## AI prompts

See `prompts/README.md`: Plan deadline reminder manager for your data; Explain the deadline reminder manager code; Grow the deadline manager; Debug the deadline reminder manager; Refactor the deadline reminder manager for production.

## Troubleshooting

- **Calendar not found** — The Calendar ID in Deadline Settings is wrong; leave it blank for your default calendar.
- **A finished deadline is still reminded** — Status must say Done exactly.
- **Script function not found: prepareReminders** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the practice drafts and markers, remove the trigger with removeDailyDeadlineTrigger, and clear Last Reminder and Calendar Event ID.

## Extension idea

**A weekly summary for the manager.** Add a Manager setting and draftWeeklyDigest(): on Mondays, a draft to the manager listing every overdue deadline and its owner, prepared once per week.

- Never send.
- Once per ISO week, remembered in Script Properties.
- Reuse checkRow() and daysBetween().

## Official documentation

- [Calendar.createAllDayEvent()](https://developers.google.com/apps-script/reference/calendar/calendar#createAllDayEvent(String,Date))
- [CalendarEvent.setAllDayDate()](https://developers.google.com/apps-script/reference/calendar/calendar-event#setAllDayDate(Date))
- [GmailApp.createDraft()](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))
- [Time-driven triggers](https://developers.google.com/apps-script/guides/triggers/installable#time-driven_triggers)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
