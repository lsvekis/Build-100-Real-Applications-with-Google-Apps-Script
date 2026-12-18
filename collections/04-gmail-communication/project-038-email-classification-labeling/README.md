# Project 38 — Email Classification and Labeling Assistant

An inbox sorting assistant with a safety step: rules in a sheet (sender, subject and body words) propose a label and whether to archive for each thread. The proposals are written to a plan you can read and approve row by row; only approved rows change Gmail, and every change is logged. Nothing is ever deleted, sent or marked as spam.

Part of **Google Apps Script — 100 Applications Project Academy**, Gmail and Communication Automation (Collection 4), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/38-email-classification-labeling/

## Application overview

**Problem.** Gmail filters act silently on every new message, so a badly written filter can hide important email for weeks. Sorting by hand takes time every day.

**Who uses it.** Anyone with a busy inbox, especially shared or team mailboxes where mistakes are costly.

**Value.** Inbox rules anyone can read in a sheet, a preview of exactly what would change, and a log of what did change.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Describe classification rules as data: label, conditions and an archive choice.
- Match a rule only when all of its filled-in conditions match.
- Detect when a thread already has the result, so nothing changes.
- Preview proposed changes and keep earlier approvals by Thread ID.
- Apply approved labels with GmailThread.addLabel() and moveToArchive().
- Log every change so it can be reviewed and undone.

## Required services

- GmailApp
- SpreadsheetApp

## Files

- `solution/Code.gs` — Rules, preview and applying approved labels
- `solution/Tests.gs` — Unit tests for rule matching and settings
- `setup/Setup.gs` — Optional: creates the three sheets with example rules
- `solution/appsscript.json` — Manifest: time zone, V8 and the two scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
2. Prepare the data: Run setupLabels() once: it creates the three sheets with two example rules. Adjust Search to a small part of your inbox first, for example in:inbox newer_than:2d.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the Gmail account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **previewLabels, type Yes on the rows to apply, then applyApprovedLabels (or use the Labels menu after reloading)** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Gmail access is broad. Install the script in a test account or read the list carefully before allowing it. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: Label Plan lists your threads with proposed labels; after applying, the labels appear in Gmail and the changes are in Label Log.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Label Settings**

```csv
Setting,Value
Search,in:inbox
Max Threads,100
```

**Label Rules**

```csv
Label,From Contains,Subject Contains,Body Contains,Archive?
Dev/Alerts,github,,,Yes
Finance,,invoice,,No
Newsletters,,,unsubscribe,Yes
HR,hr@,,,No
Security,bank.example,sign-in,,No
```

**Label Log**

```csv
Time,Thread ID,Subject,Label,Action
```

**Label Plan**

```csv
Apply?,Thread ID,Date,From,Subject,Rule,Label,Archive,Status
Yes,th-build,2026-03-12,noreply@github.example,[shop-site] Build failed on main,2,Dev/Alerts,Yes,Proposed
Yes,th-invoice,2026-03-12,billing@northwind.example,Invoice INV-3302,3,Finance,No,Proposed
Yes,th-deals,2026-03-13,news@shop.example,Weekly deals,4,Newsletters,Yes,Proposed
,th-lunch,2026-03-13,ana.silva@example.com,Lunch Thursday?,,,,No rule
,th-benefits,2026-03-14,hr@northwind.example,Benefits enrolment closes Friday,5,HR,No,Proposed
,th-lk,2026-03-14,billing@lakeside.example,Invoice LK-77,3,Finance,No,No change
,th-contract,2026-03-15,ben@lakeside.example,Re: Contract signature,,,,No rule
,th-signin,2026-03-15,alerts@bank.example,Unusual sign-in to your account,6,Security,No,Proposed
,th-statement,2026-03-16,statements@bank.example,Your March statement,,,,No rule
```

**Fictional mailbox (10 threads)** (simulated Gmail; every person, address and message is made up, `data/sample-mailbox.txt`)

```text
=== Thread th-build
From: GitHub <noreply@github.example>
To: learner@example.com
Date: 2026-03-12 08:00 UTC
Subject: [shop-site] Build failed on main   (unread)

The build for commit 4f2a failed.

=== Thread th-invoice
From: Northwind Billing <billing@northwind.example>
To: learner@example.com
Date: 2026-03-12 15:00 UTC
Subject: Invoice INV-3302

Your invoice is attached. To unsubscribe from billing emails, contact us.

=== Thread th-deals
From: Shop Deals <news@shop.example>
To: learner@example.com
Date: 2026-03-13 11:00 UTC
Subject: Weekly deals   (unread)

Tents 20% off. Click here to unsubscribe.

=== Thread th-lunch
From: Ana Silva <ana.silva@example.com>
To: learner@example.com
Date: 2026-03-13 16:00 UTC
Subject: Lunch Thursday?

Are you free for lunch on Thursday?

=== Thread th-benefits
From: People Team <hr@northwind.example>
To: learner@example.com
Date: 2026-03-14 13:00 UTC
Subject: Benefits enrolment closes Friday

Please choose your plan by Friday.

=== Thread th-lk · labels: Finance
From: billing@lakeside.example
To: learner@example.com
Date: 2026-03-14 15:00 UTC
Subject: Invoice LK-77

Invoice attached.

=== Thread th-contract
From: Ben Okafor <ben@lakeside.example>
To: learner@example.com
Date: 2026-03-15 10:00 UTC
Subject: Re: Contract signature

Signed copy attached.

=== Thread th-signin
From: Bank Alerts <alerts@bank.example>
To: learner@example.com
Date: 2026-03-15 19:00 UTC
Subject: Unusual sign-in to your account   (unread)

We noticed a new sign-in.

=== Thread th-statement
From: Bank <statements@bank.example>
To: learner@example.com
Date: 2026-03-16 06:00 UTC
Subject: Your March statement

Your statement is ready. Sign-in to view it.

=== Thread th-old · labels: Newsletters · archived
From: news@travel.example
To: learner@example.com
Date: 2026-02-10 09:00 UTC
Subject: Winter offers

Unsubscribe here.
```

