# Project 34 — Email Follow-Up Tracking System

A follow-up tracker that keeps itself up to date: conversations you label Follow-up in Gmail appear in a sheet, each sync reads who wrote last and when, works out the due date from a per-row number of days, and marks rows Overdue, Due today, Waiting or Replied. For overdue rows it prepares a polite follow-up draft once. Gmail is only read, apart from the drafts.

Part of **Google Apps Script — 100 Applications Project Academy**, Gmail and Communication Automation (Collection 4), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/34-email-follow-up-tracking/

## Application overview

**Problem.** Proposals, quotes and contract requests go out and then nothing happens. Nobody notices until a client says they were never chased, or until someone chases a client who replied two days ago. Sticky notes and memory do not scale.

**Who uses it.** Sales, account management, freelancers and anyone waiting on replies from other people.

**Value.** Every conversation that needs an answer is visible with a due date and a status, replies are noticed automatically, and the next nudge is already written.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Use a Gmail label as the list of conversations to track.
- Find a thread again with GmailApp.getThreadById().
- Decide who wrote last by comparing the sender with Session.getEffectiveUser().
- Calculate due dates as calendar days in the spreadsheet's time zone.
- Derive a status from data and keep a manual Done status.
- Prepare follow-up drafts once, only for overdue rows.

## Required services

- GmailApp
- SpreadsheetApp
- Session
- Utilities

## Files

- `solution/Code.gs` — Sync, due dates, statuses and follow-up drafts
- `solution/Tests.gs` — Unit tests for due dates, statuses and text
- `setup/Setup.gs` — Optional: creates the Follow-up label and both sheets
- `solution/appsscript.json` — Manifest: time zone, V8 and the two scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
2. Prepare the data: Run setupFollowUps() once: it creates the Gmail label Follow-up and the two sheets. In Gmail, add the label to a few conversations where you are waiting for a reply.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the Gmail account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **syncFollowUps, then createFollowUpDrafts (or use the Follow-Ups menu after reloading)** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Gmail access is broad. Install the script in a test account or read the list carefully before allowing it. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: The labelled conversations appear as rows with Last Contact, Due and Status; overdue rows get a draft in Gmail Drafts.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Follow-Ups**

```csv
Contact,Email,Topic,Thread ID,Last Contact,Last From,Follow-Up Days,Due,Status,Follow-Up Draft
Ana Silva,ana.silva@example.com,the Q2 proposal,thread-proposal,,,3,,,
Ben Okafor,ben@lakeside.example,the contract,thread-contract,,,3,,,
Farah Haddad,farah@cedar.example,workshop dates,thread-workshop,,,5,,,
George Li,george.li@lilogistics.example,invoice 0042,thread-invoice,,,5,,,
Emma Wong,emma@harborfoods.example,the catalog,thread-catalog,,,7,,Done,
```

**Follow-Up Settings**

```csv
Setting,Value
Label,Follow-up
Default Days,3
Message,"Hi {{First Name}},

Just following up on {{Topic}}. Is there anything you need from me?

Thanks,
Sam"
```

**Fictional mailbox (7 threads)** (simulated Gmail; every person, address and message is made up, `data/sample-mailbox.txt`)

```text
=== Thread thread-proposal · labels: Follow-up
From: Sam Rivera <learner@example.com>
To: Ana Silva <ana.silva@example.com>
Date: 2026-03-09 15:00 UTC
Subject: Proposal for Q2

Here is the proposal.

=== Thread thread-contract · labels: Follow-up
From: learner@example.com
To: Ben Okafor <ben@lakeside.example>
Date: 2026-03-10 14:00 UTC
Subject: Contract signature

Could you sign?

From: Ben Okafor <ben@lakeside.example>
To: learner@example.com
Date: 2026-03-12 16:00 UTC
Subject: Re: Contract signature

Signed, attached.

=== Thread thread-workshop · labels: Follow-up
From: learner@example.com
To: Farah Haddad <farah@cedar.example>
Date: 2026-03-13 15:00 UTC
Subject: Workshop dates

Which dates suit you?

=== Thread thread-invoice · labels: Follow-up
From: george.li@lilogistics.example
To: learner@example.com
Date: 2026-03-10 14:00 UTC
Subject: Invoice 0042

Invoice attached.

From: learner@example.com
To: george.li@lilogistics.example
Date: 2026-03-11 14:00 UTC
Subject: Re: Invoice 0042

Paid today; can you confirm?

=== Thread thread-catalog · labels: Follow-up
From: learner@example.com
To: Emma Wong <emma@harborfoods.example>
Date: 2026-03-02 15:00 UTC
Subject: Catalog request

Catalog attached.

=== Thread thread-partner · labels: Follow-up
From: learner@example.com
To: Lena Berg <lena@harbor.example>
Date: 2026-03-13 16:00 UTC
Subject: Partnership idea

Shall we talk?

=== Thread thread-news
From: news@shop.example
To: learner@example.com
Date: 2026-03-15 11:00 UTC
Subject: Weekly deals

Sale
```

