/**
 * Project 85 — Project Management and Status Reporting System.
 *
 * Projects and their milestones live in two sheets. updateHealth() works out
 * each project's progress, next milestone, overdue milestones and health.
 * weeklyReport() writes one status report document per week into a Drive
 * folder and records it in Report Log, so a second run in the same week
 * creates nothing. weeklyRun() does both under a lock and can run from a
 * weekly trigger. Nothing is shared or sent.
 */
const PM = {
  projectSheet: "Projects",
  milestoneSheet: "Milestones",
  logSheet: "Report Log",
  settingsSheet: "Settings",
  horizonDays: 7,
  reportDay: "MONDAY",
  reportHour: 7,
};
// Projects columns (0-based).
const PC = { id: 0, name: 1, owner: 2, due: 3, status: 4, done: 5, next: 6, nextDue: 7, overdue: 8, health: 9 };
// Milestones columns (0-based).
const MC = { project: 0, name: 1, due: 2, completed: 3, owner: 4 };

/** Adds the Projects menu when the spreadsheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Projects")
    .addItem("Update health", "updateHealth")
    .addItem("Create weekly report", "weeklyReport")
    .addItem("Install weekly trigger", "installWeeklyTrigger")
    .addToUi();
}

/** Menu: writes progress, next milestone, overdue count and health for every project. */
function updateHealth() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(PM.projectSheet);
  const result = readProjects_(ss, new Date());
  result.projects.forEach(p => {
    sh.getRange(p.row, PC.done + 1, 1, 5).setValues([[p.stats.percent, p.stats.next ? p.stats.next.name : "", p.stats.next ? p.stats.next.due : "", p.stats.overdue.length, p.health]]);
  });
  const c = countHealth_(result.projects);
  let text = "Health updated for " + result.projects.length + " project(s): " + c["On track"] + " on track, " + c["At risk"] + " at risk, " + c.Overdue + " overdue, " + c.Complete + " complete, " + c["On hold"] + " on hold, " + c.check + " to check.";
  if (result.unknown.length) text += " " + result.unknown.length + " milestone row(s) name an unknown project: " + result.unknown.join(", ") + ".";
  console.log(text);
  return c;
}

/** Projects with their milestones, stats and health: { projects, unknown }. */
function readProjects_(ss, today) {
  const projects = [];
  const byId = {};
  ss.getSheetByName(PM.projectSheet).getDataRange().getValues().forEach((r, i) => {
    const id = String(r[PC.id]).trim();
    if (i === 0 || !id) return;
    const p = { row: i + 1, id: id, name: r[PC.name], owner: r[PC.owner], due: r[PC.due], status: String(r[PC.status]).trim(), milestones: [] };
    projects.push(p);
    byId[id] = p;
  });
  const unknown = [];
  ss.getSheetByName(PM.milestoneSheet).getDataRange().getValues().slice(1).forEach(r => {
    const id = String(r[MC.project]).trim();
    if (!id) return;
    if (!byId[id]) { if (unknown.indexOf(id) < 0) unknown.push(id); return; }
    byId[id].milestones.push({ name: r[MC.name], due: r[MC.due], completed: r[MC.completed], owner: r[MC.owner] });
  });
  projects.forEach(p => {
    p.stats = stats_(p.milestones, today);
    p.health = health_(p, p.stats, today);
  });
  return { projects: projects, unknown: unknown };
}

/** Progress of one project's milestones: { total, percent, next, overdue, soon }. */
function stats_(milestones, today) {
  const todayKey = dayKey_(today);
  const soonKey = dayKey_(addDays_(today, PM.horizonDays));
  const open = milestones.filter(m => !(m.completed instanceof Date));
  open.sort((a, b) => dayKey_(a.due) < dayKey_(b.due) ? -1 : 1);
  return {
    total: milestones.length,
    percent: milestones.length ? Math.round(100 * (milestones.length - open.length) / milestones.length) : 0,
    next: open.length ? open[0] : null,
    overdue: open.filter(m => dayKey_(m.due) < todayKey),
    soon: open.filter(m => dayKey_(m.due) >= todayKey && dayKey_(m.due) <= soonKey),
  };
}

/** One word for a project's state. The order of the checks matters. */
function health_(p, s, today) {
  if (p.status === "On hold") return "On hold";
  if (!(p.due instanceof Date)) return "Check: due date missing";
  if (!s.total) return "Check: no milestones";
  if (s.percent === 100) return "Complete";
  if (dayKey_(p.due) < dayKey_(today)) return "Overdue";
  if (s.overdue.length) return "At risk";
  return "On track";
}

