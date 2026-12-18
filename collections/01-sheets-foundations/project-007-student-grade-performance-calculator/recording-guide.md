# Project 07 — Recording guide

## Quick demonstration (7 minutes)

**Opening hook.** In this lesson we'll build a grade calculator in Google Apps Script that applies configurable weights, assigns letters and performance categories, flags missing or invalid scores and writes a class summary.

**Learning objectives**

- Keep grading rules in configuration
- Find columns by header
- Calculate weighted grades and letters
- Summarize only valid grades

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 07
- Demonstration state reset (Reset Demo)
- Required permissions explained: View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.
- Expected result verified: After calculateGrades runs, Grade Report shows Ada 93.3 A Excellent, Ben 76.6 C On track, Chen 59.5 F At risk, Dana 86.1 B On track and Eli INC (missing midterm). Grade Summary shows a class average of 78.9 for the 4 graded students.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Weighted grades by hand are error-prone. Expected: The report preview.
2. **Show the scores** — Show: Scores sheet. Click: Data tab → Scores. Explain: Point out Eli's blank midterm. Expected: 5 students.
3. **Configuration** — Show: GRADE_CONFIG in the code. Click: Code tab → card 3. Highlight: card 3. Explain: Weights and bands are data. Expected: Weighted grade highlighted.
4. **Header lookup** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Columns by name, not position. Expected: findColumns highlighted.
5. **Predict** — Show: Scores. Explain: Ask: what is Ada's grade? (93.3) Expected: Viewers predict.
6. **Missing is not zero** — Show: Card 2 and the trace. Click: Code tab → card 2, Step Through Example. Highlight: card 2. Explain: INC and Check scores. Expected: The trace shows each calculation.
7. **Letters** — Show: Card 4. Click: Next card. Highlight: card 4. Explain: find() over ordered bands. Expected: letterFor highlighted.
8. **Run the calculator** — Show: Run tab. Click: Run Application, Grade Report. Explain: Report and summary. Expected: A, C, F, B, INC; average 78.9.
9. **Move a boundary** — Show: Experiment 3. Click: Experiments → Move a letter boundary. Explain: Dana drops to C. Expected: Dana C.
10. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Fairer grading rules. Explain: Ask for dropped quizzes and excused work, then verify. Expected: The prompt with your code.

**Closing takeaway.** We've built a grade calculator that keeps its rules in configuration, finds columns by header, tells missing scores apart from zeros and writes a report and summary that always agree. Try it with your own course weights.

**Optional extension.** Reorder the bands lowest first and show everybody getting an F (investigation 3).

## Complete project lesson (16 minutes)

### The problem — Overview tab, about 1 min

- In this lesson we'll build a grade calculator in Google Apps Script that applies configurable weights, assigns letters and performance categories, flags missing or invalid scores and writes a class summary.
- Problem: Teachers and trainers recalculate weighted grades by hand or in fragile formulas: one wrong cell reference, a blank score treated as zero, or weights that quietly add up to 90% changes a student's result.
- Who uses it: Teachers, trainers, course coordinators, tutors and anyone who scores people against weighted criteria.

### Architecture — Learn tab, about 2 min

- Click the Read and map columns stage: Columns are found by header, so their order does not matter.
- Click the Check each student stage: Blank and invalid scores are flagged, never treated as 0.
- Click the Weighted grade stage: Σ score × weight ÷ 100, rounded once.
- Click the Letter and category stage: First band reached, highest first.
- Click the Report and summary stage: The summary is computed from the same graded rows.

### Setup — Data tab, about 1 min

- Click Load Sample Data and show the Scores sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
- Data: Create a Scores sheet and paste the sample CSV into A1, or run setupScores from Setup.gs.

### Build it step by step — Build tab, about 3 min

- Step 1 — Load the scores: Open the Data tab and click Load Sample Data. Expected: A Scores sheet with 6 rows.
- Step 2 — Read and find the columns: Read Scores and find each weighted column by its header. Click Check Step. Expected: 5 students; columns {"Assignments":2,…,"Final":5}. A renamed header stops the run.
- Step 3 — Calculate weighted grades: Check the weights, flag blank or invalid scores and calculate each weighted grade. Click Check Step. Expected: Ada 93.3, Ben 76.6, Chen 59.5, Dana 86.1; Eli INC.
- Step 4 — Add letters and categories: Add letterFor() and the PERFORMANCE category. Click Check Step. Expected: Chen 59.5 F At risk; Dana 86.1 B On track.
- Step 5 — Write the report and summary: Write Grade Report and Grade Summary. Click Check Step (it runs twice). Expected: Both tables match; Scores is unchanged.

