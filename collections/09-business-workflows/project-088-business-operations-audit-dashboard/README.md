# Project 88 — Business Operations Audit Dashboard

Operational monitoring for spreadsheet automations. Every workflow writes one row per action to a shared Audit Log: time, workflow, run ID, record, action, result and message. This project turns that log into a Dashboard with runs, failures, the last run and a status per workflow (OK, Failing or Stale), an Unresolved sheet listing the records whose latest attempt failed, oldest first, and a summary of failures by cause. It only reads the log and rewrites its own two sheets.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Automation and Business Workflows (Collection 9), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/88-business-operations-audit-dashboard/

## Application overview

**Problem.** Automations fail quietly. A receipt check stopped running last week, a template ID went missing this morning, and nobody knows which records still need attention because the evidence is spread over execution logs nobody reads.

**Who uses it.** Operations leads, administrators and developers who run several Apps Script workflows for a team.

**Value.** One place to see which workflows are healthy, which records still need a person, and which causes keep coming back.

Difficulty: Advanced · Learning time: 75 min · Video: 9 min quick / 26 min complete

## Learning objectives

- Design an audit row that every workflow can write with one helper.
- Summarize activity per workflow: runs, actions, failures and the last run.
- Tell Failing from Stale with explicit status rules.
- Find unresolved records by their latest attempt, ordered by time.
- Group failures by cause to find the problems worth fixing first.
- Validate monitoring settings before rewriting any output.

## Required services

- SpreadsheetApp

## Files

