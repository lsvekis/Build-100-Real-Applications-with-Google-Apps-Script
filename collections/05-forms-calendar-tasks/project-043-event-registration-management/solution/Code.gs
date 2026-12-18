/**
 * Project 43 — Event Registration Management System
 * Reads registrations from a Google Form, gives seats per session in the order
 * people registered, keeps a waiting list, and closes the form when every seat
 * and waiting-list place is taken. Cancelled is typed by you and always kept;
 * the next person on the waiting list then moves up. Confirmation and
 * waiting-list emails are prepared as Gmail drafts, once each. Nothing is sent.
 */
const REG_CONFIG = {
  settingsSheet: "Registration Settings",
  sessionsSheet: "Sessions",
  participantsSheet: "Participants",
  headers: ["Response ID", "Registered At", "Name", "Email", "Session", "Dietary Needs", "Status", "Waitlist #", "Confirmation Draft", "Waitlist Draft"],
  questions: { name: "Full name", email: "Email", session: "Session", dietary: "Dietary needs" },
  dateFormat: "EEEE d MMMM",
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Registration")
    .addItem("Update registrations", "syncRegistrations")
    .addItem("Prepare confirmation drafts", "prepareRegistrationDrafts")
    .addToUi();
}

/** Adds new form responses, gives seats and waiting-list places, and closes the form when everything is taken. */
function syncRegistrations() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, REG_CONFIG.settingsSheet).getDataRange().getValues());
  const sessions = readSessions(sheet_(ss, REG_CONFIG.sessionsSheet).getDataRange().getValues());
  const form = FormApp.openById(settings.formId);
  const sh = participantsSheet_(ss);
  const rows = sh.getDataRange().getValues().slice(1);
  const known = new Set(rows.map(r => String(r[0])));
  let added = 0;
  form.getResponses().forEach(resp => {
    if (known.has(resp.getId())) return;
    const a = answers(resp);
    rows.push([resp.getId(), resp.getTimestamp(), a.name, a.email, a.session, a.dietary, "", "", "", ""]);
    added++;
  });
  rows.sort((x, y) => x[1] - y[1]);
  const placed = allocate(rows.map(r => ({ name: r[2], email: r[3], session: r[4], status: r[6] })), sessions);
  placed.forEach((p, i) => { rows[i][6] = p.status; rows[i][7] = p.position || ""; });
  if (rows.length) sh.getRange(2, 1, rows.length, REG_CONFIG.headers.length).setValues(rows);
  const full = sessions.every(s => count(placed, s.name, "Confirmed") >= s.capacity && count(placed, s.name, "Waitlisted") >= s.waitlist);
  let closing = "Registration stays open.";
  if (full && settings.closeWhenFull && form.isAcceptingResponses()) { form.setAcceptingResponses(false); closing = "Every place is taken: the form is now closed."; }
  else if (!form.isAcceptingResponses()) closing = "The form is closed.";
  else if (full) closing = "Every place is taken, but Close When Full is No, so registration stays open.";
  console.log(added + " new registration(s). " + sessions.map(s => s.name + ": " + count(placed, s.name, "Confirmed") + " of " + s.capacity + " seats, " + count(placed, s.name, "Waitlisted") + " waitlisted").join(". ") + ". " + closing);
  return added;
}

/** Prepares a confirmation or waiting-list draft for each row that needs one. Never sends. */
function prepareRegistrationDrafts() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, REG_CONFIG.settingsSheet).getDataRange().getValues());
  const sh = sheet_(ss, REG_CONFIG.participantsSheet);
  const values = sh.getDataRange().getValues();
  let confirmations = 0, waitlist = 0;
  values.slice(1).forEach((r, i) => {
    const msg = draftFor(r, settings);
    if (!msg) return;
    const draft = GmailApp.createDraft(r[3], msg.subject, msg.body);
    const col = msg.type === "confirmation" ? 9 : 10;
    sh.getRange(i + 2, col).setValue("Draft " + draft.getId());
    if (msg.type === "confirmation") confirmations++; else waitlist++;
  });
  console.log("Prepared " + (confirmations + waitlist) + " draft(s): " + confirmations + " confirmation, " + waitlist + " waiting list. Nothing was sent.");
  return confirmations + waitlist;
}

/**
 * Gives each registration a status, in the order of the rows (oldest first).
 * Cancelled stays Cancelled and frees its seat. Returns [{ session, status, position }].
 */
