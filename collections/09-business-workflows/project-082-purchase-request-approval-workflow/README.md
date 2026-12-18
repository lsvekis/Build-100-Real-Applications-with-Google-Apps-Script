# Project 82 — Purchase Request Approval Workflow

A complete purchase approval workflow in Google Sheets. New requests are checked and routed to an approver by amount using a Rules sheet; the approver's decision is the only thing that moves a request forward. Approved requests are checked against the cost center's remaining budget and committed exactly once, under a script lock so two people processing at the same time cannot spend the same money twice. Requesters get draft emails, approvers get one daily reminder draft, and every decision is logged.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Automation and Business Workflows (Collection 9), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/82-purchase-request-approval-workflow/

## Application overview

**Problem.** Purchase requests arrive by email and chat, approvals get lost, and nobody knows how much of a budget is already promised. Approving the same request twice, or two requests that together break the budget, happens more often than anyone admits.

**Who uses it.** Office managers, finance teams and team leads who approve spending.

**Value.** One list of requests with their status, approvals routed by amount, budgets that cannot be overspent by accident and a record of every decision.

Difficulty: Advanced · Learning time: 80 min · Video: 10 min quick / 28 min complete

## Learning objectives

- Model a request's life as explicit states: new, awaiting approval, approved, rejected, on hold.
- Route approvals with rules stored in a sheet instead of code.
- Commit money exactly once and check the remaining budget at approval time.
- Protect shared totals with LockService.
- Send at most one reminder per approver per day with a stored marker.
- Install a time-driven trigger only once.

## Required services

- SpreadsheetApp
- GmailApp
- LockService
- PropertiesService
- ScriptApp (triggers)

## Files

- `solution/Code.gs` — Routing, decisions, budget, reminders and trigger
- `solution/Tests.gs` — Unit tests (no drafts, no triggers)
- `setup/Setup.gs` — Optional: four practice sheets
- `solution/appsscript.json` — Manifest: scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Run setupPurchasing(): it creates Requests (one practice request from you), Rules (every approver is you), Budget and Audit Log. Protect the Decision column (Data → Protect sheets and ranges) so only approvers can edit it.
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **reviewNew, then write Approved in Decision and run processDecisions (or the Purchasing menu after reloading). installReminderTrigger once if you want daily reminders.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: The practice request is Approved, Budget Committed grew by its amount, Gmail Drafts has the approval request and the outcome, Sent is empty; a second run changes nothing; Triggers shows one remindApprovers trigger.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). GmailApp needs this scope; this application only creates drafts.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only for the optional daily reminder trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Requests**

```csv
ID,Submitted,Requester,Item,Supplier,Amount,Cost Center,Status,Approver,Decision,Approver Draft,Requester Draft
PR-1001,2026-03-16 09:00:00,ana.silva@example.com,Standing desk,Deskworks,420,OPS,,,,,
PR-1002,2026-03-16 09:00:00,ben.okafor@example.com,Conference booth,Expo Partners,2400,MKT,,,,,
PR-1003,2026-03-15 09:00:00,keiko.sato@example.com,Laptop,TechSource,"1,250",IT,,,,,
PR-1004,2026-03-10 09:00:00,luis.ortega@example.com,Annual software licences,CloudSoft,6000,IT,Awaiting approval,director@example.com,Approved,r-0040,
PR-1005,2026-03-11 09:00:00,maya.chen@example.com,Trade show travel,Skyways,1500,MKT,Awaiting approval,finance@example.com,Approved,r-0041,
PR-1006,2026-03-12 09:00:00,dev.patel@example.com,Printer toner,Inkline,180,OPS,Awaiting approval,lead@example.com,Rejected,r-0042,
PR-1007,2026-03-09 09:00:00,lena.fischer@example.com,Team offsite venue,Lakeside Lodge,3200,OPS,Awaiting approval,finance@example.com,,r-0043,
PR-1008,2026-03-14 09:00:00,tom.reid@example.com,Projector,AV Hub,900,OPS,Awaiting approval,finance@example.com,,r-0044,
```

**Rules**

```csv
Up to,Approver
500,lead@example.com
5000,finance@example.com
,director@example.com
```

**Budget**

```csv
Cost Center,Budget,Committed
MKT,10000,8200
OPS,20000,4500
IT,15000,14000
```

**Audit Log**

```csv
Time,Request ID,Event,Detail
```

## Expected output

**Requests after reviewNew** (`reviewNew()` on the sample data)