### Code explanation — Code tab, about 3 min

- Card 1 Find columns by header (Code.gs lines 113–121): Teachers insert and reorder columns. Looking columns up by name keeps grades correct when they do.
- Card 2 Blank or invalid scores (Code.gs lines 60–67): A missing score is not a zero. Counting it as 0 would give Eli an F for work that has not been graded yet.
- Card 3 The weighted grade (Code.gs lines 96–98): Weights in whole percentages keep the arithmetic exact and easy to check by hand.
- Card 4 Letter and performance category (Code.gs lines 102–103): An ordered list of thresholds replaces a chain of if/else statements and can be edited as data.
- Card 5 Class summary from the graded rows (Code.gs lines 79–90): A summary that is recalculated separately can disagree with the report; one source of truth avoids that.

### Execution — Run tab, about 1 min

- Click Run Application.
- Expected: After calculateGrades runs, Grade Report shows Ada 93.3 A Excellent, Ben 76.6 C On track, Chen 59.5 F At risk, Dana 86.1 B On track and Eli INC (missing midterm). Grade Summary shows a class average of 78.9 for the 4 graded students.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 1 min

- Click Run Tests: 10 local tests should pass.
- Sample data produces the expected Grade Report — Weighted grades, letters and categories.
- Grade Summary matches the report — Counts, average and distribution.
- A renamed column stops the run with its name — No grades are written from the wrong columns.
- Missing Scores sheet stops with a clear error — Missing input.

### Debugging — Debug tab, about 2 min

- Open A strong student flagged as Check scores. Scenario: Dana's report says Check scores, but all four of her scores look normal in the sheet. Nobody changed the code.
- Click Run the Broken Application. Actual: Ran without an error, but Dana shows Check scores and the log says invalid 1.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Add data validation (number between 0 and 100) to the score columns, and check the Check scores count after each import.

### Independent extension — Overview tab, about 1 min

- Drop the lowest quiz and excused work: Store individual quiz scores, drop each student's lowest quiz, and allow EX (excused) for a component so the remaining weights are scaled up.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Paste the provided CSV data into a tab named Scores.
3. Open Extensions → Apps Script.
4. Paste the complete source files (Code.gs first).
5. Save the project.
6. Select calculateGrades in the function menu.
7. Click Run.
8. Complete the required authorization.
9. Return to Google Sheets.
10. Inspect Grade Report and Grade Summary.

## Publication resources

**Video title:** Google Apps Script Tutorial — Build a Weighted Grade Calculator with Letter Grades and Class Summary in Google Sheets

**Alternative title:** Weighted Grades, Letters and Performance Categories with Apps Script

**Thumbnail concept:** A Grade Report table with weighted grades and letters next to a class summary, text "Grades you can trust".

**YouTube description:**

```text
Calculate a weighted grade for every student from a configurable set of weights, assign letters and performance categories, flag incomplete or invalid scores, and write a grade report plus a class summary.

In this lesson you will:
• Keep grading rules in configuration
• Find columns by header
• Calculate weighted grades and letters
• Summarize only valid grades

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/07-student-grade-performance-calculator/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/01-sheets-foundations/project-007-student-grade-performance-calculator

Chapters (add timestamps after recording):
00:00 Fragile grade formulas
00:00 The Scores sheet
00:00 Configuration
00:00 Find columns by header
00:00 Missing is not zero
00:00 Weighted grade
00:00 Letters with find()
00:00 Class summary
00:00 Debug the average
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Student Grade and Performance Calculator. Teachers and trainers recalculate weighted grades by hand or in fragile formulas: one wrong cell reference, a blank score treated as zero, or weights that quietly add up to 90% changes a student's result.. In about 7 minutes you will keep grading rules in configuration and summarize only valid grades. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/07-student-grade-performance-calculator/ #GoogleAppsScript #Automation
```

