/**
 * Project 48 — Training Attendance and Completion Tracker
 * Imports sign-ins from a Google Form into an Attendance Log (each response
 * once), then builds a Completion Report per learner from the roster, the
 * sessions and the assignment scores: required sessions attended, assignments
 * passed, average score and a status (Complete, In progress, At risk,
 * Not started) with the reasons. Only the spreadsheet is written.
 */
const TRAIN_CONFIG = {
  settingsSheet: "Training Settings",
  rosterSheet: "Roster",
  sessionsSheet: "Sessions",
  assignmentsSheet: "Assignments",
  scoresSheet: "Scores",
  logSheet: "Attendance Log",
  reportSheet: "Completion Report",
  logHeaders: ["Response ID", "Signed In", "Email", "Session", "Result"],
  reportHeaders: ["Name", "Email", "Team", "Required Sessions", "Optional Sessions", "Assignments Passed", "Average Score", "Status", "Notes"],
  questions: { email: "Email", session: "Session" },
  dateFormat: "d MMM",
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Training")
    .addItem("Import sign-ins", "importSignIns")
    .addItem("Build completion report", "buildCompletionReport")
    .addToUi();
}

/** Adds every new form response to the Attendance Log with a result. */
function importSignIns() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, TRAIN_CONFIG.settingsSheet).getDataRange().getValues());
  const roster = readRoster(sheet_(ss, TRAIN_CONFIG.rosterSheet).getDataRange().getValues());
  const sessions = readSessions(sheet_(ss, TRAIN_CONFIG.sessionsSheet).getDataRange().getValues());
  const log = logSheet_(ss);
  const existing = log.getDataRange().getValues().slice(1);
  const known = new Set(existing.map(r => String(r[0])));
  const seen = new Set(existing.filter(r => r[4] === "Recorded").map(r => r[2] + "|" + r[3]));
  const added = [];
  FormApp.openById(settings.formId).getResponses().forEach(resp => {
    if (known.has(resp.getId())) return;
    const a = {};
    resp.getItemResponses().forEach(ir => { a[ir.getItem().getTitle()] = ir.getResponse(); });
    const email = String(a[TRAIN_CONFIG.questions.email] || "").trim().toLowerCase();
    const session = sessions.find(s => s.title === String(a[TRAIN_CONFIG.questions.session] || "").trim());
    const result = classifySignIn(email, session, roster, seen);
    added.push([resp.getId(), resp.getTimestamp(), email, session ? session.code : String(a[TRAIN_CONFIG.questions.session] || ""), result]);
  });
  if (added.length) log.getRange(log.getLastRow() + 1, 1, added.length, TRAIN_CONFIG.logHeaders.length).setValues(added);
  const count = (x) => added.filter(r => r[4] === x).length;
  console.log("Imported " + added.length + " sign-in(s): " + count("Recorded") + " recorded, " + count("Duplicate") + " duplicate, " + count("Not on roster") + " not on roster, " + count("Unknown session") + " unknown session.");
  return added.length;
}

/** Recorded, Duplicate, Not on roster or Unknown session. Adds recorded sign-ins to seen. */
function classifySignIn(email, session, roster, seen) {
  if (!roster[email]) return "Not on roster";
  if (!session) return "Unknown session";
  const key = email + "|" + session.code;
  if (seen.has(key)) return "Duplicate";
  seen.add(key);
  return "Recorded";
}

