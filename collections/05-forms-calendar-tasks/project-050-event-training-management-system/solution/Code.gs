/**
 * Project 50 — Complete Event and Training Management System
 * One spreadsheet runs a training programme from sign-up to session day:
 * it imports sign-ups from a Google Form and gives seats, schedules approved
 * sessions in Google Calendar, builds a Drive folder and a Google Docs brief
 * for each session, prepares confirmation drafts in Gmail and writes every
 * step to an audit log. Nothing is sent, shared or deleted, and no
 * invitations go out.
 */
const SYS = {
  settingsSheet: "System Settings",
  sessionsSheet: "Sessions",
  registrationsSheet: "Registrations",
  auditSheet: "Audit Log",
  questions: { name: "Full name", email: "Email", session: "Session" },
  tagKey: "sessionId",
  cancelPrefix: "[Cancelled] ",
  briefPrefix: "Brief – ",
  dateFormat: "EEEE d MMMM",
};
// Columns of Sessions and Registrations (0-based).
const SC = { id: 0, title: 1, date: 2, start: 3, end: 4, location: 5, capacity: 6, status: 7, eventId: 8, folderUrl: 9, briefUrl: 10, notes: 11 };
const RC = { response: 0, at: 1, name: 2, email: 3, session: 4, status: 5, draft: 6 };

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Training")
    .addItem("Run everything", "runEventSystem")
    .addItem("1. Import sign-ups", "importRegistrations")
    .addItem("2. Schedule sessions", "scheduleSessions")
    .addItem("3. Build session packs", "buildSessionPacks")
    .addItem("4. Prepare confirmation drafts", "prepareConfirmations")
    .addToUi();
}

/** The whole workflow in order; the optional form-submit trigger runs this. */
function runEventSystem() {
  const results = {
    signUps: importRegistrations(),
    calendar: scheduleSessions(),
    packs: buildSessionPacks(),
    drafts: prepareConfirmations(),
  };
  audit_(SpreadsheetApp.getActiveSpreadsheet(), "Run", "All four steps finished.");
  return results;
}

/** Part 1 of 4: adds new form responses to Registrations, oldest first, each with a status. */
function importRegistrations() {
  const ctx = context_();
  const form = FormApp.openById(ctx.settings.formId);
  const known = new Set(ctx.regs.map(r => String(r[RC.response])));
  const fresh = form.getResponses().filter(resp => !known.has(resp.getId()))
    .sort((a, b) => a.getTimestamp() - b.getTimestamp());
  const added = [];
  fresh.forEach(resp => {
    const a = answers(resp);
    const status = seatFor(a, ctx.byId[a.sessionId], ctx.regs.concat(added));
    added.push([resp.getId(), resp.getTimestamp(), a.name, a.email, a.sessionId, status, ""]);
  });
  if (added.length) ctx.regSheet.getRange(ctx.regs.length + 2, 1, added.length, added[0].length).setValues(added);
  const counts = {};
  added.forEach(r => { counts[r[RC.status]] = (counts[r[RC.status]] || 0) + 1; });
  const order = ["Confirmed", "Full", "Duplicate", "Session not open", "Unknown session", "Invalid email"];
  const parts = order.filter(k => counts[k]).map(k => counts[k] + " " + k);
  const detail = added.length + " new sign-up(s)" + (parts.length ? ": " + parts.join(", ") : "") + ".";
  console.log(detail);
  audit_(ctx.ss, "Import", detail);
  return added.length;
}

/** The status of one new sign-up for session s, given the rows already registered. */
function seatFor(a, s, rows) {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a.email)) return "Invalid email";
  if (!s) return "Unknown session";
  if (s.problem || s.status !== "Approved") return "Session not open";
  const same = rows.filter(r => String(r[RC.session]) === s.id);
  const held = same.some(r => String(r[RC.email]).toLowerCase() === a.email && (r[RC.status] === "Confirmed" || r[RC.status] === "Full"));
  if (held) return "Duplicate";
  const taken = same.filter(r => r[RC.status] === "Confirmed").length;
  return taken < s.capacity ? "Confirmed" : "Full";
}

/** Answers of one FormResponse, found by question title. The session answer starts with its ID. */
function answers(resp) {
  const by = {};
  resp.getItemResponses().forEach(ir => { by[ir.getItem().getTitle()] = ir.getResponse(); });
  const q = SYS.questions;
  return {
    name: String(by[q.name] || "").trim().replace(/\s+/g, " "),
    email: String(by[q.email] || "").trim().toLowerCase(),
    sessionId: String(by[q.session] || "").trim().split(/\s+/)[0].toUpperCase(),
  };
}

