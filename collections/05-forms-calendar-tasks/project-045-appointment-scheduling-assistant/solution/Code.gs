/**
 * Project 45 — Appointment Scheduling Assistant
 * Reads your Google Calendar, finds free times inside working hours (keeping a
 * buffer around every event), and proposes up to three appointment times per
 * request, on different days and never overlapping each other. The times are
 * written into the request row for you to offer. Nothing is booked: no event
 * is created and no invitation is sent.
 */
const APPT_CONFIG = {
  settingsSheet: "Scheduling Settings",
  requestsSheet: "Appointment Requests",
  freeSheet: "Free Times",
  options: 3,
  minMinutes: 15,
  maxMinutes: 240,
  noteFormat: "EEE d MMM",
  cellFormat: "d mmm hh:mm",
};
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Appointments")
    .addItem("Propose times", "proposeAppointments")
    .addItem("List free times", "listFreeTimes")
    .addToUi();
}

/** Proposes times for every request without a Status. Existing proposals stay reserved. */
function proposeAppointments() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, APPT_CONFIG.settingsSheet).getDataRange().getValues());
  const range = searchRange(settings, new Date());
  const free = freeTimes(busyTimes(calendarFor(settings), range.start, range.end), settings, range.start, range.end);
  const sh = sheet_(ss, APPT_CONFIG.requestsSheet);
  const rows = sh.getDataRange().getValues().slice(1);
  const taken = reservedTimes(rows);
  let proposed = 0, none = 0, check = 0;
  rows.forEach((r, i) => {
    if (!String(r[0]).trim() || String(r[7]).trim()) return;
    const problem = checkRequest(r);
    let out;
    if (problem) {
      out = ["Check request", "", "", "", problem];
      check++;
    } else {
      const req = toRequest(r, range);
      const options = optionsFor(req, free, taken, settings);
      options.forEach(o => taken.push(o));
      if (!options.length) {
        out = ["No times available", "", "", "", "No free " + req.minutes + "-minute time from " + day_(req.earliest) + " to " + day_(new Date(req.latestEnd.getTime() - 1)) + "."];
        none++;
      } else {
        out = ["Proposed"].concat([0, 1, 2].map(k => options[k] ? options[k].start : ""), [options.length < APPT_CONFIG.options ? "Only " + options.length + " option(s) found." : ""]);
        proposed++;
      }
    }
    sh.getRange(i + 2, 8, 1, 5).setValues([out]);
  });
  if (rows.length) sh.getRange(2, 9, rows.length, APPT_CONFIG.options).setNumberFormat(APPT_CONFIG.cellFormat);
  console.log("Proposed times for " + proposed + " request(s), " + none + " with no free time, " + check + " to check. Nothing was booked.");
  return proposed;
}

/** Writes every free time in the search range to the Free Times sheet. */
function listFreeTimes() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings(sheet_(ss, APPT_CONFIG.settingsSheet).getDataRange().getValues());
  const range = searchRange(settings, new Date());
  const free = freeTimes(busyTimes(calendarFor(settings), range.start, range.end), settings, range.start, range.end);
  let sh = ss.getSheetByName(APPT_CONFIG.freeSheet);
  if (!sh) sh = ss.insertSheet(APPT_CONFIG.freeSheet);
  sh.clearContents();
  const tz = Session.getScriptTimeZone();
  const rows = free.map(w => [day_(w.start), Utilities.formatDate(w.start, tz, "HH:mm"), Utilities.formatDate(w.end, tz, "HH:mm"), (w.end - w.start) / 60000]);
  sh.getRange(1, 1, rows.length + 1, 4).setValues([["Day", "From", "To", "Minutes"]].concat(rows));
  console.log(rows.length + " free time(s) from " + day_(range.start) + " to " + day_(new Date(range.end.getTime() - 1)) + ".");
  return rows.length;
}

function calendarFor(settings) {
  const cal = settings.calendarId ? CalendarApp.getCalendarById(settings.calendarId) : CalendarApp.getDefaultCalendar();
  if (!cal) throw new Error("Calendar not found: " + settings.calendarId + ". Check the Calendar ID in Scheduling Settings.");
  return cal;
}

/** From tomorrow at midnight, for Days Ahead days. */
function searchRange(settings, now) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 + settings.daysAhead);
  return { start: start, end: end };
}

function busyTimes(cal, start, end) {
  return cal.getEvents(start, end).map(e => ({ start: e.getStartTime(), end: e.getEndTime(), title: e.getTitle() }));
}

