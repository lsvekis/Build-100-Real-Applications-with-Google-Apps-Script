# Project 72 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll let Gemini write about the numbers in a sheet, while the script does the maths and checks every number the AI uses.

**Learning objectives**

- Facts in code
- Evidence IDs
- Number checks
- Skip when unchanged

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 72
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.
- Expected result verified: With the sample data the script calculates seven facts from 18 sales rows and asks for insights. Four are Supported; the fifth says the Team plan earned 65% of revenue, while the fact says 65.3%, so it is marked Check. Running again sends nothing because the facts have not changed.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Monthly commentary. Expected: The preview paragraph.
2. **The data** — Show: Sales. Click: Run tab → Sales. Highlight: card 5. Explain: 18 rows. Expected: The sheet.
3. **Generate** — Show: Run tab. Click: Function menu → Generate insights → Run. Highlight: card 3. Explain: 4 supported, 1 check. Expected: Insights.
4. **The facts** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Code does the maths. Expected: buildFacts highlighted.
5. **The check** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: 65 vs 65.3. Expected: checkInsight highlighted.
6. **A made-up fact** — Show: Experiment 5. Click: Experiments → A made-up fact. Highlight: card 3. Explain: Rejected. Expected: F9 caught.
7. **Debug** — Show: Investigation 3. Click: Debugging → April is missing. Highlight: card 4. Explain: A stale fingerprint. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the insights. Explain: A Doc for the meeting. Expected: The prompt with your code.

**Closing takeaway.** Our insights are drafts with receipts. Next, we'll summarize whole documents.

**Optional extension.** Show the larger dataset: April arrives and the fingerprint changes.

## Complete project lesson (25 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll let Gemini write about the numbers in a sheet, while the script does the maths and checks every number the AI uses.
- Problem: Every month someone writes a paragraph about the sales numbers for the team meeting. It takes an hour, and sometimes a number in the paragraph does not match the sheet.
- Who uses it: Anyone who summarizes spreadsheet numbers for other people.

### Architecture — Learn tab, about 3 min

- Click the Calculate facts stage: Code does the arithmetic.
- Click the Skip when unchanged stage: A fingerprint of the facts.
- Click the Ask for insights stage: Schema with evidence IDs.
- Click the Check and write stage: Supported, Check or Rejected.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Sales sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupInsights() for a small practice sheet, or use your own Sales sheet with the same columns (Month as yyyy-MM text).

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the data: Open Sales. Expected: Which region had the most revenue in March?
- Step 2 — Calculate the facts: Write buildFacts(). Click Check Step. Expected: Seven facts in the Facts sheet.
- Step 3 — Check the claims: Write checkInsight(). Click Check Step. Expected: Insight 5 is marked Check.
- Step 4 — Skip when nothing changed: Write factsUnchanged_(). Click Check Step: it runs twice. Expected: The second run sends nothing.

### Code explanation — Code tab, about 5 min

- Card 1 Code calculates, AI describes (Code.gs lines 68–84): Arithmetic in code is exact and testable; the AI's job is only to put the facts into words.
- Card 2 Evidence is part of the schema (Code.gs lines 105–121): Asking for evidence makes every claim traceable, and the schema makes the request fail loudly when the format is wrong.
- Card 3 Check every claim (Code.gs lines 130–135): Generated text can sound right while quoting a number that is not in your data. This check catches the most common slip.
- Card 4 Nothing changed, nothing sent (Code.gs lines 145–147): Clicking the menu twice should not cost twice. When the data changes, the fingerprint changes and new insights are requested.
- Card 5 Clean data first (Code.gs lines 52–60): Insights about wrong data are worse than none; better to stop and say which cell to fix.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the script calculates seven facts from 18 sales rows and asks for insights. Four are Supported; the fifth says the Team plan earned 65% of revenue, while the fact says 65.3%, so it is marked Check. Running again sends nothing because the facts have not changed.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- The sample insights are checked — Four supported, one flagged.
- Facts are calculated by the script — Facts only.
- A second run sends nothing — Fingerprint.
- Bad data stops the run — Clean data first.

### Debugging — Debug tab, about 3 min

- Open TBC. Scenario: The monthly insights failed this morning; nobody can see what is wrong with the AI.
- Click Run the Broken Application. Actual: Error: Sales row 8: Revenue is not a number. Fix the data before asking for insights.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Add data validation (Project 04) to the Revenue column.

### Independent extension — Overview tab, about 1 min

- Insights in a Google Doc: Write the Supported insights into a Google Doc (Project 11) with the facts table underneath, ready for a person to edit before the meeting.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupInsights and generateInsights without a key, then follow AI Exchange.
6. Optionally add your own key and model and run again.

## Publication resources

**Video title:** Google Apps Script + Gemini Tutorial — Evidence-Based Insights from Google Sheets Data

**Alternative title:** Let Gemini Explain Your Spreadsheet Numbers, with Every Claim Checked

**Thumbnail concept:** A Facts sheet with IDs and an insight marked Check, text "Insights with receipts".

**YouTube description:**

```text
An insights generator that writes short, checkable observations about a sales table. The script calculates the facts itself (totals, shares and changes) and lists them with IDs in a Facts sheet. Only those facts, never the raw rows, are sent to Gemini, which must cite the fact IDs behind every insight. Each insight is checked: unknown fact IDs are rejected and numbers that do not appear in the cited facts are flagged. When the data has not changed, no request is sent at all.

In this lesson you will:
• Facts in code
• Evidence IDs
• Number checks
• Skip when unchanged

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/72-ai-spreadsheet-insights-generator/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/08-gemini-ai/project-072-ai-spreadsheet-insights-generator

Chapters (add timestamps after recording):
00:00 Commentary by hand
00:00 Code calculates the facts
00:00 Facts only
00:00 Evidence in the schema
00:00 Checking numbers
00:00 Skip when unchanged
00:00 Clean data first
00:00 Debug stale insights
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: AI Spreadsheet Insights Generator. Every month someone writes a paragraph about the sales numbers for the team meeting. In about 10 minutes you will facts in code and skip when unchanged. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/72-ai-spreadsheet-insights-generator/ #GoogleAppsScript #Automation
```

