# Project 100 — Recording guide

## Quick demonstration (14 minutes)

**Opening hook.** In the final project we'll read a complete professional application in thirteen parts, then use the capstone builder to plan your own.

**Learning objectives**

- The thirteen parts
- Rules from a sheet
- One claim per form
- Separation of duties
- Your own capstone

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 100
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Display and run third-party web content in prompts and sidebars inside Google applications (https://www.googleapis.com/auth/script.container.ui), for the sidebar or dialog.; See your primary Google Account email address (https://www.googleapis.com/auth/userinfo.email), for Session.getActiveUser().getEmail().; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). GmailApp needs this one broad scope; the application only creates drafts and never sends or deletes email.
- Expected result verified: With the sample data you are an approver with two claims of your own (C-4 Submitted, C-5 Rejected) and two colleagues' claims to decide (C-1 and C-2). Submitting Meals 18.50 creates C-6; sending the same form again returns C-6 without a second row. Meals 75.00 is refused with the 60.00 limit. Approving C-1 records you as the reviewer and prepares a draft to Ana. Approving C-4, your own claim, is refused. The capstone builder then walks you through the same thirteen parts for your own idea.

**Recording walkthrough**

1. **Introduce the capstone** — Show: Overview tab. Click: Overview tab. Explain: A reference capstone and your own. Expected: The preview paragraph.
2. **The data** — Show: Claims. Click: Run tab → Claims. Explain: Claims, Policy, Approvers, audit. Expected: The sheet.
3. **The page** — Show: Run Application. Click: Run Application → submit a claim. Highlight: card 6. Explain: C-6 Submitted. Expected: The page.
4. **One claim per form** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: The key and the lock. Expected: submitClaim highlighted.
5. **Rules from the sheet** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Limits and receipts. Expected: claimProblems_ highlighted.
6. **Never your own** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Separation of duties. Expected: decide highlighted.
7. **Debug** — Show: Investigation 2. Click: Debugging → An approver approved their own claim. Highlight: card 3. Explain: Restore the check. Expected: The investigation.
8. **Your own capstone** — Show: AI Prompts tab, prompt 1. Click: AI Prompts → plan. Explain: Then the capstone builder. Expected: The prompt.

**Closing takeaway.** Rules in data, checks on the server, one record per action, people decide, and the audit remembers. Now build yours.

**Optional extension.** Walk through CAPSTONE.md and load the reference text in the capstone builder.

## Complete project lesson (45 minutes)

### The problem — Overview tab, about 4 min

- In the final project we'll read a complete professional application in thirteen parts, then use the capstone builder to plan your own.
- Problem: A working script is not yet a professional application. Employers and clients look for the parts around the code: a defined problem, testable requirements, a data model, the fewest services and scopes, tests, a security review, documentation, a deployment plan and a clear demonstration.
- Who uses it: Everyone finishing the academy, and developers preparing a portfolio piece or a first application for their team.

### Architecture — Learn tab, about 5 min

- Click the Web page stage: Text only; a key per form.
- Click the Who is signed in stage: Empty means refused.
- Click the Policy rules stage: Limits, receipts, dates.
- Click the Record once stage: A known key returns its claim.
- Click the Decide stage: Approvers only, never their own.

### Setup — Data tab, about 3 min

- Click Load Sample Data and show the Claims sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) deployed as a web app.
- Data: Run setupClaims() for Claims, Policy (four categories), Approvers (you) and Audit Log.

### Build it step by step — Build tab, about 10 min

- Step 1 — Read the capstone and the data: Open Claims, Policy, Approvers and Audit Log, then read CAPSTONE.md on the Code tab. Expected: Which of the waiting claims is your own?
- Step 2 — Check the rules: Write claimProblems_(). Click Check Step. Expected: Tests.gs passes: 10 passed, 0 failed.
- Step 3 — Record each claim once: Write submitClaim(). Click Check Step. Expected: The same form twice gives one row, C-6.
- Step 4 — Decide claims: Write decide(). Click Check Step, then Run Application and approve C-1. Expected: C-1 approved by you with a draft to Ana; your own C-4 refused.

