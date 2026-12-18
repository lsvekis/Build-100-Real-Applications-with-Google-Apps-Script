# Project 37 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll build a weekly email report with Google Apps Script: last week's numbers are summarised, compared and turned into a Gmail draft with a table, ready every Monday morning and never sent without you.

**Learning objectives**

- Work out last week in the right time zone
- Summarise and compare
- Build plain-text and escaped HTML
- Create one draft per week

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 37
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). Every GmailApp method needs this one broad scope, so Google lists it even though this application only reads messages, creates drafts and changes labels. It never sends or deletes email.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only for the Monday trigger in Triggers.gs.
- Expected result verified: With the sample data, today is Monday 16 March 2026, so the report covers 9 to 15 March: $4,450.50 from 6 orders, up 48.4% on the previous week's $3,000.00. One cancelled order is not counted, East leads with $2,200.00 and Ben is the top rep. Monday's new sale belongs to this week and waits for the next report. A second run finds the week in Report Log and creates nothing.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Monday copy-and-paste. Expected: The preview paragraph.
2. **The sales** — Show: Sales sheet. Click: Run tab → Sales. Explain: Two weeks and a Monday. Expected: 12 rows.
3. **Last week** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Monday to Monday. Expected: weekRange highlighted.
4. **Predict** — Show: The trace. Click: Step Through Example. Highlight: card 2. Explain: Ask: which rows count? Expected: One step per row.
5. **Preview** — Show: Run tab. Click: Function menu → Preview → Run. Highlight: card 2. Explain: $4,450.50, +48.4%. Expected: Report Preview.
6. **Safe HTML** — Show: Card 3. Click: Card 3. Highlight: card 3. Explain: Escape every value. Expected: reportHtml highlighted.
7. **The draft** — Show: Run tab. Click: Function menu → Create the report draft → Run. Highlight: card 5. Explain: One draft, logged. Expected: The Gmail tab.
8. **A cancellation** — Show: Experiment 2. Click: Experiments → A cancellation. Highlight: card 2. Explain: Top rep changes. Expected: Ana leads.
9. **Debug** — Show: Investigation 2. Click: Debugging → Monday sneaks in. Highlight: card 2. Explain: < versus <=. Expected: The investigation.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the weekly report. Explain: Products and trends. Expected: The prompt with your code.

**Closing takeaway.** We've built a weekly report draft. Next, we'll preview and apply Gmail labels with a classification assistant.

**Optional extension.** Show the larger dataset: a million-dollar order, a refund and HTML characters in names.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll build a weekly email report with Google Apps Script: last week's numbers are summarised, compared and turned into a Gmail draft with a table, ready every Monday morning and never sent without you.
- Problem: Every Monday someone copies numbers from the sales sheet into an email, recalculates totals, forgets the cancelled orders and sends a slightly different format each week.
- Who uses it: Team leads, sales managers, office managers and anyone who sends a regular numbers email.

### Architecture — Learn tab, about 2 min

- Click the Last week stage: Half-open range.
- Click the Summary stage: Cancelled rows are counted apart.
- Click the Text and HTML stage: Every value is escaped in HTML.
- Click the Once per week stage: The log is the memory.
- Click the Draft stage: Never sent.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Sales sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that reads Gmail and creates drafts.
- Data: Run setupWeeklyReport() once: it creates Sales, Report Settings (with your own address in Recipients) and Report Log. Paste or type a few weeks of sales rows with real dates.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the sales: Open Sales, Report Settings and Report Log. Expected: Which row belongs to this week, not last week?
- Step 2 — Week and summary: Write weekRange() and summarize(). Click Check Step (it runs previewWeeklyReport). Expected: Preview for the week of 2026-03-09: 6 orders, $4,450.50. No draft was created.
- Step 3 — Text and HTML: Write reportText() and reportHtml(). Click Check Step. Expected: The 16 preview lines.
- Step 4 — The draft: Write createWeeklyReportDraft(). Click Check Step. Expected: One draft with a region table, logged.
- Step 5 — Monday morning, twice: Click Check Step: it runs the draft twice, as a trigger and a person might. Expected: Still one draft.

