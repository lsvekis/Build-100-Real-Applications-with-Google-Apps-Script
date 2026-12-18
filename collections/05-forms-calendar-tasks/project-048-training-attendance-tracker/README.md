# Project 48 — Training Attendance and Completion Tracker

A training tracker that imports sign-ins from a Google Form into an attendance log, each response once, and builds a completion report for every learner on the roster: required sessions attended, optional sessions, assignments passed, average score, and a status of Complete, In progress, At risk or Not started with the reasons spelled out.

Part of **Google Apps Script — 100 Applications Project Academy**, Google Forms, Calendar and Tasks (Collection 5), Level 3 Application Development. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/48-training-attendance-tracker/

## Application overview

**Problem.** Attendance is a paper list or a form nobody reads, scores sit in another sheet, and finding out who has finished the programme means cross-checking three places by hand. People who fall behind are noticed only at the end.

**Who uses it.** Trainers, HR and learning teams, teachers and onboarding coordinators.

**Value.** One report shows who is done, who is on track and who needs a nudge, and the Notes column says exactly what is missing.

Difficulty: Intermediate · Learning time: 60 min · Video: 9 min quick / 22 min complete

## Learning objectives

- Import form responses into a log once each, keyed by response ID.
- Classify each sign-in: recorded, duplicate, not on the roster or unknown session.
- Combine a roster, sessions, a log and scores into one row per learner.
- Apply completion rules: required sessions, pass marks and due dates.
- Explain each status with readable notes.
- Rebuild a derived report safely while keeping the log as the record.

## Required services

- FormApp
- SpreadsheetApp
- Utilities
- Session

## Files

- `solution/Code.gs` — Import, classification and the completion report
- `solution/Tests.gs` — Unit tests for sign-ins and status rules
- `setup/Setup.gs` — Optional: creates the sheets and a practice sign-in form
- `solution/appsscript.json` — Manifest: time zone, V8 and the scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms.
2. Prepare the data: Run setupTraining() once: it creates Training Settings, Roster, Sessions, Assignments and Scores and a practice sign-in form, and writes the form's ID.
3. Add the files: Code.gs, Setup.gs, Tests.gs (optional). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **importSignIns after each session, then buildCompletionReport (or the Training menu after reloading).** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first.
9. Verify: Attendance Log has one row per response with a result; Completion Report has one row per learner with a status and notes.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Training Settings**

```csv
Setting,Value
Pass Score,70
Form ID,form-training-signin
```

**Roster**

```csv
Email,Name,Team
ana.silva@example.com,Ana Silva,Sales
ben@lakeside.example,Ben Okafor,Support
keiko@sato.example,Keiko Sato,Sales
luis.ortega@example.org,Luis Ortega,Finance
maya.chen@example.com,Maya Chen,Support
```

**Sessions**

```csv
Code,Title,Date,Required
S1,Kick-off,2026-03-09,Yes
S2,Formulas lab,2026-03-11,Yes
S3,Office hours,2026-03-13,No
S4,Q&A,2026-03-18,No
```

**Assignments**

```csv
Assignment,Due
Quiz 1,2026-03-12
Project,2026-03-20
```

**Scores**

```csv
Email,Assignment,Score,Submitted
ana.silva@example.com,Quiz 1,92,2026-03-12
ana.silva@example.com,Project,85,2026-03-15
ben@lakeside.example,Quiz 1,64,2026-03-12
keiko@sato.example,Quiz 1,88,2026-03-11
keiko@sato.example,Project,74,2026-03-16
maya.chen@example.com,Quiz 1,78,2026-03-12
```

**Attendance Log**

```csv
Response ID,Signed In,Email,Session,Result
resp-0001,2026-03-09 09:02:00,ana.silva@example.com,S1,Recorded
resp-0002,2026-03-09 09:04:00,ben@lakeside.example,S1,Recorded
resp-0003,2026-03-09 09:05:00,keiko@sato.example,S1,Recorded
resp-0004,2026-03-09 09:07:00,maya.chen@example.com,S1,Recorded
```

