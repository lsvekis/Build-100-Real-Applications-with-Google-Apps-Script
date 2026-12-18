# Project 40 — Complete Communication Workflow System

The Collection 4 capstone: a complete, safe communication workflow in one spreadsheet. Templates and campaigns need an approval before anything happens, contacts can opt out, messages are prepared as Gmail drafts with a per-run limit, the Outbox follows each draft until it is sent or answered, and every action, including blocked campaigns, is written to an Audit Log.

Part of **Google Apps Script — 100 Applications Project Academy**, Gmail and Communication Automation (Collection 4), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/40-communication-workflow-system/

## Application overview

**Problem.** Team emails to customers start as copy-paste mail merges: nobody knows which template was approved, opted-out people are emailed again, the same person gets two copies, and afterwards no one can say who sent what or whether anyone replied.

**Who uses it.** Small teams that email customers, members or partners: marketing, account management, associations, schools.

**Value.** Every message can be traced from approved template to draft to sent to reply, and nothing reaches Gmail without two approvals and the contact's consent.

Difficulty: Advanced · Learning time: 90 min · Video: 12 min quick / 30 min complete

## Learning objectives

- Combine templates, contacts and campaigns into one data model with clear sheets.
- Require approvals for templates and campaigns before any draft is created.
- Check each recipient: consent, valid address, duplicates, earlier drafts and missing values.
- Prepare drafts with a per-run limit and record them in an Outbox.
- Track drafts in Gmail: still a draft, sent, replied or missing.
- Keep an Audit Log of every preview, preparation, block and tracking run.

## Required services

- GmailApp
- SpreadsheetApp
- Session

## Files

- `solution/Code.gs` — Approvals, recipient checks, drafts, tracking and the audit log
- `solution/Tests.gs` — Unit tests for placeholders, approvals and recipient checks
- `setup/Setup.gs` — Optional: creates the sheets with a practice contact, template and campaign
- `solution/appsscript.json` — Manifest: time zone, V8 and the two scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
2. Prepare the data: Run setupWorkflow() once: it creates the six sheets with you as the only contact, an unapproved template and a campaign in Draft. Approve the template and the campaign yourself to practise the full cycle.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the Gmail account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **previewCampaigns, prepareCampaignDrafts, and later trackOutbox (or use the Communication menu after reloading)** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Gmail access is broad. Install the script in a test account or read the list carefully before allowing it. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: The preview explains every contact; drafts appear in Gmail and in the Outbox; tracking updates the Outbox; the Audit Log has a row for each step.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Contacts**

```csv
Email,First Name,Last Name,Company,Segment,Opted Out
ana.silva@example.com,Ana,Silva,Lakeside Foods,Customers,
ben@lakeside.example,Ben,Okafor,Lakeside Legal,Partners,
farah@cedar.example,Farah,Haddad,Cedar Studio,Customers,
george.li@lilogistics.example,George,Li,Li Logistics,Customers,Yes
keiko@sato.example,Keiko,Sato,Sato Design,Customers,
luis.ortega example.org,Luis,Ortega,Ortega & Co,Customers,
maya.chen@example.com,Maya,Chen,Chen Bakery,Customers,
priya.nair@example.com,,Nair,Nair Travel,Customers,
```

**Templates**

```csv
Template ID,Subject,Body,Approved
T-SPRING,Spring update for {{Company}},"Hi {{First Name}},

Our spring catalogue is ready, with new options for {{Company}}.

Reply to this email if you would like a copy.

Sam Rivera
Northwind",Yes
T-PARTNER,Partner meeting in April,"Hi {{First Name}},

Can we meet in April to plan the next quarter?

Sam",
```

**Campaigns**

```csv
Campaign,Template,Segment,Status,Approved By
SPRING-26,T-SPRING,Customers,Approved,Dana Fox
PARTNER-Q2,T-PARTNER,Partners,Approved,Dana Fox
NEWS-APR,T-SPRING,Customers,Draft,
```

**Outbox**

```csv
Campaign,Email,Name,Subject,Draft ID,Status,Prepared At,Last Checked
WINTER-25,ana.silva@example.com,Ana Silva,Winter offers for Lakeside Foods,r-0070,Prepared,2026-02-02,
WINTER-25,keiko@sato.example,Keiko Sato,Winter offers for Sato Design,r-0071,Prepared,2026-02-02,
WINTER-25,farah@cedar.example,Farah Haddad,Winter offers for Cedar Studio,r-0072,Prepared,2026-02-02,
SPRING-26,maya.chen@example.com,Maya Chen,Spring update for Chen Bakery,r-0090,Prepared,2026-03-13,
```

**Audit Log**

```csv
Time,User,Action,Campaign,Details
2026-03-13,dana.fox@northwind.example,Approved,SPRING-26,Template T-SPRING approved
```

**Workflow Settings**

```csv
Setting,Value
Max Drafts Per Run,20
```

**Fictional mailbox (3 threads)** (simulated Gmail; every person, address and message is made up, `data/sample-mailbox.txt`)

