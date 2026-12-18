/**
 * Project 84 — Customer Relationship Management System.
 *
 * A small CRM in Google Sheets. Emails with each contact are found in Gmail
 * and logged once in Interactions (by message ID), so Last Contact stays
 * current. Open contacts get a follow-up date and, when it is near, one
 * follow-up task in Google Tasks; when that task is completed the next
 * follow-up is scheduled. A pipeline summary counts contacts by stage.
 * Gmail is only read: nothing is sent, labelled or deleted.
 */
const CRM = {
  contactSheet: "Contacts",
  interactionSheet: "Interactions",
  pipelineSheet: "Pipeline",
  settingsSheet: "Settings",
  stages: ["Lead", "Qualified", "Proposal", "Won", "Lost"],
  open: ["Lead", "Qualified", "Proposal"],
  searchDays: 30,
  horizonDays: 7,
};
// Contacts columns (0-based).
const CC = { id: 0, name: 1, company: 2, email: 3, stage: 4, owner: 5, last: 6, next: 7, taskId: 8, followUp: 9 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Adds the CRM menu when the spreadsheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("CRM")
    .addItem("Log emails", "logEmails")
    .addItem("Schedule follow-ups", "scheduleFollowUps")
    .addItem("Pipeline summary", "pipelineSummary")
    .addToUi();
}

/** Menu: logs new emails with each contact (once per message) and updates Last Contact. */
function logEmails() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const log = ss.getSheetByName(CRM.interactionSheet);
  const known = {};
  log.getDataRange().getValues().slice(1).forEach(r => { known[r[0]] = true; });
  const sh = ss.getSheetByName(CRM.contactSheet);
  const rows = sh.getDataRange().getValues();
  let added = 0, contacts = 0;
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const email = String(r[CC.email]).trim().toLowerCase();
    if (!String(r[CC.id]).trim() || r[CC.stage] === "Lost" || !EMAIL.test(email)) continue;
    const found = messagesWith_(email).filter(m => !known[m.id]);
    if (!found.length) continue;
    found.sort((a, b) => a.date - b.date).forEach(m => {
      log.appendRow([m.id, m.date, r[CC.id], m.direction, m.subject]);
      known[m.id] = true;
    });
    const latest = found[found.length - 1].date;
    if (!(r[CC.last] instanceof Date) || latest > r[CC.last]) sh.getRange(i + 1, CC.last + 1).setValue(latest);
    added += found.length;
    contacts++;
  }
  const text = "Logged " + added + " new email(s) for " + contacts + " contact(s). Gmail was only read.";
  console.log(text);
  return added;
}

/** Messages from or to one address in the last searchDays: { id, date, direction, subject }. */
function messagesWith_(email) {
  const out = [];
  GmailApp.search("{from:" + email + " to:" + email + "} newer_than:" + CRM.searchDays + "d").forEach(t => {
    t.getMessages().forEach(m => {
      const from = m.getFrom().toLowerCase();
      const to = m.getTo().toLowerCase();
      if (from.indexOf(email) < 0 && to.indexOf(email) < 0) return;
      out.push({ id: m.getId(), date: m.getDate(), direction: from.indexOf(email) >= 0 ? "In" : "Out", subject: m.getSubject() });
    });
  });
  return out;
}

/** Menu: sets missing follow-up dates, creates one task per near follow-up and reschedules completed ones. */
function scheduleFollowUps() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings_(ss);
  const sh = ss.getSheetByName(CRM.contactSheet);
  const rows = sh.getDataRange().getValues();
  const today = new Date();
  const horizon = dayKey_(addDays_(today, CRM.horizonDays));
  const n = { created: 0, rescheduled: 0, dated: 0, errors: 0 };
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!String(r[CC.id]).trim()) continue;
    try {
      const out = followUp_(r, settings, today, horizon, n);
      sh.getRange(i + 1, CC.next + 1, 1, 3).setValues([[out.next, out.taskId, out.status]]);
    } catch (e) {
      sh.getRange(i + 1, CC.followUp + 1).setValue("Error: " + e.message);
      n.errors++;
    }
  }
  const text = "Follow-ups: " + n.created + " task(s) created, " + n.rescheduled + " completed and rescheduled, " + n.dated + " date(s) set, " + n.errors + " error(s). Nothing was sent.";
  console.log(text);
  return n;
}

