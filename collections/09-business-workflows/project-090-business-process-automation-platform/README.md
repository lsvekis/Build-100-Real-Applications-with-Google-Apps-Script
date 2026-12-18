# Project 90 — Complete Business Process Automation Platform

The capstone of Collection 9: one Apps Script that runs many request workflows (purchases, leave, travel) entirely from configuration sheets. Rules says how each workflow's requests are validated, Steps lists the approvals in order with conditions such as amount>1000, Roles says who approves, and Templates holds every notification's text. Each run moves every request at most one step: new requests are validated and sent to their first approver, decisions move them on or close them, every notification is a Gmail draft and every change is recorded in History. A daily report counts requests by workflow and status, and a lock and two controlled triggers make it safe to leave running.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Automation and Business Workflows (Collection 9), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/90-business-process-automation-platform/

## Application overview

**Problem.** Every team builds its own approval spreadsheet with its own script, and each one handles validation, approvals, emails and history a little differently, or not at all. Changing an approval limit means editing code.

**Who uses it.** Operations teams and Workspace developers who support several approval processes for an organization.

**Value.** New workflows, approval limits, approvers and messages are rows in a sheet. Every request follows the same tested path with the same audit trail.

Difficulty: Advanced · Learning time: 95 min · Video: 12 min quick / 34 min complete

## Learning objectives

- Drive several workflows from configuration sheets instead of code.
- Validate configuration before touching any request.
- Validate requests with reusable rules and report every problem.
- Route approvals through ordered, conditional steps.
- Fill notification templates and keep every message a draft.
- Record an audit history, report by status and run safely on triggers.

## Required services

- SpreadsheetApp
- GmailApp (drafts only)
- LockService
- ScriptApp (triggers)

## Files

- `solution/Code.gs` — Configuration, validation, routing, templates, history, report and triggers
- `solution/Tests.gs` — Unit tests (no sheets, no drafts)
- `setup/Setup.gs` — Optional: configuration sheets and a practice request
- `solution/appsscript.json` — Manifest: Gmail and triggers
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Gmail drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Gmail drafts.
2. Prepare the data: Run setupPlatform(): it creates Rules, Steps, Roles (every role is you), Templates, Requests with one practice request, and History.
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **processAll and dailyReport (or the Workflows menu after reloading); installTriggers when it works.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: An approval draft for R-1 appears; after you write Approved and process again it moves to Finance; History records each move; Sent stays empty.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Requests**

```csv
ID,Workflow,Requester,Title,Amount,Details,Status,Step,Approver,Decision,Note
R-1,Purchase,ana@northwind.example,Laptop stand,80,,,,,,
R-2,Purchase,ben@northwind.example,Design software licence,1500,,Pending,Manager,maya@northwind.example,Approved,Waiting for Manager
R-3,Purchase,keiko@northwind.example,Meeting room chairs,900,,Pending,Manager,maya@northwind.example,Approved,Waiting for Manager
R-4,Leave,luis@northwind.example,Holiday,,,,,,,
R-5,Travel,farah@northwind.example,Client visit Montreal,6200,Train and two nights,,,,,
R-6,Travel,george@northwind.example,Conference in Berlin,2400,Flights and hotel,Pending,Director,director@northwind.example,Rejected,Waiting for Director
R-7,Leave,omar@northwind.example,Day off,,20 March,Approved,,,,Approved
R-8,Purchase,lena@northwind.example,Second monitor,300,,Pending,Manager,maya@northwind.example,,Waiting for Manager
```

**Rules**

```csv
Workflow,Field,Rule
Purchase,Title,required
Purchase,Amount,number>0
Leave,Details,required
Travel,Amount,number>0
Travel,Amount,max:5000
```

**Steps**

```csv
Workflow,Role,Condition
Purchase,Manager,always
Purchase,Finance,amount>1000
Leave,Manager,always
Travel,Manager,always
Travel,Director,amount>2000
```

**Roles**

```csv
Role,Email
Manager,maya@northwind.example
Finance,finance@northwind.example
Director,director@northwind.example
```

**Templates**

```csv
Key,Subject,Body
approval,Approval needed: {{ID}} {{Title}},"Hi,

{{Requester}} asks for approval of {{Workflow}} request {{ID}}: {{Title}} ({{Amount}}).

Write Approved or Rejected in the Decision column.

Operations"
approved,Approved: {{ID}} {{Title}},"Hi,

Your {{Workflow}} request {{ID}} ({{Title}}) is approved.

Operations"
rejected,Not approved: {{ID}} {{Title}},"Hi,

Your {{Workflow}} request {{ID}} ({{Title}}) was not approved.

Operations"
changes,Changes needed: {{ID}} {{Title}},"Hi,

Please fix your {{Workflow}} request {{ID}}: {{Note}}.

Operations"
```

**History**

```csv
Time,ID,Event,Detail
2026-03-13 11:00:00,R-7,approved by Manager,Pending → Approved; final
```

## Expected output

