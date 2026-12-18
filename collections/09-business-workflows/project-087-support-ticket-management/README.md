# Project 87 — Support Ticket Management Application

A help desk inside Google Sheets. Emails under the Gmail label support become tickets, once per thread. Each ticket gets a category from keyword rules, a priority (urgent words make it High), the least busy agent who covers that category, and a due time from the service-level hours. An acknowledgement reply is prepared as a draft. Agents work from a sidebar: the queue shows High tickets first and overdue ones in red, Start moves a ticket to In progress, and Resolve records a resolution and prepares the reply to the customer. An SLA check notes overdue tickets. Nothing is sent, labelled or deleted.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Automation and Business Workflows (Collection 9), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/87-support-ticket-management/

## Application overview

**Problem.** Support requests arrive in a shared inbox. Nobody knows who is handling what, urgent problems wait behind simple questions, and customers hear nothing until someone finds their email.

**Who uses it.** Small support, IT help desk and customer service teams that work from Gmail.

**Value.** Every request becomes a ticket with an owner and a due time, the most urgent work is at the top, and every reply is prepared for a person to check and send.

Difficulty: Advanced · Learning time: 85 min · Video: 10 min quick / 30 min complete

## Learning objectives

- Turn Gmail threads into tickets exactly once, keyed by thread ID.
- Categorize and prioritize with rules kept in a sheet.
- Assign work to the least busy qualified agent.
- Compute service-level due times and flag overdue tickets.
- Build an agent sidebar whose server functions check every request under a lock.
- Prepare acknowledgement and resolution replies as drafts.

## Required services

- SpreadsheetApp
- GmailApp (read and drafts)
- HtmlService
- LockService

## Files

