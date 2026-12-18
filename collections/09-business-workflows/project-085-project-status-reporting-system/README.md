# Project 85 — Project Management and Status Reporting System

A project tracker with weekly status reports. Projects and milestones live in two sheets. One function works out each project's progress, next milestone, overdue milestones and a health word (On track, At risk, Overdue, Complete, On hold or Check). Another writes one status report document per week into a Drive folder and records it in a Report Log, so running it again the same week creates nothing. A weekly trigger can do both under a lock. Nothing is shared or sent.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Automation and Business Workflows (Collection 9), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/85-project-status-reporting-system/

## Application overview

**Problem.** Every Monday someone copies dates from a spreadsheet into a status document, guesses which projects are in trouble and forgets one. The report is late, inconsistent and nobody trusts the colours.

**Who uses it.** Project managers, team leads and operations staff who report on several projects each week.

**Value.** Health rules everyone can read, the same report every week, and a log that proves which report was produced when.

Difficulty: Advanced · Learning time: 80 min · Video: 10 min quick / 28 min complete

## Learning objectives

- Join two sheets (projects and milestones) by an ID.
- Write health rules whose order is explicit and tested.
- Find the next and the overdue milestones by calendar day.
- Produce one report per week, keyed by the week's Monday in a log sheet.
- Check a resource before creating anything, so a failure leaves nothing half-done.
- Run a weekly job from a trigger under a script lock.

## Required services

- SpreadsheetApp
- DocumentApp
- DriveApp
- LockService
- ScriptApp (triggers)

## Files