## Expected output

**Follow-Ups after syncFollowUps (columns E–J)** (`syncFollowUps()` on the sample data)

```csv
Contact,Email,Topic,Thread ID,Last Contact,Last From,Follow-Up Days,Due,Status,Follow-Up Draft
Ana Silva,ana.silva@example.com,the Q2 proposal,thread-proposal,2026-03-09 11:00:00,Me,3,2026-03-12,Overdue,
Ben Okafor,ben@lakeside.example,the contract,thread-contract,2026-03-12 12:00:00,Contact,3,2026-03-15,Replied,
Farah Haddad,farah@cedar.example,workshop dates,thread-workshop,2026-03-13 11:00:00,Me,5,2026-03-18,Waiting,
George Li,george.li@lilogistics.example,invoice 0042,thread-invoice,2026-03-11 10:00:00,Me,5,2026-03-16,Due today,
Emma Wong,emma@harborfoods.example,the catalog,thread-catalog,2026-03-02 10:00:00,Me,7,2026-03-09,Done,
Lena Berg,lena@harbor.example,Partnership idea,thread-partner,2026-03-13 12:00:00,Me,3,2026-03-16,Due today,
```

Execution log:

```
Tracked 6 follow-ups: 1 overdue, 2 due today, 1 waiting, 1 replied, 1 done · 1 new thread(s) added. Gmail was not changed.
```

**Execution log of syncFollowUps** (`syncFollowUps()` on the sample data)

Execution log:

```
Tracked 6 follow-ups: 1 overdue, 2 due today, 1 waiting, 1 replied, 1 done · 1 new thread(s) added. Gmail was not changed.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- A sync adds new threads and computes every row — locally verified in the academy simulator
- Syncing never changes Gmail — locally verified in the academy simulator
- Overdue rows get exactly one draft — locally verified in the academy simulator
- Done stays Done — locally verified in the academy simulator
- A bad Default Days stops the run — locally verified in the academy simulator
- Larger data: commas in names, late evenings, you wrote last — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Gmail: a labelled thread appears and a draft is prepared — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** A second sync adds no rows and recomputes the same statuses; a second draft run creates nothing for rows that already have a draft.
- **data is missing:** Missing sheets, wrong headers, an empty label or a bad Default Days stop the run with a message; a missing thread becomes Thread not found.
- **a service fails:** If Gmail fails during a sync nothing is written, so the previous statuses stay.
- **permissions:** The current spreadsheet and Gmail (https://mail.google.com/). The script reads threads and creates drafts only.
- **resources created or modified:** Writes the Follow-Ups sheet and creates follow-up drafts. Never sends, never changes labels or read states.
- **recovery:** Delete an unwanted draft in Gmail and clear its Follow-Up Draft cell; correct statuses by syncing again.

## Exercises

See `exercises/README.md`: Read the tracker; A different default; Who is late, and by how much; Test the month boundary; Weekdays only.

## AI prompts

See `prompts/README.md`: Plan follow-up tracker for your data; Explain the follow-up tracker code; Grow the follow-up tracker; Debug the follow-up tracker; Refactor the follow-up tracker for production.

## Troubleshooting

- **Every row says Replied** — The script runs as a different account from the one that sent the messages. Run it from the mailbox you send from.
- **No rows are added** — The Label setting must match the Gmail label name exactly, for example Follow-up.
- **Exception: Invalid email: …** — A recipient cell contains something that is not an email address, or two addresses without a comma. Fix the cell; the script reports these rows instead of creating a draft.
- **Service invoked too many times for one day: gmail** — Gmail has daily quotas for Apps Script. Run on a smaller batch (the maximum per run is a setting) and try again the next day.
- **Script function not found: syncFollowUps, then createFollowUpDrafts (or use the Follow-Ups menu after reloading)** — Save the project (Ctrl+S / Cmd+S) and choose syncFollowUps, then createFollowUpDrafts (or use the Follow-Ups menu after reloading) in the function menu before clicking Run.

## Reset

Delete the practice drafts, clear the rows of Follow-Ups below the header, and remove the label in Gmail if you no longer need it.

## Extension idea

**A morning digest.** Every weekday at 8 a.m. a trigger syncs and creates drafts, then writes a short Today section at the top of a Digest sheet listing overdue and due-today rows.

- One time-driven trigger created by a setup function.
- The digest lists contact, topic and days overdue.
- Nothing is sent; drafts are created as before.
- A second trigger is never created.

## Official documentation

- [GmailApp.getThreadById()](https://developers.google.com/apps-script/reference/gmail/gmail-app#getThreadById(String))
- [Session.getEffectiveUser()](https://developers.google.com/apps-script/reference/base/session#getEffectiveUser())
- [GmailApp.createDraft()](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
