# Project 46 — Google Calendar Event Management Tool

An event manager that keeps Google Calendar in step with a sheet of event requests. Preview checks every row (times, guests, conflicts with other events, what would change) without touching the calendar. Apply then creates or updates only the rows marked Approved, tags each event with its sheet ID, adds guests without sending invitations, and marks cancelled events by renaming them. Nothing is ever deleted.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Forms, Calendar and Tasks (Collection 5), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/46-calendar-event-management-tool/

## Application overview

**Problem.** Team events are typed into the calendar by hand from emails and spreadsheets. Times drift out of step, double bookings go unnoticed, nobody knows which calendar event belongs to which request, and cancelling means deleting something that cannot be brought back.

**Who uses it.** Office managers, training coordinators, team leads and anyone who runs a shared schedule from a sheet.

**Value.** The sheet becomes the single place to plan events; the calendar follows it only after a person approves, and every change is visible in the Status column first.

Difficulty: Intermediate · Learning time: 65 min · Video: 9 min quick / 24 min complete

## Learning objectives

- Create calendar events from sheet rows with CalendarApp.createEvent() and its options.
- Link each event to its row with an event tag and the stored event ID.
- Detect conflicts with Calendar.getEvents() before creating or moving an event.
- Compare an existing event with its row and update only the fields that changed.
- Separate preview from apply, and apply only rows a person approved.
- Cancel without deleting, and add guests without sending invitations.

## Required services

- CalendarApp
- SpreadsheetApp

## Files