- `solution/Code.gs` — Health rules, weekly report, lock and trigger
- `solution/Tests.gs` — Unit tests (no documents, no triggers)
- `setup/Setup.gs` — Optional: practice folder and sheets
- `solution/appsscript.json` — Manifest: Docs, Drive and triggers
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive and Google Docs.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive and Google Docs.
2. Prepare the data: Run setupProjects(): it creates a Status reports (practice) folder and the Settings, Projects, Milestones and Report Log sheets with one practice project.
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: Reports Folder ID on the Settings sheet (setupProjects fills it).
5. Script Properties: None.
6. Advanced services: None.
7. Choose **updateHealth, weeklyReport and installWeeklyTrigger (or the Projects menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first.
9. Verify: Health shows At risk for the practice project; one report appears in Status reports (practice); one weeklyRun trigger appears under Triggers.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to fill in copied templates.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Settings**

```csv
Setting,Value
Reports Folder ID,folder-reports
```

**Projects**

```csv
ID,Project,Owner,Due,Status,Done %,Next Milestone,Next Due,Overdue,Health
P-1,Website redesign,Maya Chen,2026-04-30 12:00:00,Active,,,,,
P-2,Office move,Omar Haddad,2026-03-13 12:00:00,Active,,,,,
P-3,Payroll system upgrade,Lena Park,2026-05-15 12:00:00,Active,,,,,
P-4,Annual report,Maya Chen,2026-03-31 12:00:00,Active,,,,,
P-5,Partner portal,Omar Haddad,2026-06-30 12:00:00,On hold,,,,,
```

**Milestones**

```csv
Project ID,Milestone,Due,Completed,Owner
P-1,Wireframes,2026-03-06 11:00:00,2026-03-05 11:00:00,Maya Chen
P-1,Launch,2026-04-30 12:00:00,,Maya Chen
P-1,Visual design,2026-03-20 12:00:00,,Ana Silva
P-1,Content ready,2026-03-27 12:00:00,,Ben Okafor
P-1,Build pages,2026-04-17 12:00:00,,Ben Okafor
P-2,Sign lease,2026-02-27 11:00:00,2026-02-26 11:00:00,Omar Haddad
P-2,Book movers,2026-03-06 11:00:00,2026-03-09 12:00:00,Omar Haddad
P-2,Move day,2026-03-13 12:00:00,,Omar Haddad
P-3,Choose vendor,2026-03-02 11:00:00,2026-03-02 11:00:00,Lena Park
P-3,Data migration,2026-03-11 12:00:00,,Raj Patel
P-3,Testing,2026-04-15 12:00:00,,Lena Park
P-3,Go-live,2026-05-15 12:00:00,,Lena Park
P-4,Draft,2026-03-06 11:00:00,2026-03-04 11:00:00,Maya Chen
P-4,Review,2026-03-13 12:00:00,2026-03-12 12:00:00,Ana Silva
P-4,Print,2026-03-27 12:00:00,2026-03-13 12:00:00,Maya Chen
P-5,Requirements,2026-03-10 12:00:00,,Omar Haddad
```

**Report Log**

```csv
Week,Document ID,Created
2026-03-09,doc-report-0309,2026-03-09 12:00:00
```

**Status report 2026-03-09** (Google Docs template (simulated), `data/sample-status-report-2026-03-09.txt`)

```text
Status report 2026-03-09
5 project(s): 2 on track, 1 at risk, 0 overdue, 1 complete, 1 on hold, 0 to check.
```

## Expected output

**Projects after updateHealth** (`updateHealth()` on the sample data)

```csv
ID,Project,Owner,Due,Status,Done %,Next Milestone,Next Due,Overdue,Health
P-1,Website redesign,Maya Chen,2026-04-30 12:00:00,Active,20,Visual design,2026-03-20 12:00:00,0,On track
P-2,Office move,Omar Haddad,2026-03-13 12:00:00,Active,67,Move day,2026-03-13 12:00:00,1,Overdue
P-3,Payroll system upgrade,Lena Park,2026-05-15 12:00:00,Active,25,Data migration,2026-03-11 12:00:00,1,At risk
P-4,Annual report,Maya Chen,2026-03-31 12:00:00,Active,100,,,0,Complete
P-5,Partner portal,Omar Haddad,2026-06-30 12:00:00,On hold,0,Requirements,2026-03-10 12:00:00,1,On hold
```

Execution log:

```
Health updated for 5 project(s): 1 on track, 1 at risk, 1 overdue, 1 complete, 1 on hold, 0 to check.
```

**Execution log of weeklyReport** (`weeklyReport()` on the sample data)

Execution log:

```
Created Status report 2026-03-16: 5 project(s), 2 overdue milestone(s), 1 due in the next 7 days. Nothing was shared or sent.
```

**The new report (simulated document)** (`weeklyReport()` on the sample data)

Execution log:

```
Created Status report 2026-03-16: 5 project(s), 2 overdue milestone(s), 1 due in the next 7 days. Nothing was shared or sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Health is updated — locally verified in the academy simulator
- A second update changes nothing — locally verified in the academy simulator
- The weekly report — locally verified in the academy simulator
- A second report run creates nothing — locally verified in the academy simulator
- Larger: missing data and an unknown project — locally verified in the academy simulator
- Invalid: a missing folder creates nothing — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup, menu and one trigger — locally verified in the academy simulator
- The real tracker — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** updateHealth recomputes the same columns; weeklyReport checks Report Log by week and creates nothing the second time; installWeeklyTrigger installs one trigger.
- **data is missing:** A missing due date or no milestones gives Check: …; milestones for unknown projects are listed in the log; empty rows are skipped.
- **a service fails:** The Reports folder is opened before the document is created, so a bad ID stops the run with nothing created. If Docs fails after creation, the log row is not written and the next run creates a fresh report; delete the stray one. Nothing is retried automatically.
- **permissions:** The current spreadsheet, Google Docs (https://www.googleapis.com/auth/documents), Google Drive (https://www.googleapis.com/auth/drive, to open the folder and move the report) and triggers (https://www.googleapis.com/auth/script.scriptapp).
- **resources created or modified:** Writes Projects F–J and Report Log, creates one document per week in the Reports folder and installs one weekly trigger when you ask. Nothing is shared or sent.
- **recovery:** Fix the setting or data and run again. To redo a week's report, delete the document and its Report Log row. Delete extra triggers in the editor's Triggers page.

## Exercises

See `exercises/README.md`: Read the health; Report on Fridays; Needs attention; Complete beats late; What got done.

## AI prompts

See `prompts/README.md`: Plan project status tracker for your data; Explain the project status tracker code; Grow the status report; Debug the project status tracker; Refactor the project status tracker for production.

## Troubleshooting

- **Reports folder not found** — Copy the folder ID (the part after /folders/ in its address) into Reports Folder ID on the Settings sheet.
- **… already exists; nothing was created.** — That week's report is done. Delete the document and its Report Log row to create it again.
- **Script function not found: updateHealth** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the practice folder, the weekly trigger and the Settings, Projects, Milestones and Report Log sheets.

## Extension idea

**Owner reminders as drafts.** After the weekly report, prepare one Gmail draft per owner of an at-risk or overdue project, listing their overdue milestones and linking the report.

- One draft per owner per week; a second run creates nothing.
- The draft is never sent.
- Owners without problems get no draft.

## Official documentation

- [DocumentApp](https://developers.google.com/apps-script/reference/document/document-app)
- [File.moveTo](https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder))
- [LockService](https://developers.google.com/apps-script/reference/lock/lock-service)
- [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
