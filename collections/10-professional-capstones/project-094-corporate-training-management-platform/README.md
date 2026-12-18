# Project 94 — Automated Corporate Training Management Platform

A training management platform built from one spreadsheet. Courses, sessions, enrolments and attendance live in sheets. The platform schedules each session once in Google Calendar without inviting anyone, grades assessment form responses against an Answer Key once per response, works out every enrolment's status from attendance and the best score, issues one certificate Doc per completed enrolment from a template, and writes a completion report. A nightly trigger grades and updates under a lock. Nothing is emailed, shared or deleted.

Part of **Google Apps Script — 100 Applications Project Academy**, Professional Capstone Applications (Collection 10), Level 5 Professional Engineering. Interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/94-corporate-training-management-platform/

## Application overview

**Problem.** Training coordinators copy session dates into calendars by hand, mark quizzes one by one, chase who has finished, and make certificates in a word processor. Mistakes creep in, people get two certificates or none, and nobody can say quickly how a course is doing.

**Who uses it.** HR, learning and development, and team leads who run internal courses with Google Workspace.

**Value.** Sessions scheduled and quizzes graded in one click, statuses that explain what is missing, certificates that are never duplicated, and a course report that is always up to date.

Difficulty: Advanced · Learning time: 100 min · Video: 12 min quick / 32 min complete

## Learning objectives

- Keep courses, sessions, enrolments and attendance as configuration and data in sheets.
- Create Calendar events once per session, without guests, and record their IDs.
- Grade Form responses against an answer key exactly once per response ID.
- Work out a status that explains what is missing, in a pure, tested function.
- Issue certificates from a Docs template without duplicates, even after a failed run.
- Run grading and updates nightly under a lock with one installed trigger.

## Required services

- SpreadsheetApp
- FormApp
- CalendarApp
- DriveApp
- DocumentApp
- LockService
- ScriptApp

## Files

- `solution/Code.gs` — Scheduling, grading, status, certificates, report and the nightly job
- `solution/Tests.gs` — Unit tests for score_ and status_
- `setup/Setup.gs` — Optional: creates the sheets and a certificate template
- `solution/appsscript.json` — Manifest: scopes
- `starter/Code.gs` — starter for the Build steps

## Installation (real Google Workspace)

**Project type:** Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms, Google Calendar, Google Drive and Google Docs.

1. Create the project: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms, Google Calendar, Google Drive and Google Docs.
2. Prepare the data: Run setupTraining(). It creates the sheets, one practice course with you as the only participant and a certificate template Doc. Create a form (Email, Course ID and your questions) and a Certificates folder, and paste their IDs into Settings.
3. Add the files: Code.gs, Setup.gs (optional), Tests.gs (optional), appsscript.json (show it with Project Settings → Show "appsscript.json"). In the Apps Script editor click + next to Files → Script (or HTML for .html files), name the file without its extension and paste the contents.
4. Resource IDs: None. The script works with the account of the person who runs it.
5. Script Properties: None.
6. Advanced services: None.
7. Choose **scheduleSessions, gradeAssessments, updateCompletion, issueCertificates and completionReport (or the Training menu after reloading); installNightlyTrigger when it works.** in the function menu and click **Run**.
8. Authorization: The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show "Google hasn't verified this app"; choose Advanced, then Go to (your project name), because you are the developer of this script. Use a test account or a test calendar and form first. Events are created without invitations; guests are only notified if you later choose to in Google Calendar.
9. Verify: Events appear in your calendar without guests, Scores gets one row per response, statuses explain what is missing, and one certificate Doc appears per completed enrolment.

Permissions requested:

