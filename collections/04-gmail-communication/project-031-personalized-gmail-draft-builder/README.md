# Project 31 — Personalized Gmail Draft Builder

A mail merge for Gmail that is safe by design: each row of a Recipients sheet becomes a personalized Gmail draft built from a subject and body template, invalid rows are reported instead of mailed, and the draft ID is written back so a second run never creates duplicates. Nothing is ever sent.

Part of **Google Apps Script — 100 Applications Project Academy**, Gmail and Communication Automation (Collection 4), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/31-personalized-gmail-draft-builder/

## Application overview

**Problem.** Every month someone copies a renewal reminder into Gmail, changes the name, plan and date by hand for each customer, and occasionally sends one to the wrong person or with last month's date. Fully automatic sending would be faster, but one wrong template would reach every customer at once.

**Who uses it.** Customer success, administration and small-business teams who send the same kind of message to many people.

**Value.** Every message is personalized and checked in seconds, yet a person still opens each draft and clicks Send, so nothing leaves without a final look.

Difficulty: Beginner · Learning time: 55 min · Video: 9 min quick / 20 min complete

## Learning objectives

- Create Gmail drafts with GmailApp.createDraft() instead of sending email.
- Fill {{placeholders}} in a subject and body from the columns of a row.
- Format dates in messages with Utilities.formatDate().
- Validate recipients and report a reason for every skipped row.
- Write the draft ID back so a second run creates no duplicates.
- Preview every message in a sheet before anything is created in Gmail.

## Required services

- GmailApp
- SpreadsheetApp
- Utilities

## Files

- `solution/Code.gs` — Preview, template filling, validation and draft creation
- `solution/Tests.gs` — Unit tests for templates, validation and settings
- `setup/Setup.gs` — Optional: creates Recipients and Message Settings with practice rows
- `solution/appsscript.json` — Manifest: time zone, V8 and the two scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
2. Prepare the data: Run setupDraftBuilder() once: it creates Recipients with two practice rows addressed to you (the second shows the duplicate rule) and one broken row, and Message Settings with the renewal template.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the Gmail account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **previewDrafts, then createDrafts (or reload the spreadsheet and use the Drafts menu)** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Gmail access is broad. Install the script in a test account or read the list carefully before allowing it. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: One draft to your own address appears in Gmail Drafts with the subject Your Pro plan renews on April 1, 2026; the other rows say why they were skipped.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Recipients**

```csv
Name,Email,Company,Plan,Renewal Date,Draft Status,Draft ID
Ana Silva,ana.silva@example.com,Northwind Traders,Pro,2026-04-01,,
Ben Okafor,ben@lakeside.example,Lakeside Clinic,Basic,2026-04-15,,
Chloé Martin,chloe.martin@example,Bright Studio,Pro,2026-03-30,,
Dev Patel,dev.patel@example.org,Patel & Co,Team,2026-05-02,Draft created 2026-03-10 14:00,r-0099
,grace@example.com,Grace Bakery,Basic,2026-04-20,,
Emma Wong,emma.wong@example.com,Harbor Foods,Basic,2026-04-20,,
```

**Message Settings**

```csv
Setting,Value
Subject,Your {{Plan}} plan renews on {{Renewal Date}}
Body,"Hi {{First Name}},

Your {{Plan}} plan for {{Company}} renews on {{Renewal Date}}. Reply to this email if you would like to change plans before then.

Thanks,
Maya from Customer Success"
Max Drafts,20
CC,
```

## Expected output

**Recipients after createDrafts** (`createDrafts()` on the sample data)

```csv
Name,Email,Company,Plan,Renewal Date,Draft Status,Draft ID
Ana Silva,ana.silva@example.com,Northwind Traders,Pro,2026-04-01,Draft created 2026-03-16 09:00,r-0101
Ben Okafor,ben@lakeside.example,Lakeside Clinic,Basic,2026-04-15,Draft created 2026-03-16 09:00,r-0102
Chloé Martin,chloe.martin@example,Bright Studio,Pro,2026-03-30,Skipped: invalid email address,
Dev Patel,dev.patel@example.org,Patel & Co,Team,2026-05-02,Draft created 2026-03-10 14:00,r-0099
,grace@example.com,Grace Bakery,Basic,2026-04-20,Skipped: Name is empty,
Emma Wong,emma.wong@example.com,Harbor Foods,Basic,2026-04-20,Draft created 2026-03-16 09:00,r-0103
```

