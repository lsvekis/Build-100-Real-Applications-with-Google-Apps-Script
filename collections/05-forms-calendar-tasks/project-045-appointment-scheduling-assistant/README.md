# Project 45 — Appointment Scheduling Assistant

A scheduling assistant that reads your Google Calendar and proposes up to three appointment times for each request: inside working hours, on the slot grid, with a buffer around every meeting, on different days and never overlapping a time already offered to someone else. The proposals are written into the request row for you to offer. Nothing is booked.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Forms, Calendar and Tasks (Collection 5), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/45-appointment-scheduling-assistant/

## Application overview

**Problem.** Finding a time for a client means scrolling through the calendar, forgetting the break between meetings, and sometimes offering the same slot to two people. Typing three options into every email takes longer than the meeting.

**Who uses it.** Consultants, advisers, recruiters, teachers with office hours and anyone who offers appointments.

**Value.** Every request gets fair, non-overlapping options in seconds, and you stay in control: the calendar is only read until you decide to book.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Read busy times from Google Calendar with CalendarApp.getEvents().
- Calculate free times inside working hours with a buffer around every event.
- Generate appointment options on a slot grid that respect length, preference and day limits.
- Avoid offering the same time twice by reserving earlier proposals.
- Validate requests and explain problems in the sheet instead of failing.
- Propose without booking: read-only calendar access and a calendar left unchanged.

## Required services

- CalendarApp
- SpreadsheetApp
- Utilities
- Session

## Files

