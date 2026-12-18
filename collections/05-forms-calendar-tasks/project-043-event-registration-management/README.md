# Project 43 — Event Registration Management System

A registration desk for an event with sessions: registrations come in through a Google Form, seats are given in the order people registered, the next people go on a waiting list, and the form closes itself when every place is taken. When you mark someone Cancelled, the first person on the waiting list moves up. Confirmation and waiting-list emails are prepared as Gmail drafts, once each.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Forms, Calendar and Tasks (Collection 5), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/43-event-registration-management/

## Application overview

**Problem.** Registrations arrive faster than anyone can count seats. Sessions get overbooked, people register twice, cancellations are never passed on to the waiting list, and the form stays open long after the event is full.

**Who uses it.** Event organisers, trainers, schools, community groups and HR teams running sessions with limited places.

**Value.** The Participants sheet always shows who has a seat, who is waiting and why anyone was turned away, and every person gets the right email exactly once.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Read Google Form responses with FormApp and find answers by question title.
- Add only new responses to a sheet, keyed by the response ID.
- Allocate limited seats in registration order with a waiting list per session.
- Keep manual decisions (Cancelled) and let the waiting list move up.
- Close a form automatically when every place is taken.
- Prepare confirmation and waiting-list drafts once each, never sending.

## Required services

- FormApp
- GmailApp
- SpreadsheetApp
- Utilities
- ScriptApp (optional trigger)

## Files

- `solution/Code.gs` — Responses, seats, waiting list and drafts
- `solution/Tests.gs` — Unit tests for allocation and drafts
- `solution/Triggers.gs` — Optional: updates registrations after each submission (real Apps Script only)
- `setup/Setup.gs` — Optional: creates the sheets and a practice registration form
- `solution/appsscript.json` — Manifest: time zone, V8 and the scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms and Gmail drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms and Gmail drafts.
2. Prepare the data: Run setupRegistration() once: it creates Registration Settings and Sessions and a practice registration form, and writes the form's ID. Or create your own form with the questions Full name, Email, Session and Dietary needs and paste its ID.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), Triggers.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **syncRegistrations, then prepareRegistrationDrafts (or use the Registration menu after reloading). Run installRegistrationTrigger once to update after every submission.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: Participants lists every registration with a status; Gmail Drafts has the confirmations; the form closes when everything is taken.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Registration Settings**

```csv
Setting,Value
Event Name,Spring Product Workshop
Event Date,2026-03-18
Organizer,Sam Rivera
Close When Full,Yes
Form ID,form-spring-workshop
```

**Sessions**

```csv
Session,Capacity,Waitlist
Morning workshop,3,2
Afternoon workshop,2,1
```

**Participants**

```csv
Response ID,Registered At,Name,Email,Session,Dietary Needs,Status,Waitlist #,Confirmation Draft,Waitlist Draft
resp-0001,2026-03-09 10:00:00,Ana Silva,ana.silva@example.com,Morning workshop,,Confirmed,,Draft r-0011,
resp-0002,2026-03-09 11:20:00,Ben Okafor,ben@lakeside.example,Afternoon workshop,Vegetarian,Confirmed,,Draft r-0012,
resp-0003,2026-03-10 09:15:00,Farah Haddad,farah@cedar.example,Morning workshop,,Cancelled,,Draft r-0013,
resp-0004,2026-03-10 14:00:00,George Li,george.li@example.com,Afternoon workshop,,Confirmed,,Draft r-0014,
```

## Expected output

