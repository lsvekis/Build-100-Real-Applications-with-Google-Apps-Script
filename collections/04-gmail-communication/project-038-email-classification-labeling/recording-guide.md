# Project 38 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build an inbox labeling assistant with Google Apps Script: rules in a sheet propose labels, you approve them, and only then does Gmail change.

**Learning objectives**

- Write rules as data
- Match all conditions
- Propose only real changes
- Apply and log approved labels

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 38
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.
- Expected result verified: With the sample data the preview reads nine inbox threads. A GitHub build alert would be labelled Dev/Alerts and archived, the Northwind invoice labelled Finance and kept in the inbox, a deals newsletter labelled Newsletters and archived, the benefits email labelled HR, and a bank sign-in alert labelled Security. Lunch with Ana, Ben's contract and the bank statement match no rule, and the Lakeside invoice is already labelled. Yesterday you approved three rows, so applying labels those three, archives two and creates the Dev/Alerts label.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Silent filters. Expected: The preview paragraph.
2. **The inbox** — Show: Gmail tab. Click: Run tab → Gmail. Explain: Nine threads. Expected: The inbox.
3. **The rules** — Show: Label Rules. Click: Run tab → Label Rules. Highlight: card 2. Explain: Five rows. Expected: Rules.
4. **All conditions** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: every(), not some(). Expected: matchRule highlighted.
5. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 2. Explain: Ask: which ones have no rule? Expected: One step per thread.
6. **Preview** — Show: Run tab. Click: Function menu → Preview labels → Run. Highlight: card 3. Explain: 5 proposed. Expected: Label Plan.
7. **Apply** — Show: Run tab. Click: Function menu → Apply the approved rows → Run. Highlight: card 5. Explain: 3 labelled, 2 archived. Expected: The Gmail tab.
8. **Rule order** — Show: Experiment 4. Click: Experiments → Rule order. Highlight: card 2. Explain: The preview catches it. Expected: Invoice → Newsletters.
9. **Debug** — Show: Investigation 2. Click: Debugging → Every bank email is Security. Highlight: card 2. Explain: some() versus every(). Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the labeling assistant. Explain: Not Contains and undo. Expected: The prompt with your code.

**Closing takeaway.** We've built a labeling assistant. Next, we'll prepare invitation, confirmation and reminder drafts for an event.

**Optional extension.** Show the larger dataset: capital letters and a labelled newsletter still in the inbox.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build an inbox labeling assistant with Google Apps Script: rules in a sheet propose labels, you approve them, and only then does Gmail change.
- Problem: Gmail filters act silently on every new message, so a badly written filter can hide important email for weeks. Sorting by hand takes time every day.
- Who uses it: Anyone with a busy inbox, especially shared or team mailboxes where mistakes are costly.

### Architecture — Learn tab, about 2 min

- Click the Read threads stage: The first message describes the thread.
- Click the Match a rule stage: All filled-in conditions.
- Click the Already done? stage: Only real changes are proposed.
- Click the Approval stage: Kept across previews.
- Click the Label, archive, log stage: Reversible changes only.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Label Plan sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
- Data: Run setupLabels() once: it creates the three sheets with two example rules. Adjust Search to a small part of your inbox first, for example in:inbox newer_than:2d.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the inbox and the rules: Open the Gmail tab and Label Rules. Expected: Which rule needs two conditions?
- Step 2 — What a rule can see: Write threadFields(). Click Check Step (it runs previewLabels). Expected: Every thread with its sender and subject.
- Step 3 — Match the rules: Write matchRule(). Click Check Step. Expected: 5 proposed, 3 without a rule, 1 already done.
- Step 4 — Apply the approved rows: Write applyApprovedLabels(). Click Check Step. Expected: 3 labelled, 2 archived, Dev/Alerts created.
- Step 5 — Run it again: Click Check Step: it applies twice, then previews again. Expected: Nothing changes twice; the new preview proposes only HR and Security.

### Code explanation — Code tab, about 4 min

- Card 1 What a rule can see (Code.gs lines 84–86): The first message says what the conversation is about; replies often only say thanks.
- Card 2 All filled-in conditions (Code.gs lines 90–94): Two conditions together (bank.example AND sign-in) are precise; either one alone would label every bank email as Security.
- Card 3 Only real changes (Code.gs lines 41–42): The plan should list decisions, not repeat what is already true.
- Card 4 Approved and proposed only (Code.gs lines 63–66): The plan is a proposal; Gmail changes only for rows a person approved.
- Card 5 Label, archive, log (Code.gs lines 67–75): Labels and archiving are both reversible, and the log says exactly what to undo.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the preview reads nine inbox threads. A GitHub build alert would be labelled Dev/Alerts and archived, the Northwind invoice labelled Finance and kept in the inbox, a deals newsletter labelled Newsletters and archived, the benefits email labelled HR, and a bank sign-in alert labelled Security. Lunch with Ana, Ben's contract and the bank statement match no rule, and the Lakeside invoice is already labelled. Yesterday you approved three rows, so applying labels those three, archives two and creates the Dev/Alerts label.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The preview proposes the right labels — Rules and statuses.
- Previewing keeps approvals and changes nothing — Read-only preview.
- Only approved rows change Gmail, once — Approval and idempotency.
- Applying without a plan explains what to do — Clear order of steps.

### Debugging — Debug tab, about 3 min

- Open The preview will not start. Scenario: Someone added a catch-all rule and now Preview labels stops with an error.
- Click Run the Broken Application. Actual: Error: Label Rules row 7: give at least one of From Contains, Subject Contains or Body Contains.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep the rules sheet protected and review new rules in the preview.

### Independent extension — Overview tab, about 1 min

- Undo from the log: Add undoLabels(): for log rows you mark Undo = Yes, remove the label from the thread and move it back to the inbox if it was archived, then mark the log row Undone.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupLabels and complete the authorization.
5. Set Search to in:inbox newer_than:2d.
6. Run previewLabels and read the plan.
7. Type Yes on one row and run applyApprovedLabels.
8. Show the label in Gmail and the Label Log row.

## Publication resources

**Video title:** Google Apps Script Tutorial — Preview and Apply Gmail Labels from a Sheet

**Alternative title:** Safer Than Filters: Label Your Gmail Inbox with Rules You Approve

**Thumbnail concept:** A sheet with Proposed rows and a Gmail thread with a new label chip, text "Preview, then label".

**YouTube description:**

```text
An inbox sorting assistant with a safety step: rules in a sheet (sender, subject and body words) propose a label and whether to archive for each thread. The proposals are written to a plan you can read and approve row by row; only approved rows change Gmail, and every change is logged. Nothing is ever deleted, sent or marked as spam.

In this lesson you will:
• Write rules as data
• Match all conditions
• Propose only real changes
• Apply and log approved labels

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/38-email-classification-labeling/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/04-gmail-communication/project-038-email-classification-labeling

Chapters (add timestamps after recording):
00:00 Silent filters
00:00 Rules as rows
00:00 What a rule sees
00:00 All conditions
00:00 Only real changes
00:00 Approve and apply
00:00 The log
00:00 Debug AND and OR
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Email Classification and Labeling Assistant. Gmail filters act silently on every new message, so a badly written filter can hide important email for weeks. In about 9 minutes you will write rules as data and apply and log approved labels. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/38-email-classification-labeling/ #GoogleAppsScript #Automation
```