/** The follow-up state of one contact: { next, taskId, status }. Creates or reads tasks as needed. */
function followUp_(r, settings, today, horizon, n) {
  let next = r[CC.next], taskId = String(r[CC.taskId]).trim();
  if (CRM.open.indexOf(r[CC.stage]) < 0) return { next: next, taskId: taskId, status: "Closed (" + r[CC.stage] + ")" };
  if (taskId) {
    const task = Tasks.Tasks.get(settings.taskListId, taskId);
    if (task.status !== "completed") return { next: next, taskId: taskId, status: "Task due " + dayKey_(next) };
    next = addDays_(new Date(task.completed), settings.followUpDays);
    taskId = "";
    n.rescheduled++;
  }
  if (!(next instanceof Date)) {
    next = addDays_(r[CC.last] instanceof Date ? r[CC.last] : today, settings.followUpDays);
    n.dated++;
  }
  if (dayKey_(next) > horizon) return { next: next, taskId: "", status: "Scheduled " + dayKey_(next) };
  const task = Tasks.Tasks.insert({ title: "Follow up: " + r[CC.name] + " (" + r[CC.company] + ")", notes: "CRM " + r[CC.id] + " · owner " + r[CC.owner], due: dayKey_(next) + "T00:00:00.000Z" }, settings.taskListId);
  n.created++;
  return { next: next, taskId: task.id, status: "Task due " + dayKey_(next) };
}

/** Menu: contacts per stage and follow-ups due, in the Pipeline sheet. */
function pipelineSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ss.getSheetByName(CRM.contactSheet).getDataRange().getValues().slice(1).filter(r => String(r[CC.id]).trim());
  const today = dayKey_(new Date());
  const table = [["Stage", "Contacts", "Follow-ups due"]].concat(CRM.stages.map(s => {
    const inStage = rows.filter(r => r[CC.stage] === s);
    const due = CRM.open.indexOf(s) >= 0 ? inStage.filter(r => r[CC.next] instanceof Date && dayKey_(r[CC.next]) <= today).length : 0;
    return [s, inStage.length, due];
  }));
  let sh = ss.getSheetByName(CRM.pipelineSheet);
  if (!sh) sh = ss.insertSheet(CRM.pipelineSheet);
  sh.clearContents();
  sh.getRange(1, 1, table.length, 3).setValues(table);
  const due = table.slice(1).reduce((s, r) => s + r[2], 0);
  const text = "Pipeline: " + table.slice(1).map(r => r[0] + " " + r[1]).join(" · ") + "; " + due + " follow-up(s) due today or overdue.";
  console.log(text);
  return table;
}

function addDays_(d, days) {
  const out = new Date(d.getTime());
  out.setDate(out.getDate() + days);
  return out;
}

/** A date as yyyy-MM-dd in the script's time zone, so dates compare as text. */
function dayKey_(d) {
  return d instanceof Date ? Utilities.formatDate(d, Session.getScriptTimeZone(), "yyyy-MM-dd") : "";
}

/** Settings: taskListId and followUpDays. */
function readSettings_(ss) {
  const s = {};
  ss.getSheetByName(CRM.settingsSheet).getDataRange().getValues().slice(1).forEach(r => { s[String(r[0]).trim()] = r[1]; });
  if (!String(s["Task List ID"] || "").trim()) throw new Error("Missing setting: Task List ID.");
  return { taskListId: String(s["Task List ID"]).trim(), followUpDays: Number(s["Follow-up days"]) || 7 };
}
