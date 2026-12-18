# Project 36 — Email Attachment Processing Workflow

An attachment filing assistant: every attachment in matching emails is listed in a plan with its size, a target Drive folder from simple rules and a dated file name, or the reason it is skipped (wrong type, too large, already saved, a duplicate, no rule). Only rows you approve are saved to Drive, each is logged with its SHA-1 hash, and the same file is never saved twice.

Part of **Google Apps Script — 100 Applications Project Academy**, Gmail and Communication Automation (Collection 4), Level 2 Practical Workspace Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/36-email-attachment-processing/

## Application overview

**Problem.** Invoices, receipts and signed contracts arrive as attachments and stay in Gmail. Someone downloads them by hand once a month, renames them, forgets a few, and saves the same invoice twice when a supplier resends it.

**Who uses it.** Bookkeepers, office managers, freelancers and anyone who files documents that arrive by email.

**Value.** Every attachment has a clear decision: saved to the right folder with a sortable name, or skipped with a reason, and nothing reaches Drive without your approval.

Difficulty: Intermediate · Learning time: 65 min · Video: 10 min quick / 24 min complete

## Learning objectives

- List attachments with GmailMessage.getAttachments() and skip inline images.
- Choose a Drive folder with ordered rules on file type and name.
- Recognise the same file with GmailAttachment.getHash().
- Skip files by type, size, history and duplicates, and say why.
- Save approved attachments with Folder.createFile() and a dated name.
- Re-check every approved row before saving: message, content, folder and name.

## Required services

- GmailApp
- DriveApp
- SpreadsheetApp
- Utilities

## Files

- `solution/Code.gs` — Plan, checks and saving approved attachments
- `solution/Tests.gs` — Unit tests for types, rules, names and settings
- `setup/Setup.gs` — Optional: creates the sheets and a practice folder with subfolders
- `solution/appsscript.json` — Manifest: time zone, V8 and the three scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts and saves files to Google Drive.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts and saves files to Google Drive.
2. Prepare the data: Run setupAttachments() once: it creates the sheets and a practice folder Attachment Practice with Invoices, Receipts and Documents, and writes their IDs into the rules. Change Search to find a few of your emails with attachments.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the Gmail account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **planAttachments, type Yes on the rows to save, then saveApprovedAttachments (or use the Attachments menu after reloading)** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Gmail access is broad. Install the script in a test account or read the list carefully before allowing it. Drafts appear in Gmail's Drafts folder; nothing is sent until you open a draft and click Send yourself.
9. Verify: The plan lists your attachments with a folder or a reason; after saving, the files are in the practice folders with dated names and listed in Attachment Log.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Attachment Settings**

```csv
Setting,Value
Search,has:attachment label:Finance
Allowed Types,"pdf, png, jpg, csv, xlsx"
Max Size MB,10
```

**Attachment Rules**

```csv
Types,Name Contains,Folder ID
pdf,invoice,virtual-folder-invoices
"pdf, png, jpg",receipt,virtual-folder-receipts
pdf,contract,virtual-folder-contracts
pdf,,virtual-folder-documents
```

**Attachment Log**

```csv
Saved At,File,Folder,File ID,Message ID,Hash
2026-03-02,2026-03-01 receipt-0301.pdf,Receipts,virtual-file-receipt-0301,fin-0301-m1,084c024d911dca45d87f83c615df57c9095b7a41
```

**Attachment Plan**

```csv
Approve?,Received,From,File,Size KB,Folder,Folder ID,Save As,Status,Message ID,Part,Hash
,2026-03-01,receipts@cityparking.example,receipt-0301.pdf,22,Receipts,virtual-folder-receipts,2026-03-01 receipt-0301.pdf,Skipped: already saved on 2026-03-02,fin-0301-m1,1,084c024d911dca45d87f83c615df57c9095b7a41
Yes,2026-03-12,billing@northwind.example,Invoice-INV-3301.pdf,48,Invoices,virtual-folder-invoices,2026-03-12 Invoice-INV-3301.pdf,Proposed,fin-3301-m1,1,9b0c5bc7f3aaad5fd9e925a4af779e3ad5cdc6fe
,2026-03-13,receipts@cityparking.example,receipt-0313.png,120,Receipts,virtual-folder-receipts,2026-03-13 receipt-0313.png,Proposed,fin-park-m1,1,d736b392ead4d18813b2cb9753e3e5d9918e0462
Yes,2026-03-14,legal@lakeside.example,Contract-Lakeside-signed.pdf,300,Contracts,virtual-folder-contracts,2026-03-14 Contract-Lakeside-signed.pdf,Proposed,fin-contract-m1,1,7186099b3fcfbdcf8453362c79947dc77f1fd407
,2026-03-14,legal@lakeside.example,logo.png,8,,,,Skipped: no matching rule,fin-contract-m1,2,cf098151256e7cf78d42f4b517795c480f4db280
,2026-03-15,billing@northwind.example,Invoice-INV-3301.pdf,48,Invoices,virtual-folder-invoices,2026-03-15 Invoice-INV-3301.pdf,Skipped: same file as Invoice-INV-3301.pdf above,fin-resent-m1,1,9b0c5bc7f3aaad5fd9e925a4af779e3ad5cdc6fe
,2026-03-15,media@example.com,Annual-report-draft.pdf,25600,Documents,virtual-folder-documents,2026-03-15 Annual-report-draft.pdf,Skipped: larger than 10 MB,fin-report-m1,1,c5348ee4a8621493f26321425b34da3dd6f473aa
```

