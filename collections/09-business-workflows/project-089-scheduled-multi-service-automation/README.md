# Project 89 — Scheduled Multi-Service Automation System

A scheduled job that coordinates Gmail, Sheets, Script Properties, LockService and a time-driven trigger. Every hour it collects new order emails into an Orders sheet, summarizes orders per day and, once a day after 8:00, prepares a digest draft for the manager. It is built to be left alone: exactly one trigger, one run at a time, a pause switch, a batch limit per run, a Runs log with attempts, and a retry policy that retries only safe reads with growing waits. A step that creates something is tried once and resumed on the next run. Nothing is sent.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Automation and Business Workflows (Collection 9), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/89-scheduled-multi-service-automation/

## Application overview

**Problem.** Scheduled scripts fail in ways interactive ones do not: two runs overlap, a trigger is installed twice, a brief Google outage stops the night's work, a retry sends the same message twice, or one run tries to do too much and times out.

**Who uses it.** Developers and operations staff who run unattended Apps Script automations for a team.

**Value.** A job you can trust overnight, with a log that shows what each run did and how many attempts it took.

Difficulty: Advanced · Learning time: 85 min · Video: 10 min quick / 30 min complete

## Learning objectives

- Coordinate several services as ordered steps that stop at the first failure.
- Keep exactly one trigger and one running execution at a time.
- Retry only transient errors on safe, repeatable steps, with exponential backoff.
- Never retry a step that creates something; resume it on the next run instead.
- Limit each run's batch so long backlogs are processed over several runs.
- Record every step's result and attempts in a run log, with a pause switch for operators.

## Required services

- ScriptApp (triggers)
- LockService
- SpreadsheetApp
- GmailApp (read and drafts)
- PropertiesService
- Utilities.sleep

## Files

- `solution/Code.gs` — Steps, retry policy, lock, trigger and run log
- `solution/Tests.gs` — Unit tests for retries and parsing
- `setup/Setup.gs` — Optional: Settings (paused), Orders and Runs
- `solution/appsscript.json` — Manifest: Gmail and triggers
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Gmail drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Gmail drafts.
2. Prepare the data: Run setupAutomation(): it creates Settings (with you as manager and Paused = Yes), Orders and Runs. Label a test email orders with a subject like Order #1001 - 2 items - $25.00.
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: digest:<yyyy-MM-dd> is written by the script; you never type it.
6. Advanced services: None.
7. Choose **Set Paused to No, then runJob (or Automation → Run now). Install the hourly trigger when it works.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: The order appears once in Orders, Runs shows three steps, and after 8:00 one digest draft is in Gmail Drafts.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Settings**

```csv
Setting,Value
Manager Email,ops@northwind.example
Paused,No
```

**Orders**

```csv
Message ID,Received,Order,Customer,Amount,Status
msg-o1,2026-03-15 10:00:00,#1040,Ana Silva <ana@birch.example>,59.9,New
msg-o2,2026-03-15 12:30:00,#1041,Ben Okafor <ben@lakeside.example>,24,New
```

**Runs**

```csv
Time,Run ID,Step,Result,Attempts,Detail
2026-03-16 08:00:00,run-20260316-0800,collect,Success,1,0 new order email(s)
```

**Fictional mailbox (8 threads)** (simulated Gmail; every person, address and message is made up, `data/sample-mailbox.txt`)

```text
=== Thread msg-o1 · labels: orders
From: Ana Silva <ana@birch.example>
To: shop@northwind.example
Date: 2026-03-15 14:00 UTC
Subject: Order #1040 - 2 items - $59.90

Order details.

=== Thread msg-o2 · labels: orders
From: Ben Okafor <ben@lakeside.example>
To: shop@northwind.example
Date: 2026-03-15 16:30 UTC
Subject: Order #1041 - 1 item - $24.00

Order details.

=== Thread msg-o3 · labels: orders
From: Keiko Sato <keiko@sato.example>
To: shop@northwind.example
Date: 2026-03-15 22:10 UTC
Subject: Order #1042 - 5 items - $210.75

Order details.

=== Thread msg-o4 · labels: orders
From: Luis Ortega <luis@ortega.example>
To: shop@northwind.example
Date: 2026-03-16 01:30 UTC
Subject: Order #1043 - 3 items - $1,129.50

Order details.

=== Thread msg-o5 · labels: orders
From: Luis Ortega <luis@ortega.example>
To: shop@northwind.example
Date: 2026-03-16 03:00 UTC
Subject: Question about order 1043

Order details.

=== Thread msg-o6 · labels: orders
From: Farah Haddad <farah@cedar.example>
To: shop@northwind.example
Date: 2026-03-16 12:15 UTC
Subject: Order #1044 - 1 item - $15.00

Order details.

=== Thread msg-o7 · labels: orders
From: George Li <george@lilogistics.example>
To: shop@northwind.example
Date: 2026-03-16 12:40 UTC
Subject: Order #1045 - 2 items - $48.00

Order details.

=== Thread th-news
From: News <news@tools.example>
To: shop@northwind.example
Date: 2026-03-16 10:00 UTC
Subject: Order #9999 - our newsletter - $0.00

Not an order.
```