function countHealth_(projects) {
  const c = { "On track": 0, "At risk": 0, Overdue: 0, Complete: 0, "On hold": 0, check: 0 };
  projects.forEach(p => { if (p.health.indexOf("Check:") === 0) c.check++; else c[p.health]++; });
  return c;
}

/** Menu: one status report document per week in the Reports folder, recorded in Report Log. */
function weeklyReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const today = new Date();
  const week = mondayKey_(today);
  const name = "Status report " + week;
  const log = ss.getSheetByName(PM.logSheet);
  // Sheets may turn a typed week into a date, so compare day keys.
  const done = log.getDataRange().getValues().slice(1).filter(r => (r[0] instanceof Date ? dayKey_(r[0]) : String(r[0]).trim()) === week);
  if (done.length) {
    console.log(name + " already exists (" + done[0][1] + "); nothing was created.");
    return done[0][1];
  }
  const folder = reportsFolder_(ss);
  const projects = readProjects_(ss, today).projects;
  const active = projects.filter(p => p.health !== "On hold");
  const overdue = [], soon = [];
  active.forEach(p => {
    p.stats.overdue.forEach(m => overdue.push(p.name + ": " + m.name + " (due " + dayKey_(m.due) + ", " + m.owner + ")"));
    p.stats.soon.forEach(m => soon.push(p.name + ": " + m.name + " (due " + dayKey_(m.due) + ", " + m.owner + ")"));
  });
  const doc = DocumentApp.create(name);
  const body = doc.getBody();
  body.appendParagraph(name).setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph(summaryLine_(projects));
  body.appendTable([["Project", "Owner", "Health", "Done", "Next milestone"]].concat(projects.map(p => [p.name, p.owner, p.health, p.stats.percent + "%", p.stats.next ? p.stats.next.name + " (" + dayKey_(p.stats.next.due) + ")" : "—"])));
  section_(body, "Overdue milestones", overdue);
  section_(body, "Due in the next " + PM.horizonDays + " days", soon);
  doc.saveAndClose();
  DriveApp.getFileById(doc.getId()).moveTo(folder);
  log.appendRow([week, doc.getId(), new Date()]);
  console.log("Created " + name + ": " + projects.length + " project(s), " + overdue.length + " overdue milestone(s), " + soon.length + " due in the next " + PM.horizonDays + " days. Nothing was shared or sent.");
  return doc.getId();
}

function summaryLine_(projects) {
  const c = countHealth_(projects);
  return projects.length + " project(s): " + c["On track"] + " on track, " + c["At risk"] + " at risk, " + c.Overdue + " overdue, " + c.Complete + " complete, " + c["On hold"] + " on hold, " + c.check + " to check.";
}

function section_(body, title, items) {
  body.appendParagraph(title).setHeading(DocumentApp.ParagraphHeading.HEADING2);
  if (!items.length) body.appendParagraph("None.");
  items.forEach(t => body.appendListItem(t));
}

/** The Reports folder, checked before anything is created. */
function reportsFolder_(ss) {
  const s = {};
  ss.getSheetByName(PM.settingsSheet).getDataRange().getValues().slice(1).forEach(r => { s[String(r[0]).trim()] = String(r[1]).trim(); });
  try {
    return DriveApp.getFolderById(s["Reports Folder ID"]);
  } catch (e) {
    throw new Error("Reports folder not found: check Reports Folder ID on the Settings sheet. Nothing was created.");
  }
}

/** Trigger: health then the weekly report, never two runs at once. */
function weeklyRun() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    console.log("Another run is still working; this run was skipped.");
    return false;
  }
  try {
    updateHealth();
    weeklyReport();
    return true;
  } finally {
    lock.releaseLock();
  }
}

/** Menu: one weekly trigger for weeklyRun, never two. */
function installWeeklyTrigger() {
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "weeklyRun")) {
    console.log("A weekly trigger already exists.");
    return 0;
  }
  ScriptApp.newTrigger("weeklyRun").timeBased().onWeekDay(ScriptApp.WeekDay[PM.reportDay]).atHour(PM.reportHour).create();
  console.log("Installed a trigger: weeklyRun every " + PM.reportDay + " at about " + PM.reportHour + ":00.");
  return 1;
}

function addDays_(d, days) {
  const out = new Date(d.getTime());
  out.setDate(out.getDate() + days);
  return out;
}

/** The Monday of the date's week as yyyy-MM-dd. */
function mondayKey_(d) {
  return dayKey_(addDays_(d, -((d.getDay() + 6) % 7)));
}

/** A date as yyyy-MM-dd in the script's time zone, so dates compare as text. */
function dayKey_(d) {
  return d instanceof Date ? Utilities.formatDate(d, Session.getScriptTimeZone(), "yyyy-MM-dd") : "";
}
