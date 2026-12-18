# Project 33 — Gmail Email Analytics Dashboard

A read-only dashboard for a shared support mailbox: a Gmail search chosen in a settings sheet selects the threads, and the script records only metadata (who wrote, when, how many messages, attachments and whether the team has replied) to report volume, first reply times, the busiest weekday and the senders who write most. It never reads message text and never changes the mailbox.

Part of **Google Apps Script — 100 Applications Project Academy**, Gmail and Communication Automation (Collection 4), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/33-gmail-email-analytics-dashboard/

## Application overview

**Problem.** The support lead is asked every Monday how many customers wrote last month, how fast the team answered and who is still waiting. The answer takes an hour of scrolling, and it is a guess. Exporting the mailbox to a tool would copy private message text out of Gmail.

**Who uses it.** Support leads, office managers and anyone responsible for a shared or busy inbox.

**Value.** A refreshable dashboard of the numbers that matter, built from metadata only, so it can be shared without exposing what customers wrote.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Select threads with GmailApp.search() and a query kept in a sheet.
- Read message metadata (sender, date, attachments) without reading message text.
- Measure first reply time from the order of messages in a thread.
- Group threads by sender domain and weekday.
- Build a dashboard that is safe to refresh and never changes the mailbox.
- Explain the privacy difference between metadata and content.

## Required services

- GmailApp
- SpreadsheetApp
- Utilities

## Files

- `solution/Code.gs` — Search, metadata rows, metrics and senders
- `solution/Tests.gs` — Unit tests for addresses, grouping, metrics and settings
- `setup/Setup.gs` — Optional: creates Analytics Settings for your own inbox
- `solution/appsscript.json` — Manifest: time zone, V8 and the two scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
2. Prepare the data: Run setupAnalytics() once: it creates Analytics Settings with the query in:inbox newer_than:30d and your own domain as Team Domain. Change the Query to the label your team uses.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the Gmail account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **analyzeMailbox (or reload the spreadsheet and use Email Analytics → Refresh dashboard)** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Gmail access is broad. Install the script in a test account or read the list carefully before allowing it. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: Email Metrics shows a thread count that matches the same search typed into Gmail.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Analytics Settings**

```csv
Setting,Value
Query,label:support newer_than:30d
Team Domain,northwind.example
Max Threads,100
```

**Fictional mailbox (9 threads)** (simulated Gmail; every person, address and message is made up, `data/sample-mailbox.txt`)

```text
=== Thread thread-login · labels: Support
From: Ben Okafor <ben@lakeside.example>
To: support@northwind.example
Date: 2026-03-09 14:00 UTC
Subject: Login problem

I cannot sign in since this morning.

From: Maya Chen <maya@northwind.example>
To: ben@lakeside.example
Date: 2026-03-09 16:30 UTC
Subject: Re: Login problem

Please try the reset link.

=== Thread thread-invoice · labels: Support
From: Ana Silva <ana.silva@example.com>
To: support@northwind.example
Date: 2026-03-10 13:30 UTC
Subject: Invoice question
Attachment: invoice-0310.pdf (application/pdf)

Line 3 looks doubled.

From: Omar Haddad <omar@northwind.example>
To: ana.silva@example.com
Date: 2026-03-11 13:30 UTC
Subject: Re: Invoice question

You are right; a corrected invoice is attached.

=== Thread thread-export · labels: Support
From: Farah Haddad <farah@cedar.example>
To: support@northwind.example
Date: 2026-03-12 19:00 UTC
Subject: Cannot export report   (unread)

Export button does nothing.

=== Thread thread-dark · labels: Support, Ideas
From: george.li@lilogistics.example
To: support@northwind.example
Date: 2026-03-12 15:00 UTC
Subject: Feature request: dark mode

Please add dark mode.

From: Maya Chen <maya@northwind.example>
To: george.li@lilogistics.example
Date: 2026-03-12 18:00 UTC
Subject: Re: Feature request: dark mode

Thanks, noted.

From: george.li@lilogistics.example
To: maya@northwind.example
Date: 2026-03-12 18:20 UTC
Subject: Re: Feature request: dark mode

Thank you!

=== Thread thread-reset · labels: Support
From: Ben Okafor <ben@lakeside.example>
To: support@northwind.example
Date: 2026-03-13 12:00 UTC
Subject: Password reset

The reset link expired.

From: Maya Chen <maya@northwind.example>
To: ben@lakeside.example
Date: 2026-03-13 12:30 UTC
Subject: Re: Password reset

New link sent.

=== Thread thread-damaged · labels: Support
From: Emma Wong <emma@harborfoods.example>
To: support@northwind.example
Date: 2026-03-14 15:00 UTC
Subject: Order damaged   (unread)
Attachment: box.jpg (image/jpeg)

The box arrived crushed.

=== Thread thread-login2 · labels: Support
From: Ben Okafor <ben@lakeside.example>
To: support@northwind.example
Date: 2026-03-15 20:00 UTC
Subject: Login problem again   (unread)

Same problem again.

=== Thread thread-old · labels: Support
From: lena@harbor.example
To: support@northwind.example
Date: 2026-02-01 15:00 UTC
Subject: Old question

Do you ship to Canada?

From: Omar Haddad <omar@northwind.example>
To: lena@harbor.example
Date: 2026-02-02 15:00 UTC
Subject: Re: Old question

Yes.

=== Thread thread-news
From: Deals <news@shop.example>
To: learner@example.com
Date: 2026-03-15 11:00 UTC
Subject: Weekly deals   (unread)

Sale!
```