/** Working hours of each working day, minus every busy time widened by the buffer. */
function freeTimes(busy, settings, from, to) {
  const out = [];
  const buf = settings.buffer * 60000;
  for (let d = new Date(from); d < to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    if (settings.workingDays.indexOf(d.getDay()) < 0) continue;
    let windows = [{ start: at_(d, settings.dayStart), end: at_(d, settings.dayEnd) }];
    busy.forEach(b => {
      const bs = b.start.getTime() - buf, be = b.end.getTime() + buf;
      windows = windows.flatMap(w => {
        if (be <= w.start.getTime() || bs >= w.end.getTime()) return [w];
        const parts = [];
        if (bs > w.start.getTime()) parts.push({ start: w.start, end: new Date(bs) });
        if (be < w.end.getTime()) parts.push({ start: new Date(be), end: w.end });
        return parts;
      });
    });
    windows.forEach(w => out.push(w));
  }
  return out;
}

/** Up to three times on different days, on the slot grid, matching the preferred part of the day. */
function optionsFor(req, free, taken, settings) {
  const options = [], days = [];
  const step = settings.slotMinutes * 60000, len = req.minutes * 60000, buf = settings.buffer * 60000;
  for (const w of free) {
    if (options.length === APPT_CONFIG.options) break;
    const day = day_(w.start);
    if (w.start < req.earliest || w.start >= req.latestEnd || days.indexOf(day) >= 0) continue;
    const gridStart = at_(w.start, settings.dayStart).getTime();
    for (let t = gridStart + Math.ceil((w.start.getTime() - gridStart) / step) * step; t + len <= w.end.getTime(); t += step) {
      if (!fitsPreference(new Date(t), req.preferred)) continue;
      const clash = taken.concat(options).some(o => t < o.end.getTime() + buf && t + len > o.start.getTime() - buf);
      if (clash) continue;
      options.push({ start: new Date(t), end: new Date(t + len) });
      days.push(day);
      break;
    }
  }
  return options;
}

function fitsPreference(start, preferred) {
  if (preferred === "morning") return start.getHours() < 12;
  if (preferred === "afternoon") return start.getHours() >= 12;
  return true;
}

/** Times already offered in rows that have a Status, so they are not offered twice. */
function reservedTimes(rows) {
  const out = [];
  rows.forEach(r => {
    if (!String(r[7]).trim()) return;
    [r[8], r[9], r[10]].forEach(v => { if (v instanceof Date) out.push({ start: v, end: new Date(v.getTime() + Number(r[3]) * 60000) }); });
  });
  return out;
}

function checkRequest(r) {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(r[2]).trim())) return "Invalid email: " + r[2];
  const minutes = Number(r[3]);
  if (!Number.isInteger(minutes) || minutes < APPT_CONFIG.minMinutes || minutes > APPT_CONFIG.maxMinutes) return "Minutes must be a whole number from " + APPT_CONFIG.minMinutes + " to " + APPT_CONFIG.maxMinutes + ".";
  if (!(r[4] instanceof Date) || !(r[5] instanceof Date)) return "Earliest and Latest must be dates.";
  if (r[5] < r[4]) return "Latest is before Earliest.";
  return "";
}

function toRequest(r, range) {
  const earliest = r[4] > range.start ? r[4] : range.start;
  const latestEnd = new Date(r[5].getFullYear(), r[5].getMonth(), r[5].getDate() + 1);
  return { minutes: Number(r[3]), earliest: earliest, latestEnd: latestEnd < range.end ? latestEnd : range.end, preferred: String(r[6]).trim().toLowerCase() || "any" };
}

function readSettings(values) {
  const map = {};
  values.slice(1).forEach(r => { map[String(r[0]).trim()] = r[1]; });
  const s = {
    calendarId: String(map["Calendar ID"] || "").trim(),
    dayStart: minutesOf_(map["Day Start"]),
    dayEnd: minutesOf_(map["Day End"]),
    slotMinutes: Number(map["Slot Minutes"]),
    buffer: Number(map["Buffer Minutes"] || 0),
    daysAhead: Number(map["Days Ahead"]),
    workingDays: String(map["Working Days"] || "Mon, Tue, Wed, Thu, Fri").split(",").map(x => DAY_NAMES.indexOf(x.trim().slice(0, 3))).filter(n => n >= 0),
  };
  if (s.dayEnd <= s.dayStart) throw new Error("Day End must be after Day Start.");
  if (!(s.slotMinutes > 0) || !(s.daysAhead > 0)) throw new Error("Slot Minutes and Days Ahead must be more than 0.");
  return s;
}

/** "09:30" or a time value from the sheet → minutes after midnight. */
function minutesOf_(v) {
  if (v instanceof Date) return v.getHours() * 60 + v.getMinutes();
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(v).trim());
  if (!m) throw new Error("Times must look like 09:00, got: " + v);
  return Number(m[1]) * 60 + Number(m[2]);
}

function at_(day, minutes) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(minutes / 60), minutes % 60);
}

function day_(d) {
  return Utilities.formatDate(d, Session.getScriptTimeZone(), APPT_CONFIG.noteFormat);
}

function sheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error("Missing sheet " + name + ". Run setupScheduling() first.");
  return sh;
}
