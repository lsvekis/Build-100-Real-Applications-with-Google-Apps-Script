/**
 * Project 46 — Google Calendar Event Management Tool (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const EVT_CONFIG = {
  settingsSheet: "Event Settings",
  requestsSheet: "Event Requests",
  tagKey: "sheetEventId",
  cancelPrefix: "[Cancelled] ",
};
// Columns of Event Requests (0-based).
const COL = { id: 0, title: 1, date: 2, start: 3, end: 4, location: 5, description: 6, guests: 7, approved: 8, status: 9, eventId: 10, synced: 11 };

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Events")
    .addItem("Preview changes", "previewEvents")
    .addItem("Apply approved rows", "applyApprovedEvents")
    .addToUi();
}

/** Checks every row and writes what would happen into Status. Calendar is not changed. */
function previewEvents() {
  const ctx = context_();
  const counts = {};
  ctx.rows.forEach((r, i) => {
    if (!String(r[COL.id]).trim()) return;
    const plan = planRow(r, ctx.cal);
    counts[plan.action] = (counts[plan.action] || 0) + 1;
    ctx.sh.getRange(i + 2, COL.status + 1).setValue(plan.message);
  });
  console.log("Preview: " + ["create", "update", "cancel", "conflict", "error", "none"].map(a => (counts[a] || 0) + " " + LABELS[a]).join(", ") + ". Nothing was changed in Calendar.");
  return counts;
}
const LABELS = { create: "to create", update: "to update", cancel: "to mark cancelled", conflict: "conflict(s)", error: "error(s)", none: "unchanged" };

/** Creates, updates or marks cancelled the approved rows. Never deletes and never sends invitations. */
function applyApprovedEvents() {
  // Step 4: for rows with Approved = Yes create or update the event (tag it with the Event ID; sendInvites false); for Approved = Cancelled rename it. Write Status, Calendar Event ID and Last Synced.
  console.log("applyApprovedEvents is not written yet.");
}

/** What one row needs: create, update, cancel, nothing, a conflict or an error. Reads Calendar only. */
function planRow(r, cal) {
  const id = String(r[COL.id]).trim();
  const approval = String(r[COL.approved]).trim().toLowerCase();
  const calId = String(r[COL.eventId]).trim();
  const existing = calId ? cal.getEventById(calId) : null;
  if (calId && !existing) return { action: "error", message: "Missing in calendar: clear Calendar Event ID to create it again" };
  if (approval === "cancelled") {
    if (!existing) return { action: "none", message: "Nothing to cancel" };
    if (existing.getTitle().indexOf(EVT_CONFIG.cancelPrefix) === 0) return { action: "none", message: "Unchanged" };
    return { action: "cancel", message: "Ready to mark cancelled", event: existing };
  }
  const spec = toSpec(r);
  if (spec.error) return { action: "error", message: "Error: " + spec.error };
  const clashes = cal.getEvents(spec.start, spec.end)
    .filter(e => e.getId() !== calId && e.getTag(EVT_CONFIG.tagKey) !== id)
    .map(e => e.getTitle());
  if (clashes.length) return { action: "conflict", message: "Conflict with " + clashes.join(", ") };
  if (!existing) return { action: "create", message: "Ready to create", spec: spec };
  const changes = differences(existing, spec);
  if (!changes.length) return { action: "none", message: "Unchanged" };
  return { action: "update", message: "Ready to update: " + changes.join(", "), spec: spec, event: existing, changes: changes };
}

/** A row as { title, start, end, location, description, guests }, or { error }. */
function toSpec(r) {
  // Step 2: turn the row into { title, start, end, location, description, guests }, or { error } when the title, date, times or guests are wrong.
  return { error: "toSpec is not written yet" };
}

/** Field names that differ between the calendar event and the row. */
function differences(ev, spec) {
  // Step 3: list the fields that differ between the calendar event and the row: title, start time, end time, location, description, guests.
  return [];
}

function applyChanges(ev, spec, changes) {
  if (changes.indexOf("title") >= 0) ev.setTitle(spec.title);
  if (changes.indexOf("start time") >= 0 || changes.indexOf("end time") >= 0) ev.setTime(spec.start, spec.end);
  if (changes.indexOf("location") >= 0) ev.setLocation(spec.location);
  if (changes.indexOf("description") >= 0) ev.setDescription(spec.description);
  if (changes.indexOf("guests") >= 0) {
    const have = ev.getGuestList().map(g => g.getEmail().toLowerCase());
    spec.guests.filter(g => have.indexOf(g) < 0).forEach(g => ev.addGuest(g)); // addGuest() sends no invitation email
  }
}

function context_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, EVT_CONFIG.settingsSheet).getDataRange().getValues());
  const cal = settings.calendarId ? CalendarApp.getCalendarById(settings.calendarId) : CalendarApp.getDefaultCalendar();
  if (!cal) throw new Error("Calendar not found: " + settings.calendarId + ". Check the Calendar ID in Event Settings.");
  const sh = sheet_(ss, EVT_CONFIG.requestsSheet);
  return { ss: ss, cal: cal, sh: sh, rows: sh.getDataRange().getValues().slice(1) };
}

function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  return { calendarId: String(map["Calendar ID"] || "").trim() };
}

/** "14:30" or a time value from the sheet, on the given day. Null when it is not a time. */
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
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupEventSheets() first.");
  return sh;
}
