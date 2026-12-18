/**
 * Project 39 — Event Communication Management Application (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const EVENT_CONFIG = {
  eventSheet: "Event",
  sheet: "Participants",
  templatesSheet: "Event Templates",
  previewSheet: "Event Preview",
  headers: ["Name", "Email", "Status", "Invitation Draft", "Confirmation Draft", "Reminder Draft", "Notes"],
  types: ["Invitation", "Confirmation", "Reminder"],
  placeholders: ["First Name", "Name", "Event", "Date", "Time", "Location", "RSVP By", "Organizer", "When"],
  dateFormat: "EEEE d MMMM",
  column: { Invitation: 3, Confirmation: 4, Reminder: 5 }
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Event")
    .addItem("Preview messages", "previewEventDrafts")
    .addItem("Prepare drafts", "prepareEventDrafts")
    .addToUi();
}

/** Writes who gets which message to Event Preview. Creates no drafts. */
function previewEventDrafts() {
  const ctx = context_();
  const rows = ctx.rows.filter(r => r.some(v => v !== "")).map(r => {
    const d = decide(r, ctx.event, ctx.daysLeft, ctx.rsvpOpen);
    const subject = d.type ? fillTemplate(ctx.templates[d.type].subject, eventValues(ctx, r)) : "";
    return [r[0], r[1], d.type || "—", subject, d.reason];
  });
  let sheet = ctx.ss.getSheetByName(EVENT_CONFIG.previewSheet);
  if (!sheet) sheet = ctx.ss.insertSheet(EVENT_CONFIG.previewSheet);
  sheet.clearContents();
  const out = [["Name", "Email", "Next Message", "Subject", "Reason"]].concat(rows);
  sheet.getRange(1, 1, out.length, 5).setValues(out);
  console.log(summary_(rows.map(r => r[2]), rows.map(r => r[4])) + " would be prepared. Nothing was created.");
  return rows.length;
}

/** Creates the due drafts and writes their IDs into the participant rows. */
function prepareEventDrafts() {
  // Step 4: create the due drafts and write their IDs into the rows. Never send.
}

/** Which message is due for one participant, and why. */
function decide(r, event, daysLeft, rsvpOpen) {
  // Step 2: which message is due (Invitation, Confirmation, Reminder or none), and why.
  return { type: "", reason: "Not written yet" };
}

/** Replaces {{Name}} placeholders with values. */
function fillTemplate(text, values) {
  // Step 3: replace each {{Name}} with its value; leave unknown placeholders as they are.
  return String(text);
}/g, (m, key) => values[key.trim()] !== undefined ? values[key.trim()] : m);
}

/** "today", "tomorrow" or "in N days". */
function whenText(days) {
  // Step 3: "today", "tomorrow" or "in N days".
  return "";
}

/** Calendar days from a to b in the time zone (b later gives a positive number). */
function daysBetween(a, b, tz) {
  const d = x => { const p = Utilities.formatDate(x, tz, "yyyy-M-d").split("-").map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };
  return Math.round((d(b) - d(a)) / 86400000);
}

function validEmail(s) {
  return /^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(String(s).trim());
}

/** The placeholder values for one participant. */
function eventValues(ctx, r) {
  const e = ctx.event, tz = ctx.tz;
  return {
    "First Name": String(r[0]).trim().split(/\s+/)[0],
    "Name": String(r[0]).trim(),
    "Event": e.name,
    "Date": Utilities.formatDate(e.date, tz, EVENT_CONFIG.dateFormat),
    "Time": e.time,
    "Location": e.location,
    "RSVP By": Utilities.formatDate(e.rsvpBy, tz, EVENT_CONFIG.dateFormat),
    "Organizer": e.organizer,
    "When": whenText(ctx.daysLeft)
  };
}

/** Reads and checks everything both functions need. */
function context_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const event = readEvent(table_(ss, EVENT_CONFIG.eventSheet));
  const templates = readTemplates(table_(ss, EVENT_CONFIG.templatesSheet));
  const sheet = ss.getSheetByName(EVENT_CONFIG.sheet);
  if (!sheet) throw new Error("Missing sheet: " + EVENT_CONFIG.sheet);
  const values = sheet.getDataRange().getValues();
  if (values[0].join("|") !== EVENT_CONFIG.headers.join("|")) throw new Error(EVENT_CONFIG.sheet + " headers must be: " + EVENT_CONFIG.headers.join(", "));
  const today = new Date();
  const daysLeft = daysBetween(today, event.date, tz);
  if (daysLeft < 0) throw new Error("The event on " + Utilities.formatDate(event.date, tz, "yyyy-MM-dd") + " has passed. Update Date in the Event sheet first.");
  return { ss, tz, event, templates, sheet, rows: values.slice(1), daysLeft, rsvpOpen: daysBetween(today, event.rsvpBy, tz) >= 0 };
}

/** "Invitation 2, …" style summary used by both logs. */
function summary_(types, reasons) {
  const n = t => types.filter(x => x === t).length;
  const total = types.filter(t => t !== "—").length;
  const invalid = reasons.filter(r => r === "Invalid email").length;
  return total + " draft(s): " + n("Invitation") + " invitation, " + n("Confirmation") + " confirmation, " + n("Reminder") + " reminder" + (invalid ? " · " + invalid + " skipped (invalid email)" : "");
}

function readEvent(values) {
  const map = {};
  values.forEach(r => { map[String(r[0]).trim()] = r[1]; });
  ["Event Name", "Date", "Time", "Location", "Organizer", "RSVP By"].forEach(k => {
    if (map[k] === undefined || map[k] === "") throw new Error("Event: " + k + " is empty.");
  });
  if (!(map["Date"] instanceof Date) || !(map["RSVP By"] instanceof Date)) throw new Error("Event: Date and RSVP By must be dates.");
  const reminderDays = map["Reminder Days"] === undefined || map["Reminder Days"] === "" ? 2 : Number(map["Reminder Days"]);
  if (!(reminderDays >= 0)) throw new Error("Event: Reminder Days must be 0 or more.");
  return { name: String(map["Event Name"]), date: map["Date"], time: String(map["Time"]), location: String(map["Location"]), organizer: String(map["Organizer"]), rsvpBy: map["RSVP By"], reminderDays };
}

function readTemplates(values) {
  const out = {};
  values.forEach(r => {
    const type = String(r[0]).trim();
    const t = { subject: String(r[1]), body: String(r[2]) };
    (t.subject + t.body).replace(/\{\{([^}]+)\}\}/g, (m, key) => {
      if (EVENT_CONFIG.placeholders.indexOf(key.trim()) < 0) throw new Error(EVENT_CONFIG.templatesSheet + ": " + type + " uses {{" + key + "}}, which is not a known placeholder. Use one of: " + EVENT_CONFIG.placeholders.join(", ") + ".");
      return m;
    });
    out[type] = t;
  });
  EVENT_CONFIG.types.forEach(type => { if (!out[type]) throw new Error(EVENT_CONFIG.templatesSheet + ": add a row for " + type + "."); });
  return out;
}

/** The rows of a settings-style sheet without its header. */
function table_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Missing sheet: " + name);
  return sheet.getDataRange().getValues().slice(1).filter(r => r.some(v => v !== ""));
}
