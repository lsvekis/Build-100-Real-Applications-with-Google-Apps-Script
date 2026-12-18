# Project 94 — Recording guide

## Quick demonstration (12 minutes)

**Opening hook.** In this capstone we'll build a training platform that schedules sessions, grades quizzes, explains every status and issues certificates, without ever doing the same thing twice.

**Learning objectives**

- Configuration in sheets
- Grading once
- Statuses that explain
- Certificates without duplicates

**Preparation checklist**

- Required data loaded (Presenter Mode → Start Demo loads the sample data)
- Source code available (Code tab)
- Correct project selected: Project 94
- Demonstration state reset (Reset Demo)
- Required permissions explained: See, edit, create and delete all your Google Sheets spreadsheets (https://www.googleapis.com/auth/spreadsheets).; View and manage your forms in Google Drive (https://www.googleapis.com/auth/forms), to create forms and read their responses.; See, edit, share and permanently delete all the calendars you can access using Google Calendar (https://www.googleapis.com/auth/calendar). CalendarApp needs this scope; the application only reads events, creates approved events and never deletes events or sends invitations.; See, edit, create and delete all of your Google Drive files (https://www.googleapis.com/auth/drive), to copy templates, create folders and save PDFs. The application itself never deletes or shares files.; See, edit, create and delete all your Google Docs documents (https://www.googleapis.com/auth/documents), to fill in copied templates.; Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only if you install the optional time-driven or form-submit trigger.
- Expected result verified: With the sample data, Schedule sessions creates one event for S-4, keeps the three that already have events and marks S-5, whose end is before its start. Grade assessments grades four new responses, skips the one already graded and marks a response for an unknown course. Update completion gives Ana and Maya Complete, Ben and Dev In progress with the sessions they still need, and Keiko and Luis Not passed with their best score and the pass mark. Issue certificates makes two certificate Docs; running it again makes none.

**Recording walkthrough**

1. **Introduce the problem** — Show: Overview tab. Click: Overview tab. Explain: Calendars, quizzes and certificates by hand. Expected: The preview paragraph.
2. **The data** — Show: Enrolments. Click: Run tab → Enrolments. Explain: Courses, sessions and people. Expected: The sheet.
3. **Schedule** — Show: Card 1. Click: Code tab → card 1. Highlight: card 1. Explain: Once per session, no guests. Expected: scheduleSessions highlighted.
4. **Grade** — Show: Run gradeAssessments. Click: Run → gradeAssessments. Highlight: card 2. Explain: Four graded, one skipped. Expected: Assessments: 4 graded, 1 already graded, 1 to check.
5. **Statuses** — Show: Card 3. Click: Code tab → card 3. Highlight: card 3. Explain: What is missing, in words. Expected: status_ highlighted.
6. **A lower pass mark** — Show: Experiment 1. Click: Experiments → A lower pass mark. Highlight: card 3. Explain: Policy in the sheet. Expected: The experiment.
7. **Debug** — Show: Investigation 3. Click: Debugging → Two certificates for Maya. Highlight: card 4. Explain: Reuse what a stopped run left. Expected: The investigation.
8. **Extend with AI** — Show: AI Prompts tab, prompt 3. Click: AI Prompts → Grow the platform. Explain: Waiting lists and reminders. Expected: The prompt with your code.

**Closing takeaway.** Every step records what it did, so the platform can run every night and never repeat itself.

**Optional extension.** Show the larger dataset: a certificate left by a stopped run is filled in, not duplicated.

## Complete project lesson (32 minutes)

### The problem — Overview tab, about 3 min

- In this capstone we'll build a training platform that schedules sessions, grades quizzes, explains every status and issues certificates, without ever doing the same thing twice.
- Problem: Training coordinators copy session dates into calendars by hand, mark quizzes one by one, chase who has finished, and make certificates in a word processor. Mistakes creep in, people get two certificates or none, and nobody can say quickly how a course is doing.
- Who uses it: HR, learning and development, and team leads who run internal courses with Google Workspace.

### Architecture — Learn tab, about 3 min

- Click the Courses and settings stage: A bad pass mark stops the run.
- Click the Schedule sessions stage: Once per session, no guests.
- Click the Grade responses stage: Once per response ID.
- Click the Work out statuses stage: What is missing, in words.
- Click the Issue certificates stage: Reused, never duplicated.
- Click the Nightly and report stage: One run at a time.

### Setup — Data tab, about 2 min

- Click Load Sample Data and show the Enrolments sheet.
- Real Workspace: Container-bound script (created from the Google Sheet with Extensions → Apps Script) that works with Google Forms, Google Calendar, Google Drive and Google Docs.
- Data: Run setupTraining(). It creates the sheets, one practice course with you as the only participant and a certificate template Doc. Create a form (Email, Course ID and your questions) and a Certificates folder, and paste their IDs into Settings.

### Build it step by step — Build tab, about 7 min

- Step 1 — Look at the training data: Open Courses, Sessions, Enrolments and Scores. Expected: Which session has no event yet?
- Step 2 — Score the responses: Write score_(). Click Check Step. Expected: Four responses graded; Ana scores 100.
- Step 3 — Work out the statuses: Write status_(). Click Check Step. Expected: Keiko is Not passed, Ben In progress.
- Step 4 — Issue certificates: Write issueCertificates(). Click Check Step, then run it twice. Expected: Two certificates; the second run issues none.

### Code explanation — Code tab, about 6 min

- Card 1 Each session is scheduled once (Code.gs lines 30–51): The Event ID is the record that the step is done, so running the menu again never doubles events. Without guests, nobody receives an invitation until the coordinator decides to add them in Calendar.
- Card 2 Each response is graded once (Code.gs lines 59–85): The response ID is the key: a second run skips every response it has already graded, so Scores never doubles.
- Card 3 A status that says what is missing (Code.gs lines 137–141): In progress: 1 of 2 sessions tells the person and the coordinator exactly what to do next, and the pure function is easy to test.
- Card 4 Certificates without duplicates (Code.gs lines 145–174): If a run stops after copying but before writing the ID, the next run finds the copy by name instead of making a second one. The lock stops two people issuing at once.
- Card 5 The nightly job (Code.gs lines 205–223): Statuses stay current without anyone clicking, and overlapping runs cannot interleave.

### Execution — Run tab, about 3 min

- Click Run Application.
- Expected: With the sample data, Schedule sessions creates one event for S-4, keeps the three that already have events and marks S-5, whose end is before its start. Grade assessments grades four new responses, skips the one already graded and marks a response for an unknown course. Update completion gives Ana and Maya Complete, Ben and Dev In progress with the sessions they still need, and Keiko and Luis Not passed with their best score and the pass mark. Issue certificates makes two certificate Docs; running it again makes none.
- Click Step Through Example to show the instrumented trace.

### Testing — Run tab, about 3 min

- Click Run Tests: 10 local tests should pass.
- New responses are graded once — resp-0001 is skipped.
- Grading twice adds nothing — The response ID is the key.
- Sessions are scheduled once, without invitations — One new event, no guests.
- The nightly job explains every status — Grade, then update.

### Debugging — Debug tab, about 4 min

- Open 80% is not a number. Scenario: Grade assessments stopped with an error after someone edited the Courses sheet.
- Click Run the Broken Application. Actual: Courses: SEC has the pass mark 80%. Use a number from 1 to 100.
- Choose the cause and click Check Cause, then fix it and click Verify Fix.
- Prevention: Check configuration first and stop with a message that names the cell.

### Independent extension — Overview tab, about 2 min

- Reminder drafts: Add remindAtRisk(): one Gmail draft per enrolment that is In progress, naming what is missing, for the coordinator to review and send.
- Show the AI Prompts tab and remind viewers to verify AI output against the tests.

## Optional real Workspace demonstration

1. Create a Google Sheet.
2. Open Extensions → Apps Script.
3. Add Code.gs, Setup.gs and Tests.gs.
4. Paste the manifest.
5. Run setupTraining, create the form and folder, fill in Settings.
6. Run each menu item, then install the nightly trigger.

## Publication resources

**Video title:** Google Apps Script Capstone — A Training Management Platform With Forms, Calendar and Certificates

**Alternative title:** Schedule Sessions, Grade Quizzes and Issue Certificates From One Google Sheet With Apps Script

**Thumbnail concept:** A spreadsheet of enrolments with statuses beside a certificate Doc, text "Graded once, issued once".

**YouTube description:**

```text
A training management platform built from one spreadsheet. Courses, sessions, enrolments and attendance live in sheets. The platform schedules each session once in Google Calendar without inviting anyone, grades assessment form responses against an Answer Key once per response, works out every enrolment's status from attendance and the best score, issues one certificate Doc per completed enrolment from a template, and writes a completion report. A nightly trigger grades and updates under a lock. Nothing is emailed, shared or deleted.

In this lesson you will:
• Configuration in sheets
• Grading once
• Statuses that explain
• Certificates without duplicates

Interactive lesson, sample data and complete source code: https://discoveryvip.com/apps-script-100-projects/projects/94-corporate-training-management-platform/
Source code (GitHub repository path, available once the repository is published): https://github.com/lsvekis/Google-Apps-Script-100-Applications/tree/main/collections/10-professional-capstones/project-094-corporate-training-management-platform

Chapters (add timestamps after recording):
00:00 Training by hand
00:00 The configuration
00:00 Schedule each session once
00:00 Grade each response once
00:00 Statuses that explain
00:00 Certificates without duplicates
00:00 The nightly job
00:00 Debug a duplicate
00:00 Extend with AI

Part of Google Apps Script — 100 Applications Project Academy by Laurence Svekis.
#GoogleAppsScript #GoogleSheets #GoogleWorkspace #JavaScript
```

**LinkedIn post:**

```text
New lesson: Automated Corporate Training Management Platform. Training coordinators copy session dates into calendars by hand, mark quizzes one by one, chase who has finished, and make certificates in a word processor. In about 12 minutes you will configuration in sheets and certificates without duplicates. Sample data, source code and tests are free in the interactive lesson: https://discoveryvip.com/apps-script-100-projects/projects/94-corporate-training-management-platform/ #GoogleAppsScript #Automation
```

