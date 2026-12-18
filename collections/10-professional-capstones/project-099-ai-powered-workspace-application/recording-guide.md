# Project 99 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this capstone lesson we'll build a complete AI application on Workspace: a web page, sheet data, Gemini, structured validation, policy checks, reviewer approval, tests and an audit log.

**Learning objectives**

- Web page and data
- A structured AI answer
- Policy checks in code
- Reviewers and an audit trail

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 99
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.; See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().; Connect to an external service (script.external_request), limited to generativelanguage.googleapis.com by urlFetchWhitelist.
- Expected result verified: With the sample data the desk lists five items to work on. Analyzing F-1 (a late, damaged order) gives Delivery, Negative, High urgency and a polite draft: Needs review. Analyzing F-2 gives a draft that promises a refund, so it is marked Check with the policy reason. F-4 was analyzed yesterday, so its stored result is shown and nothing is sent. Approving F-1 checks the reviewer, length and policy again, records the approver and adds an Audit Log row. A reply that still mentions a refund is never approved.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Every message read and answered by hand. Expected: The preview paragraph.
2. **The data** — Show: Feedback. Click: Run tab → Feedback. Explain: Messages, policy, reviewers, audit. Expected: The sheet.
3. **The desk** — Show: Run Application. Click: Run Application → analyze F-1. Highlight: card 1. Explain: Needs review, Delivery, High. Expected: The page.
4. **The schema** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Agreed lists only. Expected: triageSchema highlighted.
5. **The policy** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Banned promises and contact details. Expected: replyProblems_ highlighted.
6. **Approval** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Reviewers only; checks repeated. Expected: approve highlighted.
7. **Debug** — Show: Investigation 2. Click: Debugging → A refund was approved. Highlight: card 4. Explain: Check at the decision. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the desk. Explain: Gmail drafts. Expected: The prompt with your code.

**Closing takeaway.** AI suggests, code checks, people approve, and the audit remembers.

**Optional extension.** Show the larger dataset: a failed item can be analyzed again, approved items leave the list.

## Complete project lesson (35 minutes)

### The problem — Overview tab, about 3 min

- In this capstone lesson we'll build a complete AI application on Workspace: a web page, sheet data, Gemini, structured validation, policy checks, reviewer approval, tests and an audit log.
- Problem: Support teams read every message, sort it, and write replies from scratch. An AI assistant can draft all of that, but a draft that promises a refund, includes someone's phone number or is approved by the wrong person causes real harm, and nobody can later say who approved what.
- Who uses it: Customer support and service teams, and developers building their first complete AI application on Workspace.

### Architecture — Learn tab, about 4 min

- Click the Web page stage: Text only; nothing is sent.
- Click the Analyze once stage: Stored results are reused.
- Click the Structured answer stage: Fixed lists.
- Click the Policy checks stage: Banned promises and contact details.
- Click the Reviewer approval stage: Reviewers only; checks again.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Feedback sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
- Data: Run setupDesk() for Feedback (one practice message), Policy, Reviewers (you) and Audit Log.

### Build it step by step — Build tab, about 8 min

- Step 1 — Look at the data: Open Feedback, Policy, Reviewers and Audit Log. Expected: Which item was analyzed yesterday?
- Step 2 — Analyze an item: Write analyze(). Click Check Step. Expected: F-1 is analyzed once; F-4 is not sent again.
- Step 3 — Check the policy: Write replyProblems_(). Click Check Step. Expected: F-2's refund promise is marked Check.
- Step 4 — Approve: Write approve(). Click Check Step, then Run Application and approve F-1. Expected: F-1 approved by you; a refund reply refused.

### Code explanation — Code tab, about 7 min

- Card 1 Analyze each item once (Code.gs lines 42–49): Opening an item twice must not cost twice or overwrite a reviewer's work.
- Card 2 Answers from fixed lists (Code.gs lines 74–82): The sheet only ever holds values the team agreed on, so filters and reports work.
- Card 3 Policy and privacy checks (Code.gs lines 88–95): The team owns the policy as rows; code applies it the same way every time.
- Card 4 Reviewers approve, checks repeat (Code.gs lines 99–113): The page can be changed by anyone; the server is where rules hold.
- Card 5 The page shows text, not HTML (Desk.html lines 59–64): AI output and customer text are data; showing them as text means no message can inject HTML or scripts into the page.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data the desk lists five items to work on. Analyzing F-1 (a late, damaged order) gives Delivery, Negative, High urgency and a polite draft: Needs review. Analyzing F-2 gives a draft that promises a refund, so it is marked Check with the policy reason. F-4 was analyzed yesterday, so its stored result is shown and nothing is sent. Approving F-1 checks the reviewer, length and policy again, records the approver and adds an Audit Log row. A reply that still mentions a refund is never approved.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 11 local tests should pass.
- Analyzing an item — One request, one audit row.
- A refund promise is marked Check — Policy from the sheet.
- A stored result is reused — No request, no audit row.
- Analyze, edit, approve — The edited reply is stored with the approver.

### Debugging — Debug tab, about 4 min

- Open F-1 failed. Scenario: Analyzing F-1 shows Failed with a message about the schema.
- Click Run the Broken Application. Actual: Failed: The answer for feedback F-1 does not follow the schema: answer.category must be one of Billing, Delivery, Product, Account, Other.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep lists in the schema and show the reason when an answer breaks it.

### Independent extension — Overview tab, about 2 min

- Gmail drafts of approved replies: Add a Create draft button for approved items that creates a Gmail draft to the customer's address (a new Email column) with the approved reply, records the draft ID, and never sends.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Desk.html, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupDesk.
6. Deploy the web app and work through a message.

## Publication resources

**Video title:** Google Apps Script + Gemini Capstone — A Complete AI Web App With Policy Checks, Reviewers and an Audit Log

**Alternative title:** Build a Feedback Desk on Google Sheets: Gemini Triage, Structured Validation, Human Approval and Audit Logging

**Thumbnail concept:** A web page with a customer message, AI suggestions marked Check and an Approve button, text "AI drafts, people decide".

**YouTube description:**

```text
A complete AI-powered Workspace application: a Feedback Desk web app over a Google Sheet. For each customer message Gemini suggests a category, sentiment, urgency, a one-line summary and a draft reply in a JSON schema. Code checks the draft against a Policy sheet of banned promises and for contact details, and marks problems for checking. Reviewers listed in a sheet edit and approve replies, with the same checks repeated on the server. Every analysis and approval goes to an Audit Log. Tests cover the rules, and nothing is ever sent.

In this lesson you will:
• Web page and data
• A structured AI answer
• Policy checks in code
• Reviewers and an audit trail

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/99-ai-powered-workspace-application/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/10-professional-capstones/project-099-ai-powered-workspace-application

Chapters (add timestamps after recording):
00:00 Every message by hand
00:00 The desk and its data
00:00 Analyze once
00:00 A structured answer
00:00 Policy checks in code
00:00 Reviewers approve
00:00 The audit trail
00:00 Tests
00:00 Debug a wrong approval
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Complete AI-Powered Google Workspace Application. Support teams read every message, sort it, and write replies from scratch. In about 12 minutes you will web page and data and reviewers and an audit trail. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/99-ai-powered-workspace-application/ #GoogleAppsScript #Automation
```