- `solution/Code.gs` — Import, rules, assignment, SLA and the desk's server functions
- `solution/Desk.html` — The sidebar: queue, Start and Resolve
- `solution/Tests.gs` — Unit tests (no Gmail search, no drafts)
- `setup/Setup.gs` — Optional: Tickets, Rules and Agents sheets
- `solution/appsscript.json` — Manifest: Gmail and the sidebar
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Run setupSupport(): it creates the Tickets, Rules and Agents sheets with you as the only agent. In Gmail, create a label called support and apply it to a test email.
3. Add the files: Code.gs, Desk.html, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **importTickets, then reload the spreadsheet and choose Support → Open the desk (or run showDesk).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Your test email becomes a ticket with an acknowledgement draft; the desk lists it; Resolve prepares a reply draft; Sent stays empty.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.
- Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.
- Gmail (https://mail.google.com/): read support threads and create draft replies. The script never sends.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Tickets**

```csv
ID,Thread ID,Received,From,Subject,Category,Priority,Agent,Status,Due,Resolved,Resolution,Note
T-1001,th-1001,2026-03-13 10:00:00,Farah Haddad <farah@cedar.example>,Refund for order 881,Billing,Normal,Maya Chen,In progress,2026-03-14 10:00:00,,,
T-1002,th-1002,2026-03-15 14:00:00,George Li <george@lilogistics.example>,App error after update,Technical,Normal,Omar Haddad,Open,2026-03-16 14:00:00,,,
T-1003,th-1003,2026-03-12 11:00:00,Ivy Chan <ivy@chan.example>,Password reset link expired,Account,Normal,Omar Haddad,Resolved,2026-03-13 11:00:00,2026-03-12 13:00:00,Sent a new reset link from the admin page.,
T-1004,th-1004,2026-03-16 03:30:00,Nora Diaz <nora@diaz.example>,Booking site down for EU customers,Technical,High,Lena Park,Open,2026-03-16 07:30:00,,,
```

**Rules**

```csv
Keyword,Category
invoice,Billing
refund,Billing
charged,Billing
password,Account
log in,Account
error,Technical
crash,Technical
```

**Agents**

```csv
Agent,Email,Categories
Maya Chen,maya@northwind.example,Billing
Omar Haddad,omar@northwind.example,"Technical, Account"
Lena Park,lena@northwind.example,"Technical, General"
```

**Fictional mailbox (10 threads)** (simulated Gmail; every person, address and message is made up, `data/sample-mailbox.txt`)

```text
=== Thread th-1001 · labels: support
From: Farah Haddad <farah@cedar.example>
To: support@northwind.example
Date: 2026-03-13 14:00 UTC
Subject: Refund for order 881

Please refund order 881, it arrived damaged.

=== Thread th-1002 · labels: support
From: George Li <george@lilogistics.example>
To: support@northwind.example
Date: 2026-03-15 18:00 UTC
Subject: App error after update

The app shows an error after the update.

=== Thread th-1003 · labels: support
From: Ivy Chan <ivy@chan.example>
To: support@northwind.example
Date: 2026-03-12 15:00 UTC
Subject: Password reset link expired

My reset link expired.

=== Thread th-1004 · labels: support
From: Nora Diaz <nora@diaz.example>
To: support@northwind.example
Date: 2026-03-16 07:30 UTC
Subject: Booking site down for EU customers

Customers in Spain see a blank page.

=== Thread th-a · labels: support
From: Ana Silva <ana@birch.example>
To: support@northwind.example
Date: 2026-03-16 12:10 UTC
Subject: Invoice 4410 charged twice

Hello, our card was charged twice for invoice 4410. Can you check?

=== Thread th-b · labels: support
From: Ben Okafor <ben@lakeside.example>
To: support@northwind.example
Date: 2026-03-16 11:45 UTC
Subject: URGENT: checkout is down

Since 7am every order ends with an error at checkout.

=== Thread th-c · labels: support
From: Keiko Sato <keiko@sato.example>
To: support@northwind.example
Date: 2026-03-15 21:00 UTC
Subject: Cannot change my password

The password page does not accept my new password.

=== Thread th-d · labels: support
From: Luis Ortega <luis@ortega.example>
To: support@northwind.example
Date: 2026-03-14 16:20 UTC
Subject: Do you ship to Iceland?

We would like to order for our office in Reykjavik.

=== Thread th-e · labels: support
From: Cedar Co <noreply@cedar.example>
To: support@northwind.example
Date: 2026-03-16 12:30 UTC
Subject: Automatic reply: Out of office

I am away until Monday.

=== Thread th-z · labels: support
From: Raj Patel <raj@patel.example>
To: support@northwind.example
Date: 2026-02-20 16:00 UTC
Subject: Old question about invoices

From last month.
```

## Expected output

**Tickets after importTickets** (`importTickets()` on the sample data)

```csv
ID,Thread ID,Received,From,Subject,Category,Priority,Agent,Status,Due,Resolved,Resolution,Note
T-1001,th-1001,2026-03-13 10:00:00,Farah Haddad <farah@cedar.example>,Refund for order 881,Billing,Normal,Maya Chen,In progress,2026-03-14 10:00:00,,,
T-1002,th-1002,2026-03-15 14:00:00,George Li <george@lilogistics.example>,App error after update,Technical,Normal,Omar Haddad,Open,2026-03-16 14:00:00,,,
T-1003,th-1003,2026-03-12 11:00:00,Ivy Chan <ivy@chan.example>,Password reset link expired,Account,Normal,Omar Haddad,Resolved,2026-03-13 11:00:00,2026-03-12 13:00:00,Sent a new reset link from the admin page.,
T-1004,th-1004,2026-03-16 03:30:00,Nora Diaz <nora@diaz.example>,Booking site down for EU customers,Technical,High,Lena Park,Open,2026-03-16 07:30:00,,,
T-1005,th-a,2026-03-16 08:10:00,Ana Silva <ana@birch.example>,Invoice 4410 charged twice,Billing,Normal,Maya Chen,Open,2026-03-17 08:10:00,,,
T-1006,th-b,2026-03-16 07:45:00,Ben Okafor <ben@lakeside.example>,URGENT: checkout is down,Technical,High,Omar Haddad,Open,2026-03-16 11:45:00,,,
T-1007,th-c,2026-03-15 17:00:00,Keiko Sato <keiko@sato.example>,Cannot change my password,Account,Normal,Omar Haddad,Open,2026-03-16 17:00:00,,,
T-1008,th-d,2026-03-14 12:20:00,Luis Ortega <luis@ortega.example>,Do you ship to Iceland?,General,Low,Lena Park,Open,2026-03-17 12:20:00,,,
```

Execution log:

```
Imported 4 ticket(s) with 4 acknowledgement draft(s); ignored 1 automatic message(s). Nothing was sent.
```

**Execution log of importTickets** (`importTickets()` on the sample data)

Execution log:

```
Imported 4 ticket(s) with 4 acknowledgement draft(s); ignored 1 automatic message(s). Nothing was sent.
```

**The desk (simulated sidebar)** (`showDesk()` on the sample data)

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- New threads become tickets — locally verified in the academy simulator
- Acknowledgements are drafts — locally verified in the academy simulator
- A second import adds nothing — locally verified in the academy simulator
- SLA check — locally verified in the academy simulator
- The desk and its queue — locally verified in the academy simulator
- Resolve and refuse — locally verified in the academy simulator
- Larger and invalid data — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real desk — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** importTickets skips known thread IDs; checkSla only rewrites changed notes; startTicket and resolveTicket refuse tickets in the wrong status.
- **data is missing:** No matching rule means General; nobody covering a category gives a Check note; automatic senders are ignored; empty rows are skipped.
- **a service fails:** A Gmail error stops the import; tickets added so far stay and are skipped next time. Sidebar errors are shown to the agent and nothing changes. Nothing is retried automatically.
- **permissions:** The current spreadsheet, Gmail (https://mail.google.com/, needed for draft replies; the script never sends) and the sidebar (https://www.googleapis.com/auth/script.container.ui).
- **resources created or modified:** Appends and updates Tickets and creates Gmail draft replies. It never sends, labels, archives or deletes email.
- **recovery:** Fix Rules or Agents and change the row by hand, or delete a wrong ticket row (its thread is imported again next time). Delete unwanted drafts in Gmail.

## Exercises

See `exercises/README.md`: Read the import; ASAP is urgent; Who is busy?; Closed work does not count; Reopen a ticket.

## AI prompts

See `prompts/README.md`: Plan support ticket desk for your data; Explain the support ticket desk code; Grow the support desk; Debug the support ticket desk; Refactor the support ticket desk for production.

## Troubleshooting

- **Imported 0 ticket(s)** — Check that the test email has the support label and arrived in the last 7 days.
- **Exception: No HTML file named Desk was found** — Create the file with + → HTML and name it Desk (without .html).
- **Script function not found** — Save the project (Ctrl+S / Cmd+S). HTML files must be created with + → HTML and named exactly as in HtmlService.createHtmlOutputFromFile() or createTemplateFromFile(), without .html.

## Reset

Delete the drafts, the support label if it was only for practice, and the Tickets, Rules and Agents sheets.

## Extension idea

**Business-hours SLAs.** Count only working hours (Monday to Friday, 9:00–17:00) when computing due times and overdue hours.

- A ticket received Friday 16:00 with 4 hours is due Monday 12:00.
- Holidays come from a Holidays sheet.
- Existing due times are not changed.

## Official documentation

- [GmailThread.createDraftReply](https://developers.google.com/apps-script/reference/gmail/gmail-thread#createDraftReply(String))
- [HTML Service: communicate with server functions](https://developers.google.com/apps-script/guides/html/communication)
- [Custom sidebars](https://developers.google.com/apps-script/guides/dialogs#custom_sidebars)
- [LockService](https://developers.google.com/apps-script/reference/lock/lock-service)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
