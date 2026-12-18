# Project 07 — Student Grade and Performance Calculator

Calculate a weighted grade for every student from a configurable set of weights, assign letters and performance categories, flag incomplete or invalid scores, and write a grade report plus a class summary.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Sheets Foundations (Collection 1), Level 1 Foundations. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/07-student-grade-performance-calculator/

## Application overview

**Problem.** Teachers and trainers recalculate weighted grades by hand or in fragile formulas: one wrong cell reference, a blank score treated as zero, or weights that quietly add up to 90% changes a student's result.

**Who uses it.** Teachers, trainers, course coordinators, tutors and anyone who scores people against weighted criteria.

**Value.** The weights and letter thresholds live in one configuration object, columns are found by their header, blank and invalid scores are flagged instead of counted as zero, and the class summary always agrees with the report.

Difficulty: Beginner · Learning time: 55 min · Video: 7 min quick / 16 min complete

## Learning objectives

- Keep business rules (weights, letter thresholds) in a configuration object.
- Find columns by header name so the sheet's column order can change.
- Calculate a weighted average and round it consistently.
- Map a number to a category with an ordered threshold list.
- Treat blank and invalid scores differently from zero.
- Build a summary that is calculated from the same rows as the report.

## Required services

- SpreadsheetApp

## Files

- `solution/Code.gs` — Configuration, calculateGrades() and the pure gradeStudents()
- `solution/Tests.gs` — Unit tests for weights, letters and invalid scores
- `setup/Setup.gs` — Optional: creates the Scores sheet with sample data
- `solution/appsscript.json` — Manifest: time zone and V8 runtime
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script).

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script).
2. Prepare the data: Create a Scores sheet and paste the sample CSV into A1, or run setupScores from Setup.gs.
3. Add the files: Code.gs, Tests.gs (optional), Setup.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script uses the spreadsheet it is bound to.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **calculateGrades** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script.
9. Verify: Grade Report shows Ada 93.3 A, Ben 76.6 C, Chen 59.5 F, Dana 86.1 B and Eli INC. Grade Summary shows a class average of 78.9.

Permissions requested:

- View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid`, `empty` (one CSV per sheet, plus JSON).

**Scores**

```csv
Student ID,Name,Assignments,Quizzes,Midterm,Final
S01,Ada Lovelace,95,88,92,96
S02,Ben Ortiz,78,85,70,74
S03,Chen Wei,62,55,58,61
S04,Dana Price,88,90,81,85
S05,Eli Novak,91,80,,84
```

## Expected output

**Grade Report sheet** (`calculateGrades()` on the sample data)

```csv
Student ID,Name,Weighted Grade,Letter,Performance
S01,Ada Lovelace,93.3,A,Excellent
S02,Ben Ortiz,76.6,C,On track
S03,Chen Wei,59.5,F,At risk
S04,Dana Price,86.1,B,On track
S05,Eli Novak,,INC,Incomplete
```

Execution log:

```
{"students":5,"graded":4,"incomplete":1,"invalid":0,"average":78.9}
```

**Grade Summary sheet** (`calculateGrades()` on the sample data)

```csv
Metric,Value
Students,5
Graded,4
Class average,78.9
Highest,93.3
Lowest,59.5
At risk,1
Incomplete,1
Check scores,0
Letter A,1
Letter B,1
Letter C,1
Letter D,0
Letter F,1
```

Execution log:

```
{"students":5,"graded":4,"incomplete":1,"invalid":0,"average":78.9}
```

**Execution log** (`calculateGrades()` on the sample data)

Execution log:

```
{"students":5,"graded":4,"incomplete":1,"invalid":0,"average":78.9}
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Sample data produces the expected Grade Report — locally verified in the academy simulator
- Grade Summary matches the report — locally verified in the academy simulator
- A renamed column stops the run with its name — locally verified in the academy simulator
- Missing Scores sheet stops with a clear error — locally verified in the academy simulator
- Header only: zero students, blank average — locally verified in the academy simulator
- Larger dataset: blank row skipped, invalid scores flagged, inputs unchanged — locally verified in the academy simulator
- Running twice gives the same result — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Header rows are bold — locally verified in the academy simulator
- Setup does not overwrite an existing Scores sheet — locally verified in the academy simulator
- Real Sheets: blank cells and text numbers — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Both output sheets are cleared and rewritten from Scores each run (test t7).
- **data is missing:** Missing sheet or column stops the run with its name. Blank scores give INC; text or out-of-range scores give Check scores. No graded students gives a blank average.
- **a service fails:** Scores is never written. If a run fails after the report and before the summary, run it again.
- **permissions:** Spreadsheet access for the bound file only (@OnlyCurrentDoc).
- **resources created or modified:** Creates or rewrites Grade Report and Grade Summary. Never changes Scores.
- **recovery:** Fix the configuration or the flagged cells and run again.

## Exercises

See `exercises/README.md`: Read the calculator; Report whole-number grades; Show the weakest component; Test the exact boundary; Rank the class.

## AI prompts

See `prompts/README.md`: Plan grade calculator for your data; Explain the grade calculator code; Fairer grading rules; Debug the grade calculator; Refactor the grade calculator for production.

## Troubleshooting

- **Exception: Missing column in Scores: …** — The header must match the weight name exactly (Assignments, Quizzes, Midterm, Final), or change GRADE_CONFIG.weights to match your headers.
- **Exception: Weights must add up to 100 (now …).** — Adjust GRADE_CONFIG.weights so the numbers total 100.
- **A student shows Check scores** — A score is text (typed with an apostrophe or imported) or outside 0–100. Retype it as a number.
- **Script function not found: calculateGrades** — Save the project (Ctrl+S / Cmd+S) and choose calculateGrades in the function menu before clicking Run.

## Reset

Delete Grade Report and Grade Summary; they are rebuilt on the next run. Scores is never changed.

## Extension idea

**Drop the lowest quiz and excused work.** Store individual quiz scores, drop each student's lowest quiz, and allow EX (excused) for a component so the remaining weights are scaled up.

- Quiz 1 … Quiz 4 columns replace the single Quizzes column; the Quizzes component is the average of the best three.
- EX in a component removes it and scales the other weights so they still total 100.
- The report shows which quiz was dropped.
- Configuration controls how many quizzes are dropped.

## Official documentation

- [Range.getValues()](https://developers.google.com/apps-script/reference/spreadsheet/range#getValues())
- [Range.setFontWeight()](https://developers.google.com/apps-script/reference/spreadsheet/range#setFontWeight(String))
- [Best practices: batch operations](https://developers.google.com/apps-script/guides/support/best-practices)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
