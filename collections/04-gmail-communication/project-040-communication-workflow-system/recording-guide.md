# Project 40 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this capstone we'll combine everything from the Gmail collection into one safe communication workflow: approved templates and campaigns, consent checks, drafts with a limit, an Outbox that tracks replies, and an audit log.

**Learning objectives**

- Require two approvals
- Check every recipient
- Prepare and record drafts
- Track and audit

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 40
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Expected result verified: With the sample data the SPRING-26 campaign is approved for Customers. The preview shows Ana, Farah and Keiko as Ready; George opted out, Luis's address is invalid, Maya already has a draft and Priya has no first name for {{First Name}}. PARTNER-Q2 is blocked because its template is not approved. Preparing creates three drafts, adds them to the Outbox and marks the campaign Prepared. Tracking the Outbox then shows that Ana replied to last winter's email, Keiko's was sent, Farah's draft was deleted and Maya's is still waiting.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Mail merges without rails. Expected: The preview paragraph.
2. **The sheets** — Show: Campaigns. Click: Run tab → Campaigns. Explain: Template, segment, approval. Expected: 3 campaigns.
3. **Approvals** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Two approvals, known placeholders. Expected: campaignProblem highlighted.
4. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 2. Explain: Ask: who is Ready? Expected: One step per contact.
5. **Preview** — Show: Run tab. Click: Function menu → Preview campaigns → Run. Highlight: card 2. Explain: 3 ready, PARTNER-Q2 blocked. Expected: Campaign Preview.
6. **Prepare** — Show: Run tab. Click: Function menu → Prepare drafts → Run. Highlight: card 3. Explain: Drafts and Outbox. Expected: Outbox rows.
7. **Track** — Show: Run tab. Click: Function menu → Track the Outbox → Run. Highlight: card 4. Explain: Replied, sent, waiting, missing. Expected: Outbox statuses.
8. **The Audit Log** — Show: Audit Log. Click: Run tab → Audit Log. Highlight: card 5. Explain: Who did what. Expected: One row per action.
9. **Debug** — Show: Investigation 2. Click: Debugging → George got an offer. Highlight: card 2. Explain: Consent checks. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the communication workflow. Explain: STOP replies and schedules. Expected: The prompt with your code.

**Closing takeaway.** We've finished the Gmail collection with a complete communication workflow. Next, the academy moves on to forms, calendars and scheduling.

**Optional extension.** Show the larger dataset: a duplicate contact in capitals and a company name with accents.

## Complete project lesson (30 minutes)

### The problem — Overview tab, about 3 min

- In this capstone we'll combine everything from the Gmail collection into one safe communication workflow: approved templates and campaigns, consent checks, drafts with a limit, an Outbox that tracks replies, and an audit log.
- Problem: Team emails to customers start as copy-paste mail merges: nobody knows which template was approved, opted-out people are emailed again, the same person gets two copies, and afterwards no one can say who sent what or whether anyone replied.
- Who uses it: Small teams that email customers, members or partners: marketing, account management, associations, schools.

### Architecture — Learn tab, about 3 min

- Click the Approvals stage: Two approvals and known placeholders.
- Click the Recipient checks stage: Consent, address, duplicates, history, data.
- Click the Drafts with a limit stage: Max Drafts Per Run.
- Click the Tracking stage: Read-only.
- Click the Audit Log stage: History that answers who did what.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Campaigns sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
- Data: Run setupWorkflow() once: it creates the six sheets with you as the only contact, an unapproved template and a campaign in Draft. Approve the template and the campaign yourself to practise the full cycle.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the workflow: Open Contacts, Templates, Campaigns and Outbox. Expected: Which campaign will be blocked, and why?
- Step 2 — Approvals and recipient checks: Write campaignProblem() and recipientsFor(). Click Check Step (it runs previewCampaigns). Expected: 3 Ready, 4 skipped with reasons, PARTNER-Q2 blocked.
- Step 3 — Render the messages: Write render(). Click Check Step. Expected: Subjects with each company.
- Step 4 — Prepare drafts: Write prepareCampaignDrafts(). Click Check Step. Expected: 3 drafts, 3 Outbox rows, SPRING-26 Prepared, 2 audit rows.
- Step 5 — Track the Outbox: Write outboxStatus(). Click Check Step (it runs trackOutbox). Expected: Replied, Sent, Draft missing, Prepared.