Execution log:

```
Created 3 drafts, skipped 3 (1 already drafted). Nothing was sent.
```

**Execution log of createDrafts** (`createDrafts()` on the sample data)

Execution log:

```
Created 3 drafts, skipped 3 (1 already drafted). Nothing was sent.
```

**Execution log of previewDrafts** (`previewDrafts()` on the sample data)

Execution log:

```
Preview: 6 messages, 2 with a problem. No drafts were created.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Drafts are created for valid rows only — locally verified in the academy simulator
- Statuses and IDs are written back — locally verified in the academy simulator
- Nothing is ever sent — locally verified in the academy simulator
- Preview does not touch Gmail — locally verified in the academy simulator
- A second run creates no duplicates — locally verified in the academy simulator
- An empty subject stops the run — locally verified in the academy simulator
- Larger data: capitals, spaces, duplicates and the limit — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Gmail: drafts appear in Drafts — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Rows whose status starts with Draft created are left alone, so a second run creates no duplicates and says how many were already drafted.
- **data is missing:** A missing sheet, column, Subject or Body stops the run with a message that names it; a bad row is skipped with a reason.
- **a service fails:** If Gmail refuses a draft (quota, invalid recipient), the run stops; statuses are written at the end, so check Gmail Drafts and run again.
- **permissions:** The current spreadsheet and Gmail (https://mail.google.com/), the only scope that covers GmailApp. The script only creates drafts.
- **resources created or modified:** Creates Gmail drafts and writes Draft Status, Draft ID and the Draft Preview sheet. Never sends, never deletes.
- **recovery:** Delete unwanted drafts in Gmail and clear their Draft Status and Draft ID cells; the next run makes them again.

## Exercises

See `exercises/README.md`: Read the merge; A shorter date; Skip opted-out customers; Test spaces in addresses; Days left in the message.

## AI prompts

See `prompts/README.md`: Plan gmail draft builder for your data; Explain the gmail draft builder code; Grow the draft builder; Debug the gmail draft builder; Refactor the gmail draft builder for production.

## Troubleshooting

- **Rows say Skipped: unknown placeholder {{…}}** — The template uses a name that is not a column header. Fix the spelling in Message Settings or add the column.
- **Some rows say Waiting: limit of 20 drafts per run** — Run createDrafts again for the next batch, or raise Max Drafts.
- **Exception: Invalid email: …** — A recipient cell contains something that is not an email address, or two addresses without a comma. Fix the cell; the script reports these rows instead of creating a draft.
- **Service invoked too many times for one day: gmail** — Gmail has daily quotas for Apps Script. Run on a smaller batch (the maximum per run is a setting) and try again the next day.
- **Script function not found: previewDrafts, then createDrafts (or reload the spreadsheet and use the Drafts menu)** — Save the project (Ctrl+S / Cmd+S) and choose previewDrafts, then createDrafts (or reload the spreadsheet and use the Drafts menu) in the function menu before clicking Run.

## Reset

Delete the practice drafts in Gmail, clear Draft Status and Draft ID, and delete the Draft Preview sheet.

## Extension idea

**HTML drafts with a signature.** Add an HTML version of each message with the customer's plan in bold and a signature block, while keeping the plain-text body for email clients that show text only.

- An HTML Body setting with the same placeholders.
- Values are HTML-escaped before they are inserted.
- createDraft() receives options.htmlBody; the plain body stays.
- Preview shows the HTML version as text.

## Official documentation

- [GmailApp.createDraft()](https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String,Object))
- [GmailDraft](https://developers.google.com/apps-script/reference/gmail/gmail-draft)
- [Utilities.formatDate()](https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
