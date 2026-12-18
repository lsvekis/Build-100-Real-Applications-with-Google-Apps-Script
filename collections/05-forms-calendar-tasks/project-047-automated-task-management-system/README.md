# Project 47 — Automated Task Management System

A task system that keeps a Google Tasks list in step with a team's Task Sheet through the Tasks advanced service: new rows become tasks, edited rows update their task, and a task ticked off on either side is completed on both. A summary sheet counts open, overdue and soon-due tasks for each owner. Tasks are never deleted.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Forms, Calendar and Tasks (Collection 5), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/47-automated-task-management-system/

## Application overview

**Problem.** Action items live in a spreadsheet, but people tick them off in Google Tasks on their phone. The two drift apart, due dates change in one place only, and nobody can say how many tasks each person has open or overdue.

**Who uses it.** Team leads, project coordinators, teachers and anyone who assigns follow-up actions from a sheet.

**Value.** One sync keeps both sides honest, and the summary answers "who is overloaded and what is late?" without opening anyone's task list.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Enable and call the Google Tasks advanced service from Apps Script.
- Create tasks with Tasks.Tasks.insert() and update them with Tasks.Tasks.patch().
- Read every task of a list, following nextPageToken.
- Format due dates the way the Tasks API stores them (date only, RFC 3339).
- Synchronise completion in both directions without ever reopening or deleting a task.
- Summarise tasks per owner: open, overdue, soon due and completed.

## Required services

- Tasks (advanced service)
- SpreadsheetApp
- Utilities
- Session
- Tasks API (v1). In the Apps Script editor click + next to Services, choose Google Tasks API and click Add; the identifier stays Tasks.

## Files