### Code explanation — Code tab, about 6 min

- Card 1 Two approvals and known placeholders (Code.gs lines 129–135): Two people agreeing (template and campaign) is the simplest guard against the wrong message going to the wrong list.
- Card 2 Every contact gets a reason (Code.gs lines 140–152): Consent and correctness come before convenience; each skip is visible in the preview.
- Card 3 Drafts, a limit and the Outbox (Code.gs lines 74–82): A limit keeps runs short and quota-friendly; the Outbox is the memory that prevents duplicates.
- Card 4 What happened to each draft (Code.gs lines 117–125): The Outbox tells the team what still needs attention without anyone opening Gmail.
- Card 5 The Audit Log (Code.gs lines 178–179): When a customer asks why they got an email, the log answers it.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data the SPRING-26 campaign is approved for Customers. The preview shows Ana, Farah and Keiko as Ready; George opted out, Luis's address is invalid, Maya already has a draft and Priya has no first name for {{First Name}}. PARTNER-Q2 is blocked because its template is not approved. Preparing creates three drafts, adds them to the Outbox and marks the campaign Prepared. Tracking the Outbox then shows that Ana replied to last winter's email, Keiko's was sent, Farah's draft was deleted and Maya's is still waiting.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 8 local tests should pass.
- The preview checks every contact and campaign — Approvals, consent, data.
- Preparing creates and records drafts — Drafts and Outbox.
- Running again prepares nothing twice — Idempotent.
- Tracking is read-only and audited — Gmail is only read.

### Debugging — Debug tab, about 4 min

- Open Nothing works after an import. Scenario: The contact list was re-imported from another system and now every menu item stops with an error.
- Click Run the Broken Application. Actual: Error: Contacts headers must start with: Email, First Name, Last Name, Company, Segment, Opted Out
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Protect the header row; import into rows 2 and below only.

### Independent extension — Overview tab, about 2 min

- Scheduled campaigns and a team summary: Add a Scheduled For date to Campaigns: approved campaigns are prepared only on or after that day. Add weeklySummary(), which creates one draft to the team with the Outbox numbers per campaign and the last week's Audit Log entries.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupWorkflow and complete the authorization.
5. Approve the template and the campaign in the sheets.
6. Run previewCampaigns, then prepareCampaignDrafts.
7. Send the draft to yourself from Gmail.
8. Run trackOutbox and show the Outbox and Audit Log.

## Publication resources

**Video title:** Google Apps Script Capstone — A Safe Email Campaign Workflow with Gmail Drafts

**Alternative title:** Approvals, Consent, Drafts, Tracking and an Audit Log in Google Sheets

**Thumbnail concept:** A flow of five boxes (Approve, Check, Draft, Track, Audit) over a Gmail draft and a sheet, text "Email workflow, done safely".

**YouTube description:**

```text
The Collection 4 capstone: a complete, safe communication workflow in one spreadsheet. Templates and campaigns need an approval before anything happens, contacts can opt out, messages are prepared as Gmail drafts with a per-run limit, the Outbox follows each draft until it is sent or answered, and every action, including blocked campaigns, is written to an Audit Log.

In this lesson you will:
• Require two approvals
• Check every recipient
• Prepare and record drafts
• Track and audit

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/40-communication-workflow-system/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/04-gmail-communication/project-040-communication-workflow-system

Chapters (add timestamps after recording):
00:00 Mail merges without rails
00:00 The six sheets
00:00 Two approvals
00:00 Checking every recipient
00:00 Drafts with a limit
00:00 The Outbox
00:00 Tracking replies
00:00 The Audit Log
00:00 Debug consent
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Complete Communication Workflow System. Team emails to customers start as copy-paste mail merges: nobody knows which template was approved, opted-out people are emailed again, the same person gets two copies, and afterwards no one can say who sent what or whether anyone replied.. In about 12 minutes you will require two approvals and track and audit. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/40-communication-workflow-system/ #GoogleAppsScript #Automation
```