```csv
ID,Submitted,Requester,Item,Supplier,Amount,Cost Center,Status,Approver,Decision,Approver Draft,Requester Draft
PR-1001,2026-03-16 09:00:00,ana.silva@example.com,Standing desk,Deskworks,420,OPS,Awaiting approval,lead@example.com,,r-0101,
PR-1002,2026-03-16 09:00:00,ben.okafor@example.com,Conference booth,Expo Partners,2400,MKT,Awaiting approval,finance@example.com,,r-0102,
PR-1003,2026-03-15 09:00:00,keiko.sato@example.com,Laptop,TechSource,"1,250",IT,Fix: amount is not a number,,,,
PR-1004,2026-03-10 09:00:00,luis.ortega@example.com,Annual software licences,CloudSoft,6000,IT,Awaiting approval,director@example.com,Approved,r-0040,
PR-1005,2026-03-11 09:00:00,maya.chen@example.com,Trade show travel,Skyways,1500,MKT,Awaiting approval,finance@example.com,Approved,r-0041,
PR-1006,2026-03-12 09:00:00,dev.patel@example.com,Printer toner,Inkline,180,OPS,Awaiting approval,lead@example.com,Rejected,r-0042,
PR-1007,2026-03-09 09:00:00,lena.fischer@example.com,Team offsite venue,Lakeside Lodge,3200,OPS,Awaiting approval,finance@example.com,,r-0043,
PR-1008,2026-03-14 09:00:00,tom.reid@example.com,Projector,AV Hub,900,OPS,Awaiting approval,finance@example.com,,r-0044,
```

Execution log:

```
Reviewed 3 new request(s): 2 awaiting approval, 1 to fix. Approval requests are drafts; nothing was sent.
```

**Budget after processDecisions** (`processDecisions()` on the sample data)

```csv
Cost Center,Budget,Committed
MKT,10000,9700
OPS,20000,4500
IT,15000,14000
```

Execution log:

```
Decisions: 1 approved, 1 rejected, 1 on hold, 0 unclear. Nothing was ordered or sent.
```

**Execution log of processDecisions** (`processDecisions()` on the sample data)

Execution log:

```
Decisions: 1 approved, 1 rejected, 1 on hold, 0 unclear. Nothing was ordered or sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- New requests are checked and routed — locally verified in the academy simulator
- Decisions commit the budget — locally verified in the academy simulator
- A second run commits nothing more — locally verified in the academy simulator
- One reminder per approver per day — locally verified in the academy simulator
- Larger: every kind of problem — locally verified in the academy simulator
- No rule, no approver — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup, menu and one trigger — locally verified in the academy simulator
- The real workflow — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** reviewNew only looks at rows with an empty Status; processDecisions skips final states (Approved, Rejected) and reuses an existing requester draft; reminders are marked per approver per day; the trigger is installed once.
- **data is missing:** Invalid requests get Fix: <problem>; an empty Decision is left alone; an unclear one gets Check decision; a Submitted value that is not a date is not reminded; a missing Rules row gives Fix: no approver rule covers ….
- **a service fails:** processDecisions waits up to 10 seconds for the lock and otherwise stops without changes. An error stops the run; rows already processed keep their status and committed amount, and the next run continues with the rest. Draft creation is not retried automatically.
- **permissions:** The current spreadsheet, Gmail (https://mail.google.com/, the scope GmailApp needs; the script only creates drafts) and time-driven triggers (https://www.googleapis.com/auth/script.scriptapp).
- **resources created or modified:** Writes Requests H–L, Budget Committed and the Audit Log; creates Gmail drafts; stores reminded:<approver> in Script Properties; installs one daily trigger when you ask. It never sends email or places orders.
- **recovery:** Fix the data or rules and run again. To undo an approval, reduce Committed by hand, set Status back to Awaiting approval and change the Decision. Delete unwanted drafts in Gmail; remove the trigger under Triggers in the editor.

## Exercises

See `exercises/README.md`: Read the decisions; Remind at 7:00; A budget report; Test a rejection; Possible duplicates.

## AI prompts

See `prompts/README.md`: Plan purchase request approval workflow for your data; Explain the purchase request approval workflow code; Grow the approval workflow; Debug the purchase request approval workflow; Refactor the purchase request approval workflow for production.

## Troubleshooting

- **Another person is processing decisions; nothing was changed.** — Wait a minute and run again; the other run holds the lock.
- **Fix: no approver rule covers …** — Add an open-ended last row (empty Up to) to Rules.
- **Script function not found: reviewNew, then write Approved in Decision and run processDecisions (or the Purchasing menu after reloading). installReminderTrigger once if you want daily reminders.** — Save the project (Ctrl+S / Cmd+S) and choose reviewNew, then write Approved in Decision and run processDecisions (or the Purchasing menu after reloading). installReminderTrigger once if you want daily reminders. in the function menu before clicking Run.

## Reset

Delete the practice drafts, remove the trigger (Triggers in the editor), delete the reminded:… Script Properties and the four sheets.

## Extension idea

**Two approvals for large requests.** Requests over $10,000 need the director and then finance: add a second Decision column and only approve when both said Approved.

- The second approver gets a draft only after the first approves.
- Either rejection rejects the request.
- Budget is committed once, after the second approval.

## Official documentation

- [LockService](https://developers.google.com/apps-script/reference/lock/lock-service)
- [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)
- [PropertiesService](https://developers.google.com/apps-script/reference/properties/properties-service)
- [GmailApp.createDraft](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