- `solution/Code.gs` — Busy times, free times and options
- `solution/Tests.gs` — Unit tests for free times and options
- `setup/Setup.gs` — Optional: creates the two sheets with a practice request
- `solution/appsscript.json` — Manifest: time zone, V8 and read-only calendar scope
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Calendar.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Calendar.
2. Prepare the data: Run setupScheduling() once: it creates Scheduling Settings and Appointment Requests with one practice request. Leave Calendar ID blank for your main calendar.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **proposeAppointments (or Appointments → Propose times after reloading); listFreeTimes to see what the script sees.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first. Events are created without invitations; guests are only notified if you later choose to in Google Calendar.
9. Verify: New requests get Proposed with up to three dates, No times available or Check request; your calendar has no new events.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, share and permanently delete all the calendars you can access using Google Calendar (https://www.googleapis.com/auth/calendar). CalendarApp needs this scope; the application only reads events, creates approved events and never deletes events or sends invitations.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Scheduling Settings**

```csv
Setting,Value
Calendar ID,learner@example.com
Day Start,09:00
Day End,17:00
Slot Minutes,30
Buffer Minutes,15
Days Ahead,5
Working Days,"Mon, Tue, Wed, Thu, Fri"
```

**Appointment Requests**

```csv
Request ID,Name,Email,Minutes,Earliest,Latest,Preferred,Status,Option 1,Option 2,Option 3,Notes
R-101,Keiko Sato,keiko@sato.example,30,2026-03-17,2026-03-20,Any,Proposed,2026-03-17 10:30:00,2026-03-19 16:30:00,,
R-102,Dana Kim,dana.kim@example.com,45,2026-03-17,2026-03-20,Any,,,,,
R-103,Luis Ortega,luis.ortega@example.org,60,2026-03-17,2026-03-20,Morning,,,,,
R-104,Priya Nair,priya.nair@example.com,90,2026-03-19,2026-03-20,Afternoon,,,,,
R-105,Omar Haddad,omar@cedar.example,30,2026-03-18,2026-03-18,Any,,,,,
R-106,Ivan Petrov,ivan@example.com,300,2026-03-17,2026-03-20,Any,,,,,
```

## Expected output

**Status, options and notes after proposeAppointments** (`proposeAppointments()` on the sample data)

```csv
Request ID,Name,Email,Minutes,Earliest,Latest,Preferred,Status,Option 1,Option 2,Option 3,Notes
R-101,Keiko Sato,keiko@sato.example,30,2026-03-17,2026-03-20,Any,Proposed,2026-03-17 10:30:00,2026-03-19 16:30:00,,
R-102,Dana Kim,dana.kim@example.com,45,2026-03-17,2026-03-20,Any,Proposed,2026-03-17 11:30:00,2026-03-19 12:00:00,2026-03-20 09:00:00,
R-103,Luis Ortega,luis.ortega@example.org,60,2026-03-17,2026-03-20,Morning,Proposed,2026-03-20 10:00:00,,,Only 1 option(s) found.
R-104,Priya Nair,priya.nair@example.com,90,2026-03-19,2026-03-20,Afternoon,Proposed,2026-03-19 13:00:00,,,Only 1 option(s) found.
R-105,Omar Haddad,omar@cedar.example,30,2026-03-18,2026-03-18,Any,No times available,,,,No free 30-minute time from Wed 18 Mar to Wed 18 Mar.
R-106,Ivan Petrov,ivan@example.com,300,2026-03-17,2026-03-20,Any,Check request,,,,Minutes must be a whole number from 15 to 240.
```

Execution log:

```
Proposed times for 3 request(s), 1 with no free time, 1 to check. Nothing was booked.
```

**Execution log** (`proposeAppointments()` on the sample data)

Execution log:

```
Proposed times for 3 request(s), 1 with no free time, 1 to check. Nothing was booked.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Every request gets the right result — locally verified in the academy simulator
- The calendar is never changed — locally verified in the academy simulator
- Free times are right — locally verified in the academy simulator
- Impossible working hours stop the run — locally verified in the academy simulator
- Running twice proposes nothing new — locally verified in the academy simulator
- Larger data: spaces, capitals, reversed dates — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Google Calendar: propose times for yourself — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Rows with a Status are skipped and their options are reserved, so a second run proposes nothing new and never offers a time twice.
- **data is missing:** Impossible settings stop the run; invalid emails, lengths and dates mark the row Check request with a reason; no free time marks it No times available.
- **a service fails:** Each row is written as it is handled; if Calendar fails, nothing is written, and rows already written keep their options for the next run.
- **permissions:** The current spreadsheet and read-only access to Google Calendar.
- **resources created or modified:** Writes Appointment Requests (Status, options, notes) and Free Times. Never creates, changes or deletes events; never sends invitations.
- **recovery:** Clear a row's Status and options to propose again; delete Free Times at any time.

## Exercises

See `exercises/README.md`: Read the proposals; Two options per request; How busy is the week?; Test the buffer; Name the busy event.

## AI prompts

See `prompts/README.md`: Plan appointment scheduling assistant for your data; Explain the appointment scheduling assistant code; Grow the scheduling assistant; Debug the appointment scheduling assistant; Refactor the appointment scheduling assistant for production.

## Troubleshooting

- **Calendar not found** — The Calendar ID is wrong or the calendar is not shared with you; leave it blank for your default calendar.
- **Every request says No times available** — Check Working Days (comma-separated day names), Day Start/End and Days Ahead; run listFreeTimes.
- **Script function not found: proposeAppointments** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Clear Status, Option 1–3 and Notes of the rows you want proposed again.

## Extension idea

**Draft the offer email.** Add prepareOfferDrafts(): for each Proposed row without a draft, create a Gmail draft to the requester listing the options as text, and write the draft ID into a new Offer Draft column.

- Never send.
- One draft per row, even when run again.
- Format times with Utilities.formatDate in the script's time zone.

## Official documentation

- [Calendar.getEvents()](https://developers.google.com/apps-script/reference/calendar/calendar#getEvents(Date,Date))
- [CalendarEvent class](https://developers.google.com/apps-script/reference/calendar/calendar-event)
- [CalendarApp.getCalendarById()](https://developers.google.com/apps-script/reference/calendar/calendar-app#getCalendarById(String))
- [Authorization scopes](https://developers.google.com/apps-script/concepts/scopes)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
