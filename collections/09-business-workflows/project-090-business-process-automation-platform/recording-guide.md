# Project 90 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this capstone we'll build one platform that runs every approval process from a few configuration sheets: validation, routing, drafts, history and reports.

**Learning objectives**

- Configuration first
- Rules and routing
- Decisions used once
- Templates and history

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 90
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- Expected result verified: With the sample data, one run sends Ana's laptop stand to her manager, moves Ben's 1500 software licence on to Finance after the manager approved, approves Keiko's 900 chairs (no Finance step under 1000), asks Luis and Farah to fix their requests (missing details, travel over 5000), and closes George's conference trip that the director rejected. Six drafts are prepared, History gets six rows, and a second run changes nothing.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: One spreadsheet per process. Expected: The preview paragraph.
2. **The configuration** — Show: Steps. Click: Run tab → Steps. Highlight: card 1. Explain: Policy as rows. Expected: The sheet.
3. **Process** — Show: Run tab. Click: Function menu → Process requests → Run. Highlight: card 4. Explain: Six moves. Expected: Requests.
4. **Validation** — Show: Card 2. Click: Code tab → card 2. Highlight: card 2. Explain: Every problem. Expected: validate_ highlighted.
5. **Routing** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Conditions skip steps. Expected: nextStep_ highlighted.
6. **History and report** — Show: Run tab. Click: Function menu → Daily report → Run. Highlight: card 5. Explain: By status. Expected: Report.
7. **Debug** — Show: Investigation 2. Click: Debugging → Finance never saw it. Highlight: card 4. Explain: Clear the decision. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the platform. Explain: Reminders. Expected: The prompt with your code.

**Closing takeaway.** One tested engine, many workflows, every decision recorded.

**Optional extension.** Show the larger dataset: an unknown workflow and an unclear decision stay on their rows.

## Complete project lesson (34 minutes)

### The problem — Overview tab, about 3 min

- In this capstone we'll build one platform that runs every approval process from a few configuration sheets: validation, routing, drafts, history and reports.
- Problem: Every team builds its own approval spreadsheet with its own script, and each one handles validation, approvals, emails and history a little differently, or not at all. Changing an approval limit means editing code.
- Who uses it: Operations teams and Workspace developers who support several approval processes for an organization.

### Architecture — Learn tab, about 3 min

- Click the Read and check configuration stage: Fail fast.
- Click the Validate new requests stage: Every problem listed.
- Click the Next applicable step stage: Conditions skip steps.
- Click the Follow decisions stage: Decision cleared once used.
- Click the Drafts and history stage: Nothing is sent.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Requests sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Gmail drafts.
- Data: Run setupPlatform(): it creates Rules, Steps, Roles (every role is you), Templates, Requests with one practice request, and History.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the configuration: Open Rules, Steps, Roles, Templates and Requests. Expected: Which step needs amount>1000?
- Step 2 — Validate requests: Write validate_(). Click Check Step. Expected: R-4 and R-5 need changes.
- Step 3 — Route through steps: Write nextStep_(). Click Check Step. Expected: R-1 to the manager; conditions skip Finance for small amounts.
- Step 4 — Follow decisions: Write review_(). Click Check Step. Expected: Processed: 1 started, 1 to the next step, 1 approved, 1 rejected, 2 need changes, 0 to check. 6 draft(s) prepared; nothing was sent.

### Code explanation — Code tab, about 7 min

- Card 1 Configuration is checked first (Code.gs lines 207–223): Configuration is code written by non-developers. A typo must stop the platform, not approve the wrong requests.
- Card 2 Reusable validation rules (Code.gs lines 96–104): The same four rule types cover most forms; adding a workflow means adding rows, not code.
- Card 3 The next step that applies (Code.gs lines 110–121): Small purchases need one approval, large ones two or three: the Steps sheet says so.
- Card 4 Decisions are used once (Code.gs lines 125–142): The next approver must make their own decision; an old "Approved" must never carry over.
- Card 5 Templates, drafts and history (Code.gs lines 167–176): Operations can change every message without a developer, and every message is checked by a person before it goes out.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data, one run sends Ana's laptop stand to her manager, moves Ben's 1500 software licence on to Finance after the manager approved, approves Keiko's 900 chairs (no Finance step under 1000), asks Luis and Farah to fix their requests (missing details, travel over 5000), and closes George's conference trip that the director rejected. Six drafts are prepared, History gets six rows, and a second run changes nothing.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 8 local tests should pass.
- One run — Six moves.
- Notifications are drafts — Never sent.
- A second run changes nothing — Each step waits for a person.
- The daily report — By workflow and status.

### Debugging — Debug tab, about 4 min

- Open Nothing is processed. Scenario: After someone edited Rules, Process requests stops at once and no request moves.
- Click Run the Broken Application. Actual: Rules: unknown rule "below 5000" for Travel Amount. Nothing was changed.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use data validation lists on Rules and Steps.

### Independent extension — Overview tab, about 2 min

- Reminders for slow approvals: Once a day, prepare one reminder draft per approver listing requests that have waited more than 3 days at their step.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Setup.gs and Tests.gs and paste the manifest.
4. Run setupPlatform, then Process requests.
5. Approve in the sheet and process again.

## Publication resources

**Video title:** Google Apps Script Business Process Automation Platform — Configurable Approvals, Validation, Templates, Audit History and Triggers

**Alternative title:** Build One Configurable Approval Platform for Every Team With Apps Script

**Thumbnail concept:** Rules, Steps, Roles and Templates tabs feeding a Requests sheet and History; text "Policy as rows".

**YouTube description:**

```text
The capstone of Collection 9: one Apps Script that runs many request workflows (purchases, leave, travel) entirely from configuration sheets. Rules says how each workflow's requests are validated, Steps lists the approvals in order with conditions such as amount>1000, Roles says who approves, and Templates holds every notification's text. Each run moves every request at most one step: new requests are validated and sent to their first approver, decisions move them on or close them, every notification is a Gmail draft and every change is recorded in History. A daily report counts requests by workflow and status, and a lock and two controlled triggers make it safe to leave running.

In this lesson you will:
• Configuration first
• Rules and routing
• Decisions used once
• Templates and history

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/90-business-process-automation-platform/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/09-business-workflows/project-090-business-process-automation-platform

Chapters (add timestamps after recording):
00:00 One spreadsheet per process
00:00 Configuration sheets
00:00 Fail fast
00:00 Validation rules
00:00 Conditional steps
00:00 Decisions used once
00:00 Templates and drafts
00:00 History and report
00:00 Debug a double approval
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Complete Business Process Automation Platform. Every team builds its own approval spreadsheet with its own script, and each one handles validation, approvals, emails and history a little differently, or not at all. In about 12 minutes you will configuration first and templates and history. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/90-business-process-automation-platform/ #GoogleAppsScript #Automation
```