**Participants after syncRegistrations (Name, Status, Waitlist #)** (`syncRegistrations()` on the sample data)

```csv
Response ID,Registered At,Name,Email,Session,Dietary Needs,Status,Waitlist #,Confirmation Draft,Waitlist Draft
resp-0001,2026-03-09 10:00:00,Ana Silva,ana.silva@example.com,Morning workshop,,Confirmed,,Draft r-0011,
resp-0002,2026-03-09 11:20:00,Ben Okafor,ben@lakeside.example,Afternoon workshop,Vegetarian,Confirmed,,Draft r-0012,
resp-0003,2026-03-10 09:15:00,Farah Haddad,farah@cedar.example,Morning workshop,,Cancelled,,Draft r-0013,
resp-0004,2026-03-10 14:00:00,George Li,george.li@example.com,Afternoon workshop,,Confirmed,,Draft r-0014,
resp-0005,2026-03-11 08:30:00,Keiko Sato,keiko@sato.example,Morning workshop,No nuts,Confirmed,,,
resp-0006,2026-03-11 16:45:00,Luis Ortega,luis.ortega(at)example.org,Afternoon workshop,,Invalid email,,,
resp-0007,2026-03-12 12:00:00,Maya Chen,maya.chen@example.com,Morning workshop,,Confirmed,,,
resp-0008,2026-03-13 09:00:00,Ana Silva,ana.silva@example.com,Morning workshop,,Duplicate,,,
resp-0009,2026-03-14 10:30:00,Priya Nair,priya.nair@example.com,Afternoon workshop,,Waitlisted,1,,
resp-0010,2026-03-15 18:00:00,Omar Haddad,omar@cedar.example,Afternoon workshop,,Full,,,
```

Execution log:

```
6 new registration(s). Morning workshop: 3 of 3 seats, 0 waitlisted. Afternoon workshop: 2 of 2 seats, 1 waitlisted. Registration stays open.
```

**Execution log of syncRegistrations** (`syncRegistrations()` on the sample data)

Execution log:

```
6 new registration(s). Morning workshop: 3 of 3 seats, 0 waitlisted. Afternoon workshop: 2 of 2 seats, 1 waitlisted. Registration stays open.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Statuses follow registration order — locally verified in the academy simulator
- Updating twice adds nothing — locally verified in the academy simulator
- Drafts are prepared once — locally verified in the academy simulator
- A wrong Form ID stops the run — locally verified in the academy simulator
- The form closes when every place is taken — locally verified in the academy simulator
- Larger data: spaces, capitals, an unknown session — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Google Forms and Gmail: register yourself — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Response IDs keep rows unique, statuses are recomputed the same way, and draft IDs in the rows mean a second run prepares nothing new.
- **data is missing:** A wrong Form ID, missing settings or sessions, and invalid capacities stop the run; invalid emails, unknown sessions and duplicates get a status instead of a seat.
- **a service fails:** Participants is written once per update; if Gmail fails part-way, drafts made so far have their IDs in the rows and the next run continues.
- **permissions:** The current spreadsheet, Google Forms (to read responses and close the form) and Gmail to create drafts; script.scriptapp only for the optional trigger.
- **resources created or modified:** Writes Participants; may close the form. Never deletes responses, never sends email.
- **recovery:** Type the right Status (only Cancelled is kept) or clear a draft cell to prepare that draft again; reopen the form in Google Forms if needed.

## Exercises

See `exercises/README.md`: Read the seats; A different date style; Seats left; Test the waiting-list order; Tell people it is full.

## AI prompts

See `prompts/README.md`: Plan event registration manager for your data; Explain the event registration manager code; Grow the registration desk; Debug the event registration manager; Refactor the event registration manager for production.

## Troubleshooting

- **No item with the given ID could be found** — The Form ID in Registration Settings is wrong, or the form belongs to someone who has not shared it with you.
- **Every new row says Unknown session** — A question title or session name in the form differs from REG_CONFIG.questions or the Sessions sheet.
- **Script function not found: syncRegistrations** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the practice drafts, clear the Participants rows below the header, and reopen the form in Google Forms.

## Extension idea

**Reopen after a cancellation.** When the form is closed and a cancellation frees a seat or a waiting-list place, reopen the form and log it; close it again when it fills up.

- Reopen only when Close When Full is Yes.
- Log both closing and reopening.
- Never delete responses.

## Official documentation

- [Form.getResponses()](https://developers.google.com/apps-script/reference/forms/form#getResponses())
- [Form.setAcceptingResponses()](https://developers.google.com/apps-script/reference/forms/form#setAcceptingResponses(Boolean))
- [FormResponse class](https://developers.google.com/apps-script/reference/forms/form-response)
- [GmailApp.createDraft()](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