/** Imports new sign-ins, then rebuilds the Completion Report from the log, sessions and scores. */
function buildCompletionReport() {
  importSignIns();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, TRAIN_CONFIG.settingsSheet).getDataRange().getValues());
  const roster = readRoster(sheet_(ss, TRAIN_CONFIG.rosterSheet).getDataRange().getValues());
  const sessions = readSessions(sheet_(ss, TRAIN_CONFIG.sessionsSheet).getDataRange().getValues());
  const assignments = sheet_(ss, TRAIN_CONFIG.assignmentsSheet).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim()).map(r => ({ name: String(r[0]).trim(), due: r[1] }));
  const attended = {}, scores = {};
  logSheet_(ss).getDataRange().getValues().slice(1).filter(r => r[4] === "Recorded").forEach(r => { (attended[r[2]] = attended[r[2]] || new Set()).add(r[3]); });
  sheet_(ss, TRAIN_CONFIG.scoresSheet).getDataRange().getValues().slice(1).forEach(r => {
    const email = String(r[0]).trim().toLowerCase();
    if (email && r[2] !== "") (scores[email] = scores[email] || {})[String(r[1]).trim()] = Number(r[2]);
  });
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const rows = Object.keys(roster).map(email => {
    const p = roster[email];
    const s = learnerStatus(attended[email] || new Set(), scores[email] || {}, sessions, assignments, settings.passScore, today);
    return [p.name, email, p.team, s.required, s.optional, s.passed, s.average, s.status, s.notes];
  });
  let sh = ss.getSheetByName(TRAIN_CONFIG.reportSheet);
  if (!sh) sh = ss.insertSheet(TRAIN_CONFIG.reportSheet);
  sh.clearContents();
  sh.getRange(1, 1, rows.length + 1, TRAIN_CONFIG.reportHeaders.length).setValues([TRAIN_CONFIG.reportHeaders].concat(rows));
  sh.setFrozenRows(1);
  const n = (x) => rows.filter(r => r[7] === x).length;
  console.log(rows.length + " learners: " + n("Complete") + " complete, " + n("In progress") + " in progress, " + n("At risk") + " at risk, " + n("Not started") + " not started.");
  return rows.length;
}

/** One learner's progress. attended: Set of session codes; scores: { assignment: score }. */
function learnerStatus(attended, scores, sessions, assignments, passScore, today) {
  const required = sessions.filter(s => s.required);
  const missed = required.filter(s => s.date < today && !attended.has(s.code));
  const notes = [];
  if (missed.length) notes.push("Missed " + missed.map(s => s.title).join(", "));
  let passed = 0;
  const done = [];
  assignments.forEach(a => {
    const score = scores[a.name];
    if (score === undefined) {
      if (a.due < today) notes.push(a.name + " overdue");
      else notes.push(a.name + " due " + Utilities.formatDate(a.due, Session.getScriptTimeZone(), TRAIN_CONFIG.dateFormat));
      return;
    }
    done.push(score);
    if (score >= passScore) passed++;
    else notes.push(a.name + " score " + score + " is below " + passScore);
  });
  const reqCount = required.filter(s => attended.has(s.code)).length;
  const optional = sessions.filter(s => !s.required && attended.has(s.code)).length;
  const average = done.length ? Math.round(10 * done.reduce((x, y) => x + y, 0) / done.length) / 10 : "";
  const atRisk = missed.length || notes.some(n => / overdue$| is below /.test(n));
  let status;
  if (reqCount === required.length && passed === assignments.length) status = "Complete";
  else if (atRisk) status = "At risk";
  else if (!attended.size && !done.length) status = "Not started";
  else status = "In progress";
  return { required: reqCount + " of " + required.length, optional: optional, passed: passed + " of " + assignments.length, average: average, status: status, notes: status === "Complete" ? "" : notes.join("; ") };
}

function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const formId = String(map["Form ID"] || "").trim();
  if (!formId) throw new Error("Training Settings needs a Form ID.");
  const pass = Number(map["Pass Score"]);
  if (!(pass > 0 && pass <= 100)) throw new Error("Pass Score must be a number from 1 to 100.");
  return { formId: formId, passScore: pass };
}

/** { email: { name, team } } in roster order. */
function readRoster(values) {
  const out = {};
  values.slice(1).forEach(r => {
    const email = String(r[0]).trim().toLowerCase();
    if (email) out[email] = { name: String(r[1]).trim(), team: String(r[2]).trim() };
  });
  return out;
}

function readSessions(values) {
  return values.slice(1).filter(r => String(r[0]).trim()).map((r, i) => {
    if (!(r[2] instanceof Date)) throw new Error("Sessions row " + (i + 2) + " needs a date.");
    return { code: String(r[0]).trim(), title: String(r[1]).trim(), date: r[2], required: /^(yes|y|true)$/i.test(String(r[3]).trim()) };
  });
}

function logSheet_(ss) {
  let sh = ss.getSheetByName(TRAIN_CONFIG.logSheet);
  if (!sh) sh = ss.insertSheet(TRAIN_CONFIG.logSheet);
  if (sh.getLastRow() === 0) sh.appendRow(TRAIN_CONFIG.logHeaders);
  return sh;
}

function sheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupTraining() first.");
  return sh;
}
