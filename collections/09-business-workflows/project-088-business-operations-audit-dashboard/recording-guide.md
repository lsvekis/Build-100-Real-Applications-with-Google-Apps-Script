# Project 88 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build the dashboard that tells you which automations are healthy, which stopped, and which records still need a person.

**Learning objectives**

- One audit log
- Stale, Failing or OK
- Unresolved records
- Failures by cause

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 88
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Expected result verified: With the sample log of 17 actions from five workflows, the Dashboard shows Onboarding and Purchasing Failing (their last runs had failures), Expenses Stale (no run for 142 hours) and CRM and Support OK; CRM failed this morning but its later run fixed both records. Unresolved lists X-2, X-3, E-3 and PR-9, oldest first. The failure summary puts Receipt not found and Task list not found at the top.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Quiet failures. Expected: The preview paragraph.
2. **The log** — Show: Audit Log. Click: Run tab → Audit Log. Highlight: card 1. Explain: One row per action. Expected: The sheet.
3. **Dashboard** — Show: Run tab. Click: Function menu → Build dashboard → Run. Highlight: card 3. Explain: Statuses. Expected: Dashboard.
4. **Status rules** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Stale first. Expected: summarize_ highlighted.
5. **Unresolved** — Show: Run tab. Click: Function menu → List unresolved records → Run. Highlight: card 4. Explain: Latest attempt decides. Expected: Unresolved.
6. **Causes** — Show: Run tab. Click: Function menu → Failures by cause → Run. Highlight: card 5. Explain: Fix the top cause. Expected: The log.
7. **Debug** — Show: Investigation 3. Click: Debugging → Fixed records listed as unresolved. Highlight: card 4. Explain: Time order. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the audit dashboard. Explain: A morning alert. Expected: The prompt with your code.

**Closing takeaway.** If it isn't logged, it can't be monitored; if it's logged well, it can be fixed.

**Optional extension.** Show the larger dataset: skipped rows and a weekly workflow that went stale.

## Complete project lesson (26 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build the dashboard that tells you which automations are healthy, which stopped, and which records still need a person.
- Problem: Automations fail quietly. A receipt check stopped running last week, a template ID went missing this morning, and nobody knows which records still need attention because the evidence is spread over execution logs nobody reads.
- Who uses it: Operations leads, administrators and developers who run several Apps Script workflows for a team.

### Architecture — Learn tab, about 3 min

- Click the Workflows write audit rows stage: Same columns everywhere.
- Click the Read and check the log stage: Bad rows are counted.
- Click the Status per workflow stage: Stale, Failing or OK.
- Click the Unresolved records stage: Latest attempt decides.
- Click the Failures by cause stage: Text before the colon.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Audit Log sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Run setupAudit(): it creates Settings and Audit Log with two practice rows written by logAction_.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the log: Open Audit Log. Expected: Which workflow ran on 10 March?
- Step 2 — Status per workflow: Write summarize_(). Click Check Step. Expected: Dashboard: 5 workflow(s), 17 action(s), 7 failed; 2 failing, 1 stale, 2 OK.
- Step 3 — Unresolved records: Write unresolved_(). Click Check Step. Expected: Unresolved: 4 record(s); oldest Expenses X-2 (142 h).
- Step 4 — Failures by cause: Write failureSummary(). Click Check Step. Expected: Failures by cause: Receipt not found 2, Task list not found 2, Folder not found 1, Template not found 1, Budget center missing 1.

### Code explanation — Code tab, about 5 min

- Card 1 One helper for every workflow (Code.gs lines 31–33): Monitoring only works when every workflow writes the same columns.
- Card 2 Only valid rows count (Code.gs lines 125–128): A dashboard that silently counts junk is worse than none; one that says "2 skipped" invites a fix.
- Card 3 Stale, Failing or OK (Code.gs lines 52–73): The most dangerous failure is the workflow that stopped running: it writes no failures at all.
- Card 4 The latest attempt decides (Code.gs lines 92–102): The question a person asks is "what still needs me?", not "what ever failed?".
- Card 5 Failures by cause (Code.gs lines 106–113): Fixing one cause that failed ten times beats fixing ten one-off problems.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample log of 17 actions from five workflows, the Dashboard shows Onboarding and Purchasing Failing (their last runs had failures), Expenses Stale (no run for 142 hours) and CRM and Support OK; CRM failed this morning but its later run fixed both records. Unresolved lists X-2, X-3, E-3 and PR-9, oldest first. The failure summary puts Receipt not found and Task list not found at the top.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The dashboard — Five workflows.
- Rebuilding gives the same dashboard — The log is only read.
- Unresolved records — Oldest first.
- Failures by cause — Grouped and ranked.

### Debugging — Debug tab, about 3 min

- Open The dashboard will not build. Scenario: After someone tidied Settings, Build dashboard stops with an error and the old Dashboard is still there.
- Click Run the Broken Application. Actual: Stale hours must be a number of hours, for example 72. Fix the Settings sheet; nothing was changed.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use data validation (number) on Settings.

### Independent extension — Overview tab, about 1 min

- A morning alert draft: Every morning, prepare one Gmail draft to the operations lead when any workflow is Failing or Stale, listing them and the oldest unresolved records.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Setup.gs and Tests.gs.
4. Run setupAudit, then Build dashboard.
5. Add logAction_ calls to one of your workflows.

## Publication resources

**Video title:** Google Apps Script Operations Dashboard — Audit Logs, Failing and Stale Workflows, Unresolved Records and Failure Causes

**Alternative title:** Monitor Your Apps Script Automations With an Audit Log Dashboard in Sheets

**Thumbnail concept:** A dashboard with OK, Failing and Stale chips over an audit log; text "Know what broke".

**YouTube description:**

```text
Operational monitoring for spreadsheet automations. Every workflow writes one row per action to a shared Audit Log: time, workflow, run ID, record, action, result and message. This project turns that log into a Dashboard with runs, failures, the last run and a status per workflow (OK, Failing or Stale), an Unresolved sheet listing the records whose latest attempt failed, oldest first, and a summary of failures by cause. It only reads the log and rewrites its own two sheets.

In this lesson you will:
• One audit log
• Stale, Failing or OK
• Unresolved records
• Failures by cause

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/88-business-operations-audit-dashboard/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/09-business-workflows/project-088-business-operations-audit-dashboard

Chapters (add timestamps after recording):
00:00 Quiet failures
00:00 One audit row
00:00 Valid rows only
00:00 Stale, Failing, OK
00:00 Unresolved records
00:00 Failures by cause
00:00 Debug out-of-order logs
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Business Operations Audit Dashboard. Automations fail quietly. In about 9 minutes you will one audit log and failures by cause. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/88-business-operations-audit-dashboard/ #GoogleAppsScript #Automation
```