```text
=== Thread w-ana
From: Sam Rivera <learner@example.com>
To: ana.silva@example.com
Date: 2026-02-03 15:00 UTC
Subject: Winter offers for Lakeside Foods

Hi Ana, …

From: Ana Silva <ana.silva@example.com>
To: learner@example.com
Date: 2026-02-04 10:00 UTC
Subject: Re: Winter offers for Lakeside Foods

Yes please, send the price list.

=== Thread w-keiko
From: learner@example.com
To: keiko@sato.example
Date: 2026-02-03 15:05 UTC
Subject: Winter offers for Sato Design

Hi Keiko, …

=== Thread w-other
From: farah@cedar.example
To: learner@example.com
Date: 2026-02-05 10:00 UTC
Subject: Winter offers for Cedar Studio?

Did you send something?
```

## Expected output

**Campaign Preview after previewCampaigns (Check column)** (`previewCampaigns()` on the sample data)

```csv
Campaign,Email,Name,Subject,Check
SPRING-26,ana.silva@example.com,Ana Silva,Spring update for Lakeside Foods,Ready
SPRING-26,farah@cedar.example,Farah Haddad,Spring update for Cedar Studio,Ready
SPRING-26,george.li@lilogistics.example,George Li,,Skipped: opted out
SPRING-26,keiko@sato.example,Keiko Sato,Spring update for Sato Design,Ready
SPRING-26,luis.ortega example.org,Luis Ortega,,Skipped: invalid email
SPRING-26,maya.chen@example.com,Maya Chen,,Skipped: already prepared
SPRING-26,priya.nair@example.com,Nair,,Skipped: missing First Name
PARTNER-Q2,,,,Blocked: template T-PARTNER is not approved
```

Execution log:

```
SPRING-26: 3 ready, 4 skipped · PARTNER-Q2: template T-PARTNER is not approved. Nothing was created.
```

**Execution log of prepareCampaignDrafts** (`prepareCampaignDrafts()` on the sample data)

Execution log:

```
Prepared 3 draft(s): SPRING-26 3 · PARTNER-Q2 blocked (template T-PARTNER is not approved). Nothing was sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The preview checks every contact and campaign — locally verified in the academy simulator
- Preparing creates and records drafts — locally verified in the academy simulator
- Running again prepares nothing twice — locally verified in the academy simulator
- Tracking is read-only and audited — locally verified in the academy simulator
- Wrong headers stop the run — locally verified in the academy simulator
- Larger data: duplicates, accents, missing company — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Gmail: a full cycle with yourself — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Outbox keys stop a second draft for the same campaign and contact; Prepared campaigns are not processed again; tracking twice gives the same statuses.
- **data is missing:** Missing sheets or wrong headers stop the run; missing templates, approvals or unknown placeholders block only that campaign; invalid, opted-out, duplicate or incomplete contacts are skipped with a reason.
- **a service fails:** Each draft is followed by its Outbox row, so a failure part-way leaves a correct Outbox; the campaign stays Approved and the next run continues.
- **permissions:** The current spreadsheet and Gmail (https://mail.google.com/) to create drafts and read drafts and sent mail.
- **resources created or modified:** Writes Campaign Preview, Outbox, Campaigns Status and Audit Log; creates drafts. Never sends, deletes or labels.
- **recovery:** Delete unwanted drafts in Gmail and their Outbox rows, set the campaign back to Approved and prepare again; the Audit Log keeps the history.

## Exercises

See `exercises/README.md`: Read the workflow; Last name first; Outbox by campaign; Test spaces in placeholders; Reply STOP to opt out.

## AI prompts

See `prompts/README.md`: Plan communication workflow for your data; Explain the communication workflow code; Grow the communication workflow; Debug the communication workflow; Refactor the communication workflow for production.

## Troubleshooting

- **No approved campaigns** — A campaign needs Status Approved and a name in Approved By, and its template needs Approved = Yes.
- **Draft missing after sending** — If you edit the subject before sending, tracking cannot match the message. Keep the subject or update the Outbox row.
- **Exception: Invalid email: …** — A recipient cell contains something that is not an email address, or two addresses without a comma. Fix the cell; the script reports these rows instead of creating a draft.
- **Service invoked too many times for one day: gmail** — Gmail has daily quotas for Apps Script. Run on a smaller batch (the maximum per run is a setting) and try again the next day.
- **Script function not found: previewCampaigns, prepareCampaignDrafts, and later trackOutbox (or use the Communication menu after reloading)** — Save the project (Ctrl+S / Cmd+S) and choose previewCampaigns, prepareCampaignDrafts, and later trackOutbox (or use the Communication menu after reloading) in the function menu before clicking Run.

## Reset

Delete the practice drafts, clear Outbox below the header and set the campaign back to Draft. Keep the Audit Log as a record or clear it if it was only practice.

## Extension idea

**Scheduled campaigns and a team summary.** Add a Scheduled For date to Campaigns: approved campaigns are prepared only on or after that day. Add weeklySummary(), which creates one draft to the team with the Outbox numbers per campaign and the last week's Audit Log entries.

- Scheduled For is optional; empty means now.
- The summary is a draft, once per week, logged.
- The summary lists blocked campaigns too.
- All existing checks stay in place.

## Official documentation

- [GmailApp.getDrafts()](https://developers.google.com/apps-script/reference/gmail/gmail-app#getDrafts())
- [GmailApp.search()](https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer))
- [Session.getEffectiveUser()](https://developers.google.com/apps-script/reference/base/session#getEffectiveUser())

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
