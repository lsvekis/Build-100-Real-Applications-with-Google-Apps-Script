/**
 * Project 43 — Event Registration Management System (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // Step 4: create the drafts draftFor() returns and write their IDs into the row. Never send.
  console.log("prepareRegistrationDrafts is not written yet.");
}

/**
 * Gives each registration a status, in the order of the rows (oldest first).
 * Cancelled stays Cancelled and frees its seat. Returns [{ session, status, position }].
 */
function allocate(regs, sessions) {
  // Step 3: give each registration a status in row order: Cancelled stays, then invalid email, unknown session, duplicate, Confirmed up to capacity, Waitlisted with a position, or Full.
  return regs.map(r => ({ session: String(r.session).trim(), status: "" }));
}

/** The draft a row needs now, or null. Confirmed rows get one confirmation; waitlisted rows one waiting-list message. */
function draftFor(r, settings) {
  // Step 4: a confirmation for Confirmed rows without one, a waiting-list message for Waitlisted rows without one, otherwise null.
  return null;
}

/** Answers of one FormResponse, found by question title. */
function answers(resp) {
  // Step 2: read the answers by question title (REG_CONFIG.questions).
  return { name: "", email: "", session: "", dietary: "" };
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