## Expected output

**Email Metrics** (`analyzeMailbox()` on the sample data)

```csv
Metric,Value
Threads,7
Messages,12
Unread threads,3
Threads with attachments,2
Answered,4
Waiting for a reply,3
Average first reply (hours),7.5
Busiest weekday,Thursday (2)
Top sender domain,lakeside.example (3)
```

Execution log:

```
Analyzed 7 threads (12 messages) for "label:support newer_than:30d". Gmail was not changed.
```

**Thread Data** (`analyzeMailbox()` on the sample data)

```csv
Thread ID,Subject,From,Domain,Received,Weekday,Messages,Unread,Attachments,First Reply (h),Status
thread-login,Login problem,ben@lakeside.example,lakeside.example,2026-03-09 10:00:00,Monday,2,No,0,2.5,Answered
thread-invoice,Invoice question,ana.silva@example.com,example.com,2026-03-10 09:30:00,Tuesday,2,No,1,24,Answered
thread-dark,Feature request: dark mode,george.li@lilogistics.example,lilogistics.example,2026-03-12 11:00:00,Thursday,3,No,0,3,Answered
thread-export,Cannot export report,farah@cedar.example,cedar.example,2026-03-12 15:00:00,Thursday,1,Yes,0,,Waiting
thread-reset,Password reset,ben@lakeside.example,lakeside.example,2026-03-13 08:00:00,Friday,2,No,0,0.5,Answered
thread-damaged,Order damaged,emma@harborfoods.example,harborfoods.example,2026-03-14 11:00:00,Saturday,1,Yes,1,,Waiting
thread-login2,Login problem again,ben@lakeside.example,lakeside.example,2026-03-15 16:00:00,Sunday,1,Yes,0,,Waiting
```

Execution log:

```
Analyzed 7 threads (12 messages) for "label:support newer_than:30d". Gmail was not changed.
```

**Senders** (`analyzeMailbox()` on the sample data)

```csv
Domain,Threads
lakeside.example,3
cedar.example,1
example.com,1
harborfoods.example,1
lilogistics.example,1
```

Execution log:

```
Analyzed 7 threads (12 messages) for "label:support newer_than:30d". Gmail was not changed.
```

**Execution log** (`analyzeMailbox()` on the sample data)

Execution log:

```
Analyzed 7 threads (12 messages) for "label:support newer_than:30d". Gmail was not changed.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Thread Data has one metadata row per customer thread — locally verified in the academy simulator
- Metrics and senders are correct — locally verified in the academy simulator
- The mailbox is never changed — locally verified in the academy simulator
- An empty query stops the run — locally verified in the academy simulator
- Max Threads limits the search and says so — locally verified in the academy simulator
- Larger data: team announcements and capitals — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Gmail: numbers match a search in Gmail — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Every refresh rebuilds the three sheets from a new search; running twice gives the same result if no mail arrived and never changes Gmail.
- **data is missing:** A missing settings sheet, Query or Team Domain stops the run with a message; threads without customer messages are left out.
- **a service fails:** If Gmail fails mid-search the run stops before writing, so the old dashboard stays.
- **permissions:** The current spreadsheet and Gmail (https://mail.google.com/), the only scope GmailApp offers. The script only reads.
- **resources created or modified:** Writes Thread Data, Email Metrics and Senders. Never labels, marks, moves, deletes or sends.
- **recovery:** Nothing in Gmail changes; delete the three sheets to start again.

## Exercises

See `exercises/README.md`: Read the dashboard; Short weekday names; The longest wait; Test the thank-you case; Threads by hour.

## AI prompts

See `prompts/README.md`: Plan email analytics dashboard for your data; Explain the email analytics dashboard code; Grow the analytics; Debug the email analytics dashboard; Refactor the email analytics dashboard for production.

## Troubleshooting

- **Every thread is Waiting** — Team Domain does not match the address your team replies from. Use the part after @ of that address.
- **The log says stopped at Max Threads** — Narrow the Query (fewer days, a label) or raise Max Threads up to 500.
- **Exception: Invalid email: …** — A recipient cell contains something that is not an email address, or two addresses without a comma. Fix the cell; the script reports these rows instead of creating a draft.
- **Service invoked too many times for one day: gmail** — Gmail has daily quotas for Apps Script. Run on a smaller batch (the maximum per run is a setting) and try again the next day.
- **Script function not found: analyzeMailbox (or reload the spreadsheet and use Email Analytics → Refresh dashboard)** — Save the project (Ctrl+S / Cmd+S) and choose analyzeMailbox (or reload the spreadsheet and use Email Analytics → Refresh dashboard) in the function menu before clicking Run.

## Reset

Delete the Thread Data, Email Metrics and Senders sheets. Gmail is never changed.

## Extension idea

**A weekly trend.** Keep a Trend sheet with one row per week (threads, answered, average first reply), added by a weekly trigger, so the team sees whether it is getting faster.

- A setup function creates one time-driven trigger.
- A row is added only once per week.
- The query for each run covers the previous Monday–Sunday.
- Read-only as before.

## Official documentation

- [GmailApp.search()](https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer))
- [GmailThread](https://developers.google.com/apps-script/reference/gmail/gmail-thread)
- [GmailMessage](https://developers.google.com/apps-script/reference/gmail/gmail-message)
- [Gmail search operators](https://support.google.com/mail/answer/7190)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
