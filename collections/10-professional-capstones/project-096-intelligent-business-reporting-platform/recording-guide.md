# Project 96 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this capstone lesson we'll build a weekly report where code calculates every number and an AI summary is only included if every number it quotes is in the tables.

**Learning objectives**

- Metrics as configuration
- Clean, then calculate
- A checked AI summary
- One report per week

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 96
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), listed in appsscript.json.; Connect to an external service (https://www.googleapis.com/auth/script.external_request), so UrlFetchApp can call the API addresses listed below. The script sends no spreadsheet data to them; it only asks for public data.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.; See, edit, create and delete your Drive files (drive), to create and move report Docs; nothing is shared or deleted.; See and edit your Docs (documents), to write the reports.
- Expected result verified: With the sample data the report for 9 to 15 March shows revenue of 56,500 (up 36%, above the 50,000 target), 225 units (below the 250 target), an average order of 7,063 and 8 orders, plus revenue by region. Two sales rows are skipped and counted: one with n/a as revenue and one with next week as the date. The AI summary quotes only numbers in the tables, so it is included. Running the report again for the same week does nothing.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: A morning of copying, and risky AI numbers. Expected: The preview paragraph.
2. **Metrics** — Show: Metrics. Click: Run tab → Metrics. Highlight: card 2. Explain: Rows, not code. Expected: The sheet.
3. **Build the report** — Show: Run buildWeeklyReport. Click: Run → buildWeeklyReport. Highlight: card 5. Explain: Four metrics, two rows skipped. Expected: Report for 2026-03-09 to 2026-03-15: 4 metric(s), 2 row(s) skipped, AI summary Checked (503 tokens). Nothing was sent.
4. **Cleaning** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: n/a is skipped and counted. Expected: cleanRows_ highlighted.
5. **The number check** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: Quoted numbers must be in the tables. Expected: summary_ highlighted.
6. **A wrong number** — Show: Experiment 2. Click: Experiments → A summary with a wrong number. Highlight: card 3. Explain: Withheld, tables still written. Expected: The experiment.
7. **Debug** — Show: Investigation 2. Click: Debugging → Revenue is nonsense. Highlight: card 1. Explain: Text in a number column. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the reports. Explain: A max aggregate and a chart. Expected: The prompt with your code.

**Closing takeaway.** Code calculates, AI summarises, and the check makes sure the summary only repeats the numbers.

**Optional extension.** Show the larger dataset: a week that is already built is skipped, and a failed week is rebuilt into the same Doc.

## Complete project lesson (32 minutes)

### The problem — Overview tab, about 3 min

- In this capstone lesson we'll build a weekly report where code calculates every number and an AI summary is only included if every number it quotes is in the tables.
- Problem: Weekly reports take a morning to compile, and an AI summary written straight from raw data can quote numbers that are wrong or invented. Managers need numbers they can trust and a summary that only repeats them.
- Who uses it: Operations, sales and finance teams who report from Google Sheets every week.

### Architecture — Learn tab, about 3 min

- Click the Metrics stage: Configuration, not code.
- Click the Clean the data stage: Text in a number column is skipped.
- Click the Calculate stage: Every number in code.
- Click the Summarise and check stage: Quoted numbers must be in the tables.
- Click the Write the report stage: One Doc per week.
- Click the Once a week stage: Built once; Waiting or Failed weeks again.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Sales sheet.
- Real Workspace: Container-bound script (Extensions → Apps Script in the Google Sheet) with two code files: Code.gs (the project) and Gemini.gs (the shared Gemini client, the same in every Collection 8 project).
- Data: Run setupReporting() for Sales (with practice rows), Metrics and Reports. Create a folder for reports and save its ID as REPORT_FOLDER_ID in Script Properties.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the data: Open Sales, Metrics and Reports. Expected: Which two rows will be skipped?
- Step 2 — Calculate the metrics: Write metricsFor_(). Click Check Step. Expected: The request to Gemini carries the calculated revenue line.
- Step 3 — Check the summary: Write numbersNotIn_(). Click Check Step. Expected: A summary that says 60,000 is withheld.
- Step 4 — Write the report: Write writeReport_(). Click Check Step, then run it twice. Expected: Weekly report 2026-03-09 with both tables.

### Code explanation — Code tab, about 6 min

- Card 1 Clean before calculating (Code.gs lines 78–96): A single n/a turns a sum into text. Counting skipped rows tells readers the report is complete or not.
- Card 2 Every number from code (Code.gs lines 102–108): Calculated numbers are exact and repeatable. The model never adds anything up.
- Card 3 Check the summary's numbers (Code.gs lines 127–144): Readers trust a report's numbers. A summary that repeats only those numbers adds value without adding risk.
- Card 4 The report Doc (Code.gs lines 166–185): One Doc per week, always in the same place, with its sources stated.
- Card 5 Once a week, under a lock (Code.gs lines 21–39): The trigger and the menu can both run without building or paying for the same report twice.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data the report for 9 to 15 March shows revenue of 56,500 (up 36%, above the 50,000 target), 225 units (below the 250 target), an average order of 7,063 and 8 orders, plus revenue by region. Two sales rows are skipped and counted: one with n/a as revenue and one with next week as the date. The AI summary quotes only numbers in the tables, so it is included. Running the report again for the same week does nothing.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 10 local tests should pass.
- The weekly report — Tables and a checked summary.
- A second run does nothing — Built once.
- An invented number withholds the summary — Never shown; only named as the reason.
- Only calculated numbers are sent — Raw rows stay in the sheet.

### Debugging — Debug tab, about 4 min

- Open median is not allowed. Scenario: The Monday report did not arrive. The trigger's execution shows an error.
- Click Run the Broken Application. Actual: Metrics: M3 has the aggregate median. Use sum, average or count.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Validate configuration first and name the row in the message.

### Independent extension — Overview tab, about 2 min

- A chart in the report: Add a bar chart of revenue by region to the report: build it from a temporary range with Charts or an embedded sheet chart, insert it as an image, and remove the temporary range.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupReporting, create the reports folder, add REPORT_FOLDER_ID.
6. Build the report, then install the weekly trigger.

## Publication resources

**Video title:** Google Apps Script + Gemini Capstone — Weekly Business Reports With a Checked AI Summary

**Alternative title:** Calculate Metrics in Apps Script, Write a Report Doc and Let Gemini Summarise Only the Numbers It Was Given

**Thumbnail concept:** A report Doc with a metrics table and a summary marked checked, text "Code counts, AI explains".

**YouTube description:**

```text
A weekly reporting platform that combines spreadsheet metrics, automated reports and AI-assisted analysis. Metrics are rows in a sheet (column, sum, average or count, and an optional target). The script calculates every number for this week and the week before, writes a report Doc with tables, and asks Gemini only for a short summary of those numbers. If the summary quotes any number that is not in the tables, it is withheld and the report goes out with the numbers alone. One report per week, recorded in a sheet, built by a Monday trigger.

In this lesson you will:
• Metrics as configuration
• Clean, then calculate
• A checked AI summary
• One report per week

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/96-intelligent-business-reporting-platform/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/10-professional-capstones/project-096-intelligent-business-reporting-platform

Chapters (add timestamps after recording):
00:00 Reports take a morning
00:00 Metrics as rows
00:00 Clean before calculating
00:00 Every number from code
00:00 A summary that is checked
00:00 The report Doc
00:00 Once a week
00:00 Debug a nonsense total
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Intelligent Business Reporting Platform. Weekly reports take a morning to compile, and an AI summary written straight from raw data can quote numbers that are wrong or invented. In about 12 minutes you will metrics as configuration and one report per week. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/96-intelligent-business-reporting-platform/ #GoogleAppsScript #Automation
```

