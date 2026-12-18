# Project 81 — Employee Onboarding Automation System

The first professional workflow: approved rows in an Employees sheet become a personal Drive folder, a welcome pack copied from a template, onboarding tasks in Google Tasks with due dates counted from the start date, and a welcome email draft. Each step writes its result to its own column before the next one starts, so a run that stops halfway resumes where it stopped and never creates anything twice. Rows that are not approved or have bad data are marked, not touched, and every step is recorded in an Audit Log.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Automation and Business Workflows (Collection 9), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/81-employee-onboarding-automation/

## Application overview

**Problem.** Every new hire needs the same folder, welcome pack, checklist and welcome email. Done by hand it takes an hour and something is always forgotten; done by a careless script, a failure halfway leaves half-created folders and duplicate tasks.

**Who uses it.** HR coordinators, office managers and team leads who onboard new people regularly.

**Value.** Consistent onboarding in seconds, only for approved hires, with a clear record of what was created and a safe way to finish after a failure.

Difficulty: Advanced · Learning time: 80 min · Video: 10 min quick / 28 min complete

## Learning objectives

- Turn an approval column into the only trigger for side effects.
- Validate a record before creating anything for it.
- Split a workflow into steps whose results are stored, so a stopped run can resume.
- Prevent duplicate tasks with a stable key stored in each task.
- Create documents from a template and email drafts without sending anything.
- Record every step in an audit log.

## Required services

- DriveApp
- DocumentApp
- Tasks (advanced service)
- GmailApp
- SpreadsheetApp
- Tasks API (v1). In the Apps Script editor click + next to Services, choose Google Tasks API and click Add; the identifier stays Tasks.

## Files