### Code explanation — Code tab, about 9 min

- Card 1 Each submission is recorded once (Code.gs lines 54–72): A double click, a slow network or a retry sends the same form again; the person must still get one claim.
- Card 2 The rules live in the Policy sheet (Code.gs lines 84–94): Finance changes limits as rows; the code applies them the same way for everyone, and tells people every problem at once.
- Card 3 Approvers decide, never their own (Code.gs lines 99–113): Separation of duties is a basic financial control: the person who benefits never approves.
- Card 4 Who is signed in (Code.gs lines 126–128): Executing as the owner means employees never need edit access to the sheet, so nobody can bypass the rules by editing cells.
- Card 5 A broken policy row stops everything (Code.gs lines 160–166): A limit typed as text would silently allow any amount; failing loudly is safer than guessing.
- Card 6 The page keeps its key until a claim is recorded (Claims.html lines 80–85): The key ties every retry of one form to one claim.

### Execution — Run tab, about 4 min

- Click Run Application.
- Expected: With the sample data you are an approver with two claims of your own (C-4 Submitted, C-5 Rejected) and two colleagues' claims to decide (C-1 and C-2). Submitting Meals 18.50 creates C-6; sending the same form again returns C-6 without a second row. Meals 75.00 is refused with the 60.00 limit. Approving C-1 records you as the reviewer and prepares a draft to Ana. Approving C-4, your own claim, is refused. The capstone builder then walks you through the same thirteen parts for your own idea.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 4 min

- Click Run Tests: 12 local tests should pass.
- Submitting a claim — One row, one audit entry.
- The same form twice gives one claim — The key makes submissions idempotent.
- Over the limit is refused — Limits from the Policy sheet.
- A receipt is needed over the receipt amount — Receipt rule per category.

### Debugging — Debug tab, about 5 min

- Open The claims page will not open. Scenario: After finance edited the Policy sheet, the page shows an error instead of the claims.
- Click Run the Broken Application. Actual: Policy row 3 (Meals) needs numbers in Limit and Receipt over.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use data validation (number greater than 0) on the Limit column.

### Independent extension — Overview tab, about 2 min

- Your own application: Open the capstone builder and plan your own application in the thirteen parts. Build it in the Laboratory or the AI Studio, test it in a real test copy, and export your plan as a portfolio document.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Claims.html, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupClaims.
6. Deploy the web app (execute as me, within your organization) and submit a claim.

## Publication resources

**Video title:** Google Apps Script Capstone — Build a Professional Web App With Policy Rules, Approvals and an Audit Log, Then Plan Your Own

**Alternative title:** The Final Apps Script Project: An Expense Claims Web App on Google Sheets in Thirteen Professional Parts

**Thumbnail concept:** A claims page with a refusal message and a checklist of thirteen parts, text "Your capstone, done properly".

**YouTube description:**

```text
The final project has two parts. First, a fully implemented reference capstone: Expense Claims, a web app over a Google Sheet where employees submit claims, the Policy sheet's limits and receipt rules are checked on the server, each submission is recorded once by its key, approvers decide claims but never their own, each decision prepares a Gmail draft, and every action is audited. CAPSTONE.md documents it in thirteen parts. Second, the capstone builder: a page where you plan, document and export your own application in the same thirteen parts, saved in your browser.

In this lesson you will:
• The thirteen parts
• Rules from a sheet
• One claim per form
• Separation of duties
• Your own capstone

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/100-build-your-own-application/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/10-professional-capstones/project-100-build-your-own-application

Chapters (add timestamps after recording):
00:00 A script is not yet an application
00:00 The thirteen parts
00:00 The data
00:00 Rules from a sheet
00:00 One claim per form
00:00 Approvers and separation of duties
00:00 Drafts and the audit log
00:00 Tests
00:00 Security review and deployment
00:00 Plan your own with the builder

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Build Your Own Professional Apps Script Application. A working script is not yet a professional application. In about 14 minutes you will the thirteen parts and your own capstone. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/100-build-your-own-application/ #GoogleAppsScript #Automation
```

