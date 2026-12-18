# Project 39 — Event Communication Management Application

An event mailroom in a spreadsheet: each participant's status and the drafts already prepared decide which email is due next, an invitation, a confirmation or a reminder, written from templates with the event's details. Every draft ID is recorded in the participant's row, so each person gets each message once. Nothing is ever sent.

Part of **Google Apps Script — 100 Applications Project Academy**, Gmail and Communication Automation (Collection 4), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/39-event-communication-management/

## Application overview

**Problem.** Workshops and meetings need three rounds of emails. Doing them by hand means some people are never invited, some get two reminders, and the RSVP date in the email does not match the sheet.

**Who uses it.** Event organisers, trainers, community managers and office managers.

**Value.** One sheet shows who has been invited, who confirmed and who still needs a reminder, and the right draft is ready for each person.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Model a communication sequence with a status and one column per message.
- Decide the next message from the status, earlier drafts and the days left.
- Count calendar days in the spreadsheet's time zone, across clock changes.
- Fill templates from event settings and participant data, and reject unknown placeholders.
- Prepare each message once by writing the draft ID into the row.
- Preview the decisions before any draft is created.

## Required services

- GmailApp
- SpreadsheetApp
- Utilities

## Files

- `solution/Code.gs` — Decisions, templates and drafts
- `solution/Tests.gs` — Unit tests for decisions, days and templates
- `setup/Setup.gs` — Optional: creates the sheets with an event two weeks away
- `solution/appsscript.json` — Manifest: time zone, V8 and the two scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
2. Prepare the data: Run setupEvent() once: it creates the three sheets with a practice event two weeks away and you as the only participant. Replace them with your own event and people when you are ready.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the Gmail account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **previewEventDrafts, then prepareEventDrafts (or use the Event menu after reloading). Run it each morning while the event is coming up.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Gmail access is broad. Install the script in a test account or read the list carefully before allowing it. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: Event Preview explains each person; Gmail Drafts has the prepared messages; the draft columns show their IDs.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Event**

```csv
Setting,Value
Event Name,Spring Product Workshop
Date,2026-03-18
Time,2:00 p.m.
Location,"Northwind Hub, Room 2"
Organizer,Sam Rivera
RSVP By,2026-03-17
Reminder Days,2
```

**Participants**

```csv
Name,Email,Status,Invitation Draft,Confirmation Draft,Reminder Draft,Notes
Ana Silva,ana.silva@example.com,Confirmed,Draft r-0012,Draft r-0031,,
Ben Okafor,ben@lakeside.example,Confirmed,Draft r-0013,,,
Farah Haddad,farah@cedar.example,,,,,
George Li,george.li@lilogistics.example,Invited,Draft r-0014,,,
Keiko Sato,keiko@sato.example,Declined,Draft r-0015,,,Away that week
Luis Ortega,luis.ortega(at)example.org,,,,,
Maya Chen,maya.chen@example.com,Confirmed,Draft r-0016,Draft r-0040,Draft r-0050,
Priya Nair,priya.nair@example.com,,,,,
```

**Event Templates**

```csv
Type,Subject,Body
Invitation,You're invited: {{Event}} on {{Date}},"Hi {{First Name}},

You're invited to {{Event}} on {{Date}} at {{Time}}, {{Location}}.

Please reply by {{RSVP By}} to let me know if you can come.

Best,
{{Organizer}}"
Confirmation,Confirmed: {{Event}} on {{Date}},"Hi {{First Name}},

Thanks for confirming. See you at {{Event}} on {{Date}} at {{Time}}, {{Location}}.

{{Organizer}}"
Reminder,Reminder: {{Event}} {{When}},"Hi {{First Name}},

A quick reminder: {{Event}} is {{When}}, {{Date}} at {{Time}}, {{Location}}.

See you there,
{{Organizer}}"
```

## Expected output

**Participants after prepareEventDrafts (columns D–F)** (`prepareEventDrafts()` on the sample data)