### Code explanation — Code tab, about 4 min

- Card 1 Last week, Monday to Monday (Code.gs lines 81–84): A report that always covers the last complete week can run any day, and a trigger on Monday morning gets the full previous week.
- Card 2 One pass over the rows (Code.gs lines 93–109): One loop builds every number the report needs, so the numbers always agree with each other.
- Card 3 Safe HTML (Code.gs lines 130–137): Readers get a tidy table, and data can never change the email's layout or add links.
- Card 4 Once per week (Code.gs lines 46–49): A trigger, a person and a retry can all run the same Monday; the team should still get one draft.
- Card 5 A draft with two bodies (Code.gs lines 55–56): Mail apps that show HTML get the table; others get clean text. Nothing leaves your mailbox until you click Send.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, today is Monday 16 March 2026, so the report covers 9 to 15 March: $4,450.50 from 6 orders, up 48.4% on the previous week's $3,000.00. One cancelled order is not counted, East leads with $2,200.00 and Ben is the top rep. Monday's new sale belongs to this week and waits for the next report. A second run finds the week in Report Log and creates nothing.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The preview has the right text — Read-only preview.
- The draft has both bodies and is logged — Draft-first, logged.
- One draft per week — Idempotent.
- A bad recipient stops the run — Fail before creating anything.

### Debugging — Debug tab, about 3 min

- Open The report will not build. Scenario: Someone wanted last Wednesday's numbers and typed 2026-03-11 into Week Of. Now nothing works.
- Click Run the Broken Application. Actual: Error: Report Settings: Week Of must be a Monday (2026-03-11 is a Wednesday). Leave it empty for last week.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Use data validation: a date that is a Monday, or empty.

### Independent extension — Overview tab, about 1 min

- A four-week trend: Add a small section with the totals of the last four weeks, oldest first, as text and as a simple HTML bar made of coloured cells, so readers see the direction at a glance.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Triggers.gs, Setup.gs and Tests.gs.
4. Run setupWeeklyReport and complete the authorization.
5. Add two weeks of sales rows.
6. Run createWeeklyReportDraft and open the draft in Gmail.
7. Run installWeeklyTrigger and show it under Triggers.
8. Run removeWeeklyTrigger and delete the practice draft.

## Publication resources

**Video title:** Google Apps Script Tutorial — Weekly Email Report Draft from Google Sheets

**Alternative title:** Automate Your Monday Report Email with Apps Script (Draft, Never Sent)

**Thumbnail concept:** A Gmail draft with a small region table and +48.4% in green, text "Monday report, ready".

**YouTube description:**

```text
A weekly sales report that writes itself: last week's rows are totalled, compared with the week before, broken down by region with a top rep, and turned into a Gmail draft with a plain-text and an HTML version. One draft per week, logged, and never sent automatically; an optional Monday trigger prepares it before you start work.

In this lesson you will:
• Work out last week in the right time zone
• Summarise and compare
• Build plain-text and escaped HTML
• Create one draft per week

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/37-weekly-email-report-builder/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/04-gmail-communication/project-037-weekly-email-report-builder

Chapters (add timestamps after recording):
00:00 The Monday email
00:00 Last week in the right time zone
00:00 One pass summary
00:00 Comparing weeks
00:00 Text and safe HTML
00:00 One draft per week
00:00 The Monday trigger
00:00 Debug the week boundary
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Automated Weekly Email Report Builder. Every Monday someone copies numbers from the sales sheet into an email, recalculates totals, forgets the cancelled orders and sends a slightly different format each week.. In about 9 minutes you will work out last week in the right time zone and create one draft per week. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/37-weekly-email-report-builder/ #GoogleAppsScript #Automation
```

