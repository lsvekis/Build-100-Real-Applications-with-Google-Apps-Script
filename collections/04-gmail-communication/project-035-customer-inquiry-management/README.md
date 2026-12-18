# Project 35 — Customer Inquiry Management Application

A two-step inquiry desk: customer emails with an Inquiries label are previewed in a sheet with a category, priority, order number and one-line summary worked out from simple keyword rules. You choose which rows to keep, and only those are added to the Inquiries tracker with Status New. Gmail is only read.

Part of **Google Apps Script — 100 Applications Project Academy**, Gmail and Communication Automation (Collection 4), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/35-customer-inquiry-management/

## Application overview

**Problem.** Customer questions arrive in one shared inbox. Refunds, shipping questions, sales leads and spam sit side by side, nobody knows which ones are being handled, and urgent billing problems wait behind newsletters.

**Who uses it.** Small shops, support desks, office managers and anyone who answers customer email for a team.

**Value.** Every real inquiry becomes a row with a category and priority the team can sort, filter and assign, and nothing enters the tracker without a person approving it.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Find customer emails with a Gmail search query from a settings sheet.
- Pick the customer's first message in a thread that also has your replies.
- Classify text with an ordered list of keyword rules and an urgent-word override.
- Extract an order number and a one-line summary with regular expressions.
- Separate a read-only preview from the step that changes the tracker.
- Prevent duplicates with the Thread ID as the key.

## Required services

- GmailApp
- SpreadsheetApp
- Session

## Files

- `solution/Code.gs` — Preview, classification and adding approved rows
- `solution/Tests.gs` — Unit tests for rules, order numbers and summaries
- `setup/Setup.gs` — Optional: creates the Inquiries label and the three sheets
- `solution/appsscript.json` — Manifest: time zone, V8 and the two scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
2. Prepare the data: Run setupInquiries() once: it creates the Gmail label Inquiries and the sheets. In Gmail, add the label to a few customer emails, or change Search to a query such as to:support@yourshop.example newer_than:7d.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the Gmail account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **previewInquiries, change Add? where needed, then addSelectedInquiries (or use the Inquiries menu after reloading)** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Gmail access is broad. Install the script in a test account or read the list carefully before allowing it. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: Inquiry Preview lists the emails with a category and priority; after adding, the Yes rows are in Inquiries with Status New.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Inquiries**

```csv
Received,Customer,Email,Subject,Category,Priority,Order #,Summary,Status,Owner,Thread ID
2026-03-10,Marta Kowalski,marta@kowalski.example,Exchange a jacket,Returns & refunds,Normal,,Can I exchange my jacket for a larger size?,In progress,Dana,inq-0998
```

**Inquiry Settings**

```csv
Setting,Value
Search,label:Inquiries
Urgent Words,"urgent, asap, immediately"
Max Threads,50
```

**Inquiry Rules**

```csv
Keyword,Category,Priority
refund,Returns & refunds,High
exchange,Returns & refunds,Normal
damaged,Returns & refunds,High
charged,Billing,High
invoice,Billing,Normal
arrived,Shipping,Normal
delivery,Shipping,Normal
quote,Sales,High
bulk,Sales,High
size,Product question,Normal
```

**Fictional mailbox (8 threads)** (simulated Gmail; every person, address and message is made up, `data/sample-mailbox.txt`)

```text
=== Thread inq-0998 · labels: Inquiries
From: Marta Kowalski <marta@kowalski.example>
To: learner@example.com
Date: 2026-03-10 15:30 UTC
Subject: Exchange a jacket

Can I exchange my jacket for a larger size?

=== Thread inq-1001 · labels: Inquiries
From: Priya Nair <priya.nair@example.com>
To: learner@example.com
Date: 2026-03-13 14:20 UTC
Subject: Where is my order ORD-20417?

Hi, I ordered a tent on 2 March and it has not arrived. Can you check the delivery status?

=== Thread inq-1002 · labels: Inquiries
From: Tom Becker <tom.becker@example.net>
To: learner@example.com
Date: 2026-03-14 09:05 UTC
Subject: Refund for damaged stove

The camping stove in order ord-20388 arrived damaged. I would like a refund please.

From: Sam Rivera <learner@example.com>
To: tom.becker@example.net
Date: 2026-03-14 11:00 UTC
Subject: Re: Refund for damaged stove

Sorry to hear that. Could you send a photo?

From: Tom Becker <tom.becker@example.net>
To: learner@example.com
Date: 2026-03-14 12:10 UTC
Subject: Re: Refund for damaged stove
Attachment: stove.jpg (image/jpeg)

Photo attached.

=== Thread inq-1003 · labels: Inquiries
From: Keiko Sato <keiko@sato.example>
To: learner@example.com
Date: 2026-03-14 18:40 UTC
Subject: Question about sizes

Do the hiking boots run small? I usually wear a 39.

=== Thread inq-1004 · labels: Inquiries
From: accounts@brightpath.example
To: learner@example.com
Date: 2026-03-15 13:00 UTC
Subject: Bulk order quote

We would like a quote for 40 backpacks for a school trip in May.

=== Thread inq-1005 · labels: Inquiries
From: Luis Ortega <luis.ortega@example.org>
To: learner@example.com
Date: 2026-03-15 22:10 UTC
Subject: Charged twice

My card was charged twice for order ORD-20455. Please fix this urgently.

=== Thread inq-1006 · labels: Inquiries
From: promo@deals.example
To: learner@example.com
Date: 2026-03-16 07:00 UTC
Subject: You have won a prize

Click here to claim your prize.

=== Thread news-1
From: news@shop.example
To: learner@example.com
Date: 2026-03-15 11:00 UTC
Subject: Weekly deals

Sale on tents. Refund policy inside.
```

