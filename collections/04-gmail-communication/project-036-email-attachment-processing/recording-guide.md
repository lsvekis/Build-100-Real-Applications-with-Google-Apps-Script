# Project 36 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll build an attachment filing assistant with Google Apps Script: every attachment gets a folder or a reason, and only the files you approve are saved to Drive.

**Learning objectives**

- List attachments with their message and part
- Skip with a reason, including duplicates by hash
- Choose folders with rules
- Save approved files after checking again

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 36
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- Expected result verified: With the sample data the plan lists seven attachments from six Finance emails. The Northwind invoice, the parking receipt and the Lakeside contract are proposed for Invoices, Receipts and Contracts. The March 1 receipt was saved before, the resent invoice is the same file, the logo matches no rule and the 25 MB report is too large. Yesterday you approved the invoice and the contract, so saving files those two and leaves the receipt waiting.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Invoices stuck in Gmail. Expected: The preview paragraph.
2. **The mailbox** — Show: Gmail tab. Click: Run tab → Gmail. Explain: Six Finance emails. Expected: Threads with attachments.
3. **Every attachment** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Message and part. Expected: The loop highlighted.
4. **Skip reasons** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: Type, size, history, duplicate, rule. Expected: The checks highlighted.
5. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 2. Explain: Ask: which ones are skipped? Expected: One step per attachment.
6. **Plan** — Show: Run tab. Click: Function menu → Plan attachments → Run. Highlight: card 3. Explain: 3 proposed, 4 skipped. Expected: Attachment Plan.
7. **Save** — Show: Run tab. Click: Function menu → Save the approved rows → Run. Highlight: card 5. Explain: Two saved, one waits. Expected: Files in Drive.
8. **Name taken** — Show: Experiment 4. Click: Experiments → The name is taken. Highlight: card 5. Explain: Never overwrite. Expected: Skipped: name exists.
9. **Debug** — Show: Investigation 3. Click: Debugging → Saved without asking. Highlight: card 4. Explain: Blank is not Yes. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the attachment filer. Explain: Month folders. Expected: The prompt with your code.

**Closing takeaway.** We've built an attachment filer. Next, we'll turn a spreadsheet summary into a weekly report email draft.

**Optional extension.** Show the larger dataset: a file name with several dots and two attachments in one thread.

## Complete project lesson (24 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build an attachment filing assistant with Google Apps Script: every attachment gets a folder or a reason, and only the files you approve are saved to Drive.
- Problem: Invoices, receipts and signed contracts arrive as attachments and stay in Gmail. Someone downloads them by hand once a month, renames them, forgets a few, and saves the same invoice twice when a supplier resends it.
- Who uses it: Bookkeepers, office managers, freelancers and anyone who files documents that arrive by email.

### Architecture — Learn tab, about 2 min

- Click the List attachments stage: Inline images are left out.
- Click the Skip with a reason stage: The first reason that applies.
- Click the Choose a folder stage: First matching rule.
- Click the Approval stage: Nothing is saved without Yes.
- Click the Check again and save stage: Message, hash, folder and name are checked again.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Attachment Plan sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts and saves files to Google Drive.
- Data: Run setupAttachments() once: it creates the sheets and a practice folder Attachment Practice with Invoices, Receipts and Documents, and writes their IDs into the rules. Change Search to find a few of your emails with attachments.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the mail and the folders: Open the Gmail tab and the Drive tab, then Attachment Rules. Expected: Which attachment was saved before?
- Step 2 — Types, sizes and duplicates: Write extensionOf(). Click Check Step (it runs planAttachments). Expected: Already saved, same file, too large: the skip reasons that do not need rules.
- Step 3 — Rules and file names: Write matchRule() and saveAsName(). Click Check Step. Expected: Invoices, Receipts, Contracts; dated names; the logo has no rule.
- Step 4 — Save the approved rows: Write saveOne_(). Click Check Step (it runs saveApprovedAttachments). Expected: The invoice and the contract are saved; the receipt waits.
- Step 5 — Run it again: Click Check Step: it saves twice, then plans again. Expected: No second copies; the new plan only proposes the receipt.

### Code explanation — Code tab, about 5 min

- Card 1 Every attachment, oldest first (Code.gs lines 37–42): One row per attachment, in the order they arrived, makes the plan easy to read and gives each attachment a stable key: Message ID plus part.
- Card 2 Skip with a reason (Code.gs lines 50–55): A plan that says why something is skipped can be trusted and corrected; a silent filter cannot.
- Card 3 The first matching rule (Code.gs lines 117–119): Rules in a sheet let anyone add a folder for a new kind of document without touching the code.
- Card 4 Only approved, only proposed (Code.gs lines 77–78): The plan is a proposal; Drive changes only for rows a person approved.
- Card 5 Check again, then save (Code.gs lines 95–105): Approving a plan should never lead to saving a different file, or a second copy, than the one you looked at.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the plan lists seven attachments from six Finance emails. The Northwind invoice, the parking receipt and the Lakeside contract are proposed for Invoices, Receipts and Contracts. The March 1 receipt was saved before, the resent invoice is the same file, the logo matches no rule and the 25 MB report is too large. Yesterday you approved the invoice and the contract, so saving files those two and leaves the receipt waiting.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The plan gives every attachment a folder or a reason — Rules, types, sizes, history.
- Planning keeps approvals and changes nothing — Read-only planning.
- Only approved rows are saved, once — Approval and idempotency.
- Saving without a plan explains what to do — Clear order of steps.

### Debugging — Debug tab, about 3 min

- Open The plan will not start. Scenario: Someone reorganised Drive and now Plan attachments stops with an error.
- Click Run the Broken Application. Actual: Error: Attachment Rules row 3: folder virtual-folder-old-receipts was not found or you cannot open it.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep folder IDs in the rules and use the setup function to create them.

### Independent extension — Overview tab, about 1 min

- A folder per month: Saved files go into a subfolder named after the received month (2026-03) inside the rule's folder, created when it is missing, and the log records the full path.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupAttachments and complete the authorization.
5. Set Search to find one of your emails with a PDF.
6. Run planAttachments and type Yes on one row.
7. Run saveApprovedAttachments and open the practice folder.
8. Show the Attachment Log row.

## Publication resources

**Video title:** Google Apps Script Tutorial — Save Gmail Attachments to Drive Folders Safely

**Alternative title:** File Email Attachments into Google Drive with Approval and Duplicate Checks

**Thumbnail concept:** A Gmail attachment chip with an arrow to a Drive folder and a green Approved tick, text "Attachments filed".

**YouTube description:**

```text
An attachment filing assistant: every attachment in matching emails is listed in a plan with its size, a target Drive folder from simple rules and a dated file name, or the reason it is skipped (wrong type, too large, already saved, a duplicate, no rule). Only rows you approve are saved to Drive, each is logged with its SHA-1 hash, and the same file is never saved twice.

In this lesson you will:
• List attachments with their message and part
• Skip with a reason, including duplicates by hash
• Choose folders with rules
• Save approved files after checking again

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/36-email-attachment-processing/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/04-gmail-communication/project-036-email-attachment-processing

Chapters (add timestamps after recording):
00:00 Attachments stuck in Gmail
00:00 Every attachment, oldest first
00:00 Skip with a reason
00:00 Hashes and duplicates
00:00 Rules and names
00:00 Approve and save
00:00 Checking again
00:00 Debug the approval
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Email Attachment Processing Workflow. Invoices, receipts and signed contracts arrive as attachments and stay in Gmail. In about 10 minutes you will list attachments with their message and part and save approved files after checking again. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/36-email-attachment-processing/ #GoogleAppsScript #Automation
```