**Fictional mailbox (7 threads)** (simulated Gmail; every person, address and message is made up, `data/sample-mailbox.txt`)

```text
=== Thread fin-0301 · labels: Finance
From: receipts@cityparking.example
To: learner@example.com
Date: 2026-03-01 14:00 UTC
Subject: Parking receipt
Attachment: receipt-0301.pdf (application/pdf)

Receipt attached.

=== Thread fin-3301 · labels: Finance
From: Northwind Billing <billing@northwind.example>
To: learner@example.com
Date: 2026-03-12 15:00 UTC
Subject: Invoice INV-3301
Attachment: Invoice-INV-3301.pdf (application/pdf)

Please find the invoice attached.

=== Thread fin-park · labels: Finance
From: receipts@cityparking.example
To: learner@example.com
Date: 2026-03-13 13:30 UTC
Subject: Your parking receipt
Attachment: receipt-0313.png (image/png)

Thanks for parking with us.

=== Thread fin-contract · labels: Finance
From: Lakeside Legal <legal@lakeside.example>
To: learner@example.com
Date: 2026-03-14 16:00 UTC
Subject: Signed contract
Attachment: Contract-Lakeside-signed.pdf (application/pdf)
Attachment: logo.png (image/png)

The signed contract is attached.

=== Thread fin-resent · labels: Finance
From: Northwind Billing <billing@northwind.example>
To: learner@example.com
Date: 2026-03-15 14:00 UTC
Subject: Invoice INV-3301 (resent)
Attachment: Invoice-INV-3301.pdf (application/pdf)

Sending again in case it was missed.

=== Thread fin-report · labels: Finance
From: Media Team <media@example.com>
To: learner@example.com
Date: 2026-03-15 18:00 UTC
Subject: Annual report draft
Attachment: Annual-report-draft.pdf (application/pdf)

Big file, sorry.

=== Thread chat
From: friend@example.net
To: learner@example.com
Date: 2026-03-15 20:00 UTC
Subject: Photos
Attachment: beach.jpg (image/jpeg)

Holiday photos.
```

## Expected output

**Attachment Plan after planAttachments (columns F–I)** (`planAttachments()` on the sample data)

```csv
Approve?,Received,From,File,Size KB,Folder,Folder ID,Save As,Status,Message ID,Part,Hash
,2026-03-01 09:00:00,receipts@cityparking.example,receipt-0301.pdf,22,Receipts,virtual-folder-receipts,2026-03-01 receipt-0301.pdf,Skipped: already saved on 2026-03-02,fin-0301-m1,1,084c024d911dca45d87f83c615df57c9095b7a41
Yes,2026-03-12 11:00:00,billing@northwind.example,Invoice-INV-3301.pdf,48,Invoices,virtual-folder-invoices,2026-03-12 Invoice-INV-3301.pdf,Proposed,fin-3301-m1,1,9b0c5bc7f3aaad5fd9e925a4af779e3ad5cdc6fe
,2026-03-13 09:30:00,receipts@cityparking.example,receipt-0313.png,120,Receipts,virtual-folder-receipts,2026-03-13 receipt-0313.png,Proposed,fin-park-m1,1,d736b392ead4d18813b2cb9753e3e5d9918e0462
Yes,2026-03-14 12:00:00,legal@lakeside.example,Contract-Lakeside-signed.pdf,300,Contracts,virtual-folder-contracts,2026-03-14 Contract-Lakeside-signed.pdf,Proposed,fin-contract-m1,1,7186099b3fcfbdcf8453362c79947dc77f1fd407
,2026-03-14 12:00:00,legal@lakeside.example,logo.png,8,,,,Skipped: no matching rule,fin-contract-m1,2,cf098151256e7cf78d42f4b517795c480f4db280
,2026-03-15 10:00:00,billing@northwind.example,Invoice-INV-3301.pdf,48,Invoices,virtual-folder-invoices,2026-03-15 Invoice-INV-3301.pdf,Skipped: same file as Invoice-INV-3301.pdf above,fin-resent-m1,1,9b0c5bc7f3aaad5fd9e925a4af779e3ad5cdc6fe
,2026-03-15 14:00:00,media@example.com,Annual-report-draft.pdf,25600,Documents,virtual-folder-documents,2026-03-15 Annual-report-draft.pdf,Skipped: larger than 10 MB,fin-report-m1,1,c5348ee4a8621493f26321425b34da3dd6f473aa
```