- `solution/Code.gs` — Checks, the four onboarding steps, tasks and audit
- `solution/Tests.gs` — Unit tests (nothing is created)
- `setup/Setup.gs` — Optional: practice folder, template, task list and sheets
- `solution/appsscript.json` — Manifest: scopes and the Tasks advanced service
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Tasks, Gmail drafts, Google Drive and Google Docs.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Tasks, Gmail drafts, Google Drive and Google Docs.
2. Prepare the data: Add the Google Tasks API service, then run setupOnboarding(): it creates a practice folder, a welcome template, a practice task list and the four sheets with one practice employee using your own address. Make the Approved column checkboxes (Insert → Checkbox).
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: Parent Folder ID, Welcome Template ID and Task List ID on the Settings sheet (setupOnboarding fills them).
5. Script Properties: None.
6. Advanced services: Tasks API (v1). In the Apps Script editor click + next to Services, choose Google Tasks API and click Add; the identifier stays Tasks.
7. Choose **onboardApproved (or Onboarding → Onboard approved employees after reloading). Use checkEmployees first to preview.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: The practice employee is Complete; the folder holds a filled welcome pack; the task list has three tasks; Gmail Drafts has one welcome draft and Sent is empty; a second run creates nothing.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Create, edit, organize and delete all your tasks (https://www.googleapis.com/auth/tasks), for the Google Tasks advanced service. The application never deletes tasks.
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to fill in copied templates.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Settings**

```csv
Setting,Value
Company,Northwind Trading
HR Contact,"Priya Nair, People Team"
Parent Folder ID,virtual-folder-onboarding
Welcome Template ID,virtual-template-welcome
Task List ID,list-onboarding
```

**Employees**

```csv
ID,Name,Email,Role,Manager,Start Date,Approved,Status,Folder ID,Doc ID,Tasks,Draft ID
E-101,Ana Silva,ana.silva@example.com,Data Analyst,Sam Rivera,2026-03-23,true,,,,,
E-102,Ben Okafor,ben.okafor@example.com,Support Specialist,Dana Kim,2026-03-30,false,,,,,
E-103,Keiko Sato,keiko.sato(at)example.com,Designer,Sam Rivera,2026-03-23,true,,,,,
E-104,Luis Ortega,luis.ortega@example.com,Developer,Dana Kim,2026-03-09,true,Complete,virtual-folder-e104,virtual-doc-e104,4 tasks,r-0031
E-105,Maya Chen,maya.chen@example.com,Product Manager,Omar Haddad,2026-04-06,true,Stopped at tasks: API call to tasks.tasks.list failed with error: Not Found (task list list-old). Fix it and run again; finished steps are kept.,virtual-folder-e105,virtual-doc-e105,,
```

**Checklist**

```csv
Task,Days from start
Prepare laptop and accounts,-3
Welcome meeting with manager,0
Complete security training,2
30-day check-in,30
```

**Audit Log**

```csv
Time,Employee ID,Event,Detail
```

**Welcome pack template** (Google Docs template (simulated), `data/sample-welcome-pack-template.txt`)

```text
Welcome pack
Welcome to {{Company}}, {{Name}}!
Role: {{Role}}
Manager: {{Manager}}
First day: {{Start Date}}
Questions? Contact {{HR Contact}}.
```

**Welcome pack - Luis Ortega** (Google Docs template (simulated), `data/sample-welcome-pack-luis-ortega.txt`)

```text
Welcome pack
Welcome to Northwind Trading, Luis Ortega!
Role: Developer
Manager: Dana Kim
First day: Monday 9 March 2026
Questions? Contact Priya Nair, People Team.
```

**Welcome pack - Maya Chen** (Google Docs template (simulated), `data/sample-welcome-pack-maya-chen.txt`)

```text
Welcome pack
Welcome to Northwind Trading, Maya Chen!
Role: Product Manager
Manager: Omar Haddad
First day: Monday 6 April 2026
Questions? Contact Priya Nair, People Team.
```

## Expected output

**Employees after onboardApproved** (`onboardApproved()` on the sample data)

```csv
ID,Name,Email,Role,Manager,Start Date,Approved,Status,Folder ID,Doc ID,Tasks,Draft ID
E-101,Ana Silva,ana.silva@example.com,Data Analyst,Sam Rivera,2026-03-23,true,Complete,virtual-folder-0001,virtual-doc-0002,4 tasks,r-0101
E-102,Ben Okafor,ben.okafor@example.com,Support Specialist,Dana Kim,2026-03-30,false,Waiting for approval,,,,
E-103,Keiko Sato,keiko.sato(at)example.com,Designer,Sam Rivera,2026-03-23,true,Fix: invalid email,,,,
E-104,Luis Ortega,luis.ortega@example.com,Developer,Dana Kim,2026-03-09,true,Complete,virtual-folder-e104,virtual-doc-e104,4 tasks,r-0031
E-105,Maya Chen,maya.chen@example.com,Product Manager,Omar Haddad,2026-04-06,true,Complete,virtual-folder-e105,virtual-doc-e105,4 tasks,r-0102
```

Execution log:

```
Onboarded 2 employee(s); 0 stopped, 1 waiting for approval, 1 to fix. Welcome emails are drafts; nothing was sent.
```

**Audit Log after onboardApproved** (`onboardApproved()` on the sample data)

```csv
Time,Employee ID,Event,Detail
2026-03-16 09:00:00,E-101,Folder created,E-101 Ana Silva
2026-03-16 09:00:00,E-101,Document created,Welcome pack - Ana Silva
2026-03-16 09:00:00,E-101,Tasks added,4 new of 4
2026-03-16 09:00:00,E-101,Draft created,to ana.silva@example.com (not sent)
2026-03-16 09:00:00,E-101,Complete,
2026-03-16 09:00:00,E-105,Tasks added,3 new of 4
2026-03-16 09:00:00,E-105,Draft created,to maya.chen@example.com (not sent)
2026-03-16 09:00:00,E-105,Complete,
```

Execution log:

```
Onboarded 2 employee(s); 0 stopped, 1 waiting for approval, 1 to fix. Welcome emails are drafts; nothing was sent.
```

**Execution log of onboardApproved** (`onboardApproved()` on the sample data)

Execution log:

```
Onboarded 2 employee(s); 0 stopped, 1 waiting for approval, 1 to fix. Welcome emails are drafts; nothing was sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sample is onboarded — locally verified in the academy simulator
- A second run creates nothing — locally verified in the academy simulator
- Checking creates nothing — locally verified in the academy simulator
- A missing task list stops at tasks and keeps earlier steps — locally verified in the academy simulator
- Larger: three different problems — locally verified in the academy simulator
- Tasks are due relative to the start date — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real workflow — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Complete rows are skipped and each step runs only when its column is empty; tasks are matched by key, so a second run creates nothing.
- **data is missing:** Rows without an ID are ignored; a missing name, invalid email, missing role or a start date that is not a date gives Fix: …; a missing manager becomes "your manager"; missing settings stop the run with Missing setting: ….
- **a service fails:** Any failure in a step writes Stopped at <step>: <message> and keeps the finished steps; other employees continue. Nothing is retried automatically; the next run resumes. If the draft step fails, check Gmail Drafts first.
- **permissions:** The current spreadsheet, Google Drive (folders and copies), Google Docs (filling the copy), Google Tasks (the advanced service) and Gmail (https://mail.google.com/, the scope GmailApp needs; the script only creates drafts).
- **resources created or modified:** Creates one folder and one document per employee inside the parent folder, tasks in the onboarding list and one Gmail draft each; writes Employees H–L and appends to the Audit Log. It never shares, moves or deletes files and never sends email.
- **recovery:** Fix the cause shown in Status and run again. To redo a step, clear its column (and remove what it created). Delete unwanted drafts in Gmail and tasks in Google Tasks by hand.

## Exercises

See `exercises/README.md`: Read one run; A manager is required; Open items; Test the role rule; Start dates in the past.

## AI prompts

See `prompts/README.md`: Plan employee onboarding workflow for your data; Explain the employee onboarding workflow code; Grow the onboarding workflow; Debug the employee onboarding workflow; Refactor the employee onboarding workflow for production.

## Troubleshooting

- **Missing setting: Task List ID** — Fill in the Settings sheet; setupOnboarding writes the practice IDs for you.
- **Stopped at …** — Read the message, fix the cause and run again; finished steps are kept.
- **Script function not found: onboardApproved** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.
- **ReferenceError: "Tasks" is not defined** — Add the Google Tasks API under Services in the editor (identifier Tasks), then run again.

## Reset

Delete the practice folder, the practice task list and the practice draft, then delete the four sheets.

## Extension idea

**Offboarding.** Add an Offboarding sheet: when a leaving date is approved, create a handover document in the employee's folder, offboarding tasks and a farewell email draft to the team, with the same resumable steps.

- Reuse the employee's Folder ID.
- Separate task keys (Offboarding <ID>: <task>).
- Nothing is deleted or unshared automatically.

## Official documentation

- [Folder.createFolder](https://developers.google.com/apps-script/reference/drive/folder#createFolder(String))
- [File.makeCopy](https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder))
- [Tasks advanced service](https://developers.google.com/apps-script/advanced/tasks)
- [GmailApp.createDraft](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
