# Project 44 — Survey Results Analysis Dashboard

A survey dashboard built straight from a Google Form: for every question it counts responses, calculates the average and top-2-box percentage of rating scales and finds the most common choice; a Question Map groups questions into categories, which get a pooled score and a status. Questions with too few answers are flagged instead of over-interpreted.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Forms, Calendar and Tasks (Collection 5), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/44-survey-results-analysis-dashboard/

## Application overview

**Problem.** Survey results sit in Google Forms' summary charts, one question at a time. Nobody can see at a glance which part of the workshop scored lowest, a question answered by two people looks as solid as one answered by everyone, and comparing categories means copying numbers by hand.

**Who uses it.** Trainers, HR teams, teachers, event organisers and anyone who runs feedback surveys.

**Value.** One click turns every response into two tidy sheets that show the weakest category first and say when there is not enough data to judge.

Difficulty: Intermediate · Learning time: 55 min · Video: 8 min quick / 20 min complete

## Learning objectives

- Read every response of a form with FormApp and group answers by question title.
- Read the bounds of a scale question to calculate top-box percentages correctly.
- Calculate averages, top-2-box percentages and the most common answer per question.
- Group questions into categories with a mapping sheet and pool their scores.
- Flag results based on too few responses instead of reporting them as solid.
- Rebuild a derived dashboard safely on every run without touching the form.

## Required services

- FormApp
- SpreadsheetApp

## Files

- `solution/Code.gs` — Answers, statistics, categories and the dashboard sheets
- `solution/Tests.gs` — Unit tests for the statistics
- `setup/Setup.gs` — Optional: creates the sheets and a practice feedback form
- `solution/appsscript.json` — Manifest: time zone, V8 and the scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms.
2. Prepare the data: Run setupSurvey() once: it creates Survey Settings, a Question Map and a practice feedback form, and writes the form's ID. Or paste the ID of your own form and type its exact question titles into the Question Map.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **buildSurveyDashboard (or Survey → Build dashboard after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first.
9. Verify: Survey Dashboard has one row per mapped question and Category Summary one row per category; the log names the lowest category and any unmapped questions.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Survey Settings**

```csv
Setting,Value
Survey Name,Spreadsheet Skills Workshop feedback
Minimum Responses,3
Form ID,form-workshop-feedback
```

**Question Map**

```csv
Question,Category
The content was relevant to my work,Content
The examples were clear,Content
The pace was right,Delivery
Questions were answered well,Delivery
The room and equipment worked,Venue
Would you recommend this workshop?,Overall
Topics for the next session,Next steps
```

## Expected output

**Category Summary after buildSurveyDashboard** (`buildSurveyDashboard()` on the sample data)

```csv
Category,Questions,Scored Answers,Average,Top-2 %,Status
Content,2,16,3.94,75,Good
Delivery,2,16,3.44,50,Needs attention
Venue,1,2,2.5,0,Too few responses
Overall,1,0,,,Not scored
Next steps,1,0,,,Not scored
```

Execution log:

```
Spreadsheet Skills Workshop feedback: 8 responses, 7 questions in 5 categories. Lowest: Delivery 3.44. Not on the map: Other comments.
```

**Execution log** (`buildSurveyDashboard()` on the sample data)

Execution log:

```
Spreadsheet Skills Workshop feedback: 8 responses, 7 questions in 5 categories. Lowest: Delivery 3.44. Not on the map: Other comments.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Question statistics are right — locally verified in the academy simulator
- Categories and the log are right — locally verified in the academy simulator
- Rebuilding gives the same result and leaves the form alone — locally verified in the academy simulator
- A map row without a category stops the run — locally verified in the academy simulator
- Larger data: trimmed choices and more venue answers — locally verified in the academy simulator
- A missing question is flagged — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Google Forms: answer your own survey — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Both dashboard sheets are cleared and rebuilt from the form, so a second run gives the same rows; the form is only read.
- **data is missing:** A missing Form ID, an invalid Minimum Responses or a map row without a category stops the run before writing; questions missing from the form get a Missing row; blank answers are not counted.
- **a service fails:** Nothing is written until all statistics are calculated, so a failure while reading the form leaves the previous dashboard in place.
- **permissions:** The current spreadsheet and Google Forms (read responses). No Gmail, no Drive changes.
- **resources created or modified:** Writes Survey Dashboard and Category Summary. Never changes the form or its responses.
- **recovery:** Fix the Question Map or settings and build again; the dashboard sheets can be deleted at any time.

## Exercises

See `exercises/README.md`: Read the dashboard; Stricter thresholds; The spread of one scale; Test the blank filter; Name the weakest question.

## AI prompts

See `prompts/README.md`: Plan survey results dashboard for your data; Explain the survey results dashboard code; Grow the survey dashboard; Debug the survey results dashboard; Refactor the survey results dashboard for production.

## Troubleshooting

- **No item with the given ID could be found** — The Form ID in Survey Settings is wrong, or the form is not shared with you.
- **A row says Missing / Not found in the form** — The title in the Question Map differs from the form; copy the exact title.
- **Script function not found: buildSurveyDashboard** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Delete the Survey Dashboard and Category Summary sheets; they are rebuilt on the next run.

## Extension idea

**Compare with the previous survey.** Add a Previous Form ID setting. When it is set, add a Change column to Category Summary with the difference between this survey's and the previous survey's category averages.

- Match categories by name.
- Leave Change blank when either side is not scored.
- Never change either form.

## Official documentation

- [Form.getItems()](https://developers.google.com/apps-script/reference/forms/form#getItems())
- [ScaleItem class](https://developers.google.com/apps-script/reference/forms/scale-item)
- [ItemResponse.getResponse()](https://developers.google.com/apps-script/reference/forms/item-response#getResponse())
- [Sheet.clearContents()](https://developers.google.com/apps-script/reference/spreadsheet/sheet#clearContents())

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