- See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).
- View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.
- See, edit, share and permanently delete all the calendars you can access using Google Calendar (https://www.googleapis.com/auth/calendar). CalendarApp needs this scope; the application only reads events, creates approved events and never deletes events or sends invitations.
- See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.
- See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to fill in copied templates.
- Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.

## Sample data

Files in `data/`: `sample`, `larger`, `invalid` (one CSV per sheet, plus JSON).

**Settings**

```csv
Setting,Value
Calendar ID,training@riverside.example
Assessment Form ID,form-assessment
Certificate Template ID,virtual-template-cert
Certificates Folder ID,virtual-folder-certs
```

**Courses**

```csv
Course ID,Title,Sessions required,Pass mark (%)
SEC,Security basics,2,80
SHE,Sheets for analysts,1,70
```

**Sessions**

```csv
Session ID,Course ID,Title,Start,End,Room,Event ID
S-1,SEC,"Security basics, part 1",2026-03-10 10:00:00,2026-03-10 12:00:00,Room A,ev-s1@virtual.calendar
S-2,SEC,"Security basics, part 2",2026-03-12 10:00:00,2026-03-12 12:00:00,Room A,ev-s2@virtual.calendar
S-3,SHE,Sheets for analysts,2026-03-09 09:00:00,2026-03-09 12:00:00,Online,ev-s3@virtual.calendar
S-4,SHE,Sheets for analysts (repeat),2026-03-18 09:00:00,2026-03-18 12:00:00,Online,
S-5,SEC,"Security basics, part 1 (repeat)",2026-03-25 12:00:00,2026-03-25 10:00:00,Room B,
```

**Attendance**

```csv
Session ID,Email,Present
S-1,ana.silva@riverside.example,true
S-1,ben.okafor@riverside.example,true
S-1,keiko.sato@riverside.example,true
S-2,ana.silva@riverside.example,true
S-2,ben.okafor@riverside.example,false
S-2,keiko.sato@riverside.example,true
S-3,luis.ortega@riverside.example,true
S-3,maya.chen@riverside.example,true
```

**Enrolments**

```csv
Course ID,Name,Email,Sessions attended,Best score,Status,Certificate ID
SEC,Ana Silva,ana.silva@riverside.example,,,,
SEC,Ben Okafor,ben.okafor@riverside.example,,,,
SEC,Keiko Sato,keiko.sato@riverside.example,,,,
SEC,Dev Patel,dev.patel@riverside.example,,,,
SHE,Luis Ortega,luis.ortega@riverside.example,,,,
SHE,Maya Chen,maya.chen@riverside.example,,,,
```

**Answer Key**

```csv
Course ID,Question,Correct answer
SEC,What should you do with a suspicious email?,Report it
SEC,How long must a password be?,At least 12 characters
SEC,When do you lock your screen?,Every time I leave my desk
SEC,Who may know your password?,Nobody
SHE,Which function adds up a range?,SUM
SHE,Where do you freeze the header row?,"View, Freeze"
SHE,Does a filter view change what others see?,No
```

**Scores**

```csv
Response ID,Submitted,Email,Course ID,Score,Result
resp-0001,2026-03-12 13:00:00,keiko.sato@riverside.example,SEC,50,Fail
```

**Certificate template** (Google Docs template (simulated), `data/sample-certificate-template.txt`)

```text
Certificate of completion
{{Name}}
has completed {{Course}}
with a score of {{Score}}%
{{Date}}
```

## Expected output

**Execution log of gradeAssessments** (`gradeAssessments()` on the sample data)

Execution log:

```
Assessments: 4 graded, 1 already graded, 1 to check.
```

**Execution log of scheduleSessions** (`scheduleSessions()` on the sample data)

Execution log:

```
Sessions: 1 scheduled, 3 already scheduled, 1 to check. No invitations were sent.
```

## Testing

Run `runAllTests` in Tests.gs (if present) and compare with the cases in `tests/test-cases.json`. Test status:

- New responses are graded once — locally verified in the academy simulator
- Grading twice adds nothing — locally verified in the academy simulator
- Sessions are scheduled once, without invitations — locally verified in the academy simulator
- The nightly job explains every status — locally verified in the academy simulator
- Certificates are issued once and never sent — locally verified in the academy simulator
- A copy left by a stopped run is reused — locally verified in the academy simulator
- The completion report — locally verified in the academy simulator
- A text pass mark stops the run — locally verified in the academy simulator
- Tests.gs passes in the simulator — locally verified in the academy simulator
- Setup and menu work on a new spreadsheet — locally verified in the academy simulator
- The real platform — requires manual verification in real Apps Script

## What happens when…

- **it runs twice:** Every step records its result: Event IDs in Sessions, response IDs in Scores and Certificate IDs in Enrolments, so running any menu again changes nothing that is already done. updateCompletion and completionReport recalculate from the data each time.
- **data is missing:** Missing settings or a pass mark outside 1 to 100 stop the run with a message. Sessions whose End is not after Start, responses for unknown courses and enrolments for unknown courses are marked for checking.
- **a service fails:** If a run stops halfway, run it again: grading skips graded responses, scheduling skips rows with an Event ID, and certificates reuse a copy found by name. The nightly job skips if the previous run still holds the lock.
- **permissions:** The current spreadsheet, Forms (read responses), Calendar (create events), Drive (copy the template), Docs (fill it in) and triggers.
- **resources created or modified:** Creates Calendar events without guests and certificate Docs in your folder. Writes Scores, Enrolments and Report. Nothing is emailed, shared or deleted.
- **recovery:** Delete an event or a certificate yourself and clear its ID in the sheet to have it made again. Delete a Scores row to grade that response again.

## Exercises

See `exercises/README.md`: Read the run; An ISO date on certificates; Who is at risk?; Test the exact pass mark; Attendance in the report.

## AI prompts

See `prompts/README.md`: Plan training management platform for your data; Explain the training management platform code; Grow the platform; Debug the training management platform; Refactor the training management platform for production.

## Troubleshooting

- **Settings: add Assessment Form ID.** — Paste the ID from the form's edit URL (between /d/ and /edit) into Settings.
- **Courses: … has the pass mark 80%. Use a number from 1 to 100.** — Type 80 without the % sign.
- **Settings: no calendar with the ID …** — Use your email address for your main calendar, or the Calendar ID from the calendar's settings.
- **Script function not found: scheduleSessions** — Save the project (Ctrl+S / Cmd+S) and choose the function in the function menu before clicking Run.

## Reset

Remove the nightly trigger, delete the events and certificate Docs you made, and delete the training sheets.

## Extension idea

**Reminder drafts.** Add remindAtRisk(): one Gmail draft per enrolment that is In progress, naming what is missing, for the coordinator to review and send.

- Drafts only, never sent.
- One draft per person per week (record the date in a new column).
- Existing tests pass.

## Official documentation

- [Form.getResponses](https://developers.google.com/apps-script/reference/forms/form#getResponses())
- [Calendar.createEvent](https://developers.google.com/apps-script/reference/calendar/calendar#createEvent(String,Date,Date,Object))
- [File.makeCopy](https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder))
- [LockService](https://developers.google.com/apps-script/reference/lock/lock-service)

---

Verification: business logic locally verified in the academy's virtual Workspace on 2026-12-18. Not yet verified in live Google Apps Script by this build; follow the installation steps to verify.
