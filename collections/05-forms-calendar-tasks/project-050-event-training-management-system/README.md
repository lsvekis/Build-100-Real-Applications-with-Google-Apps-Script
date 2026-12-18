# Project 50 — Complete Event and Training Management System

The capstone of Collection 5: one spreadsheet runs a training programme from sign-up to session day. It imports sign-ups from a Google Form and gives seats in the order people signed up, schedules approved sessions in Google Calendar, builds a Drive folder and a Google Docs brief for each session from a template, prepares confirmation and "session full" drafts in Gmail, and writes every step to an audit log. An optional form-submit trigger runs the whole workflow. Nothing is sent, shared or deleted, and no invitations go out.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Forms, Calendar and Tasks (Collection 5), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/50-event-training-management-system/

## Application overview

**Problem.** A training programme lives in five places: a sign-up form, a spreadsheet, a calendar, a shared folder and someone's inbox. Each new sign-up means copying a row, checking seats, updating the calendar, editing the attendee list and writing an email, and one missed step leaves someone without a seat or a session without a room.

**Who uses it.** Training coordinators, HR and learning teams, event organizers, community groups and anyone who runs sessions people sign up for.

**Value.** One run keeps the form, the sheet, the calendar, the session folders and the confirmation emails in step, and the audit log shows exactly what happened and when.

Difficulty: Advanced · Learning time: 90 min · Video: 12 min quick / 30 min complete

## Learning objectives

- Combine Forms, Sheets, Calendar, Drive, Docs and Gmail in one workflow.
- Import only new form responses and give seats in sign-up order.
- Keep one calendar event per session: create, update or mark cancelled.
- Build a folder and a Docs brief per session from a template, reusing what exists.
- Prepare one draft per registration and remember it in the sheet.
- Write an audit log and design every step so that running it twice changes nothing.
- Run the whole workflow from a form-submit trigger.

## Required services

- SpreadsheetApp
- FormApp
- CalendarApp
- DriveApp
- DocumentApp
- GmailApp
- Utilities
- ScriptApp (optional trigger)

## Files