/** Part 2 of 4: one calendar event per approved session: create, update or mark cancelled. Never deletes or invites. */
function scheduleSessions() {
  const ctx = context_();
  const cal = ctx.settings.calendarId ? CalendarApp.getCalendarById(ctx.settings.calendarId) : CalendarApp.getDefaultCalendar();
  if (!cal) throw new Error("Calendar not found: " + ctx.settings.calendarId + ". Check the Calendar ID in System Settings.");
  const n = { created: 0, updated: 0, cancelled: 0, unchanged: 0 };
  ctx.sessions.forEach(s => {
    ctx.sessionSheet.getRange(s.row, SC.notes + 1).setValue(s.problem || "");
    if (s.problem) return;
    const ev = s.eventId ? cal.getEventById(s.eventId) : null;
    const action = eventAction(s, ev);
    if (action === "create") {
      const created = cal.createEvent(s.title, s.start, s.end, { location: s.location, description: ctx.settings.programme + " · session " + s.id + ". Organizer: " + ctx.settings.organizer + "." });
      created.setTag(SYS.tagKey, s.id);
      ctx.sessionSheet.getRange(s.row, SC.eventId + 1).setValue(created.getId());
      n.created++;
    } else if (action === "update") {
      ev.setTitle(s.title);
      ev.setTime(s.start, s.end);
      ev.setLocation(s.location);
      n.updated++;
    } else if (action === "cancel") {
      ev.setTitle(SYS.cancelPrefix + ev.getTitle());
      n.cancelled++;
    } else if (ev) {
      n.unchanged++;
    }
  });
  const detail = "Calendar: " + n.created + " created, " + n.updated + " updated, " + n.cancelled + " marked cancelled, " + n.unchanged + " unchanged. No invitations were sent and nothing was deleted.";
  console.log(detail);
  audit_(ctx.ss, "Calendar", detail);
  return n;
}

/** What the event of one session needs: create, update, cancel or none. */
function eventAction(s, ev) {
  if (s.status === "Cancelled") return ev && ev.getTitle().indexOf(SYS.cancelPrefix) !== 0 ? "cancel" : "none";
  if (s.status !== "Approved") return "none";
  if (!ev) return "create";
  const same = ev.getTitle() === s.title && ev.getStartTime().getTime() === s.start.getTime() &&
    ev.getEndTime().getTime() === s.end.getTime() && ev.getLocation() === s.location;
  return same ? "none" : "update";
}

/** Part 3 of 4: a Drive folder and a Docs brief (copied from the template) for each approved session without one. */
function buildSessionPacks() {
  const ctx = context_();
  const root = DriveApp.getFolderById(ctx.settings.folderId);
  const template = DriveApp.getFileById(ctx.settings.templateId);
  const n = { briefs: 0, newFolders: 0, reused: 0, unchanged: 0 };
  ctx.sessions.forEach(s => {
    if (s.problem || s.status !== "Approved") return;
    if (s.briefUrl) { n.unchanged++; return; }
    const name = s.id + " " + s.title;
    const found = root.getFoldersByName(name);
    let folder;
    if (found.hasNext()) { folder = found.next(); n.reused++; }
    else { folder = root.createFolder(name); n.newFolders++; }
    const copy = template.makeCopy(SYS.briefPrefix + name, folder);
    fillBrief(DocumentApp.openById(copy.getId()), s, participants_(ctx, s), ctx.settings);
    ctx.sessionSheet.getRange(s.row, SC.folderUrl + 1, 1, 2).setValues([[folder.getUrl(), copy.getUrl()]]);
    n.briefs++;
  });
  const detail = "Session packs: " + n.briefs + " brief(s) created (" + n.newFolders + " new folder(s), " + n.reused + " reused), " + n.unchanged + " unchanged. Nothing was shared or deleted.";
  console.log(detail);
  audit_(ctx.ss, "Packs", detail);
  return n;
}

/** Fills the {{placeholders}} of a brief and lists the confirmed participants. */
function fillBrief(doc, s, people, settings) {
  const tz = Session.getScriptTimeZone();
  const fields = {
    "Programme": settings.programme,
    "Title": s.title,
    "Session ID": s.id,
    "When": Utilities.formatDate(s.start, tz, SYS.dateFormat + ", HH:mm") + "–" + Utilities.formatDate(s.end, tz, "HH:mm"),
    "Location": s.location,
    "Seats": people.length + " of " + s.capacity,
  };
  const body = doc.getBody();
  Object.keys(fields).forEach(key => body.replaceText("\\{\\{" + key + "\\}\\}", fields[key]));
  if (people.length) people.forEach(p => body.appendListItem(p.name + " (" + p.email + ")"));
  else body.appendParagraph("No confirmed participants yet.");
  doc.saveAndClose();
}

/** Part 4 of 4: a confirmation or "session full" draft for each registration that has none yet. Never sends. */
function prepareConfirmations() {
  const ctx = context_();
  let confirmed = 0, full = 0;
  ctx.regs.forEach((r, i) => {
    if (String(r[RC.draft]).trim()) return;
    const msg = messageFor(r, ctx.byId[String(r[RC.session])], ctx.settings);
    if (!msg) return;
    const draft = GmailApp.createDraft(String(r[RC.email]), msg.subject, msg.body);
    ctx.regSheet.getRange(i + 2, RC.draft + 1).setValue("Draft " + draft.getId());
    if (r[RC.status] === "Confirmed") confirmed++; else full++;
  });
  const detail = "Prepared " + (confirmed + full) + " draft(s): " + confirmed + " confirmation, " + full + " session full. Nothing was sent.";
  console.log(detail);
  audit_(ctx.ss, "Drafts", detail);
  return confirmed + full;
}

