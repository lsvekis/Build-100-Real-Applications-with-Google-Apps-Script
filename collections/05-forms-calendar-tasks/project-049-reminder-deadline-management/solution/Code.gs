/**
 * Project 49 — Reminder and Deadline Management Application
 * Finds overdue and upcoming deadlines in a sheet, prepares one Gmail reminder
 * draft per owner (at most once a day), and keeps an all-day calendar marker
 * for every open deadline: created once, moved when the due date changes,
 * and marked [Done] when it is finished. Nothing is sent and nothing deleted.
 */
const DL_CONFIG = {
  settingsSheet: "Deadline Settings",
  deadlinesSheet: "Deadlines",
  tagKey: "deadlineId",
  markerPrefix: "Due: ",
  donePrefix: "[Done] ",
  dateFormat: "EEE d MMM",
};
// Columns of Deadlines (0-based).
const DC = { id: 0, item: 1, owner: 2, due: 3, status: 4, eventId: 5, reminded: 6, notes: 7 };

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Deadlines")
    .addItem("Prepare reminder drafts", "prepareReminders")
    .addItem("Update calendar markers", "markDeadlinesInCalendar")
    .addToUi();
}

/** Runs both steps; the daily trigger in Triggers.gs calls this. */
function dailyDeadlineRun() {
  prepareReminders();
  markDeadlinesInCalendar();
}

/** One draft per owner listing their overdue and soon-due open deadlines not yet reminded today. */
function prepareReminders() {
  const ctx = context_();
  const groups = {}, order = [];
  let overdue = 0, soon = 0;
  ctx.rows.forEach((r, i) => {
    const d = checkRow(r);
    ctx.sh.getRange(i + 2, DC.notes + 1).setValue(d.problem || "");
    if (d.problem || d.done) return;
    const days = daysBetween(ctx.today, d.due);
    if (days >= ctx.settings.reminderDays) return;
    if (r[DC.reminded] instanceof Date && daysBetween(ctx.today, r[DC.reminded]) === 0) return;
    if (!groups[d.owner]) { groups[d.owner] = []; order.push(d.owner); }
    groups[d.owner].push({ row: i, item: d.item, due: d.due, days: days });
    if (days < 0) overdue++; else soon++;
  });
  order.forEach(owner => {
    const msg = reminderFor(owner, groups[owner]);
    GmailApp.createDraft(owner, msg.subject, msg.body);
    groups[owner].forEach(x => ctx.sh.getRange(x.row + 2, DC.reminded + 1).setValue(ctx.today));
  });
  console.log("Prepared " + order.length + " reminder draft(s) for " + (overdue + soon) + " deadline(s): " + overdue + " overdue, " + soon + " due within " + ctx.settings.reminderDays + " days. Nothing was sent.");
  return order.length;
}

/** The subject and body of one owner's reminder. items: [{ item, due, days }]. */
function reminderFor(owner, items) {
  const tz = Session.getScriptTimeZone();
  const late = items.filter(x => x.days < 0), soon = items.filter(x => x.days >= 0);
  const when = (x) => x.days === 0 ? "due today" : x.days === 1 ? "due tomorrow" : x.days > 0 ? "due " + Utilities.formatDate(x.due, tz, DL_CONFIG.dateFormat) + ", in " + x.days + " days" : "due " + Utilities.formatDate(x.due, tz, DL_CONFIG.dateFormat) + ", " + (-x.days) + " day" + (x.days === -1 ? "" : "s") + " ago";
  const parts = [];
  if (late.length) parts.push("Overdue:\n" + late.map(x => "- " + x.item + " (" + when(x) + ")").join("\n"));
  if (soon.length) parts.push("Due soon:\n" + soon.map(x => "- " + x.item + " (" + when(x) + ")").join("\n"));
  const first = owner.split("@")[0].split(/[._-]/)[0];
  const name = first.charAt(0).toUpperCase() + first.slice(1);
  const subject = "Deadlines: " + [late.length ? late.length + " overdue" : "", soon.length ? soon.length + " due soon" : ""].filter(Boolean).join(", ");
  return { subject: subject, body: "Hi " + name + ",\n\n" + parts.join("\n\n") + "\n\nThis reminder was prepared from the Deadlines sheet." };
}

/** An all-day marker per open deadline from today on: create, move or mark done. Never deletes. */
function markDeadlinesInCalendar() {
  const ctx = context_();
  const cal = ctx.settings.calendarId ? CalendarApp.getCalendarById(ctx.settings.calendarId) : CalendarApp.getDefaultCalendar();
  if (!cal) throw new Error("Calendar not found: " + ctx.settings.calendarId + ". Check the Calendar ID in Deadline Settings.");
  const n = { created: 0, moved: 0, done: 0, unchanged: 0 };
  ctx.rows.forEach((r, i) => {
    const d = checkRow(r);
    if (d.problem) return;
    const eventId = String(r[DC.eventId]).trim();
    const ev = eventId ? cal.getEventById(eventId) : null;
    const action = markerAction(d, ev, ctx.today);
    if (action === "create") {
      const created = cal.createAllDayEvent(DL_CONFIG.markerPrefix + d.item, d.due);
      created.setTag(DL_CONFIG.tagKey, d.id);
      ctx.sh.getRange(i + 2, DC.eventId + 1).setValue(created.getId());
      n.created++;
    } else if (action === "move") {
      ev.setAllDayDate(d.due);
      n.moved++;
    } else if (action === "done") {
      ev.setTitle(DL_CONFIG.donePrefix + ev.getTitle());
      n.done++;
    } else if (action === "none" && ev) {
      n.unchanged++;
    }
  });
  console.log("Calendar markers: " + n.created + " created, " + n.moved + " moved, " + n.done + " marked done, " + n.unchanged + " unchanged. Nothing was deleted and no invitations were sent.");
  return n;
}

/** What the marker of one deadline needs: create, move, done or none. */
function markerAction(d, ev, today) {
  if (d.done) return ev && ev.getTitle().indexOf(DL_CONFIG.donePrefix) !== 0 ? "done" : "none";
  if (!ev) return d.due >= today ? "create" : "none";
  return ev.getAllDayStartDate().getTime() !== d.due.getTime() ? "move" : "none";
}

/** A row as { id, item, owner, due, done } or { problem }. */
function checkRow(r) {
  const id = String(r[DC.id]).trim(), item = String(r[DC.item]).trim();
  if (!id || !item) return { problem: "Error: ID and Item are required" };
  const owner = String(r[DC.owner]).trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(owner)) return { problem: "Error: invalid owner email" };
  if (!(r[DC.due] instanceof Date)) return { problem: "No due date" };
  return { id: id, item: item, owner: owner, due: r[DC.due], done: /^done$/i.test(String(r[DC.status]).trim()) };
}

/** Whole days from a to b in the script's time zone (negative when b is earlier). */
function daysBetween(a, b) {
  const day = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((day(b) - day(a)) / 86400000);
}

function context_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, DL_CONFIG.settingsSheet).getDataRange().getValues());
  const sh = sheet_(ss, DL_CONFIG.deadlinesSheet);
  const now = new Date();
  return { ss: ss, settings: settings, sh: sh, rows: sh.getDataRange().getValues().slice(1), today: new Date(now.getFullYear(), now.getMonth(), now.getDate()) };
}

function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const days = Number(map["Reminder Days"]);
  if (!Number.isInteger(days) || days < 1) throw new Error("Reminder Days must be a whole number of 1 or more.");
  return { reminderDays: days, calendarId: String(map["Calendar ID"] || "").trim() };
}

function sheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupDeadlines() first.");
  return sh;
}