```csv
Name,Email,Status,Invitation Draft,Confirmation Draft,Reminder Draft,Notes
Ana Silva,ana.silva@example.com,Confirmed,Draft r-0012,Draft r-0031,Draft r-0101,
Ben Okafor,ben@lakeside.example,Confirmed,Draft r-0013,Draft r-0102,In confirmation,
Farah Haddad,farah@cedar.example,,Draft r-0103,,,
George Li,george.li@lilogistics.example,Invited,Draft r-0014,,,
Keiko Sato,keiko@sato.example,Declined,Draft r-0015,,,Away that week
Luis Ortega,luis.ortega(at)example.org,,,,,Invalid email: check the address
Maya Chen,maya.chen@example.com,Confirmed,Draft r-0016,Draft r-0040,Draft r-0050,
Priya Nair,priya.nair@example.com,,Draft r-0104,,,
```

Execution log:

```
Prepared 4 draft(s): 2 invitation, 1 confirmation, 1 reminder · 1 skipped (invalid email). Nothing was sent.
```

**Execution log of prepareEventDrafts** (`prepareEventDrafts()` on the sample data)

Execution log:

```
Prepared 4 draft(s): 2 invitation, 1 confirmation, 1 reminder · 1 skipped (invalid email). Nothing was sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The preview explains every participant — locally verified in the academy simulator
- Drafts are prepared and recorded — locally verified in the academy simulator
- Running again prepares nothing new — locally verified in the academy simulator
- A past event stops the run — locally verified in the academy simulator
- An unknown placeholder stops the run — locally verified in the academy simulator
- Larger data: blank rows, spaces, capitals, unknown status — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Gmail: an invitation draft for yourself — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Draft IDs and In confirmation in the rows mean a second run prepares nothing new; the invalid email note is not repeated.
- **data is missing:** Missing sheets, wrong headers, empty event settings, non-date dates, an unknown placeholder, a missing template or a past event stop the run with a message; invalid emails get a note.
- **a service fails:** Rows are written once at the end; if Gmail fails part-way, drafts made so far exist without IDs in the sheet. Check Gmail Drafts before running again.
- **permissions:** The current spreadsheet and Gmail (https://mail.google.com/) to create drafts.
- **resources created or modified:** Writes Event Preview and the draft columns and Notes of Participants; creates drafts. Never sends or deletes.
- **recovery:** Delete an unwanted draft in Gmail and clear its cell in Participants; it will be prepared again on the next run.

## Exercises

See `exercises/README.md`: Read the decisions; A different date style; RSVP summary; Test tomorrow; Copy the organiser.

## AI prompts

See `prompts/README.md`: Plan event communication manager for your data; Explain the event communication manager code; Grow the event manager; Debug the event communication manager; Refactor the event communication manager for production.

## Troubleshooting

- **Nobody gets a reminder** — Reminders are due only for Confirmed rows with a confirmation, when the event is Reminder Days away or closer.
- **The event has passed** — Update Date in the Event sheet, or start a copy of the spreadsheet for the next event.
- **Exception: Invalid email: …** — A recipient cell contains something that is not an email address, or two addresses without a comma. Fix the cell; the script reports these rows instead of creating a draft.
- **Service invoked too many times for one day: gmail** — Gmail has daily quotas for Apps Script. Run on a smaller batch (the maximum per run is a setting) and try again the next day.
- **Script function not found: previewEventDrafts, then prepareEventDrafts (or use the Event menu after reloading). Run it each morning while the event is coming up.** — Save the project (Ctrl+S / Cmd+S) and choose previewEventDrafts, then prepareEventDrafts (or use the Event menu after reloading). Run it each morning while the event is coming up. in the function menu before clicking Run.

## Reset

Delete the practice drafts and clear the three draft columns and Notes in Participants.

## Extension idea

**Thank you and follow-up.** Add a Thank You template and column. The day after the event, confirmed participants get a thank-you draft with a link from the Event sheet; nobody gets it twice.

- A fourth template type and placeholder {{Link}}.
- Due only when daysLeft is -1 or less, so the past-event check must allow it.
- Only for Confirmed rows.
- Recorded in a Thank You Draft column.

## Official documentation

- [GmailApp.createDraft()](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))
- [Utilities.formatDate()](https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String))
- [Range.setValues()](https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