- `solution/Code.gs` — The four steps, the audit log and the helpers
- `solution/Tests.gs` — Unit tests for seats, events, messages and session rows
- `solution/Triggers.gs` — Optional: runs runEventSystem after every form submission (real Apps Script only)
- `setup/Setup.gs` — Optional: creates a practice form, folder, brief template and the four sheets
- `solution/appsscript.json` — Manifest: time zone, V8 and the scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms, Google Calendar, Gmail drafts, Google Drive and Google Docs.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms, Google Calendar, Gmail drafts, Google Drive and Google Docs.
2. Prepare the data: Run setupTrainingSystem() once: it creates a practice form, a Training Packs (practice) folder, a brief template and the four sheets with one practice session next week.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional), Triggers.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **Sign up once on the practice form, then run runEventSystem (or the Training menu after reloading). Run installFormSubmitTrigger once to run everything after every sign-up.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first. Events are created without invitations; guests are only notified if you later choose to in Google Calendar. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: Registrations shows your sign-up as Confirmed; Calendar has the practice session; the P-1 folder has a brief listing you; Gmail Drafts has your confirmation; Audit Log has five rows.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.
- See, edit, share and permanently delete all the calendars you can access using Google Calendar (https://www.googleapis.com/auth/calendar). CalendarApp needs this scope; the application only reads events, creates approved events and never deletes events or sends invitations.
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to fill in copied templates.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**System Settings**

```csv
Setting,Value
Programme,Spring Training Programme
Organizer,Sam Rivera
Form ID,form-training-signup
Calendar ID,learner@example.com
Training Folder ID,virtual-folder-training
Brief Template ID,virtual-template-brief
```

**Sessions**

```csv
Session ID,Title,Date,Start,End,Location,Capacity,Status,Calendar Event ID,Folder URL,Brief URL,Notes
S-201,Sheets Basics,2026-03-18,'09:00,'11:00,Room A,3,Approved,,,,
S-202,Apps Script Intro,2026-03-19,'13:00,'16:00,Room B,2,Approved,ev-s202@virtual.calendar,,,
S-203,Forms Deep Dive,2026-03-20,'10:00,'12:00,Online,4,Proposed,,,,
S-204,Calendar Tips,2026-03-17,'14:00,'15:00,Room A,5,Cancelled,ev-s204@virtual.calendar,,,
S-205,Docs Workshop,2026-03-24,'10:00,'09:00,Room B,3,Approved,,,,
```

**Registrations**

```csv
Response ID,Registered At,Name,Email,Session ID,Status,Draft
resp-0001,2026-03-09 10:00:00,Ana Silva,ana.silva@example.com,S-201,Confirmed,Draft r-0011
resp-0002,2026-03-10 11:20:00,Ben Okafor,ben@lakeside.example,S-202,Confirmed,Draft r-0012
```

**Audit Log**

```csv
Time,Step,Detail
```

**Session Brief Template** (Google Docs template (simulated), `data/sample-session-brief-template.txt`)

```text
Session brief: {{Title}}
Programme: {{Programme}}
Session: {{Session ID}}
When: {{When}}
Where: {{Location}}
Seats taken: {{Seats}}
Participants
```

## Expected output

**Keiko's confirmation draft** (`runEventSystem()` on the sample data)

Execution log:

```
7 new sign-up(s): 3 Confirmed, 1 Full, 1 Duplicate, 1 Session not open, 1 Invalid email.
Calendar: 1 created, 1 updated, 1 marked cancelled, 0 unchanged. No invitations were sent and nothing was deleted.
Session packs: 2 brief(s) created (1 new folder(s), 1 reused), 0 unchanged. Nothing was shared or deleted.
Prepared 4 draft(s): 3 confirmation, 1 session full. Nothing was sent.
```

**The Sheets Basics brief (simulated Google Doc)** (`runEventSystem()` on the sample data)

Execution log:

```
7 new sign-up(s): 3 Confirmed, 1 Full, 1 Duplicate, 1 Session not open, 1 Invalid email.
Calendar: 1 created, 1 updated, 1 marked cancelled, 0 unchanged. No invitations were sent and nothing was deleted.
Session packs: 2 brief(s) created (1 new folder(s), 1 reused), 0 unchanged. Nothing was shared or deleted.
Prepared 4 draft(s): 3 confirmation, 1 session full. Nothing was sent.
```

**Execution log of scheduleSessions** (`scheduleSessions()` on the sample data)

Execution log:

```
Calendar: 1 created, 1 updated, 1 marked cancelled, 0 unchanged. No invitations were sent and nothing was deleted.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Sign-ups are imported with the right statuses — locally verified in the academy simulator
- Sessions are scheduled without invitations — locally verified in the academy simulator
- Folders and briefs are built — locally verified in the academy simulator
- Everything: drafts and the audit log — locally verified in the academy simulator
- Running everything twice adds nothing — locally verified in the academy simulator
- A blank Training Folder ID stops the run — locally verified in the academy simulator
- Larger data: lower-case status, messy email, answer without an ID — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Forms, Calendar, Drive, Docs and Gmail — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Response IDs, Calendar Event IDs, Brief URLs and the Draft column remember what was done, so a second run only adds what is new.
- **data is missing:** Missing settings stop the run before anything changes; bad session rows are explained in Notes; bad sign-ups get a status that says why.
- **a service fails:** Each step writes its IDs and URLs right after creating something, so a failure part-way leaves a sheet the next run can continue from; the audit log shows the last finished step.
- **permissions:** The current spreadsheet, Google Forms (read responses), Google Calendar (create and edit events), Google Drive and Docs (create folders, copy and edit the template copies), Gmail (drafts) and script.scriptapp for the optional trigger.
- **resources created or modified:** Writes Registrations, Sessions (IDs, URLs, Notes) and Audit Log; creates events without guests, session folders, briefs and Gmail drafts; renames cancelled events. Never sends, shares, invites or deletes.
- **recovery:** Clear a Brief URL to rebuild a brief, a Calendar Event ID to create a new event, or a Draft cell to prepare a draft again; remove [Cancelled] from an event title by hand if a session comes back.

## Exercises

See `exercises/README.md`: Follow the run; Another cancel label; Seats report; Test duplicates; Green for training.

## AI prompts

See `prompts/README.md`: Plan event and training management system for your data; Explain the event and training management system code; Grow the training system; Debug the event and training management system; Refactor the event and training management system for production.

## Troubleshooting

- **Missing in System Settings** — Fill in the setting it names; setup fills them for the practice resources.
- **Every sign-up says Unknown session** — The form choice must start with the exact Session ID, such as P-1.
- **Script function not found: Sign** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Remove the trigger with removeFormSubmitTrigger, delete the practice drafts, event, form, folder and template, and delete the four sheets.

## Extension idea

**Refresh briefs after late sign-ups.** Add refreshBriefs(): for each session with a Brief URL, rewrite the participant list and the Seats line in the existing document instead of creating a new one.

- Never create a second brief.
- Keep the template untouched.
- Write an audit row with the number of briefs refreshed.

## Official documentation

- [Form.getResponses()](https://developers.google.com/apps-script/reference/forms/form#getResponses())
- [Calendar.createEvent()](https://developers.google.com/apps-script/reference/calendar/calendar#createEvent(String,Date,Date,Object))
- [File.makeCopy()](https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder))
- [Body.replaceText()](https://developers.google.com/apps-script/reference/document/body#replaceText(String,String))
- [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
