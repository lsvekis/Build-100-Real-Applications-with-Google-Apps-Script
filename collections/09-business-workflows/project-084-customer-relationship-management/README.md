# Project 84 — Customer Relationship Management System

A small but complete CRM in Google Sheets. Contacts move through Lead, Qualified, Proposal, Won and Lost. Emails with each contact are found in Gmail and logged once in an Interactions sheet by message ID, so Last Contact stays current without copying anything twice. Open contacts get a follow-up date and, when it is near, exactly one follow-up task in Google Tasks; completing that task schedules the next follow-up. A pipeline summary counts contacts by stage and follow-ups due. Gmail is only read.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Automation and Business Workflows (Collection 9), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/84-customer-relationship-management/

## Application overview

**Problem.** Small teams keep contacts in a spreadsheet, but the sheet never knows when someone last wrote, and follow-ups live in people's heads. Deals go quiet because nobody remembered to call back.

**Who uses it.** Small businesses, freelancers and sales or partnership teams.

**Value.** An up-to-date contact history from Gmail, follow-ups that cannot be forgotten, and a pipeline view, all in a sheet the team already uses.

Difficulty: Advanced · Learning time: 80 min · Video: 10 min quick / 28 min complete

## Learning objectives

- Build an append-only interaction log keyed by Gmail message ID.
- Search Gmail per contact with operators and a time window.
- Model a pipeline with open and closed stages.
- Keep exactly one open follow-up task per contact and react when it is completed.
- Compare dates by calendar day in the script's time zone.
- Summarize a pipeline for the team.

## Required services

- SpreadsheetApp
- GmailApp (read only)
- Tasks (advanced service)
- Tasks API (v1). In the Apps Script editor click + next to Services, choose Google Tasks API and click Add; the identifier stays Tasks.

## Files

