# Project 82 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll build a purchase approval workflow: requests routed by amount, decisions in the sheet, budgets that can't be overspent and reminders that don't nag.

**Learning objectives**

- Routing rules
- Decision states
- Budget under a lock
- Daily reminders

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 82
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). GmailApp needs this scope; this application only creates drafts.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only for the optional daily reminder trigger.
- Expected result verified: With the sample data, two new requests are routed (a desk to the team lead, a booth to finance) and a laptop whose amount was typed as text is marked Fix. Processing decisions approves the travel request and commits $1,500 to Marketing, rejects the toner and puts the software licences on hold because IT has only $1,000 left. A reminder draft goes to finance for the offsite request that has waited a week. Nothing is sent and nothing is ordered.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Lost approvals, unknown budgets. Expected: The preview paragraph.
2. **The requests** — Show: Requests. Click: Run tab → Requests. Highlight: card 1. Explain: New, waiting, decided. Expected: The sheet.
3. **Route** — Show: Run tab. Click: Function menu → Review new requests → Run. Highlight: card 2. Explain: First matching rule. Expected: Approvers and drafts.
4. **Decide** — Show: Run tab. Click: Function menu → Process decisions → Run. Highlight: card 3. Explain: Approved, rejected, on hold. Expected: Budget changes once.
5. **The lock** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: One run at a time. Expected: processDecisions highlighted.
6. **Reminders** — Show: Card 5. Click: Code tab → card 5. Highlight: card 5. Explain: One a day per approver. Expected: remindApprovers highlighted.
7. **Debug** — Show: Investigation 2. Click: Debugging → Approved, then on hold. Highlight: card 3. Explain: Final states must be skipped. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the approval workflow. Explain: Two approvals. Expected: The prompt with your code.

**Closing takeaway.** States, rules, locks and markers: the four tools that make an approval workflow trustworthy.

**Optional extension.** Show the larger dataset: an unknown cost center, a zero amount, " approved " with spaces and Maybe.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a purchase approval workflow: requests routed by amount, decisions in the sheet, budgets that can't be overspent and reminders that don't nag.
- Problem: Purchase requests arrive by email and chat, approvals get lost, and nobody knows how much of a budget is already promised. Approving the same request twice, or two requests that together break the budget, happens more often than anyone admits.
- Who uses it: Office managers, finance teams and team leads who approve spending.

### Architecture — Learn tab, about 3 min

- Click the Check new requests stage: Data first.
- Click the Route by amount stage: First matching rule.
- Click the A person decides stage: Only the approver.
- Click the Check and commit budget stage: Once, under a lock.
- Click the Daily reminders stage: Marker per approver.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Requests sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Run setupPurchasing(): it creates Requests (one practice request from you), Rules (every approver is you), Budget and Audit Log. Protect the Decision column (Data → Protect sheets and ranges) so only approvers can edit it.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the workflow: Open Requests, Rules and Budget. Expected: Who approves $2,400?
- Step 2 — Check and route: Write checkRequest_(). Click Check Step. Expected: Reviewed 3 new request(s): 2 awaiting approval, 1 to fix. Approval requests are drafts; nothing was sent.
- Step 3 — Decide and commit: Write decide_(). Click Check Step. Expected: Decisions: 1 approved, 1 rejected, 1 on hold, 0 unclear. Nothing was ordered or sent.
- Step 4 — Remind once a day: Write remindApprovers(). Click Check Step. Expected: Reminders: 1 draft(s) for 1 approver(s) with requests older than 3 days. Nothing was sent.

### Code explanation — Code tab, about 6 min

- Card 1 Check before routing (Code.gs lines 63–68): An approver should only see requests that could actually be bought; a text amount would break every comparison later.
- Card 2 Rules in a sheet (Code.gs lines 73–75): Finance can change limits and approvers without editing code, and the order makes the result predictable.
- Card 3 Commit once, under a lock (Code.gs lines 79–104): Without the lock two people could each see $1,800 left and approve $1,500 twice. Without the status check a second run would commit the same money again (Investigation 2).
- Card 4 What a decision means (Code.gs lines 126–132): A decision is checked against the budget at the moment it is processed, when the numbers are current.
- Card 5 One reminder per approver per day (Code.gs lines 137–152): A trigger can run more than once, and people ignore repeated reminders. The marker keeps it to one a day.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, two new requests are routed (a desk to the team lead, a booth to finance) and a laptop whose amount was typed as text is marked Fix. Processing decisions approves the travel request and commits $1,500 to Marketing, rejects the toner and puts the software licences on hold because IT has only $1,000 left. A reminder draft goes to finance for the offsite request that has waited a week. Nothing is sent and nothing is ordered.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- New requests are checked and routed — Two routed, one to fix.
- Decisions commit the budget — Approved, rejected, on hold.
- A second run commits nothing more — Final states are skipped.
- One reminder per approver per day — The marker in Script Properties.

### Debugging — Debug tab, about 3 min

- Open Nobody can approve the booth. Scenario: The $7,200 conference booth was marked Fix instead of going to someone for approval.
- Click Run the Broken Application. Actual: Fix: no approver rule covers $7,200.00
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Keep an open-ended row last and test the largest amounts.

### Independent extension — Overview tab, about 1 min

- Two approvals for large requests: Requests over $10,000 need the director and then finance: add a second Decision column and only approve when both said Approved.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Setup.gs and Tests.gs and paste the manifest.
4. Run setupPurchasing, then reviewNew.
5. Write Approved in Decision and run processDecisions.
6. Open Gmail Drafts and the Budget sheet.

## Publication resources

**Video title:** Google Apps Script Purchase Approval Workflow — Routing Rules, Budget Checks, Locks and Reminders in Google Sheets

**Alternative title:** Build a Purchase Request Approval System With Apps Script: Approvers, Budgets and an Audit Log

**Thumbnail concept:** A Requests sheet with Approved, Rejected and On hold labels, a budget bar and a lock icon; text "Approve once. Spend once."

**YouTube description:**

```text
A complete purchase approval workflow in Google Sheets. New requests are checked and routed to an approver by amount using a Rules sheet; the approver's decision is the only thing that moves a request forward. Approved requests are checked against the cost center's remaining budget and committed exactly once, under a script lock so two people processing at the same time cannot spend the same money twice. Requesters get draft emails, approvers get one daily reminder draft, and every decision is logged.

In this lesson you will:
• Routing rules
• Decision states
• Budget under a lock
• Daily reminders

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/82-purchase-request-approval-workflow/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/09-business-workflows/project-082-purchase-request-approval-workflow

Chapters (add timestamps after recording):
00:00 Lost approvals
00:00 Check and route
00:00 Rules in a sheet
00:00 Decisions
00:00 Budget under a lock
00:00 Reminders once a day
00:00 Install the trigger
00:00 Debug a double commit
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Purchase Request Approval Workflow. Purchase requests arrive by email and chat, approvals get lost, and nobody knows how much of a budget is already promised. In about 10 minutes you will routing rules and daily reminders. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/82-purchase-request-approval-workflow/ #GoogleAppsScript #Automation
```

