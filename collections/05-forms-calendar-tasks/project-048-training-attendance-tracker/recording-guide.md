# Project 48 — Recording guide

## Quick demonstration (9 minutes)

**Opening hook.** In this lesson we'll track training attendance and completion with Google Forms and Apps Script: sign-ins imported once, a completion report per learner, and the reasons behind every status.

**Learning objectives**

- Import sign-ins once
- Classify them
- Combine the evidence
- Explain each status

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 48
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.
- Expected result verified: With the sample data the programme has two required sessions, two optional ones and two assignments. Four sign-ins were imported last week; six more arrived since. Importing records four, flags Keiko's second sign-in as a duplicate and Omar as not on the roster, and matches Maya's address typed in capitals. The report shows Ana and Keiko Complete, Maya In progress with the project due on 20 March, and Ben and Luis At risk with the reasons listed.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Three places to check. Expected: The preview paragraph.
2. **The sign-in form** — Show: Forms tab. Click: Run tab → Forms. Explain: Ten sign-ins. Expected: The simulated form.
3. **Each response once** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Response IDs. Expected: The import highlighted.
4. **Import** — Show: Run tab. Click: Function menu → Import sign-ins → Run. Highlight: card 2. Explain: Recorded, duplicate, not on roster. Expected: Attendance Log.
5. **Status rules** — Show: Card 4. Click: Code tab → card 4. Highlight: card 4. Explain: Rules in order. Expected: learnerStatus highlighted.
6. **Report** — Show: Run tab. Click: Function menu → Build the completion report → Run. Highlight: card 5. Explain: One row per learner. Expected: Completion Report.
7. **Maya hands in** — Show: Experiment 3. Click: Experiments → Maya hands in the project. Highlight: card 4. Explain: Evidence changes status. Expected: Maya Complete.
8. **Debug** — Show: Investigation 3. Click: Debugging → Everyone is at risk. Highlight: card 4. Explain: A flipped comparison. Expected: The investigation.
9. **Tests** — Show: Tests tab. Click: Tests tab → Run all. Explain: Rules with fixed dates. Expected: All passing.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the training tracker. Explain: Nudges for at-risk learners. Expected: The prompt with your code.

**Closing takeaway.** We've built a training tracker. Next, we'll find upcoming deadlines and prepare reminders and calendar markers for them.

**Optional extension.** Show the larger dataset: a session renamed in the form becomes Unknown session.

## Complete project lesson (22 minutes)

### The problem — Overview tab, about 2 min

- In this lesson we'll track training attendance and completion with Google Forms and Apps Script: sign-ins imported once, a completion report per learner, and the reasons behind every status.
- Problem: Attendance is a paper list or a form nobody reads, scores sit in another sheet, and finding out who has finished the programme means cross-checking three places by hand. People who fall behind are noticed only at the end.
- Who uses it: Trainers, HR and learning teams, teachers and onboarding coordinators.

### Architecture — Learn tab, about 2 min

- Click the New sign-ins stage: Each response once.
- Click the Classify stage: Roster and sessions decide.
- Click the Combine sheets stage: Recorded rows only.
- Click the Status rules stage: Complete, At risk, Not started, In progress.
- Click the Completion Report stage: Rebuilt each run.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Attendance Log sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms.
- Data: Run setupTraining() once: it creates Training Settings, Roster, Sessions, Assignments and Scores and a practice sign-in form, and writes the form's ID.

### Build it step by step — Build tab, about 5 min

- Step 1 — Look at the programme: Open Roster, Sessions, Assignments, Scores, Attendance Log and the Forms tab. Expected: Which sessions are required?
- Step 2 — Classify sign-ins: Write classifySignIn(). Click Check Step: it runs importSignIns. Expected: Four recorded, one duplicate, one not on roster.
- Step 3 — Status rules: Write learnerStatus(). Click Check Step: it builds the report, which imports first. Expected: Two Complete, one In progress, two At risk.
- Step 4 — Run everything again: Click Check Step: it imports and then builds the report twice. Expected: No new log rows; the same report.

### Code explanation — Code tab, about 4 min

- Card 1 Each response once (Code.gs lines 38–50): The log is the record of who came; it must never get the same sign-in twice.
- Card 2 Classify a sign-in (Code.gs lines 57–63): Every response is kept, but only real attendance counts.
- Card 3 Combine the sheets per learner (Code.gs lines 74–78): Each learner's evidence is gathered once, then judged by learnerStatus().
- Card 4 The status rules (Code.gs lines 98–125): The order matters: a learner can be both active and at risk, and the report should say at risk.
- Card 5 Rebuild the report (Code.gs lines 87–91): The report is derived from the log and scores; the log is the record.

### Execution — Run tab, about 2 min

- Click Run Application.
- Expected: With the sample data the programme has two required sessions, two optional ones and two assignments. Four sign-ins were imported last week; six more arrived since. Importing records four, flags Keiko's second sign-in as a duplicate and Omar as not on the roster, and matches Maya's address typed in capitals. The report shows Ana and Keiko Complete, Maya In progress with the project due on 20 March, and Ben and Luis At risk with the reasons listed.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 2 min

- Click Run Tests: 8 local tests should pass.
- Sign-ins are imported and classified — Recorded, duplicate, not on roster.
- The completion report is right — Counts, average, status, notes.
- Importing twice adds nothing — Response IDs remember.
- A missing pass score stops the run — Fail before writing.

### Debugging — Debug tab, about 3 min

- Open Nobody attended the office hours. Scenario: Someone retyped the Sessions sheet and the third title is now Office hour. Ana signed in to the office hours, but the log says Unknown session.
- Click Run the Broken Application. Actual: Ran without an error, but Ana's office hours sign-in says Unknown session and the import counts 3 recorded, 1 unknown session.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Build the form's choices from the Sessions sheet, for example with the Project 41 form builder.

### Independent extension — Overview tab, about 1 min

- A nudge for learners at risk: Add prepareNudges(): a Gmail draft for each At risk learner listing their notes, at most one per learner per week, never sent.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Paste Code.gs, Setup.gs and Tests.gs.
4. Run setupTraining and complete the authorization.
5. Sign in with the form link.
6. Run importSignIns and buildCompletionReport.
7. Add a score and rebuild the report.
8. Delete the practice form.

## Publication resources

**Video title:** Google Apps Script Tutorial — Training Attendance and Completion Tracker

**Alternative title:** Track Training Attendance from Google Forms with Apps Script

**Thumbnail concept:** A sign-in form beside a report with Complete, In progress and At risk tags, text "Who has finished?".

**YouTube description:**

```text
A training tracker that imports sign-ins from a Google Form into an attendance log, each response once, and builds a completion report for every learner on the roster: required sessions attended, optional sessions, assignments passed, average score, and a status of Complete, In progress, At risk or Not started with the reasons spelled out.

In this lesson you will:
• Import sign-ins once
• Classify them
• Combine the evidence
• Explain each status

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/48-training-attendance-tracker/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/05-forms-calendar-tasks/project-048-training-attendance-tracker

Chapters (add timestamps after recording):
00:00 Attendance in three places
00:00 Importing sign-ins once
00:00 Classifying sign-ins
00:00 Combining the evidence
00:00 Status rules
00:00 The completion report
00:00 Debug the reversed rule
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Training Attendance and Completion Tracker. Attendance is a paper list or a form nobody reads, scores sit in another sheet, and finding out who has finished the programme means cross-checking three places by hand. In about 9 minutes you will import sign-ins once and explain each status. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/48-training-attendance-tracker/ #GoogleAppsScript #Automation
```