**Requests after processAll** (`processAll()` on the sample data)

```csv
ID,Workflow,Requester,Title,Amount,Details,Status,Step,Approver,Decision,Note
R-1,Purchase,ana@northwind.example,Laptop stand,80,,Pending,Manager,maya@northwind.example,,Waiting for Manager
R-2,Purchase,ben@northwind.example,Design software licence,1500,,Pending,Finance,finance@northwind.example,,Waiting for Finance
R-3,Purchase,keiko@northwind.example,Meeting room chairs,900,,Approved,,,,Approved
R-4,Leave,luis@northwind.example,Holiday,,,Needs changes,,,,Details is required. Fix it and clear Status to resubmit.
R-5,Travel,farah@northwind.example,Client visit Montreal,6200,Train and two nights,Needs changes,,,,Amount must be at most 5000. Fix it and clear Status to resubmit.
R-6,Travel,george@northwind.example,Conference in Berlin,2400,Flights and hotel,Rejected,Director,director@northwind.example,,Rejected at Director
R-7,Leave,omar@northwind.example,Day off,,20 March,Approved,,,,Approved
R-8,Purchase,lena@northwind.example,Second monitor,300,,Pending,Manager,maya@northwind.example,,Waiting for Manager
```

Execution log:

```
Processed: 1 started, 1 to the next step, 1 approved, 1 rejected, 2 need changes, 0 to check. 6 draft(s) prepared; nothing was sent.
```

**History after processAll** (`processAll()` on the sample data)

```csv
Time,ID,Event,Detail
2026-03-13 11:00:00,R-7,approved by Manager,Pending → Approved; final
2026-03-16 09:00:00,R-1,submitted,New → Pending; waiting for Manager
2026-03-16 09:00:00,R-2,approved by Manager,Pending → Pending; waiting for Finance
2026-03-16 09:00:00,R-3,approved by Manager,Pending → Approved; final
2026-03-16 09:00:00,R-4,validated,New → Needs changes; Details is required
2026-03-16 09:00:00,R-5,validated,New → Needs changes; Amount must be at most 5000
2026-03-16 09:00:00,R-6,rejected,Pending → Rejected; by Director
```

Execution log:

```
Processed: 1 started, 1 to the next step, 1 approved, 1 rejected, 2 need changes, 0 to check. 6 draft(s) prepared; nothing was sent.
```

**Execution log of processAll** (`processAll()` on the sample data)

Execution log:

```
Processed: 1 started, 1 to the next step, 1 approved, 1 rejected, 2 need changes, 0 to check. 6 draft(s) prepared; nothing was sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- One run — locally verified in the academy simulator
- Notifications are drafts — locally verified in the academy simulator
- A second run changes nothing — locally verified in the academy simulator
- The daily report — locally verified in the academy simulator
- Larger: unknown workflow and unclear decision — locally verified in the academy simulator
- Invalid configuration changes nothing — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup, menu and triggers — locally verified in the academy simulator
- The real platform — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Each request moves at most one step and only on a person's decision; decisions are cleared once used; final statuses are skipped; triggers are installed once per handler.
- **data is missing:** Every validation problem is listed for the requester; unknown workflows, statuses and decisions are written to the Note; configuration errors stop the run before any change.
- **a service fails:** An error on one request (for example a role without an email) is written to its Note and the others continue. Nothing is retried automatically; the next run continues from the sheet.
- **permissions:** The current spreadsheet, Gmail (https://mail.google.com/, needed for drafts; nothing is sent) and triggers (https://www.googleapis.com/auth/script.scriptapp).
- **resources created or modified:** Writes Requests, History and Report, creates Gmail drafts and installs two triggers when asked. It never sends, deletes or approves on anyone's behalf.
- **recovery:** Fix configuration or data and run again. To redo a step, set Status and Step back by hand and add a History row explaining why. Delete unwanted drafts in Gmail.

## Exercises

See `exercises/README.md`: Read one run; Report at six; Who is holding things up?; Test the boundary; Name the approver in History.

## AI prompts

See `prompts/README.md`: Plan business process automation platform for your data; Explain the business process automation platform code; Grow the platform; Debug the business process automation platform; Refactor the business process automation platform for production.

## Troubleshooting

- **Rules: unknown rule …** — Use required, number>0, email or max:N (for example max:5000).
- **Role … has no email on the Roles sheet.** — Add the role and its email address to Roles.
- **Script function not found: processAll** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Remove the two triggers, delete the drafts and the Rules, Steps, Roles, Templates, Requests, History and Report sheets.

## Extension idea

**Reminders for slow approvals.** Once a day, prepare one reminder draft per approver listing requests that have waited more than 3 days at their step.

- Waiting time comes from History.
- At most one reminder per approver per day.
- Drafts only.

## Official documentation

- [GmailApp.createDraft](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))
- [LockService](https://developers.google.com/apps-script/reference/lock/lock-service)
- [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)
- [Protect ranges and sheets](https://support.google.com/docs/answer/1218656)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
