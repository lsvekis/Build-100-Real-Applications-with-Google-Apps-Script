/**
 * Project 94 — Automated Corporate Training Management Platform.
 *
 * Courses, sessions, enrolments and attendance live in sheets. The platform:
 *   - schedules each session once in Google Calendar (no guests, so nobody
 *     is invited),
 *   - grades assessment form responses against the Answer Key sheet, once
 *     per response,
 *   - works out each enrolment's status from attendance and the best score,
 *   - issues one certificate (a copy of a Docs template) per completed
 *     enrolment, and
 *   - writes a completion report per course.
 * A nightly trigger grades and updates under a lock. Nothing is emailed,
 * shared or deleted.
 */
const TRAIN = {
  settingsSheet: "Settings",
  coursesSheet: "Courses",
  sessionsSheet: "Sessions",
  attendanceSheet: "Attendance",
  enrolSheet: "Enrolments",
  keySheet: "Answer Key",
  scoresSheet: "Scores",
  reportSheet: "Report",
};
// Enrolments columns (0-based).
const EN = { course: 0, name: 1, email: 2, attended: 3, best: 4, status: 5, certificate: 6 };

/** Menu: creates a Calendar event for each session without one. Nobody is invited. */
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
    n.created++;
  }
  console.log("Sessions: " + n.created + " scheduled, " + n.kept + " already scheduled, " + n.check + " to check. No invitations were sent.");
  return n;
}

/** Menu: grades every new assessment response against the Answer Key, once per response. */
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
    done.push(resp.getId());
  });
  console.log("Assessments: " + n.graded + " graded, " + n.skipped + " already graded, " + n.check + " to check.");
  return n;
}

/** The percentage of questions answered correctly, rounded to a whole number. */
function score_(answers, key) {
  const right = key.filter(k => String(answers[k.question] || "").trim() === k.answer).length;
  return Math.round(right / key.length * 100);
}

/** Menu: works out attendance, best score and status for every enrolment. */
function updateCompletion() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const courses = readCourses_(ss);
  const courseOf = {};
  ss.getSheetByName(TRAIN.sessionsSheet).getDataRange().getValues().slice(1).forEach(r => { courseOf[r[0]] = r[1]; });
  const attended = {};
  ss.getSheetByName(TRAIN.attendanceSheet).getDataRange().getValues().slice(1).forEach(r => {
    if (r[2] !== true) return;
    const k = courseOf[r[0]] + "|" + String(r[1]).trim().toLowerCase();
    attended[k] = (attended[k] || 0) + 1;
  });
  const best = {};
  ss.getSheetByName(TRAIN.scoresSheet).getDataRange().getValues().slice(1).forEach(r => {
    if (typeof r[4] !== "number") return;
    const k = r[3] + "|" + r[2];
    best[k] = Math.max(best[k] === undefined ? -1 : best[k], r[4]);
  });
  const sh = ss.getSheetByName(TRAIN.enrolSheet);
  const rows = sh.getDataRange().getValues();
  const n = {};
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const c = courses[r[EN.course]];
    if (!c) {
      sh.getRange(i + 1, EN.status + 1).setValue("Check: unknown course " + r[EN.course]);
      continue;
    }
    const k = r[EN.course] + "|" + String(r[EN.email]).trim().toLowerCase();
    const status = status_(attended[k] || 0, c.sessions, best[k], c.pass);
    sh.getRange(i + 1, EN.attended + 1, 1, 3).setValues([[attended[k] || 0, best[k] === undefined ? "" : best[k], status]]);
    const word = status.split(":")[0];
    n[word] = (n[word] || 0) + 1;
  }
  console.log("Enrolments: " + Object.keys(n).sort().map(k => n[k] + " " + k).join(", ") + ".");
  return n;
}

/** Complete needs every session and a passing score; otherwise say what is missing. */
function status_(attended, required, best, pass) {
  if (attended < required) return "In progress: " + attended + " of " + required + " sessions";
  if (best === undefined) return "In progress: assessment not taken";
  if (best < pass) return "Not passed: best score " + best + "%, pass mark " + pass + "%";
  return "Complete";
}

/** Menu: one certificate Doc per Complete enrolment, copied from the template. Nothing is sent. */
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
      issued++;
    }
    console.log("Certificates: " + issued + " issued. Nothing was emailed or shared.");
    return issued;
  } finally {
    lock.releaseLock();
  }
}

/** Menu: one Report row per course with enrolment counts and the average best score. */
function completionReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const courses = readCourses_(ss);
  const rows = ss.getSheetByName(TRAIN.enrolSheet).getDataRange().getValues().slice(1);
  const out = [["Course ID", "Title", "Enrolled", "Complete", "In progress", "Not passed", "Average best score"]];
  Object.keys(courses).forEach(id => {
    const mine = rows.filter(r => r[EN.course] === id);
    const count = word => mine.filter(r => String(r[EN.status]).indexOf(word) === 0).length;
    const scored = mine.filter(r => typeof r[EN.best] === "number");
    const avg = scored.length ? Math.round(scored.reduce((s, r) => s + r[EN.best], 0) / scored.length) : "";
    out.push([id, courses[id].title, mine.length, count("Complete"), count("In progress"), count("Not passed"), avg]);
  });
  const sh = ss.getSheetByName(TRAIN.reportSheet) || ss.insertSheet(TRAIN.reportSheet);
  sh.clearContents();
  sh.getRange(1, 1, out.length, out[0].length).setValues(out);
  console.log("Report: " + (out.length - 1) + " course(s).");
  return out.length - 1;
}

/** Trigger: grade new responses and update every status, one run at a time. */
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
}

function readSettings_(ss) {
  const out = {};
  ss.getSheetByName(TRAIN.settingsSheet).getDataRange().getValues().slice(1).forEach(r => { out[String(r[0]).trim()] = String(r[1]).trim(); });
  ["Calendar ID", "Assessment Form ID", "Certificate Template ID", "Certificates Folder ID"].forEach(k => {
    if (!out[k]) throw new Error("Settings: add " + k + ".");
  });
  return out;
}

/** Courses as { id: { title, sessions, pass } }; a pass mark outside 1–100 stops the run. */
function readCourses_(ss) {
  const out = {};
  ss.getSheetByName(TRAIN.coursesSheet).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim()).forEach(r => {
    const pass = Number(r[3]);
    if (!(pass >= 1 && pass <= 100)) throw new Error("Courses: " + r[0] + " has the pass mark " + r[3] + ". Use a number from 1 to 100.");
    out[String(r[0]).trim()] = { title: String(r[1]), sessions: Number(r[2]) || 0, pass: pass };
  });
  return out;
}

/** The Answer Key as { course: [{ question, answer }] }. */
function readKey_(ss) {
  const out = {};
  ss.getSheetByName(TRAIN.keySheet).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim()).forEach(r => {
    (out[String(r[0]).trim()] = out[String(r[0]).trim()] || []).push({ question: String(r[1]).trim(), answer: String(r[2]).trim() });
  });
  return out;
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Training")
    .addItem("Schedule sessions", "scheduleSessions")
    .addItem("Grade assessments", "gradeAssessments")
    .addItem("Update completion", "updateCompletion")
    .addItem("Issue certificates", "issueCertificates")
    .addItem("Completion report", "completionReport")
    .addItem("Install the nightly trigger", "installNightlyTrigger")
    .addToUi();
}
