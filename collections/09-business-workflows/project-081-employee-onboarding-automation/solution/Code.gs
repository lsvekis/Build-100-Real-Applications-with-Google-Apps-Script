/**
 * Project 81 — Employee Onboarding Automation System.
 *
 * Turns approved rows in the Employees sheet into a personal Drive folder,
 * a welcome document copied from a template, onboarding tasks in Google
 * Tasks and a welcome email draft. Each step writes its result to its own
 * column before the next one starts, so a run that stops halfway is resumed
 * by the next run and nothing is created twice. Nothing is sent: the welcome
 * email is a draft for a person to read and send.
 */
const ONBOARD = {
  settingsSheet: "Settings",
  employeeSheet: "Employees",
  checklistSheet: "Checklist",
  auditSheet: "Audit Log",
  required: ["Company", "HR Contact", "Parent Folder ID", "Welcome Template ID", "Task List ID"],
};
// Employees columns (0-based).
const EC = { id: 0, name: 1, email: 2, role: 3, manager: 4, start: 5, approved: 6, status: 7, folderId: 8, docId: 9, tasks: 10, draftId: 11 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Adds the Onboarding menu when the spreadsheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Onboarding")
    .addItem("Check new hires", "checkEmployees")
    .addItem("Onboard approved employees", "onboardApproved")
    .addToUi();
}

/** Menu: checks every row that is not complete and writes its status. Creates nothing. */
function checkEmployees() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONBOARD.employeeSheet);
  const rows = sh.getDataRange().getValues();
  const n = { ready: 0, waiting: 0, fix: 0 };
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!String(r[EC.id]).trim() || r[EC.status] === "Complete") continue;
    const problem = checkEmployee_(r);
    const status = problem ? "Fix: " + problem : r[EC.approved] === true ? "Ready to onboard" : "Waiting for approval";
    if (problem) n.fix++; else if (r[EC.approved] === true) n.ready++; else n.waiting++;
    if (String(r[EC.status]).indexOf("Stopped") !== 0) sh.getRange(i + 1, EC.status + 1).setValue(status);
  }
  const text = "Checked: " + n.ready + " ready, " + n.waiting + " waiting for approval, " + n.fix + " to fix. Nothing was created.";
  console.log(text);
  return n;
}

/** Menu: onboards every approved, valid employee that is not complete yet. */
function onboardApproved() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings_(ss);
  const checklist = readChecklist_(ss);
  const sh = ss.getSheetByName(ONBOARD.employeeSheet);
  const rows = sh.getDataRange().getValues();
  const n = { complete: 0, stopped: 0, waiting: 0, fix: 0 };
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!String(r[EC.id]).trim() || r[EC.status] === "Complete") continue;
    if (r[EC.approved] !== true) {
      sh.getRange(i + 1, EC.status + 1).setValue("Waiting for approval");
      n.waiting++;
      continue;
    }
    const problem = checkEmployee_(r);
    if (problem) {
      sh.getRange(i + 1, EC.status + 1).setValue("Fix: " + problem);
      n.fix++;
      continue;
    }
    if (onboardOne_(ss, sh, i + 1, r, settings, checklist)) n.complete++; else n.stopped++;
  }
  const text = "Onboarded " + n.complete + " employee(s); " + n.stopped + " stopped, " + n.waiting + " waiting for approval, " + n.fix + " to fix. Welcome emails are drafts; nothing was sent.";
  console.log(text);
  return n;
}

/** The problem with one employee row, or "" when it can be onboarded. */
function checkEmployee_(r) {
  if (!String(r[EC.name]).trim()) return "missing name";
  if (!EMAIL.test(String(r[EC.email]).trim())) return "invalid email";
  if (!String(r[EC.role]).trim()) return "missing role";
  if (!(r[EC.start] instanceof Date) || isNaN(r[EC.start].getTime())) return "start date is not a date";
  return "";
}