- `solution/Code.gs` — Audit helper, dashboard, unresolved records and causes
- `solution/Tests.gs` — Unit tests on plain rows
- `setup/Setup.gs` — Optional: Settings and Audit Log with practice rows
- `solution/appsscript.json` — Manifest: the current spreadsheet only
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Run setupAudit(): it creates Settings and Audit Log with two practice rows written by logAction_.
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **buildDashboard, unresolvedRecords and failureSummary (or the Audit menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Dashboard shows Practice as Failing; Unresolved lists R-2; the failure summary shows Value missing 1.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Settings**

```csv
Setting,Value
Stale hours,72
```

**Audit Log**

```csv
Time,Workflow,Run ID,Record,Action,Result,Message
2026-03-15 09:00:00,Onboarding,on-0315,E-1,create folder,Success,
2026-03-15 09:00:00,Onboarding,on-0315,E-1,create tasks,Success,
2026-03-15 09:01:00,Onboarding,on-0315,E-2,create folder,Failed,Folder not found: 1AbC
2026-03-10 11:00:00,Expenses,ex-0310,X-1,check receipt,Success,
2026-03-10 11:00:00,Expenses,ex-0310,X-2,check receipt,Failed,Receipt not found: 77a
2026-03-10 11:01:00,Expenses,ex-0310,X-3,check receipt,Failed,Receipt not found: 91b
2026-03-16 08:45:00,CRM,cr-0316b,C-105,follow-up,Success,
2026-03-16 08:45:00,CRM,cr-0316b,C-106,follow-up,Success,
2026-03-16 07:00:00,CRM,cr-0316a,C-105,follow-up,Failed,Task list not found: list-old
2026-03-16 07:00:00,CRM,cr-0316a,C-106,follow-up,Failed,Task list not found: list-old
2026-03-16 08:00:00,Onboarding,on-0316,E-2,create folder,Success,
2026-03-16 08:01:00,Onboarding,on-0316,E-3,create document,Failed,Template not found: 9XyZ
2026-03-16 08:30:00,Purchasing,pu-0316,PR-7,decide,Success,
2026-03-16 08:30:00,Purchasing,pu-0316,PR-8,decide,Success,
2026-03-16 08:31:00,Purchasing,pu-0316,PR-9,decide,Failed,Budget center missing: OPS
2026-03-16 08:50:00,Support,su-0316,T-1005,import,Success,
2026-03-16 08:50:00,Support,su-0316,T-1006,import,Success,
```

## Expected output

**Dashboard** (`buildDashboard()` on the sample data)

```csv
Workflow,Runs,Actions,Failed,Failure %,Last run,Last run failures,Status
Onboarding,2,5,2,40,2026-03-16 08:01:00,1,Failing
Expenses,1,3,2,67,2026-03-10 11:01:00,2,Stale
CRM,2,4,2,50,2026-03-16 08:45:00,0,OK
Purchasing,1,3,1,33,2026-03-16 08:31:00,1,Failing
Support,1,2,0,0,2026-03-16 08:50:00,0,OK
```

Execution log:

```
Dashboard: 5 workflow(s), 17 action(s), 7 failed; 2 failing, 1 stale, 2 OK.
```

**Unresolved** (`unresolvedRecords()` on the sample data)

```csv
Workflow,Record,Failures,First failure,Last failure,Last message,Age (h)
Expenses,X-2,1,2026-03-10 11:00:00,2026-03-10 11:00:00,Receipt not found: 77a,142
Expenses,X-3,1,2026-03-10 11:01:00,2026-03-10 11:01:00,Receipt not found: 91b,141
Onboarding,E-3,1,2026-03-16 08:01:00,2026-03-16 08:01:00,Template not found: 9XyZ,0
Purchasing,PR-9,1,2026-03-16 08:31:00,2026-03-16 08:31:00,Budget center missing: OPS,0
```

Execution log:

```
Unresolved: 4 record(s); oldest Expenses X-2 (142 h).
```

**Execution log of failureSummary** (`failureSummary()` on the sample data)

Execution log:

```
Failures by cause: Receipt not found 2, Task list not found 2, Folder not found 1, Template not found 1, Budget center missing 1.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The dashboard — locally verified in the academy simulator
- Rebuilding gives the same dashboard — locally verified in the academy simulator
- Unresolved records — locally verified in the academy simulator
- Failures by cause — locally verified in the academy simulator
- Larger: skipped rows are counted — locally verified in the academy simulator
- Invalid: nothing is written — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real dashboard — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** The log is only read; Dashboard and Unresolved are rewritten from it, so running again gives the same result.
- **data is missing:** Rows without a date, workflow or known result are skipped and counted in the log; an empty log gives an empty dashboard.
- **a service fails:** Settings are checked before anything is written; if a write fails, run again: the views are rebuilt from the log. Nothing is retried automatically.
- **permissions:** The current spreadsheet only (https://www.googleapis.com/auth/spreadsheets.currentonly).
- **resources created or modified:** Reads Audit Log and Settings; rewrites Dashboard and Unresolved; logAction_ appends to Audit Log when your workflows call it.
- **recovery:** Fix the setting or the bad log rows and run again. Never edit audit rows to change the dashboard; add a new row instead.

## Exercises

See `exercises/README.md`: Read the dashboard; Newest first; Runs today; Stale beats failing; A total row.

## AI prompts

See `prompts/README.md`: Plan operations audit dashboard for your data; Explain the operations audit dashboard code; Grow the audit dashboard; Debug the operations audit dashboard; Refactor the operations audit dashboard for production.

## Troubleshooting

- **Stale hours must be a number of hours** — Type a plain number such as 72 in Settings.
- **A workflow is missing** — It has not written any audit rows yet; add logAction_ calls to it.
- **Script function not found: buildDashboard, unresolvedRecords and failureSummary (or the Audit menu after reloading).** — Save the project (Ctrl+S / Cmd+S) and choose buildDashboard, unresolvedRecords and failureSummary (or the Audit menu after reloading). in the function menu before clicking Run.

## Reset

Delete the Settings, Audit Log, Dashboard and Unresolved sheets.

## Extension idea

**A morning alert draft.** Every morning, prepare one Gmail draft to the operations lead when any workflow is Failing or Stale, listing them and the oldest unresolved records.

- At most one draft per day.
- No draft when everything is OK.
- The draft is never sent.

## Official documentation

- [Sheet.appendRow](https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object))
- [Range.setValues](https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object))
- [Apps Script logging](https://developers.google.com/apps-script/guides/logging)
- [Best practices](https://developers.google.com/apps-script/guides/support/best-practices)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
