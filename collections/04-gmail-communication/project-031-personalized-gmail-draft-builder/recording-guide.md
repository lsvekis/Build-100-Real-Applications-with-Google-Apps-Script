# Project 31 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll turn a customer list into personalized Gmail drafts with Google Apps Script, safely: every message is previewed, bad rows are skipped with a reason, and nothing is ever sent.

**Learning objectives**

- Create drafts with GmailApp.createDraft()
- Fill placeholders from columns
- Validate recipients
- Make reruns safe

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 31
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Expected result verified: With the sample data a preview shows six messages and two problems. Creating drafts makes three Gmail drafts (Ana, Ben and Emma), skips Chloé's address, which has no dot after the @, skips a row without a name, and leaves Dev alone because his draft was created on 10 March. Draft Status and Draft ID are written back, and the log ends with Nothing was sent.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Copying reminders by hand goes wrong. Expected: The preview paragraph.
2. **The data** — Show: Data tab. Click: Data tab. Explain: Six customers and a template. Expected: Recipients and Message Settings.
3. **Templates** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: {{Column}} becomes the value. Expected: fillTemplate highlighted.
4. **Preview** — Show: Run tab. Click: Function menu → Preview messages → Run. Highlight: card 2. Explain: Two problems, nothing in Gmail yet. Expected: Draft Preview.
5. **Validation** — Show: Card 2. Click: Card 2. Highlight: card 2. Explain: A reason for every skip. Expected: validateRecipient highlighted.
6. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 3. Explain: Ask: how many drafts? Expected: One step per row.
7. **Create drafts** — Show: Run tab. Click: Function menu → Create Gmail drafts → Run. Highlight: card 3. Explain: Three drafts, nothing sent. Expected: The Gmail tab.
8. **Run again** — Show: Run tab. Click: Run again. Highlight: card 4. Explain: The status column prevents duplicates. Expected: Created 0 drafts.
9. **A template typo** — Show: Experiment 3. Click: Experiments → A typo in the template. Highlight: card 1. Explain: One typo stops every draft. Expected: Skipped rows.
10. **Debug** — Show: Investigation 3. Click: Debugging → Every run makes more drafts. Highlight: card 4. Explain: indexOf() at the start is 0. Expected: The investigation.
11. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the draft builder. Explain: Consent, Reply-To and HTML. Expected: The prompt with your code.

**Closing takeaway.** We've built a safe mail merge for Gmail. Next, we'll manage the templates themselves in a sheet.

**Optional extension.** Show the larger dataset: an address in capitals, a space in an address and a duplicate.

## Complete project lesson (20 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll turn a customer list into personalized Gmail drafts with Google Apps Script, safely: every message is previewed, bad rows are skipped with a reason, and nothing is ever sent.
- Problem: Every month someone copies a renewal reminder into Gmail, changes the name, plan and date by hand for each customer, and occasionally sends one to the wrong person or with last month's date. Fully automatic sending would be faster, but one wrong template would reach every customer at once.
- Who uses it: Customer success, administration and small-business teams who send the same kind of message to many people.

### Architecture — Learn tab, about 2 min

- Click the Read rows and settings stage: Rows become records keyed by header.
- Click the Fill the template stage: {{Column}} → value.
- Click the Validate stage: Name, address, duplicates.
- Click the Create draft stage: Drafts only, never send.
- Click the Record stage: The record that makes reruns safe.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Recipients sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
- Data: Run setupDraftBuilder() once: it creates Recipients with two practice rows addressed to you (the second shows the duplicate rule) and one broken row, and Message Settings with the renewal template.

### Build it step by step — Build tab, about 4 min

- Step 1 — Look at the data: Open Recipients and Message Settings in the Data tab, then the Gmail tab on the Run tab. Expected: Which customer already has a draft?
- Step 2 — Fill the template: Write fillTemplate(): replace {{Column}} with the row's value, {{First Name}} with the first word of Name and dates as April 1, 2026. Click Check Step (it runs previewDrafts). Expected: Draft Preview shows Ana's subject and body filled in.
- Step 3 — Validate recipients: Write validateRecipient(): a name is required, the address must look like name@domain.tld, and a repeated address is a duplicate. Click Check Step. Expected: Two problems: invalid email address and Name is empty.
- Step 4 — Create the drafts: Write createDrafts(): skip rows with a draft or a problem, create drafts with GmailApp.createDraft() and write Draft Status and Draft ID. Click Check Step. Expected: 3 drafts created, 3 skipped, nothing sent.
- Step 5 — Run it twice: Click Check Step: it runs createDrafts twice and also checks the Max Drafts limit. Expected: The second run creates nothing; with Max Drafts 2 only two drafts are made.