## Expected output

**Runs after one run** (`runJob()` on the sample data)

```csv
Time,Run ID,Step,Result,Attempts,Detail
2026-03-16 08:00:00,run-20260316-0800,collect,Success,1,0 new order email(s)
2026-03-16 09:00:00,run-20260316-0900,collect,Success,1,4 new order email(s); 1 left for the next run
2026-03-16 09:00:00,run-20260316-0900,summarize,Success,1,2 day(s) summarized
2026-03-16 09:00:00,run-20260316-0900,digest,Success,1,digest draft for 2026-03-15 prepared
```

Execution log:

```
run-20260316-0900 finished: collect, summarize, digest.
```

**Summary after one run** (`runJob()` on the sample data)

```csv
Day,Orders,Total
2026-03-15,4,1424.15
2026-03-16,1,15
```

Execution log:

```
run-20260316-0900 finished: collect, summarize, digest.
```

**Execution log of runJob** (`runJob()` on the sample data)

Execution log:

```
run-20260316-0900 finished: collect, summarize, digest.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- One full run — locally verified in the academy simulator
- The digest draft — locally verified in the academy simulator
- A second run continues and repeats nothing — locally verified in the academy simulator
- Transient errors are retried, then reported — locally verified in the academy simulator
- A failed draft is not retried in the same run — locally verified in the academy simulator
- Exactly one trigger — locally verified in the academy simulator
- Invalid settings stop everything — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup starts paused — locally verified in the academy simulator
- The real job — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Orders are keyed by message ID, Summary is rewritten, and the digest is remembered per day in Script Properties; overlapping runs are skipped by the lock; installTrigger keeps one trigger.
- **data is missing:** Subjects without an order number and amount are marked for checking and left out of the totals; a missing Summary sheet is created; an invalid Manager Email stops the run before any step.
- **a service fails:** Transient errors on the Gmail search are retried twice with 1 s and 2 s waits; other errors and the digest are not retried. The run logs the failure, stops, and the next run resumes; finished work is kept.
- **permissions:** The current spreadsheet, Gmail (https://mail.google.com/, needed for drafts; the script only reads and drafts) and triggers (https://www.googleapis.com/auth/script.scriptapp).
- **resources created or modified:** Appends to Orders and Runs, rewrites Summary, stores digest:<day> in Script Properties, creates one Gmail draft per day and keeps one hourly trigger. It never sends, labels or deletes email.
- **recovery:** Set Paused to Yes to stop. Fix the cause shown in Runs and run again. To redo a digest, delete the draft and the digest:<day> property. Remove the trigger with the menu.

## Exercises

See `exercises/README.md`: Read the run log; Every two hours; Last run status; Rate limits are transient; Mark collected emails.

## AI prompts

See `prompts/README.md`: Plan scheduled automation for your data; Explain the scheduled automation code; Grow the scheduled job; Debug the scheduled automation; Refactor the scheduled automation for production.

## Troubleshooting

- **Paused: Settings says Paused = Yes** — Change Paused to No on the Settings sheet.
- **Skipped: the previous run is still working** — Wait for the running execution to finish; check Executions in the editor.
- **Script function not found: Set** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Remove the trigger, delete the drafts, the digest:… Script Properties and the Settings, Orders, Summary and Runs sheets.

## Extension idea

**An alert after repeated failures.** When the same step has failed in three runs in a row, prepare one alert draft to the manager naming the step and the last error.

- At most one alert per step per day.
- No alert for a single failure.
- The draft is never sent.

## Official documentation

- [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)
- [LockService](https://developers.google.com/apps-script/reference/lock/lock-service)
- [Quotas and limits](https://developers.google.com/apps-script/guides/services/quotas)
- [Utilities.sleep](https://developers.google.com/apps-script/reference/utilities/utilities#sleep(Integer))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