- `solution/Code.gs` — Email log, follow-ups and pipeline
- `solution/Tests.gs` — Unit tests (no Gmail search, no tasks)
- `setup/Setup.gs` — Optional: practice task list and sheets
- `solution/appsscript.json` — Manifest: read-only Gmail, Tasks and the Tasks service
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Tasks.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Tasks.
2. Prepare the data: Add the Google Tasks API service, then run setupCrm(): it creates a practice task list and the Settings, Contacts and Interactions sheets with one practice contact using your own address.
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: Task List ID on the Settings sheet (setupCrm fills it).
5. Script Properties: None.
6. Advanced services: Tasks API (v1). In the Apps Script editor click + next to Services, choose Google Tasks API and click Add; the identifier stays Tasks.
7. Choose **logEmails, scheduleFollowUps and pipelineSummary (or the CRM menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first.
9. Verify: Interactions lists your recent emails with the practice contact once; one follow-up task appears; the Pipeline sheet counts one Lead.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Create, edit, organize and delete all your tasks (https://www.googleapis.com/auth/tasks), for the Google Tasks advanced service. The application never deletes tasks.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Settings**

```csv
Setting,Value
Task List ID,list-crm
Follow-up days,7
```

**Contacts**

```csv
ID,Name,Company,Email,Stage,Owner,Last Contact,Next Follow-up,Task ID,Follow-up Status
C-101,Ana Silva,Birch Ltd,ana.silva@example.com,Proposal,Maya Chen,2026-03-02 11:00:00,2026-03-16 12:00:00,,
C-102,Ben Okafor,Lakeside Studio,ben@lakeside.example,Qualified,Maya Chen,2026-03-09 12:00:00,,,
C-103,Keiko Sato,Sato Design,keiko@sato.example,Lead,Omar Haddad,,2026-03-30 12:00:00,,
C-104,Luis Ortega,Ortega Build,luis@ortega.example,Won,Omar Haddad,2026-02-20 11:00:00,,,
C-105,Farah Haddad,Cedar Co,farah@cedar.example,Proposal,Maya Chen,2026-03-05 11:00:00,2026-03-10 12:00:00,task-c105,Task due 2026-03-10
C-106,George Li,Li Logistics,george.li@lilogistics.example,Lead,Omar Haddad,2026-03-12 12:00:00,2026-03-18 12:00:00,task-c106,Task due 2026-03-18
```

**Interactions**

```csv
Message ID,Date,Contact ID,Direction,Subject
msg-a1,2026-03-02 11:00:00,C-101,In,Proposal questions
msg-b1,2026-03-09 12:00:00,C-102,In,Pricing for 20 seats
```

**Fictional mailbox (6 threads)** (simulated Gmail; every person, address and message is made up, `data/sample-mailbox.txt`)

```text
=== Thread thread-birch
From: Ana Silva <ana.silva@example.com>
To: maya@northwind.example
Date: 2026-03-02 16:00 UTC
Subject: Proposal questions

…

From: Maya Chen <maya@northwind.example>
To: ana.silva@example.com
Date: 2026-03-03 15:00 UTC
Subject: Re: Proposal questions

…

=== Thread thread-lakeside
From: Ben Okafor <ben@lakeside.example>
To: sales@northwind.example
Date: 2026-03-09 16:00 UTC
Subject: Pricing for 20 seats

…

From: Maya Chen <maya@northwind.example>
To: ben@lakeside.example
Date: 2026-03-13 14:00 UTC
Subject: Re: Pricing for 20 seats

…

From: Ben Okafor <ben@lakeside.example>
To: maya@northwind.example
Date: 2026-03-14 15:30 UTC
Subject: Re: Pricing for 20 seats

…

=== Thread thread-cedar
From: Farah Haddad <farah@cedar.example>
To: maya@northwind.example
Date: 2026-03-11 18:00 UTC
Subject: Contract draft

…

=== Thread thread-news
From: News <news@tools.example>
To: maya@northwind.example
Date: 2026-03-12 12:00 UTC
Subject: March product news

…

=== Thread thread-ortega
From: Luis Ortega <luis@ortega.example>
To: maya@northwind.example
Date: 2026-01-10 16:00 UTC
Subject: Thanks for the project

…

=== Thread thread-diaz
From: Nora Diaz <nora@diaz.example>
To: maya@northwind.example
Date: 2026-03-10 16:00 UTC
Subject: We chose another supplier

…
```

## Expected output

**Interactions after logEmails** (`logEmails()` on the sample data)

```csv
Message ID,Date,Contact ID,Direction,Subject
msg-a1,2026-03-02 11:00:00,C-101,In,Proposal questions
msg-b1,2026-03-09 12:00:00,C-102,In,Pricing for 20 seats
msg-a2,2026-03-03 10:00:00,C-101,Out,Re: Proposal questions
msg-b2,2026-03-13 10:00:00,C-102,Out,Re: Pricing for 20 seats
msg-b3,2026-03-14 11:30:00,C-102,In,Re: Pricing for 20 seats
msg-f1,2026-03-11 14:00:00,C-105,In,Contract draft
```

Execution log:

```
Logged 4 new email(s) for 3 contact(s). Gmail was only read.
```

**Contacts after scheduleFollowUps** (`scheduleFollowUps()` on the sample data)

```csv
ID,Name,Company,Email,Stage,Owner,Last Contact,Next Follow-up,Task ID,Follow-up Status
C-101,Ana Silva,Birch Ltd,ana.silva@example.com,Proposal,Maya Chen,2026-03-02 11:00:00,2026-03-16 12:00:00,virtual-task-0001,Task due 2026-03-16
C-102,Ben Okafor,Lakeside Studio,ben@lakeside.example,Qualified,Maya Chen,2026-03-09 12:00:00,2026-03-16 12:00:00,virtual-task-0002,Task due 2026-03-16
C-103,Keiko Sato,Sato Design,keiko@sato.example,Lead,Omar Haddad,,2026-03-30 12:00:00,,Scheduled 2026-03-30
C-104,Luis Ortega,Ortega Build,luis@ortega.example,Won,Omar Haddad,2026-02-20 11:00:00,,,Closed (Won)
C-105,Farah Haddad,Cedar Co,farah@cedar.example,Proposal,Maya Chen,2026-03-05 11:00:00,2026-03-19 11:00:00,virtual-task-0003,Task due 2026-03-19
C-106,George Li,Li Logistics,george.li@lilogistics.example,Lead,Omar Haddad,2026-03-12 12:00:00,2026-03-18 12:00:00,task-c106,Task due 2026-03-18
```

Execution log:

```
Follow-ups: 3 task(s) created, 1 completed and rescheduled, 1 date(s) set, 0 error(s). Nothing was sent.
```

**Execution log of scheduleFollowUps** (`scheduleFollowUps()` on the sample data)

Execution log:

```
Follow-ups: 3 task(s) created, 1 completed and rescheduled, 1 date(s) set, 0 error(s). Nothing was sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Emails are logged — locally verified in the academy simulator
- A second log adds nothing — locally verified in the academy simulator
- Follow-ups are scheduled — locally verified in the academy simulator
- A second scheduling run creates nothing — locally verified in the academy simulator
- The pipeline summary — locally verified in the academy simulator
- Larger: typo, lost and new contacts — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real CRM — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** logEmails skips message IDs already in Interactions; scheduleFollowUps keeps open tasks and only creates a task when none is stored; the pipeline is recomputed.
- **data is missing:** Rows without an ID are skipped; invalid emails are not searched; a missing follow-up date counts from Last Contact or today; Won and Lost are closed.
- **a service fails:** A Tasks error is written to that contact's Follow-up Status and the others continue; nothing is retried automatically and the next run recovers. A Gmail error stops logEmails; rows logged so far are kept and skipped next time.
- **permissions:** The current spreadsheet, read-only Gmail (https://www.googleapis.com/auth/gmail.readonly) and Google Tasks (the advanced service).
- **resources created or modified:** Appends to Interactions, writes Contacts G–J and the Pipeline sheet, and creates follow-up tasks in the CRM list. Gmail is never changed.
- **recovery:** Fix the setting or data and run again. Delete wrong tasks in Google Tasks and clear their Task ID. Delete duplicate log rows by Message ID.

## Exercises

See `exercises/README.md`: Read the log; A shorter horizon; Stale contacts; Test the Proposal stage; Reply the next day.

## AI prompts

See `prompts/README.md`: Plan spreadsheet crm for your data; Explain the spreadsheet crm code; Grow the CRM; Debug the spreadsheet crm; Refactor the spreadsheet crm for production.

## Troubleshooting

- **Error: API call to tasks… Not Found** — Check Task List ID on the Settings sheet; setupCrm writes the practice list's ID.
- **Script function not found: logEmails** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.
- **ReferenceError: "Tasks" is not defined** — Add the Google Tasks API under Services in the editor (identifier Tasks), then run again.

## Reset

Delete the practice task list and the Settings, Contacts, Interactions and Pipeline sheets.

## Extension idea

**A weekly pipeline email draft.** Every Monday, prepare one Gmail draft to the team with the pipeline table, the follow-ups due this week and the stale contacts.

- One draft per week; a second run the same week creates nothing.
- Counts come from the sheet.
- The draft is never sent.

## Official documentation

- [GmailApp.search](https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String))
- [Gmail search operators](https://support.google.com/mail/answer/7190)
- [Tasks advanced service](https://developers.google.com/apps-script/advanced/tasks)
- [GmailMessage](https://developers.google.com/apps-script/reference/gmail/gmail-message)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