/** Runs the four steps for one row. Each finished step is written before the next starts. */
function onboardOne_(ss, sh, row, r, settings, checklist) {
  const id = String(r[EC.id]).trim();
  let step = "folder";
  try {
    let folderId = String(r[EC.folderId]).trim();
    if (!folderId) {
      const folder = DriveApp.getFolderById(settings["Parent Folder ID"]).createFolder(id + " " + r[EC.name]);
      folderId = folder.getId();
      sh.getRange(row, EC.folderId + 1).setValue(folderId);
      audit_(ss, id, "Folder created", folder.getName());
    }
    step = "welcome document";
    let docId = String(r[EC.docId]).trim();
    if (!docId) {
      const copy = DriveApp.getFileById(settings["Welcome Template ID"]).makeCopy("Welcome pack - " + r[EC.name], DriveApp.getFolderById(folderId));
      fillWelcome_(DocumentApp.openById(copy.getId()), r, settings);
      docId = copy.getId();
      sh.getRange(row, EC.docId + 1).setValue(docId);
      audit_(ss, id, "Document created", copy.getName());
    }
    step = "tasks";
    if (!String(r[EC.tasks]).trim()) {
      const added = addTasks_(settings["Task List ID"], id, r, checklist);
      sh.getRange(row, EC.tasks + 1).setValue(checklist.length + " tasks");
      audit_(ss, id, "Tasks added", added + " new of " + checklist.length);
    }
    step = "welcome email draft";
    if (!String(r[EC.draftId]).trim()) {
      const url = DriveApp.getFileById(docId).getUrl();
      const draft = GmailApp.createDraft(String(r[EC.email]).trim(), "Welcome to " + settings.Company + ", " + firstName_(r[EC.name]) + "!", welcomeBody_(r, settings, url));
      sh.getRange(row, EC.draftId + 1).setValue(draft.getId());
      audit_(ss, id, "Draft created", "to " + String(r[EC.email]).trim() + " (not sent)");
    }
    sh.getRange(row, EC.status + 1).setValue("Complete");
    audit_(ss, id, "Complete", "");
    return true;
  } catch (e) {
    sh.getRange(row, EC.status + 1).setValue("Stopped at " + step + ": " + e.message + ". Fix it and run again; finished steps are kept.");
    audit_(ss, id, "Stopped", step + ": " + e.message);
    return false;
  }
}

/** Adds the checklist tasks that this employee does not have yet. Returns how many were added. */
function addTasks_(listId, id, r, checklist) {
  const existing = (Tasks.Tasks.list(listId, { showCompleted: true, showHidden: true, maxResults: 100 }).items || []).map(t => t.notes || "");
  let added = 0;
  checklist.forEach(c => {
    const key = "Onboarding " + id + ": " + c.task;
    if (existing.indexOf(key) >= 0) return;
    Tasks.Tasks.insert({ title: c.task + " (" + r[EC.name] + ")", notes: key, due: dueDate_(r[EC.start], c.days) }, listId);
    added++;
  });
  return added;
}

/** The start date moved by days, as the date-only RFC 3339 text the Tasks API expects. */
function dueDate_(start, days) {
  const d = new Date(start.getTime());
  d.setDate(d.getDate() + days);
  return Utilities.formatDate(d, Session.getScriptTimeZone(), "yyyy-MM-dd") + "T00:00:00.000Z";
}

/** Replaces the {{placeholders}} in the copied welcome document. */
function fillWelcome_(doc, r, settings) {
  const fields = {
    "Name": r[EC.name], "Role": r[EC.role], "Manager": r[EC.manager] || "your manager",
    "Start Date": longDate_(r[EC.start]), "Company": settings.Company, "HR Contact": settings["HR Contact"],
  };
  const body = doc.getBody();
  Object.keys(fields).forEach(k => body.replaceText("\\{\\{" + k + "\\}\\}", String(fields[k])));
  doc.saveAndClose();
}

/** The welcome email text. */
function welcomeBody_(r, settings, docUrl) {
  return "Hi " + firstName_(r[EC.name]) + ",\n\n" +
    "Welcome to " + settings.Company + "! Your first day is " + longDate_(r[EC.start]) + ". " +
    "You will join as " + r[EC.role] + (r[EC.manager] ? " and work with " + r[EC.manager] : "") + ".\n\n" +
    "Your welcome pack: " + docUrl + "\n\n" +
    "If you have any questions before you start, just reply to this email.\n\n" + settings["HR Contact"];
}

function firstName_(name) {
  return String(name).trim().split(/\s+/)[0];
}

function longDate_(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), "EEEE d MMMM yyyy");
}

/** Settings as an object; stops with a clear message when one is missing. */
function readSettings_(ss) {
  const sh = ss.getSheetByName(ONBOARD.settingsSheet);
  if (!sh) throw new Error("Missing sheet: " + ONBOARD.settingsSheet + ". Run setupOnboarding first.");
  const out = {};
  sh.getDataRange().getValues().slice(1).forEach(r => { out[String(r[0]).trim()] = String(r[1]).trim(); });
  ONBOARD.required.forEach(k => { if (!out[k]) throw new Error("Missing setting: " + k + ". Fill it in on the Settings sheet."); });
  return out;
}

/** Checklist rows as { task, days }. */
function readChecklist_(ss) {
  return ss.getSheetByName(ONBOARD.checklistSheet).getDataRange().getValues().slice(1)
    .filter(r => String(r[0]).trim())
    .map(r => ({ task: String(r[0]).trim(), days: Number(r[1]) || 0 }));
}

/** Appends one line to the Audit Log. */
function audit_(ss, id, event, detail) {
  ss.getSheetByName(ONBOARD.auditSheet).appendRow([new Date(), id, event, detail]);
}