## Expected output

**New Attendance Log rows after importSignIns (Email, Session, Result)** (`importSignIns()` on the sample data)

```csv
Response ID,Signed In,Email,Session,Result
resp-0001,2026-03-09 09:02:00,ana.silva@example.com,S1,Recorded
resp-0002,2026-03-09 09:04:00,ben@lakeside.example,S1,Recorded
resp-0003,2026-03-09 09:05:00,keiko@sato.example,S1,Recorded
resp-0004,2026-03-09 09:07:00,maya.chen@example.com,S1,Recorded
resp-0005,2026-03-11 13:01:00,ana.silva@example.com,S2,Recorded
resp-0006,2026-03-11 13:03:00,keiko@sato.example,S2,Recorded
resp-0007,2026-03-11 13:20:00,keiko@sato.example,S2,Duplicate
resp-0008,2026-03-11 13:22:00,omar@cedar.example,S2,Not on roster
resp-0009,2026-03-13 15:00:00,ana.silva@example.com,S3,Recorded
resp-0010,2026-03-11 13:30:00,maya.chen@example.com,S2,Recorded
```

Execution log:

```
Imported 6 sign-in(s): 4 recorded, 1 duplicate, 1 not on roster, 0 unknown session.
```

**Execution log of importSignIns** (`importSignIns()` on the sample data)

Execution log:

```
Imported 6 sign-in(s): 4 recorded, 1 duplicate, 1 not on roster, 0 unknown session.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- Sign-ins are imported and classified — locally verified in the academy simulator
- The completion report is right — locally verified in the academy simulator
- Importing twice adds nothing — locally verified in the academy simulator
- A missing pass score stops the run — locally verified in the academy simulator
- Building the report imports new sign-ins first — locally verified in the academy simulator
- Larger data: a renamed session and a learner who has not started — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- The menu and setup work — locally verified in the academy simulator
- Real Google Forms: sign yourself in — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Response IDs keep imports unique and the report is rebuilt from the same data, so repeated runs give the same result.
- **data is missing:** A missing Form ID, Pass Score or session date stops the run; unknown people and sessions are logged with a result instead of counted; blank scores are ignored.
- **a service fails:** New log rows are written in one call after all responses are read, so a failure leaves the log as it was.
- **permissions:** The current spreadsheet and Google Forms (read responses).
- **resources created or modified:** Appends to Attendance Log and rewrites Completion Report. Never changes the form, the roster or the scores.
- **recovery:** Correct a log row by hand (the next import keeps it), fix titles in Sessions, and build the report again.

## Exercises

See `exercises/README.md`: Read the report; Another date style; Completion by team; Test the overdue rule; At risk first.

## AI prompts

See `prompts/README.md`: Plan training attendance and completion tracker for your data; Explain the training attendance and completion tracker code; Grow the training tracker; Debug the training attendance and completion tracker; Refactor the training attendance and completion tracker for production.

## Troubleshooting

- **Every sign-in says Unknown session** — The Session choices in the form differ from the Titles in the Sessions sheet.
- **Someone you enrolled says Not on roster** — Their email in the Roster differs from the one they typed; check spelling.
- **Script function not found: importSignIns** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Clear the Attendance Log rows below the header and delete Completion Report.

## Extension idea

**A nudge for learners at risk.** Add prepareNudges(): a Gmail draft for each At risk learner listing their notes, at most one per learner per week, never sent.

- Drafts only.
- Remember the week in a Nudged column of the report or in Script Properties.
- Use the notes as the body.

## Official documentation

- [Form.getResponses()](https://developers.google.com/apps-script/reference/forms/form#getResponses())
- [FormResponse class](https://developers.google.com/apps-script/reference/forms/form-response)
- [Sheet.getLastRow()](https://developers.google.com/apps-script/reference/spreadsheet/sheet#getLastRow())
- [Utilities.formatDate()](https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String))

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
