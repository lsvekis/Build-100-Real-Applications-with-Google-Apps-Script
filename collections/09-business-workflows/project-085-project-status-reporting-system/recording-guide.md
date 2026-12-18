# Project 85 — Recording guide

## Quick demonstration (10 minutes)

**Opening hook.** In this lesson we'll turn a project sheet into a weekly status report that writes itself: clear health rules, one report per week, and a trigger that can't run twice at once.

**Learning objectives**

- Join two sheets
- Ordered health rules
- One report per week
- Lock and trigger

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 85
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to fill in copied templates.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- Expected result verified: With the sample data, updating health marks Website redesign On track (20%, next Visual design on 20 March), Office move Overdue, Payroll system upgrade At risk because Data migration slipped, Annual report Complete and Partner portal On hold. The weekly report creates Status report 2026-03-16 in the Status reports folder with a summary, a table, two overdue milestones and one due this week; a second run says the report already exists.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Monday copy and paste. Expected: The preview paragraph.
2. **The data** — Show: Milestones. Click: Run tab → Milestones. Highlight: card 1. Explain: Two sheets joined by ID. Expected: The sheet.
3. **Update health** — Show: Run tab. Click: Function menu → Update health → Run. Highlight: card 3. Explain: Five health words. Expected: Projects.
4. **The rules** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: First rule wins. Expected: health_ highlighted.
5. **Weekly report** — Show: Run tab. Click: Function menu → Create weekly report → Run. Highlight: card 4. Explain: One per week. Expected: Drive tab.
6. **Lock and trigger** — Show: Card 5. Click: Code tab → card 5. Highlight: card 5. Explain: One run at a time. Expected: weeklyRun highlighted.
7. **Debug** — Show: Investigation 2. Click: Debugging → Three reports for one week. Highlight: card 4. Explain: The disabled key check. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the status report. Explain: Owner drafts. Expected: The prompt with your code.

**Closing takeaway.** Rules everyone can read, one report a week, and a log that proves it.

**Optional extension.** Show the larger dataset: a missing due date, a project with no milestones and a milestone for an unknown project.

## Complete project lesson (28 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll turn a project sheet into a weekly status report that writes itself: clear health rules, one report per week, and a trigger that can't run twice at once.
- Problem: Every Monday someone copies dates from a spreadsheet into a status document, guesses which projects are in trouble and forgets one. The report is late, inconsistent and nobody trusts the colours.
- Who uses it: Project managers, team leads and operations staff who report on several projects each week.

### Architecture — Learn tab, about 3 min

- Click the Join projects and milestones stage: By Project ID; unknown IDs are reported.
- Click the Progress and dates stage: By calendar day.
- Click the Health rules stage: First matching rule wins.
- Click the One report per week stage: Log first, folder checked first.
- Click the Weekly run stage: One run at a time.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Projects sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Drive and Google Docs.
- Data: Run setupProjects(): it creates a Status reports (practice) folder and the Settings, Projects, Milestones and Report Log sheets with one practice project.

### Build it step by step — Build tab, about 6 min

- Step 1 — Look at the projects: Open Projects, Milestones and Report Log. Expected: Which project is On hold?
- Step 2 — Progress and health: Write stats_() and health_(). Click Check Step. Expected: Health updated for 5 project(s): 1 on track, 1 at risk, 1 overdue, 1 complete, 1 on hold, 0 to check.
- Step 3 — The weekly report: Write weeklyReport(). Click Check Step. Expected: Created Status report 2026-03-16: 5 project(s), 2 overdue milestone(s), 1 due in the next 7 days. Nothing was shared or sent.
- Step 4 — Run it every week: Write installWeeklyTrigger(); weeklyRun() is given. Click Check Step. Expected: One Monday trigger.

### Code explanation — Code tab, about 6 min

- Card 1 Join two sheets by ID (Code.gs lines 50–65): Two simple sheets are easier to edit than one sheet with milestones squeezed into cells.
- Card 2 Next, overdue and soon by calendar day (Code.gs lines 75–85): Status reports are about days, not hours; day keys make the comparison exact in the script's time zone.
- Card 3 Health rules in a fixed order (Code.gs lines 90–97): When health is a rule list instead of a colour someone picked, everyone agrees on what At risk means.
- Card 4 One report per week, folder checked first (Code.gs lines 110–119): A trigger may run twice, and people click menus twice. The log makes the second run harmless; the early folder check makes a failure leave nothing behind.
- Card 5 A weekly run under a lock (Code.gs lines 164–175): A manual click while the trigger is running must not produce two reports or half-written health columns.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data, updating health marks Website redesign On track (20%, next Visual design on 20 March), Office move Overdue, Payroll system upgrade At risk because Data migration slipped, Annual report Complete and Partner portal On hold. The weekly report creates Status report 2026-03-16 in the Status reports folder with a summary, a table, two overdue milestones and one due this week; a second run says the report already exists.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Health is updated — Five projects, five health words.
- A second update changes nothing — Derived columns are recomputed.
- The weekly report — Filed and logged.
- A second report run creates nothing — Keyed by week.

### Debugging — Debug tab, about 3 min

- Open No report this Monday. Scenario: The weekly run failed this morning with "Reports folder not found". Someone reorganized Drive last week.
- Click Run the Broken Application. Actual: Reports folder not found: check Reports Folder ID on the Settings sheet. Nothing was created.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Check every resource before creating anything.

### Independent extension — Overview tab, about 1 min

- Owner reminders as drafts: After the weekly report, prepare one Gmail draft per owner of an at-risk or overdue project, listing their overdue milestones and linking the report.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Setup.gs and Tests.gs and paste the manifest.
4. Run setupProjects, then the three menu items.
5. Open the practice folder in Drive.
6. Open Triggers in the editor.

## Publication resources

**Video title:** Google Apps Script Project Tracker — Health Rules, Weekly Status Reports in Google Docs and a Locked Weekly Trigger

**Alternative title:** Automate Weekly Project Status Reports With Apps Script, Sheets and Docs

**Thumbnail concept:** A Projects sheet with On track / At risk / Overdue words and a Docs report; text "Status report, every Monday".

**YouTube description:**

```text
A project tracker with weekly status reports. Projects and milestones live in two sheets. One function works out each project's progress, next milestone, overdue milestones and a health word (On track, At risk, Overdue, Complete, On hold or Check). Another writes one status report document per week into a Drive folder and records it in a Report Log, so running it again the same week creates nothing. A weekly trigger can do both under a lock. Nothing is shared or sent.

In this lesson you will:
• Join two sheets
• Ordered health rules
• One report per week
• Lock and trigger

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/85-project-status-reporting-system/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/09-business-workflows/project-085-project-status-reporting-system

Chapters (add timestamps after recording):
00:00 Monday copy and paste
00:00 Projects and milestones
00:00 Next and overdue by day
00:00 Health rules in order
00:00 One report per week
00:00 Check the folder first
00:00 Lock and trigger
00:00 Debug duplicate reports
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Project Management and Status Reporting System. Every Monday someone copies dates from a spreadsheet into a status document, guesses which projects are in trouble and forgets one. In about 10 minutes you will join two sheets and lock and trigger. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/85-project-status-reporting-system/ #GoogleAppsScript #Automation
```