Execution log:

```
Proposed 3 attachment(s) to save; 4 skipped. Set Approve? to Yes, then run Save approved. Nothing was saved yet.
```

**Execution log of saveApprovedAttachments** (`saveApprovedAttachments()` on the sample data)

Execution log:

```
Saved 2 attachment(s) to Drive; 1 waiting for approval; 0 skipped. Nothing was deleted and Gmail was not changed.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- The plan gives every attachment a folder or a reason — locally verified in the academy simulator
- Planning keeps approvals and changes nothing — locally verified in the academy simulator
- Only approved rows are saved, once — locally verified in the academy simulator
- Saving without a plan explains what to do — locally verified in the academy simulator
- A missing folder stops the plan — locally verified in the academy simulator
- Larger data: several dots, an .htm file, two messages in one thread — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Gmail and Drive: an approved attachment is saved — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** A second plan keeps approvals and marks saved files as already saved; a second save skips everything that is in the log.
- **data is missing:** Missing sheets, an empty Search or Allowed Types, a bad Max Size MB, a rule without a folder or an unknown folder stop the run with a message.
- **a service fails:** Each approved row is saved and logged before the next one, so a failure part-way leaves a correct log; running again continues.
- **permissions:** The current spreadsheet, Gmail (https://mail.google.com/) and Drive (https://www.googleapis.com/auth/drive). Gmail is only read; Drive only gets new files.
- **resources created or modified:** Writes Attachment Plan and Attachment Log and creates files in the rule folders. Never deletes, overwrites, moves or shares.
- **recovery:** Move a wrongly saved file to the right folder by hand and correct its log row, or trash it in Drive and delete its log row so it is proposed again on the next plan.

## Exercises

See `exercises/README.md`: Read the plan; Compact dates; Files per folder; Test names with several dots; Mark the email.

## AI prompts

See `prompts/README.md`: Plan attachment filing assistant for your data; Explain the attachment filing assistant code; Grow the attachment filer; Debug the attachment filing assistant; Refactor the attachment filing assistant for production.

## Troubleshooting

- **Every row says no matching rule** — Check Types in Attachment Rules: the extension must be listed, for example pdf.
- **Folder was not found** — Copy the folder ID from the folder's URL in Drive, the part after /folders/.
- **Exception: Invalid email: …** — A recipient cell contains something that is not an email address, or two addresses without a comma. Fix the cell; the script reports these rows instead of creating a draft.
- **Service invoked too many times for one day: gmail** — Gmail has daily quotas for Apps Script. Run on a smaller batch (the maximum per run is a setting) and try again the next day.
- **Script function not found: planAttachments, type Yes on the rows to save, then saveApprovedAttachments (or use the Attachments menu after reloading)** — Save the project (Ctrl+S / Cmd+S) and choose planAttachments, type Yes on the rows to save, then saveApprovedAttachments (or use the Attachments menu after reloading) in the function menu before clicking Run.

## Reset

Trash the practice files in Drive, clear Attachment Log below the header and delete Attachment Plan.

## Extension idea

**A folder per month.** Saved files go into a subfolder named after the received month (2026-03) inside the rule's folder, created when it is missing, and the log records the full path.

- Subfolders are created only when needed and reused afterwards.
- The name check looks inside the month folder.
- The log's Folder column shows Invoices/2026-03.
- Nothing is moved or deleted.

## Official documentation

- [GmailMessage.getAttachments()](https://developers.google.com/apps-script/reference/gmail/gmail-message#getAttachments(Object))
- [GmailAttachment](https://developers.google.com/apps-script/reference/gmail/gmail-attachment)
- [Folder.createFile(blob)](https://developers.google.com/apps-script/reference/drive/folder#createFile(BlobSource))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
