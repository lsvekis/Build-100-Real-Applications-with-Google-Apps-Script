/**
 * Project 84 — Customer Relationship Management System (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // Step 2: search Gmail for {from:<email> to:<email>} newer_than:<searchDays>d and return one { id, date, direction (In when the contact sent it, otherwise Out), subject } per message that involves the address.
  return [];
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
  // Step 3: closed stages → "Closed (<stage>)"; an open task → keep it; a completed task → next = completed + followUpDays; no date → last contact (or today) + followUpDays; within the horizon → create one task; otherwise "Scheduled <date>".
  return { next: r[CC.next], taskId: String(r[CC.taskId]).trim(), status: "Not scheduled yet" };
}

/** Menu: contacts per stage and follow-ups due, in the Pipeline sheet. */
function pipelineSummary() {
  // Step 4: write Stage | Contacts | Follow-ups due (open stages, next follow-up today or earlier) to the Pipeline sheet and log the counts.
  console.log("The pipeline summary is not built yet.");
  return [];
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