### Code explanation — Code tab, about 4 min

- Card 1 Placeholders from column names (Code.gs lines 94–100): Every column becomes usable in the message without changing code; adding a column adds a placeholder.
- Card 2 A reason for every skipped row (Code.gs lines 109–114): A wrong or repeated address is the most common way a mail merge embarrasses its sender.
- Card 3 Drafts, never sends (Code.gs lines 70–73): A person opens each draft and clicks Send, so a template mistake costs one deleted draft instead of a message to every customer.
- Card 4 Rows that already have a draft (Code.gs lines 54–56): Running the script again, or by two people, must not give a customer two identical drafts.
- Card 5 Settings with defaults (Code.gs lines 119–127): Changing the message or the batch size is a sheet edit, not a code edit.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data a preview shows six messages and two problems. Creating drafts makes three Gmail drafts (Ana, Ben and Emma), skips Chloé's address, which has no dot after the @, skips a row without a name, and leaves Dev alone because his draft was created on 10 March. Draft Status and Draft ID are written back, and the log ends with Nothing was sent.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 9 local tests should pass.
- Drafts are created for valid rows only — Three new drafts plus Dev's old one.
- Statuses and IDs are written back — The record of each row.
- Nothing is ever sent — Draft-first.
- Preview does not touch Gmail — Look before creating.

### Debugging — Debug tab, about 2 min

- Open A draft to an address that bounces. Scenario: After a change to validateRecipient(), Chloé got a draft to chloe.martin@example, and Gmail would bounce it when someone clicks Send.
- Click Run the Broken Application. Actual: Ran without an error, but the log says Created 4 drafts and one draft is addressed to chloe.martin@example.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep an address like name@example in the test data.

### Independent extension — Overview tab, about 1 min

- HTML drafts with a signature: Add an HTML version of each message with the customer's plan in bold and a signature block, while keeping the plain-text body for email clients that show text only.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupDraftBuilder and complete the authorization.
5. Run previewDrafts and show Draft Preview.
6. Run createDrafts.
7. Open Gmail → Drafts and open the new draft.
8. Run createDrafts again and show that nothing new appears.
9. Delete the practice draft.

## Publication resources

**Video title:** Google Apps Script Tutorial — Personalized Gmail Drafts from Google Sheets

**Alternative title:** Safe Mail Merge in Gmail with Apps Script: Drafts, Not Sends

**Thumbnail concept:** A spreadsheet row turning into a Gmail draft with a Send button left for a person, text "Drafts, not sends".

**YouTube description:**

```text
A mail merge for Gmail that is safe by design: each row of a Recipients sheet becomes a personalized Gmail draft built from a subject and body template, invalid rows are reported instead of mailed, and the draft ID is written back so a second run never creates duplicates. Nothing is ever sent.

In this lesson you will:
• Create drafts with GmailApp.createDraft()
• Fill placeholders from columns
• Validate recipients
• Make reruns safe

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/31-personalized-gmail-draft-builder/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/04-gmail-communication/project-031-personalized-gmail-draft-builder

Chapters (add timestamps after recording):
00:00 Why drafts, not sends
00:00 The recipients and template
00:00 Filling placeholders
00:00 Formatting dates
00:00 Previewing messages
00:00 Validating recipients
00:00 Creating drafts
00:00 Running twice safely
00:00 Debug duplicate drafts
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Personalized Gmail Draft Builder. Every month someone copies a renewal reminder into Gmail, changes the name, plan and date by hand for each customer, and occasionally sends one to the wrong person or with last month's date. In about 9 minutes you will create drafts with GmailApp.createDraft() and make reruns safe. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/31-personalized-gmail-draft-builder/ #GoogleAppsScript #Automation
```