function allocate(regs, sessions) {
  const seats = {}, waits = {}, seen = {};
  sessions.forEach(s => { seats[s.name] = 0; waits[s.name] = 0; });
  const place = r => {
    if (String(r.status).trim().toLowerCase() === "cancelled") return { status: "Cancelled" };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(r.email).trim())) return { status: "Invalid email" };
    const s = sessions.find(x => x.name === r.session);
    if (!s) return { status: "Unknown session" };
    const key = String(r.email).trim().toLowerCase() + "|" + s.name;
    if (seen[key]) return { status: "Duplicate" };
    seen[key] = true;
    if (seats[s.name] < s.capacity) { seats[s.name]++; return { status: "Confirmed" }; }
    if (waits[s.name] < s.waitlist) { waits[s.name]++; return { status: "Waitlisted", position: waits[s.name] }; }
    return { status: "Full" };
  };
  return regs.map(r => Object.assign({ session: String(r.session).trim() }, place(r)));
}

/** The draft a row needs now, or null. Confirmed rows get one confirmation; waitlisted rows one waiting-list message. */
function draftFor(r, settings) {
  const first = String(r[2]).trim().split(/\s+/)[0];
  const status = r[6], when = Utilities.formatDate(settings.eventDate, Session.getScriptTimeZone(), REG_CONFIG.dateFormat);
  if (status === "Confirmed" && !r[8]) {
    const diet = String(r[5]).trim() ? "\n\nDietary needs noted: " + String(r[5]).trim() : "";
    return { type: "confirmation", subject: "You're registered: " + settings.eventName + " (" + r[4] + ")",
      body: "Hi " + first + ",\n\nYour seat is confirmed for the " + r[4] + " of " + settings.eventName + " on " + when + "." + diet + "\n\nSee you there,\n" + settings.organizer };
  }
  if (status === "Waitlisted" && !r[9] && !r[8]) {
    return { type: "waitlist", subject: "Waiting list: " + settings.eventName + " (" + r[4] + ")",
      body: "Hi " + first + ",\n\nThe " + r[4] + " is full, so you are number " + r[7] + " on the waiting list. We'll write again if a seat opens up.\n\n" + settings.organizer };
  }
  return null;
}

/** Answers of one FormResponse, found by question title. */
function answers(resp) {
  const byTitle = {};
  resp.getItemResponses().forEach(ir => { byTitle[ir.getItem().getTitle()] = ir.getResponse(); });
  const q = REG_CONFIG.questions;
  return {
    name: String(byTitle[q.name] || "").trim().replace(/\s+/g, " "),
    email: String(byTitle[q.email] || resp.getRespondentEmail() || "").trim().toLowerCase(),
    session: String(byTitle[q.session] || "").trim(),
    dietary: String(byTitle[q.dietary] || "").trim(),
  };
}

function count(placed, session, status) {
  return placed.filter(p => p.status === status && p.session === session).length;
}

function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { if (String(r[0]).trim()) map[String(r[0]).trim()] = r[1]; });
  ["Event Name", "Event Date", "Form ID", "Organizer"].forEach(k => { if (!String(map[k] || "").trim()) throw new Error(REG_CONFIG.settingsSheet + ": " + k + " is empty."); });
  if (!(map["Event Date"] instanceof Date)) throw new Error(REG_CONFIG.settingsSheet + ": Event Date must be a date.");
  return { eventName: String(map["Event Name"]).trim(), eventDate: map["Event Date"], formId: String(map["Form ID"]).trim(), organizer: String(map["Organizer"]).trim(), closeWhenFull: /^(yes|y|true)$/i.test(String(map["Close When Full"]).trim()) };
}

function readSessions(values) {
  const list = values.slice(1).filter(r => String(r[0]).trim()).map(r => ({ name: String(r[0]).trim(), capacity: Number(r[1]), waitlist: Number(r[2] || 0) }));
  if (!list.length) throw new Error(REG_CONFIG.sessionsSheet + ": add at least one session.");
  list.forEach(s => { if (!(s.capacity >= 1) || !(s.waitlist >= 0)) throw new Error(REG_CONFIG.sessionsSheet + ": " + s.name + " needs a capacity of 1 or more and a waiting list of 0 or more."); });
  return list;
}

function participantsSheet_(ss) {
  let sh = ss.getSheetByName(REG_CONFIG.participantsSheet);
  if (!sh) sh = ss.insertSheet(REG_CONFIG.participantsSheet);
  if (sh.getLastRow() === 0) sh.appendRow(REG_CONFIG.headers);
  return sh;
}

function sheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupRegistration() first.");
  return sh;
}
