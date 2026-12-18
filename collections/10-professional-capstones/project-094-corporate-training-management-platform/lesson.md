# Project 94 — Automated Corporate Training Management Platform

A training management platform built from one spreadsheet. Courses, sessions, enrolments and attendance live in sheets. The platform schedules each session once in Google Calendar without inviting anyone, grades assessment form responses against an Answer Key once per response, works out every enrolment's status from attendance and the best score, issues one certificate Doc per completed enrolment from a template, and writes a completion report. A nightly trigger grades and updates under a lock. Nothing is emailed, shared or deleted.

## Architecture

- **Courses and settings** — A bad pass mark stops the run. (input: Settings, Courses, Answer Key; output: Checked configuration)
- **Schedule sessions** — Once per session, no guests. (input: Sessions; output: Calendar events)
- **Grade responses** — Once per response ID. (input: Form responses; output: Scores rows)
- **Work out statuses** — What is missing, in words. (input: Attendance, Scores; output: Enrolments)
- **Issue certificates** — Reused, never duplicated. (input: Complete enrolments; output: Certificate Docs)
- **Nightly and report** — One run at a time. (input: Trigger; output: Updated statuses, Report)

## Code walkthrough

### 1. Each session is scheduled once (Code.gs lines 30–51)

```javascript
function scheduleSessions() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings_(ss);
  const cal = CalendarApp.getCalendarById(settings["Calendar ID"]);
  if (!cal) throw new Error("Settings: no calendar with the ID " + settings["Calendar ID"] + ".");
  const sh = ss.getSheetByName(TRAIN.sessionsSheet);
  const rows = sh.getDataRange().getValues();
  const n = { created: 0, kept: 0, check: 0 };
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!String(r[0]).trim()) continue;
    if (String(r[6]).trim()) {
      n.kept++;
      continue;
    }
    if (!(r[3] instanceof Date) || !(r[4] instanceof Date) || r[4] <= r[3]) {
      sh.getRange(i + 1, 7).setValue("Check: End must be after Start");
      n.check++;
      continue;
    }
    const event = cal.createEvent(r[2] + " (" + r[1] + ")", r[3], r[4], { location: String(r[5]), description: "Training session " + r[0] });
    sh.getRange(i + 1, 7).setValue(event.getId());
```

Rows with an Event ID are kept. A row whose End is not after its Start is marked. Otherwise one event is created with the room as its location and no guests, and its ID is written to the row.

- **Why:** The Event ID is the record that the step is done, so running the menu again never doubles events. Without guests, nobody receives an invitation until the coordinator decides to add them in Calendar.
- **Input:** S-4 without an event, S-5 ending before it starts
- **Output:** Sessions: 1 scheduled, 3 already scheduled, 1 to check. No invitations were sent.
- **Watch out:** Adding a guests option would email every participant.
- **Modify it:** Fix S-5's times (Experiment 4).

### 2. Each response is graded once (Code.gs lines 59–85)

```javascript
function gradeAssessments() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings_(ss);
  const courses = readCourses_(ss);
  const key = readKey_(ss);
  const scores = ss.getSheetByName(TRAIN.scoresSheet);
  const done = scores.getDataRange().getValues().slice(1).map(r => r[0]);
  const n = { graded: 0, skipped: 0, check: 0 };
  FormApp.openById(settings["Assessment Form ID"]).getResponses().forEach(resp => {
    if (done.indexOf(resp.getId()) >= 0) {
      n.skipped++;
      return;
    }
    const answers = {};
    resp.getItemResponses().forEach(ir => { answers[ir.getItem().getTitle()] = ir.getResponse(); });
    const email = String(answers["Email"] || "").trim().toLowerCase();
    const course = String(answers["Course ID"] || "").trim();
    let result;
    if (!courses[course] || !key[course]) {
      result = ["", "Check: unknown course " + course];
      n.check++;
    } else {
      const s = score_(answers, key[course]);
      result = [s, s >= courses[course].pass ? "Pass" : "Fail"];
      n.graded++;
    }
    scores.appendRow([resp.getId(), resp.getTimestamp(), email, course].concat(result));
```

The response IDs already in Scores are read first. Each new response's answers are collected by question title; the email is lower-cased; an unknown course is marked for checking; otherwise the score and Pass or Fail are recorded with the response ID.

- **Why:** The response ID is the key: a second run skips every response it has already graded, so Scores never doubles.
- **Input:** 6 responses, resp-0001 already graded
- **Output:** Assessments: 4 graded, 1 already graded, 1 to check.
- **Watch out:** Without lower-casing, Ana.Silva@… and ana.silva@… are different people (Investigation 2).
- **Modify it:** Change an answer in the Answer Key (Experiment 3).

### 3. A status that says what is missing (Code.gs lines 137–141)