- `solution/Code.gs` — Plans, preview, apply
- `solution/Tests.gs` — Unit tests with a fake calendar
- `setup/Setup.gs` — Optional: creates the sheets with a practice row
- `solution/appsscript.json` — Manifest: time zone, V8 and the calendar scope
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Calendar.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Calendar.
2. Prepare the data: Run setupEventSheets() once: it creates Event Settings and Event Requests with one practice row for tomorrow. Leave Calendar ID blank for your main calendar, or use a test calendar's ID.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **previewEvents first; then type Yes in Approved and run applyApprovedEvents (or use the Events menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first. Events are created without invitations; guests are only notified if you later choose to in Google Calendar.
9. Verify: Status shows what happened to each row; approved events appear in Calendar with no invitations sent.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, share and permanently delete all the calendars you can access using Google Calendar (https://www.googleapis.com/auth/calendar). CalendarApp needs this scope; the application only reads events, creates approved events and never deletes events or sends invitations.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Event Settings**

```csv
Setting,Value
Calendar ID,learner@example.com
```

**Event Requests**

```csv
Event ID,Title,Date,Start,End,Location,Description,Guests,Approved,Status,Calendar Event ID,Last Synced
E-101,Onboarding: Week 1,2026-03-17,15:00,16:30,Room 2,Welcome session for new starters.,,Yes,Created,ev-e101@virtual.calendar,2026-03-12 10:00:00
E-102,Apps Script clinic,2026-03-19,12:00,13:00,Room 1,Bring your questions.,"ana.silva@example.com, ben@lakeside.example",Yes,,,
E-103,Team retro,2026-03-17,13:30,14:00,Room 3,,,Yes,,,
E-104,Budget follow-up,2026-03-20,10:00,10:30,Room 1,,,,,,
E-105,Vendor demo,2026-03-20,11:00,10:00,Room 2,,,Yes,,,
E-106,Product launch prep,2026-03-19,16:00,17:00,Room 1,,,Cancelled,Created,ev-e106@virtual.calendar,2026-03-12 10:05:00
```

## Expected output

**Status after previewEvents** (`previewEvents()` on the sample data)

```csv
Event ID,Title,Date,Start,End,Location,Description,Guests,Approved,Status,Calendar Event ID,Last Synced
E-101,Onboarding: Week 1,2026-03-17,15:00,16:30,Room 2,Welcome session for new starters.,,Yes,Ready to update: end time,ev-e101@virtual.calendar,2026-03-12 10:00:00
E-102,Apps Script clinic,2026-03-19,12:00,13:00,Room 1,Bring your questions.,"ana.silva@example.com, ben@lakeside.example",Yes,Ready to create,,
E-103,Team retro,2026-03-17,13:30,14:00,Room 3,,,Yes,Conflict with Client review,,
E-104,Budget follow-up,2026-03-20,10:00,10:30,Room 1,,,,Ready to create,,
E-105,Vendor demo,2026-03-20,11:00,10:00,Room 2,,,Yes,Error: End is not after Start,,
E-106,Product launch prep,2026-03-19,16:00,17:00,Room 1,,,Cancelled,Ready to mark cancelled,ev-e106@virtual.calendar,2026-03-12 10:05:00
```

Execution log:

```
Preview: 2 to create, 1 to update, 1 to mark cancelled, 1 conflict(s), 1 error(s), 0 unchanged. Nothing was changed in Calendar.
```

**Execution log of applyApprovedEvents** (`applyApprovedEvents()` on the sample data)

Execution log:

```
Applied: 1 created, 1 updated, 1 marked cancelled, 3 skipped. No invitations were sent and nothing was deleted.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The preview is right and changes nothing — locally verified in the academy simulator
- Apply creates, updates and marks cancelled — locally verified in the academy simulator
- No invitations, nothing deleted, repeat runs are safe — locally verified in the academy simulator
- A wrong Calendar ID stops the run — locally verified in the academy simulator
- Unapproved and conflicting rows are skipped — locally verified in the academy simulator
- Larger data: messy guests and a bad guest — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Google Calendar: one practice event — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Created events store their ID in the row and carry a tag with the row's Event ID, so a second apply finds them and reports Unchanged.
- **data is missing:** Rows with a missing title, a bad date or time, an end before the start or a bad guest get an Error status; a stored ID whose event is gone is reported, not recreated.
- **a service fails:** Each row is written right after its change, so if Calendar fails part-way the rows already applied keep their IDs and the next run continues.
- **permissions:** The current spreadsheet and Google Calendar (create and edit events).
- **resources created or modified:** Creates, updates and renames events in one calendar; adds guests without invitations. Never deletes events and never sends email.
- **recovery:** Fix the row and apply again; remove [Cancelled] from a title to reinstate an event; delete practice events yourself in Calendar.

## Exercises

See `exercises/README.md`: Read the plan; A different cancellation label; List the sheet's events; Test the date comparison; Colour by approval.

## AI prompts

See `prompts/README.md`: Plan calendar event manager for your data; Explain the calendar event manager code; Grow the event manager; Debug the calendar event manager; Refactor the calendar event manager for production.

## Troubleshooting

- **Calendar not found** — The Calendar ID is wrong or you cannot edit that calendar; leave it blank or copy the ID from Calendar settings.
- **Missing in calendar** — The event was deleted in Calendar. Clear the Calendar Event ID cell to create it again.
- **Script function not found: previewEvents** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the practice event in Calendar and clear Status, Calendar Event ID and Last Synced of the practice row.

## Extension idea

**Find a lost event by its tag.** When Calendar Event ID is empty, search the row's date for an event whose sheetEventId tag equals the row's Event ID, and relink it instead of creating a duplicate.

- Search only the row's day.
- Preview says Relink found event.
- Apply writes the found ID and then updates as usual.

## Official documentation

- [Calendar.createEvent() with options](https://developers.google.com/apps-script/reference/calendar/calendar#createEvent(String,Date,Date,Object))
- [CalendarEvent class](https://developers.google.com/apps-script/reference/calendar/calendar-event)
- [CalendarApp.getEventById()](https://developers.google.com/apps-script/reference/calendar/calendar-app#getEventById(String))
- [Calendar.getEvents()](https://developers.google.com/apps-script/reference/calendar/calendar#getEvents(Date,Date))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