/** The draft a registration row needs, or null. Only for approved sessions. */
function messageFor(r, s, settings) {
  if (!s || s.problem || s.status !== "Approved") return null;
  const tz = Session.getScriptTimeZone();
  const first = String(r[RC.name]).trim().split(/\s+/)[0] || "there";
  const what = s.title + " (" + s.id + ")";
  const day = Utilities.formatDate(s.start, tz, SYS.dateFormat);
  const time = Utilities.formatDate(s.start, tz, "HH:mm") + "–" + Utilities.formatDate(s.end, tz, "HH:mm");
  if (r[RC.status] === "Confirmed") {
    return { subject: "Confirmed: " + what, body: "Hi " + first + ",\n\nYour place is confirmed for " + what + " on " + day + ", " + time + ", " + s.location + ".\n\nSee you there,\n" + settings.organizer };
  }
  if (r[RC.status] === "Full") {
    return { subject: "Session full: " + what, body: "Hi " + first + ",\n\n" + what + " on " + day + " is full, so we could not confirm your place. Reply to this message if another session suits you.\n\n" + settings.organizer };
  }
  return null;
}

/** Confirmed participants of one session, in sheet order. */
function participants_(ctx, s) {
  return ctx.regs.filter(r => String(r[RC.session]) === s.id && r[RC.status] === "Confirmed")
    .map(r => ({ name: String(r[RC.name]), email: String(r[RC.email]) }));
}

/** Appends one row to the Audit Log (created if missing). */
function audit_(ss, step, detail) {
  let sh = ss.getSheetByName(SYS.auditSheet);
  if (!sh) {
    sh = ss.insertSheet(SYS.auditSheet);
    sh.appendRow(["Time", "Step", "Detail"]);
  }
  sh.appendRow([new Date(), step, detail]);
}

function context_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, SYS.settingsSheet).getDataRange().getValues());
  const sessionSheet = sheet_(ss, SYS.sessionsSheet);
  const sessions = readSessions(sessionSheet.getDataRange().getValues());
  const byId = {};
  sessions.forEach(s => { if (s.id) byId[s.id] = s; });
  const regSheet = sheet_(ss, SYS.registrationsSheet);
  return { ss: ss, settings: settings, sessionSheet: sessionSheet, sessions: sessions, byId: byId, regSheet: regSheet, regs: regSheet.getDataRange().getValues().slice(1) };
}

/** Session rows as objects with start and end times, or a problem to write into Notes. */
function readSessions(values) {
  return values.slice(1).map((r, i) => {
    const st = String(r[SC.status]).trim().toLowerCase();
    const s = {
      row: i + 2, id: String(r[SC.id]).trim().toUpperCase(), title: String(r[SC.title]).trim(),
      location: String(r[SC.location]).trim(), capacity: Number(r[SC.capacity]),
      status: st.charAt(0).toUpperCase() + st.slice(1), eventId: String(r[SC.eventId]).trim(),
      folderUrl: String(r[SC.folderUrl]).trim(), briefUrl: String(r[SC.briefUrl]).trim(),
    };
    if (!s.id || !s.title) s.problem = "Error: Session ID and Title are required";
    else if (!(r[SC.date] instanceof Date)) s.problem = "Error: Date is not a date";
    else {
      s.start = timeOn_(r[SC.date], r[SC.start]);
      s.end = timeOn_(r[SC.date], r[SC.end]);
      if (!s.start || !s.end) s.problem = "Error: Start and End must look like 09:30";
      else if (s.end <= s.start) s.problem = "Error: End is not after Start";
      else if (!Number.isInteger(s.capacity) || s.capacity < 1) s.problem = "Error: Capacity must be a whole number of 1 or more";
    }
    return s;
  });
}

function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = String(r[1]).trim(); });
  const missing = ["Programme", "Organizer", "Form ID", "Training Folder ID", "Brief Template ID"].filter(k => !map[k]);
  if (missing.length) throw new Error("Missing in System Settings: " + missing.join(", ") + ".");
  return { programme: map["Programme"], organizer: map["Organizer"], formId: map["Form ID"], calendarId: map["Calendar ID"] || "", folderId: map["Training Folder ID"], templateId: map["Brief Template ID"] };
}

/** A Date on the given day at a time typed as 09:30 (or a time cell). */
function timeOn_(day, v) {
  let h, m;
  if (v instanceof Date) { h = v.getHours(); m = v.getMinutes(); }
  else {
    const t = /^(\d{1,2}):(\d{2})$/.exec(String(v).trim());
    if (!t) return null;
    h = Number(t[1]); m = Number(t[2]);
  }
  if (h > 23 || m > 59) return null;
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
}

function sheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupTrainingSystem() first.");
  return sh;
}