```javascript
function status_(attended, required, best, pass) {
  if (attended < required) return "In progress: " + attended + " of " + required + " sessions";
  if (best === undefined) return "In progress: assessment not taken";
  if (best < pass) return "Not passed: best score " + best + "%, pass mark " + pass + "%";
  return "Complete";
```

Attendance is checked first, then whether an assessment was taken, then the best score against the pass mark. Only someone who meets all three is Complete.

- **Why:** In progress: 1 of 2 sessions tells the person and the coordinator exactly what to do next, and the pure function is easy to test.
- **Input:** Keiko: 2 of 2 sessions, best 75, pass mark 80
- **Output:** Not passed: best score 75%, pass mark 80%
- **Watch out:** Using <= instead of < would fail someone who scored exactly the pass mark (Exercise 4).
- **Modify it:** Lower the SEC pass mark (Experiment 1).

### 4. Certificates without duplicates (Code.gs lines 145–174)

```javascript
function issueCertificates() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    console.log("Certificates are being issued by another run. Nothing was changed.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const settings = readSettings_(ss);
    const courses = readCourses_(ss);
    const template = DriveApp.getFileById(settings["Certificate Template ID"]);
    const folder = DriveApp.getFolderById(settings["Certificates Folder ID"]);
    const sh = ss.getSheetByName(TRAIN.enrolSheet);
    const rows = sh.getDataRange().getValues();
    let issued = 0;
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (r[EN.status] !== "Complete" || String(r[EN.certificate]).trim()) continue;
      const name = "Certificate " + r[EN.course] + " " + r[EN.name];
      // A copy left by a run that stopped halfway is reused, never duplicated.
      const existing = folder.getFilesByName(name);
      const file = existing.hasNext() ? existing.next() : template.makeCopy(name, folder);
      const doc = DocumentApp.openById(file.getId());
      const body = doc.getBody();
      body.replaceText("\\{\\{Name\\}\\}", r[EN.name]);
      body.replaceText("\\{\\{Course\\}\\}", courses[r[EN.course]].title);
      body.replaceText("\\{\\{Score\\}\\}", String(r[EN.best]));
      body.replaceText("\\{\\{Date\\}\\}", Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "d MMMM yyyy"));
      doc.saveAndClose();
      sh.getRange(i + 1, EN.certificate + 1).setValue(file.getId());
```

Under a script lock, each Complete enrolment without a Certificate ID gets a certificate: a file with the certificate's name in the folder is reused, otherwise the template is copied. The placeholders are filled and the file ID is written back.

- **Why:** If a run stops after copying but before writing the ID, the next run finds the copy by name instead of making a second one. The lock stops two people issuing at once.
- **Input:** Ana and Maya Complete
- **Output:** Certificates: 2 issued. Nothing was emailed or shared.
- **Watch out:** Always copying the template leaves two certificates for the same person (Investigation 3).
- **Modify it:** Change the certificate date format (Exercise 2).

### 5. The nightly job (Code.gs lines 205–223)

```javascript
function nightly() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    console.log("The previous nightly run is still busy. Skipped.");
    return;
  }
  try {
    gradeAssessments();
    updateCompletion();
  } finally {
    lock.releaseLock();
  }
}

/** Menu: exactly one daily trigger for nightly() at about 06:00. */
function installNightlyTrigger() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "nightly").forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("nightly").timeBased().everyDays(1).atHour(6).create();
  console.log("nightly() will run every day at about 06:00.");
```

nightly() grades new responses and updates every status while holding the script lock; a run that cannot get the lock skips. installNightlyTrigger() removes any old nightly triggers and creates exactly one daily trigger.

- **Why:** Statuses stay current without anyone clicking, and overlapping runs cannot interleave.
- **Input:** 06:00 every day
- **Output:** Scores and Enrolments up to date
- **Watch out:** Installing a trigger without removing old ones runs the job several times a night.
- **Modify it:** Add attendance to the report (Exercise 5).

## Guided build

1. **Look at the training data** — Open Courses, Sessions, Enrolments and Scores. Expected: Which session has no event yet? Checkpoint: The sheets are loaded
2. **Score the responses** — Write score_(). Click Check Step. Expected: Four responses graded; Ana scores 100. Checkpoint: Responses are graded once
3. **Work out the statuses** — Write status_(). Click Check Step. Expected: Keiko is Not passed, Ben In progress. Checkpoint: Statuses explain what is missing
4. **Issue certificates** — Write issueCertificates(). Click Check Step, then run it twice. Expected: Two certificates; the second run issues none. Checkpoint: Certificates are issued once

## Reflection

- Which courses in your organisation could run this way?
- What should count as complete?
- Who decides when a certificate is shared?
- What would you do with a response for an unknown course?
- Which step would you schedule, and which keep as a menu?

