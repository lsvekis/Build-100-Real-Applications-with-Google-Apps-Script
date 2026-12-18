/**
 * Project 46 — Google Calendar Event Management Tool
 * Keeps calendar events in step with an Event Requests sheet. Preview checks
 * every row (times, conflicts, what would change) without touching Calendar.
 * Apply creates or updates only rows marked Approved = Yes, and marks rows
 * Approved = Cancelled by renaming the event. Each event is tagged with its
 * sheet Event ID. Guests are added without invitations; nothing is deleted.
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
  const ctx = context_();
  let created = 0, updated = 0, cancelled = 0, skipped = 0;
  ctx.rows.forEach((r, i) => {
    const id = String(r[COL.id]).trim();
    if (!id) return;
    const approval = String(r[COL.approved]).trim().toLowerCase();
    const plan = planRow(r, ctx.cal);
    let status = plan.message, eventId = String(r[COL.eventId]).trim(), synced = r[COL.synced];
    if (approval !== "yes" && approval !== "cancelled") {
      status = "Waiting for approval";
      skipped++;
    } else if (plan.action === "create") {
      const ev = ctx.cal.createEvent(plan.spec.title, plan.spec.start, plan.spec.end, { location: plan.spec.location, description: plan.spec.description, guests: plan.spec.guests.join(","), sendInvites: false });
      ev.setTag(EVT_CONFIG.tagKey, id);
      eventId = ev.getId(); status = "Created"; synced = new Date(); created++;
    } else if (plan.action === "update") {
      applyChanges(plan.event, plan.spec, plan.changes);
      status = "Updated: " + plan.changes.join(", "); synced = new Date(); updated++;
    } else if (plan.action === "cancel") {
      plan.event.setTitle(EVT_CONFIG.cancelPrefix + plan.event.getTitle());
      status = "Marked cancelled"; synced = new Date(); cancelled++;
    } else {
      if (plan.action !== "none") skipped++;
    }
    ctx.sh.getRange(i + 2, COL.status + 1, 1, 3).setValues([[status, eventId, synced]]);
  });
  console.log("Applied: " + created + " created, " + updated + " updated, " + cancelled + " marked cancelled, " + skipped + " skipped. No invitations were sent and nothing was deleted.");
  return { created: created, updated: updated, cancelled: cancelled, skipped: skipped };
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
  const title = String(r[COL.title]).trim();
  if (!title) return { error: "Title is empty" };
  if (!(r[COL.date] instanceof Date)) return { error: "Date is not a date" };
  const start = timeOn_(r[COL.date], r[COL.start]), end = timeOn_(r[COL.date], r[COL.end]);
  if (!start || !end) return { error: "Start and End must look like 09:30" };
  if (end <= start) return { error: "End is not after Start" };
  const guests = String(r[COL.guests]).split(/[,;\s]+/).map(g => g.trim().toLowerCase()).filter(Boolean);
  const bad = guests.filter(g => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(g));
  if (bad.length) return { error: "Invalid guest " + bad.join(", ") };
  return { title: title, start: start, end: end, location: String(r[COL.location]).trim(), description: String(r[COL.description]).trim(), guests: guests };
}

/** Field names that differ between the calendar event and the row. */
function differences(ev, spec) {
  const out = [];
  if (ev.getTitle() !== spec.title) out.push("title");
  if (ev.getStartTime().getTime() !== spec.start.getTime()) out.push("start time");
  if (ev.getEndTime().getTime() !== spec.end.getTime()) out.push("end time");
  if (ev.getLocation() !== spec.location) out.push("location");
  if (ev.getDescription() !== spec.description) out.push("description");
  const have = ev.getGuestList().map(g => g.getEmail().toLowerCase());
  if (spec.guests.some(g => have.indexOf(g) < 0)) out.push("guests");
  return out;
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