- `solution/Code.gs` — Sync, patches and the owner summary
- `solution/Tests.gs` — Unit tests for rows, patches and the summary
- `setup/Setup.gs` — Optional: creates the sheets with two practice rows
- `solution/appsscript.json` — Manifest: the Tasks advanced service and the tasks scope
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Tasks.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Tasks.
2. Prepare the data: Enable the Tasks service in the editor (Services → Google Tasks API → Add). Run setupTaskSheets() once: it creates Task Settings and a Task Sheet with two practice rows; the list is created by the first sync because Create List If Missing is Yes.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: Tasks API (v1). In the Apps Script editor click + next to Services, choose Google Tasks API and click Add; the identifier stays Tasks.
7. Choose **syncTasks, then summarizeTasks (or the Tasks menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first.
9. Verify: Google Tasks has the practice list with two tasks; the Task Sheet shows their IDs; Task Summary counts them.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Create, edit, organize and delete all your tasks (https://www.googleapis.com/auth/tasks), for the Google Tasks advanced service. The application never deletes tasks.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Task Settings**

```csv
Setting,Value
Task List,Team Actions
Create List If Missing,No
```

**Task Sheet**

```csv
Task Key,Title,Owner,Due,Notes,Done,Task ID,Sync Status,Last Synced
T-101,Book venue for offsite,Sam Rivera,2026-03-13,,,task-t101,Created,2026-03-09 10:00:00
T-102,Send agenda,Dana Kim,2026-03-18,,,task-t102,Created,2026-03-09 10:00:00
T-103,Order name badges,Keiko Sato,2026-03-20,,,task-t103,Created,2026-03-09 10:00:00
T-104,Prepare slides,Dana Kim,2026-03-17,Use the new template,,,,
T-105,Collect feedback,Priya Nair,2026-03-23,,,,,
T-106,Update budget sheet,Sam Rivera,2026-03-12,,Yes,,,
T-107,,Omar Haddad,2026-03-20,,,,,
T-108,Call caterer,Omar Haddad,next week,,,,,
```

## Expected output

**Done, Task ID, Sync Status and Last Synced after syncTasks** (`syncTasks()` on the sample data)

```csv
Task Key,Title,Owner,Due,Notes,Done,Task ID,Sync Status,Last Synced
T-101,Book venue for offsite,Sam Rivera,2026-03-13,,,task-t101,Unchanged,2026-03-09 10:00:00
T-102,Send agenda,Dana Kim,2026-03-18,,Yes,task-t102,Completed in Tasks,2026-03-16 09:00:00
T-103,Order name badges,Keiko Sato,2026-03-20,,,task-t103,Updated: due,2026-03-16 09:00:00
T-104,Prepare slides,Dana Kim,2026-03-17,Use the new template,,virtual-task-0001,Created,2026-03-16 09:00:00
T-105,Collect feedback,Priya Nair,2026-03-23,,,virtual-task-0002,Created,2026-03-16 09:00:00
T-106,Update budget sheet,Sam Rivera,2026-03-12,,Yes,virtual-task-0003,Created,2026-03-16 09:00:00
T-107,,Omar Haddad,2026-03-20,,,,Error: Title is empty,
T-108,Call caterer,Omar Haddad,next week,,,,Error: Due must be a date or empty,
```

Execution log:

```
Synced Team Actions: 3 created, 1 updated, 1 completed in Tasks, 1 unchanged, 2 error(s). Nothing was deleted.
```

**Execution log of syncTasks** (`syncTasks()` on the sample data)

Execution log:

```
Synced Team Actions: 3 created, 1 updated, 1 completed in Tasks, 1 unchanged, 2 error(s). Nothing was deleted.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The sync is right — locally verified in the academy simulator
- Google Tasks ends up right — locally verified in the academy simulator
- Syncing twice changes nothing — locally verified in the academy simulator
- A missing list stops the run — locally verified in the academy simulator
- The owner summary is right — locally verified in the academy simulator
- Larger data: spaces, done typed in lower case, a hand-made task — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Google Tasks: a practice list — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Task IDs are stored in the rows and only changed fields are patched, so a second sync reports Unchanged and creates nothing.
- **data is missing:** A missing list stops the run (unless creating it is allowed); rows without a title or owner, or with a due date typed as text, get an Error status; a stored ID whose task is gone is reported, not recreated.
- **a service fails:** Each row is written right after its task call, so if the API fails part-way the rows done so far keep their IDs and the next sync continues.
- **permissions:** The current spreadsheet and Google Tasks (the tasks scope) through the Tasks advanced service.
- **resources created or modified:** Creates tasks and patches title, notes, due and completion in one list. Never deletes or reopens tasks; other lists are not touched.
- **recovery:** Fix a row and sync again; clear a Task ID to create the task again; reopen a task by hand in Google Tasks and untick Done.

## Exercises

See `exercises/README.md`: Read the sync; A two-week window; What is overdue in Google Tasks?; Test that nothing is reopened; Total row.

## AI prompts

See `prompts/README.md`: Plan task management sync for your data; Explain the task management sync code; Grow the task system; Debug the task management sync; Refactor the task management sync for production.

## Troubleshooting

- **ReferenceError: Tasks is not defined** — The advanced service is not enabled: Services (+) → Google Tasks API → Add, identifier Tasks.
- **Task list not found** — Type the list's exact title in Task Settings, or set Create List If Missing to Yes.
- **Script function not found: syncTasks** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.
- **ReferenceError: "Tasks" is not defined** — Add the Google Tasks API under Services in the editor (identifier Tasks), then run again.

## Reset

Delete the practice list in Google Tasks and clear Task ID, Sync Status and Last Synced in the sheet.

## Extension idea

**A weekly summary draft.** Add draftWeeklySummary(): a Gmail draft to the team lead with the owner table and the overdue tasks' titles, prepared once per week.

- Never send.
- One draft per ISO week, remembered in Script Properties.
- Use the same counts as summarizeTasks().

## Official documentation

- [Tasks service (advanced)](https://developers.google.com/apps-script/advanced/tasks)
- [tasks.list](https://developers.google.com/tasks/reference/rest/v1/tasks/list)
- [tasks.patch](https://developers.google.com/tasks/reference/rest/v1/tasks/patch)
- [Task resource](https://developers.google.com/tasks/reference/rest/v1/tasks)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