## Expected output

**Label Plan after previewLabels (columns F–I)** (`previewLabels()` on the sample data)

```csv
Apply?,Thread ID,Date,From,Subject,Rule,Label,Archive,Status
Yes,th-build,2026-03-12 04:00:00,noreply@github.example,[shop-site] Build failed on main,2,Dev/Alerts,Yes,Proposed
Yes,th-invoice,2026-03-12 11:00:00,billing@northwind.example,Invoice INV-3302,3,Finance,No,Proposed
Yes,th-deals,2026-03-13 07:00:00,news@shop.example,Weekly deals,4,Newsletters,Yes,Proposed
,th-lunch,2026-03-13 12:00:00,ana.silva@example.com,Lunch Thursday?,,,,No rule
,th-benefits,2026-03-14 09:00:00,hr@northwind.example,Benefits enrolment closes Friday,5,HR,No,Proposed
,th-lk,2026-03-14 11:00:00,billing@lakeside.example,Invoice LK-77,3,Finance,No,No change
,th-contract,2026-03-15 06:00:00,ben@lakeside.example,Re: Contract signature,,,,No rule
,th-signin,2026-03-15 15:00:00,alerts@bank.example,Unusual sign-in to your account,6,Security,No,Proposed
,th-statement,2026-03-16 02:00:00,statements@bank.example,Your March statement,,,,No rule
```

Execution log:

```
Proposed 5 label change(s) for 9 threads (3 without a rule, 1 already done). Nothing was changed in Gmail.
```

**Execution log of applyApprovedLabels** (`applyApprovedLabels()` on the sample data)

Execution log:

```
Applied 3 change(s): 3 labelled, 2 archived, 1 new label(s); 2 waiting for approval. Nothing was deleted or sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The preview proposes the right labels — locally verified in the academy simulator
- Previewing keeps approvals and changes nothing — locally verified in the academy simulator
- Only approved rows change Gmail, once — locally verified in the academy simulator
- Applying without a plan explains what to do — locally verified in the academy simulator
- A rule with no condition stops the preview — locally verified in the academy simulator
- Larger data: capitals, replies, labelled but not archived — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Gmail: an approved label is applied — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Approved rows become Applied; a second apply skips them, and a new preview shows No change for them.
- **data is missing:** Missing sheets, an empty Search, a bad Max Threads, a rule without a label or without any condition stop the run with a message; a deleted thread becomes Thread not found.
- **a service fails:** Each approved row is applied and logged before the next one, so a failure part-way leaves a correct log; previewing again shows what is left.
- **permissions:** The current spreadsheet and Gmail (https://mail.google.com/). The script adds labels, creates labels it needs and archives approved threads.
- **resources created or modified:** Writes Label Plan and Label Log; adds labels, creates missing labels and archives threads only for approved rows. Never deletes, sends or marks spam.
- **recovery:** Use Label Log: remove the label in Gmail and use Move to inbox for archived threads (or build the undo extension).

## Exercises

See `exercises/README.md`: Read the plan; A label prefix; Labels applied; Test capital letters; Archived means read.

## AI prompts

See `prompts/README.md`: Plan inbox labeling assistant for your data; Explain the inbox labeling assistant code; Grow the labeling assistant; Debug the inbox labeling assistant; Refactor the inbox labeling assistant for production.

## Troubleshooting

- **Every row says No rule** — Rules match lower-case text contained in the sender address, subject or body. Try a shorter word.
- **A nested label appears** — A slash in a label name, such as Dev/Alerts, creates Alerts inside Dev. Use a dash if you want a flat label.
- **Exception: Invalid email: …** — A recipient cell contains something that is not an email address, or two addresses without a comma. Fix the cell; the script reports these rows instead of creating a draft.
- **Service invoked too many times for one day: gmail** — Gmail has daily quotas for Apps Script. Run on a smaller batch (the maximum per run is a setting) and try again the next day.
- **Script function not found: previewLabels, type Yes on the rows to apply, then applyApprovedLabels (or use the Labels menu after reloading)** — Save the project (Ctrl+S / Cmd+S) and choose previewLabels, type Yes on the rows to apply, then applyApprovedLabels (or use the Labels menu after reloading) in the function menu before clicking Run.

## Reset

Remove the practice labels in Gmail (Settings → Labels) and move archived threads back with Move to inbox; clear Label Log and delete Label Plan.

## Extension idea

**Undo from the log.** Add undoLabels(): for log rows you mark Undo = Yes, remove the label from the thread and move it back to the inbox if it was archived, then mark the log row Undone.

- Only rows marked Undo = Yes.
- Removes only the label the log names.
- Moves back to the inbox only if the log says Archived.
- Never deletes labels or threads.

## Official documentation

- [GmailThread.addLabel()](https://developers.google.com/apps-script/reference/gmail/gmail-thread#addLabel(GmailLabel))
- [GmailThread.moveToArchive()](https://developers.google.com/apps-script/reference/gmail/gmail-thread#moveToArchive())
- [GmailApp.createLabel()](https://developers.google.com/apps-script/reference/gmail/gmail-app#createLabel(String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