## Expected output

**Inquiry Preview after previewInquiries (columns F–I)** (`previewInquiries()` on the sample data)

```csv
Add?,Received,Customer,Email,Subject,Category,Priority,Order #,Summary,Thread ID
Yes,2026-03-13 10:20:00,Priya Nair,priya.nair@example.com,Where is my order ORD-20417?,Shipping,Normal,ORD-20417,"Hi, I ordered a tent on 2 March and it has not arrived.",inq-1001
Yes,2026-03-14 05:05:00,Tom Becker,tom.becker@example.net,Refund for damaged stove,Returns & refunds,High,ORD-20388,The camping stove in order ord-20388 arrived damaged.,inq-1002
Yes,2026-03-14 14:40:00,Keiko Sato,keiko@sato.example,Question about sizes,Product question,Normal,,Do the hiking boots run small?,inq-1003
Yes,2026-03-15 09:00:00,accounts@brightpath.example,accounts@brightpath.example,Bulk order quote,Sales,High,,We would like a quote for 40 backpacks for a school trip in May.,inq-1004
Yes,2026-03-15 18:10:00,Luis Ortega,luis.ortega@example.org,Charged twice,Billing,Urgent,ORD-20455,My card was charged twice for order ORD-20455.,inq-1005
Review,2026-03-16 03:00:00,promo@deals.example,promo@deals.example,You have won a prize,Other,Normal,,Click here to claim your prize.,inq-1006
```

Execution log:

```
Previewed 6 new inquiries (1 already tracked). Change Add? to Yes or No, then run Add selected. Gmail was not changed.
```

**Execution log of previewInquiries** (`previewInquiries()` on the sample data)

Execution log:

```
Previewed 6 new inquiries (1 already tracked). Change Add? to Yes or No, then run Add selected. Gmail was not changed.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The preview classifies every new inquiry — locally verified in the academy simulator
- Previewing never changes Gmail or the tracker — locally verified in the academy simulator
- Only Yes rows are added, once — locally verified in the academy simulator
- Adding without a preview explains what to do — locally verified in the academy simulator
- A bad priority stops the run — locally verified in the academy simulator
- Larger data: you wrote first, no customer, long text, a comma in a name — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Gmail: labelled emails are previewed and added — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** A second preview shows only threads that are still untracked; a second add skips rows already marked Added and Thread IDs already in the tracker.
- **data is missing:** Missing sheets, wrong headers, an empty Search, a bad Max Threads or a bad priority stop the run with a message; threads without a customer message are counted and skipped.
- **a service fails:** If Gmail fails during a preview, nothing is written; the old preview stays. A failure during add leaves the rows added so far, and running again continues without duplicates.
- **permissions:** The current spreadsheet and Gmail (https://mail.google.com/). The script only reads mail.
- **resources created or modified:** Writes Inquiry Preview and appends rows to Inquiries. Never sends, labels or deletes mail.
- **recovery:** Delete a wrong row from Inquiries; the thread appears in the next preview again.

## Exercises

See `exercises/README.md`: Read the preview; Shorter summaries; Open inquiries by category; Test lower-case order numbers; Label what you track.

## AI prompts

See `prompts/README.md`: Plan customer inquiry tracker for your data; Explain the customer inquiry tracker code; Grow the inquiry tracker; Debug the customer inquiry tracker; Refactor the customer inquiry tracker for production.

## Troubleshooting

- **Every customer is you** — The script runs as another account than the mailbox. Run it as the account that receives the inquiries.
- **Nothing is previewed** — Test the Search value in the Gmail search box first; it must find the emails there.
- **Exception: Invalid email: …** — A recipient cell contains something that is not an email address, or two addresses without a comma. Fix the cell; the script reports these rows instead of creating a draft.
- **Service invoked too many times for one day: gmail** — Gmail has daily quotas for Apps Script. Run on a smaller batch (the maximum per run is a setting) and try again the next day.
- **Script function not found: previewInquiries, change Add? where needed, then addSelectedInquiries (or use the Inquiries menu after reloading)** — Save the project (Ctrl+S / Cmd+S) and choose previewInquiries, change Add? where needed, then addSelectedInquiries (or use the Inquiries menu after reloading) in the function menu before clicking Run.

## Reset

Clear the rows of Inquiries below the header and delete the Inquiry Preview sheet. Gmail was never changed.

## Extension idea

**Assign owners and track response time.** An Owners sheet maps each category to a person. Adding an inquiry fills Owner from it, and a nightly function fills a First Reply column with the date of your first reply in the thread.

- Owners sheet: Category, Owner.
- Owner is filled only when it is empty.
- First Reply = the date of your first message after the customer's.
- Gmail stays read-only.

## Official documentation

- [GmailApp.search(query, start, max)](https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer))
- [GmailMessage.getPlainBody()](https://developers.google.com/apps-script/reference/gmail/gmail-message#getPlainBody())
- [Sheet.appendRow()](https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
