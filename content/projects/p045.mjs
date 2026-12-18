// Project 45 — Appointment Scheduling Assistant. Authored lesson content.
// Source code lives in collections/05-forms-calendar-tasks/project-045-appointment-scheduling-assistant/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/05-forms-calendar-tasks/project-045-appointment-scheduling-assistant/solution/Code.gs", import.meta.url), "utf8");
const S_FREE = "  // Step 2: for each working day from..to, start with Day Start–Day End and cut out every busy time widened by the buffer.\n  return [];";
const S_OPT = "  // Step 3: walk the free times; on each day take the first slot-grid start that fits the length and preference and does not clash with taken times. At most 3, one per day.\n  return [];";
const S_RES = "  // Step 4: the options of rows that already have a Status, as { start, end }, so they are not offered twice.\n  return [];";
const STAGE2 = stubFunctions(SRC, { optionsFor: S_OPT, reservedTimes: S_RES });
const STAGE3 = stubFunctions(SRC, { reservedTimes: S_RES });

// Local time in Toronto (UTC-4 after 8 March) → ISO.
const T = (day, hh, mm) => ({ __date: "2026-03-" + String(day).padStart(2, "0") + "T" + String(hh + 4).padStart(2, "0") + ":" + String(mm || 0).padStart(2, "0") + ":00.000Z" });
const SET = [["Setting", "Value"], ["Calendar ID", "learner@example.com"], ["Day Start", "09:00"], ["Day End", "17:00"], ["Slot Minutes", 30], ["Buffer Minutes", 15], ["Days Ahead", 5], ["Working Days", "Mon, Tue, Wed, Thu, Fri"]];
const H = ["Request ID", "Name", "Email", "Minutes", "Earliest", "Latest", "Preferred", "Status", "Option 1", "Option 2", "Option 3", "Notes"];
const REQ = [H,
  ["R-101", "Keiko Sato", "keiko@sato.example", 30, "2026-03-17", "2026-03-20", "Any", "Proposed", T(17, 10, 30), T(19, 16, 30), "", ""],
  ["R-102", "Dana Kim", "dana.kim@example.com", 45, "2026-03-17", "2026-03-20", "Any", "", "", "", "", ""],
  ["R-103", "Luis Ortega", "luis.ortega@example.org", 60, "2026-03-17", "2026-03-20", "Morning", "", "", "", "", ""],
  ["R-104", "Priya Nair", "priya.nair@example.com", 90, "2026-03-19", "2026-03-20", "Afternoon", "", "", "", "", ""],
  ["R-105", "Omar Haddad", "omar@cedar.example", 30, "2026-03-18", "2026-03-18", "Any", "", "", "", "", ""],
  ["R-106", "Ivan Petrov", "ivan@example.com", 300, "2026-03-17", "2026-03-20", "Any", "", "", "", "", ""]];
const ev = (title, day, sh, sm, eh, em) => ({ title, start: "2026-03-" + day + " " + sh + ":" + sm, end: "2026-03-" + day + " " + eh + ":" + em });
const EVENTS = [
  ev("Team stand-up", 17, "09", "00", "10", "00"),
  ev("Client review", 17, "13", "00", "14", "30"),
  { title: "Spring Product Workshop", date: "2026-03-18" },
  ev("Budget planning", 19, "09", "30", "11", "30"),
  ev("1:1 with Sam", 19, "15", "00", "16", "00"),
  ev("Lunch and learn", 20, "12", "00", "13", "00"),
  ev("Quarter close", 20, "14", "00", "17", "00"),
];
const CAL = (events) => ({ calendars: [{ id: "learner@example.com", name: "Learner", owned: true, events }] });
const ds = (label, sheets, calendar) => ({ label, sheets, calendar });
const BASE = { "Scheduling Settings": SET, "Appointment Requests": REQ };
const OUT = [["Status", "Option 1", "Option 2", "Option 3", "Notes"],
  ["Proposed", T(17, 10, 30), T(19, 16, 30), "", ""],
  ["Proposed", T(17, 11, 30), T(19, 12, 0), T(20, 9, 0), ""],
  ["Proposed", T(20, 10, 0), "", "", "Only 1 option(s) found."],
  ["Proposed", T(19, 13, 0), "", "", "Only 1 option(s) found."],
  ["No times available", "", "", "", "No free 30-minute time from Wed 18 Mar to Wed 18 Mar."],
  ["Check request", "", "", "", "Minutes must be a whole number from 15 to 240."]];
const LOG = "Proposed times for 3 request(s), 1 with no free time, 1 to check. Nothing was booked.";
const FREE = [["Day", "From", "To", "Minutes"], ["Tue 17 Mar", "10:15", "12:45", 150], ["Tue 17 Mar", "14:45", "17:00", 135], ["Thu 19 Mar", "09:00", "09:15", 15], ["Thu 19 Mar", "11:45", "14:45", 180], ["Thu 19 Mar", "16:15", "17:00", 45], ["Fri 20 Mar", "09:00", "11:45", 165], ["Fri 20 Mar", "13:15", "13:45", 30]];
const FREE_LOG = "7 free time(s) from Tue 17 Mar to Sat 21 Mar.";
const MENU = ["Propose times→proposeAppointments", "List free times→listFreeTimes"];
const setCell = (sheet, a1, value) => ({ op: "setCell", sheet, a1, value });
const R_CELL = (a1, value) => ({ type: "cell", sheet: "Appointment Requests", a1, value });
const OUT_CHECK = { type: "sheetValues", sheet: "Appointment Requests", range: "H1:L7", values: OUT };
const BUSY_FN = `/** Logs the share of working time that is already busy. */
function busyShare() {
  const settings = readSettings(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(APPT_CONFIG.settingsSheet).getDataRange().getValues());
  const range = searchRange(settings, new Date());
  const work = freeTimes([], settings, range.start, range.end).reduce((n, w) => n + (w.end - w.start), 0);
  const free = freeTimes(busyTimes(calendarFor(settings), range.start, range.end), settings, range.start, range.end).reduce((n, w) => n + (w.end - w.start), 0);
  const pct = Math.round(100 * (work - free) / work);
  console.log("Busy: " + pct + "% of working time");
  return pct;
}`;
const TRACE = JSON.stringify([
  ["R-101 Keiko", "already Proposed", "Tue 10:30 and Thu 16:30 reserved"],
  ["R-102 Dana, 45 min, any", "Tue 10:30 and 11:00 clash with Keiko + buffer", "Tue 11:30, Thu 12:00, Fri 09:00"],
  ["R-103 Luis, 60 min, morning", "Tue mornings taken; Thu morning too short", "Fri 10:00 only"],
  ["R-104 Priya, 90 min, afternoon", "Thu 12:00 and 12:30 clash with Dana", "Thu 13:00 only"],
  ["R-105 Omar, Wed only", "the workshop fills Wednesday", "No times available"],
  ["R-106 Ivan, 300 min", "longer than 240", "Check request"],
]);

export default {
  number: 45,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "A scheduling assistant that reads your Google Calendar and proposes up to three appointment times for each request: inside working hours, on the slot grid, with a buffer around every meeting, on different days and never overlapping a time already offered to someone else. The proposals are written into the request row for you to offer. Nothing is booked.",
  problem: "Finding a time for a client means scrolling through the calendar, forgetting the break between meetings, and sometimes offering the same slot to two people. Typing three options into every email takes longer than the meeting.",
  audience: "Consultants, advisers, recruiters, teachers with office hours and anyone who offers appointments.",
  value: "Every request gets fair, non-overlapping options in seconds, and you stay in control: the calendar is only read until you decide to book.",
  preview: "With the sample data the calendar for Tuesday 17 to Saturday 21 March has a stand-up, a client review, an all-day workshop on Wednesday, budget planning, a 1:1, a lunch and learn and the quarter close. Keiko already has two proposed times. Proposing times gives Dana three options on three days, Luis and Priya one each because their preferences are narrow, Omar none because Wednesday is taken by the workshop, and asks you to check Ivan's 300-minute request.",
  prerequisites: ["Project 03 or any project that reads settings by name.", "Basic Date arithmetic in JavaScript."],
  services: ["CalendarApp", "SpreadsheetApp", "Utilities", "Session"],
  learningObjectives: [
    "Read busy times from Google Calendar with CalendarApp.getEvents().",
    "Calculate free times inside working hours with a buffer around every event.",
    "Generate appointment options on a slot grid that respect length, preference and day limits.",
    "Avoid offering the same time twice by reserving earlier proposals.",
    "Validate requests and explain problems in the sheet instead of failing.",
    "Propose without booking: read-only calendar access and a calendar left unchanged.",
  ],
  concepts: {
    js: [
      { name: "Intervals", text: "Free and busy times are { start, end } pairs compared in milliseconds." },
      { name: "Array.prototype.flatMap()", text: "Cutting a busy time out of a window can leave 0, 1 or 2 windows." },
      { name: "new Date(y, m, d, h, min)", text: "Times on a given day in the script's time zone." },
      { name: "Math.ceil() on a grid", text: "Rounds a free start up to the next slot." },
      { name: "for … of with break", text: "Stop at the first slot that fits each day." },
    ],
    services: [
      { name: "CalendarApp.getCalendarById() and getDefaultCalendar()", text: "Which calendar to read." },
      { name: "Calendar.getEvents(start, end)", text: "Every event that overlaps the search range, all-day events included." },
      { name: "CalendarEvent.getStartTime() and getEndTime()", text: "The busy interval." },
      { name: "Range.setNumberFormat()", text: "Shows the proposed times as dates in the sheet." },
    ],
    classes: [
      { name: "Request row", text: "Request ID, Name, Email, Minutes, Earliest, Latest, Preferred, Status, Option 1–3, Notes." },
      { name: "Interval", text: "{ start: Date, end: Date }." },
    ],
    methods: [
      { name: "CalendarApp.getCalendarById(id)", returns: "Calendar", params: "String", text: "Null when the ID is wrong or not shared with you.", context: "Any (needs Calendar authorization)", doc: "https://developers.google.com/apps-script/reference/calendar/calendar-app#getCalendarById(String)" },
      { name: "Calendar.getEvents(startTime, endTime)", returns: "CalendarEvent[]", params: "Date, Date", text: "Events overlapping the range.", context: "Any", doc: "https://developers.google.com/apps-script/reference/calendar/calendar#getEvents(Date,Date)" },
      { name: "CalendarEvent.getStartTime()", returns: "Date", params: "", text: "For all-day events, midnight at the start of the day.", context: "Any", doc: "https://developers.google.com/apps-script/reference/calendar/calendar-event#getStartTime()" },
      { name: "CalendarEvent.getEndTime()", returns: "Date", params: "", text: "For all-day events, midnight at the end.", context: "Any", doc: "https://developers.google.com/apps-script/reference/calendar/calendar-event#getEndTime()" },
      { name: "Range.setNumberFormat(format)", returns: "Range", params: "String", text: "d mmm hh:mm for the option cells.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setNumberFormat(String)" },
    ],
    mistakes: [
      "Forgetting all-day events, so a holiday looks free.",
      "Proposing back-to-back with no time to prepare.",
      "Offering the same slot to two people in one run.",
      "Comparing Date objects with === instead of their times.",
      "Creating calendar events before the person has accepted.",
    ],
    limitations: [
      "Reads one calendar; other people's free/busy information is not checked.",
      "Declined events and events marked as free still count as busy.",
      "Options are proposed, not held: someone can book the time in Calendar before the person replies.",
      "Working hours are the same every working day.",
    ],
  },
  requirements: [
    "Scheduling Settings: Calendar ID (blank = default), Day Start, Day End, Slot Minutes, Buffer Minutes, Days Ahead, Working Days.",
    "Appointment Requests: one row per request; only rows without a Status are processed.",
    "proposeAppointments(): up to three options per request, one per day, on the slot grid, matching Morning/Afternoon/Any, never clashing with events (plus buffer) or other proposals (plus buffer); Status Proposed, No times available or Check request with a note.",
    "listFreeTimes(): the free times in the search range on a Free Times sheet.",
    "Never create, change or delete calendar events.",
  ],
  entry: "proposeAppointments",
  functions: [
    { name: "proposeAppointments", label: "Propose times for new requests", file: "Code.gs" },
    { name: "listFreeTimes", label: "List free times", file: "Code.gs" },
    { name: "onOpen", label: "Add the Appointments menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupScheduling", label: "Create the sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Busy times, free times and options" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for free times and options" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the two sheets with a practice request" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and read-only calendar scope", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Appointment Requests",
  outputSheet: "Appointment Requests",
  datasets: {
    sample: ds("Sample (7 events, 6 requests, 1 already proposed)", BASE, CAL(EVENTS)),
    larger: ds("Larger (extra spaces and capitals in requests, a Monday event)", Object.assign({}, BASE, { "Appointment Requests": REQ.concat([["R-107", " Maya Chen ", " MAYA.CHEN@example.com ", 30, "2026-03-17", "2026-03-20", " AFTERNOON ", "", "", "", "", ""], ["R-108", "Ben Okafor", "ben@lakeside.example", 15, "2026-03-20", "2026-03-17", "Any", "", "", "", "", ""]]) }), CAL(EVENTS.concat([ev("Planning", 16, "10", "00", "11", "00")]))),
    invalid: ds("Invalid (Day End is before Day Start)", Object.assign({}, BASE, { "Scheduling Settings": SET.map(r => r[0] === "Day End" ? ["Day End", "08:00"] : r) }), CAL(EVENTS)),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Status, options and notes after proposeAppointments", dataset: "sample", run: "proposeAppointments", table: OUT.map(r => r.map(v => v && v.__date ? new Date(v.__date).toISOString().slice(5, 16).replace("T", " ") + "Z" : v)), expect: [OUT_CHECK] },
    { label: "Execution log", dataset: "sample", run: "proposeAppointments", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Scheduling Settings (calendar, working hours, slot, buffer, days ahead, working days)", "Appointment Requests (one row per request; Status and options are written for new rows)", "Free Times (rebuilt by listFreeTimes)"],
    values: [{ key: "Buffer Minutes", value: "15", note: "kept free before and after every event and proposal" }, { key: "Slot Minutes", value: "30", note: "options start at Day Start plus a multiple of this" }, { key: "options", value: "3", note: "APPT_CONFIG: options per request, one per day" }],
    scriptProperties: [],
    folderIds: [{ key: "Calendar ID", note: "Scheduling Settings; your email address for your main calendar, or Settings → Integrate calendar → Calendar ID; blank = default" }],
    api: "None. CalendarApp, SpreadsheetApp and Utilities are built-in services; the calendar scope is read-only.",
  },
  architecture: {
    stages: [
      { id: "settings", label: "Settings and range", kind: "data", highlight: "h5", input: "Scheduling Settings", output: "Working hours, slot, buffer, days", methods: ["Range.getValues()"], text: "From tomorrow for Days Ahead days.", errors: "Day End must be after Day Start." },
      { id: "busy", label: "Busy times", kind: "data", highlight: "h1", input: "Calendar", output: "[{ start, end }]", methods: ["Calendar.getEvents()"], text: "All-day events included.", errors: "Calendar not found …" },
      { id: "free", label: "Free times", kind: "process", highlight: "h1", input: "Busy times", output: "Free windows", methods: ["Array.prototype.flatMap()"], text: "Buffer around each event.", errors: "" },
      { id: "options", label: "Options", kind: "process", highlight: "h2", input: "Free windows, request", output: "Up to 3 times", methods: ["Math.ceil()"], text: "Grid, preference, one per day, no clash.", errors: "" },
      { id: "write", label: "Request rows", kind: "output", highlight: "h4", input: "Options", output: "Status, options, notes", methods: ["Range.setValues()", "Range.setNumberFormat()"], text: "Nothing booked.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Free times with a buffer", file: "Code.gs", start: "function freeTimes(busy, settings, from, to) {", end: "    windows.forEach(w => out.push(w));",
      explain: "Each working day starts as one window from Day Start to Day End. Every busy time, widened by the buffer on both sides, is cut out of the windows: a window it misses stays, one it overlaps keeps the part before and the part after. An all-day event covers the whole day, so nothing is left.",
      why: "Free time is what remains after removing busy time; the buffer gives you time to prepare and travel.",
      input: "Tue: stand-up 09:00–10:00, review 13:00–14:30", output: "10:15–12:45 and 14:45–17:00",
      methods: ["Array.prototype.flatMap()", "Date.prototype.getDay()", "Date.prototype.getTime()"], concepts: ["interval subtraction", "buffers"],
      risks: "Skipping all-day events would offer times during a workshop or holiday.",
      modify: "Allow different hours on Fridays." },
    { id: "h2", title: "Options on the grid", file: "Code.gs", start: "function optionsFor(req, free, taken, settings) {", end: "      const clash = taken.concat(options).some(o => t < o.end.getTime() + buf && t + len > o.start.getTime() - buf);",
      explain: "Free windows are walked in order, skipping days outside the request's dates and days that already have an option. The first start is rounded up to the slot grid; each start must leave room for the full length, match the preferred part of the day and not clash with any time already taken or offered, including the buffer.",
      why: "Options on different days give the person a real choice; the grid keeps times tidy.",
      input: "Dana, 45 min, any", output: "Tue 11:30, Thu 12:00, Fri 09:00",
      methods: ["Math.ceil()", "Array.prototype.some()", "Array.prototype.concat()"], concepts: ["search", "overlap test"],
      risks: "Testing clashes without the buffer proposes back-to-back meetings.",
      modify: "Allow two options on the same day." },
    { id: "h3", title: "Keep earlier proposals reserved", file: "Code.gs", start: "function reservedTimes(rows) {", end: "    [r[8], r[9], r[10]].forEach(v => { if (v instanceof Date) out.push({ start: v, end: new Date(v.getTime() + Number(r[3]) * 60000) }); });",
      explain: "Rows that already have a Status were handled on an earlier run. Their option times, with the request's length, go into the taken list, so new requests never get a time someone else may accept.",
      why: "The calendar does not know about proposals yet; the sheet does.",
      input: "Keiko: Tue 10:30, Thu 16:30, 30 min", output: "Two reserved intervals",
      methods: ["Array.prototype.forEach()"], concepts: ["reservations", "idempotency"],
      risks: "Without it Dana would be offered Keiko's time.",
      modify: "Ignore reservations older than a week." },
    { id: "h4", title: "Write the result into the row", file: "Code.gs", start: "    sh.getRange(i + 2, 8, 1, 5).setValues([out]);", end: "  if (rows.length) sh.getRange(2, 9, rows.length, APPT_CONFIG.options).setNumberFormat(APPT_CONFIG.cellFormat);",
      explain: "Status, the three option cells and Notes are written in one call per row. Option cells hold real dates, shown with a date format, so they can be read back as reservations and later turned into events.",
      why: "Dates stay dates; the format is only how they look.",
      input: "[Proposed, Date, Date, Date, \"\"]", output: "H:L of the row",
      methods: ["Range.setValues()", "Range.setNumberFormat()"], concepts: ["typed cells"],
      risks: "Writing the options as text would make them impossible to reserve or book later.",
      modify: "Write the options as text in a fourth column for email." },
    { id: "h5", title: "Settings in sheet language", file: "Code.gs", start: "function readSettings(values) {", end: "  if (s.dayEnd <= s.dayStart) throw new Error(\"Day End must be after Day Start.\");",
      explain: "Times can be typed as 09:00 or entered as time values; both become minutes after midnight. Working Days are day names separated by commas. Impossible settings stop the run.",
      why: "People edit settings, not code.",
      input: "Day End: 08:00", output: "Error: Day End must be after Day Start.",
      methods: ["String.prototype.split()", "Array.prototype.indexOf()"], concepts: ["parsing", "validation"],
      risks: "A typo like Monday-Friday silently leaves only Mondays; investigation 1 shows it.",
      modify: "Accept 9am as a time." },
  ],
  buildSteps: [
    { title: "Look at the week", action: "Open Scheduling Settings, Appointment Requests and the Calendar tab.", control: "Data tab", data: "Seven events, six requests.", expected: "Which day has no free time at all?", explain: "Wednesday: the all-day workshop.", checkpoint: { label: "Settings and requests are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Appointment Requests", rows: 7 }, { type: "eventCount", count: 7 }] } },
    { title: "Find the free times", action: "Write freeTimes(). Click Check Step: it runs listFreeTimes.", control: "Check Step", code: STAGE2, expected: "Seven free times from Tuesday to Friday.", explain: "Working hours minus busy times and buffers.", checkpoint: { label: "Free times are right", cases: [{ dataset: "sample", run: "listFreeTimes", expect: [{ type: "sheetValues", sheet: "Free Times", range: "A1:D8", values: FREE }, { type: "log", equals: FREE_LOG }] }] } },
    { title: "Choose options", action: "Write optionsFor(). Click Check Step: it proposes times.", control: "Check Step", code: STAGE3, expected: "Options for Dana, Luis and Priya (Dana may still be offered Keiko's time: that is the next step).", explain: "Grid, preference, one per day.", checkpoint: { label: "Options are proposed", cases: [{ dataset: "sample", run: "proposeAppointments", expect: [R_CELL("H3", "Proposed"), R_CELL("H4", "Proposed"), R_CELL("H6", "No times available"), R_CELL("L6", "No free 30-minute time from Wed 18 Mar to Wed 18 Mar."), { type: "log", equals: LOG }] }] } },
    { title: "Reserve earlier proposals", action: "Write reservedTimes(). Click Check Step.", control: "Check Step", code: "@solution", expected: "Dana is not offered Keiko's Tuesday 10:30.", explain: "The sheet remembers what was offered.", checkpoint: { label: "Every row is right", cases: [{ dataset: "sample", run: "proposeAppointments", expect: [OUT_CHECK, { type: "calendarUnchanged" }] }] } },
    { title: "Run it again", action: "Click Check Step: it proposes twice.", control: "Check Step", code: "@solution", expected: "Nothing changes on the second run.", explain: "Rows with a Status are skipped.", checkpoint: { label: "Repeated runs change nothing", cases: [{ dataset: "sample", runs: ["proposeAppointments", "proposeAppointments"], expect: [OUT_CHECK, { type: "log", equals: "Proposed times for 0 request(s), 0 with no free time, 0 to check. Nothing was booked." }, { type: "calendarUnchanged" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "No buffer", start: "sample", predict: { question: "Buffer Minutes becomes 0. When is Dana's Tuesday option?", choices: ["11:00", "11:30", "10:00"], answer: "11:00" }, change: "Set Scheduling Settings!B6 to 0.", ops: [setCell("Scheduling Settings", "B6", 0)], run: "proposeAppointments", expected: "Dana is offered 11:00, right after Keiko's 10:30–11:00.", expect: [R_CELL("I3", T(17, 11, 0))], explain: "The buffer is the gap between appointments." },
    { id: "e2", title: "A shorter horizon", start: "sample", predict: { question: "Days Ahead becomes 3 (Tuesday to Thursday). How many options does Dana get?", choices: ["2", "3", "1"], answer: "2" }, change: "Set Scheduling Settings!B7 to 3.", ops: [setCell("Scheduling Settings", "B7", 3)], run: "proposeAppointments", expected: "Tuesday and Thursday only; the note says so.", expect: [R_CELL("K3", ""), R_CELL("L3", "Only 2 option(s) found.")], explain: "The search range limits every request." },
    { id: "e3", title: "Luis is flexible", start: "sample", predict: { question: "Luis changes Morning to Any. How many options does he get?", choices: ["3", "2", "1"], answer: "3" }, change: "Set Appointment Requests!G4 to Any.", ops: [setCell("Appointment Requests", "G4", "Any")], run: "proposeAppointments", expected: "Three options on three days.", expect: [R_CELL("L4", ""), R_CELL("H4", "Proposed")], explain: "Preferences narrow the search." },
    { id: "e4", title: "A quick call for Omar", start: "sample", predict: { question: "Omar now needs only 15 minutes, any day until Friday. When is his first option?", choices: ["Thu 09:00", "Wed 09:00", "Fri 09:00"], answer: "Thu 09:00" }, change: "Set Appointment Requests!D6 to 15 and F6 to 2026-03-20.", ops: [setCell("Appointment Requests", "D6", 15), setCell("Appointment Requests", "F6", "2026-03-20")], run: "proposeAppointments", expected: "Thursday 09:00 fits in the 15-minute gap before budget planning; Friday 11:30 is the second option.", expect: [R_CELL("H6", "Proposed"), R_CELL("I6", T(19, 9, 0)), R_CELL("J6", T(20, 11, 30))], explain: "Short requests fit gaps that longer ones cannot." },
    { id: "e5", title: "An earlier start", start: "sample", predict: { question: "Day Start becomes 08:00. How many options does Luis get?", choices: ["2", "1", "3"], answer: "2" }, change: "Set Scheduling Settings!B3 to 08:00.", ops: [setCell("Scheduling Settings", "B3", "08:00")], run: "proposeAppointments", expected: "Dana moves to 08:00 slots, which frees Tuesday 11:30 for Luis; he gets Tuesday and Friday.", expect: [R_CELL("I3", T(17, 8, 0)), R_CELL("I4", T(17, 11, 30)), R_CELL("J4", T(20, 9, 0))], explain: "Changing one setting moves every proposal after it." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the proposals", objective: "Follow requests through the free times.", instructions: "Use the trace, the Free Times sheet and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run List free times and Propose times.", "Why is Tuesday 10:30 not offered to Dana?", "What happens on Wednesday?"], verify: { answers: [{ q: "Whose proposal blocks Dana's Tuesday 10:30?", accept: ["Keiko", "Keiko Sato", "Keiko's"] }, { q: "Why does Omar get no time? (in a few words)", accept: ["all-day workshop", "the workshop", "Wednesday is busy", "all day event", "Spring Product Workshop", "the workshop takes Wednesday"] }, { q: "What is the longest request the script accepts, in minutes?", accept: ["240"] }] }, solution: { text: "Keiko's (Tue 10:30 is reserved); the all-day Spring Product Workshop fills Wednesday; 240." }, explanation: "Events, reservations and limits." },
    { id: "x2", kind: "modify", title: "Two options per request", objective: "Change a configuration value.", instructions: "Offer at most two options per request by changing APPT_CONFIG only.", starter: { dataset: "sample", code: "solution" }, expected: "Dana gets Tuesday and Thursday, with a blank Option 3.", hints: ["Look at the top of Code.gs.", "options.", "2."], verify: { cases: [{ dataset: "sample", run: "proposeAppointments", expect: [R_CELL("J3", T(19, 12, 0)), R_CELL("K3", ""), R_CELL("L3", "")] }] }, solution: { patches: [{ file: "Code.gs", find: "  options: 3,", replace: "  options: 2," }] }, explanation: "Fewer, better options are easier to answer." },
    { id: "x3", kind: "build", title: "How busy is the week?", objective: "Reuse freeTimes() for a report.", instructions: "Add busyShare(). It logs the share of working time that is busy, including buffers: Busy: 63% of working time.", starter: { dataset: "sample", code: "solution" }, expected: "Busy: 63% of working time", hints: ["freeTimes([], …) gives all working time.", "Sum end - start of both lists.", "Math.round(100 * (work - free) / work)."], verify: { cases: [{ dataset: "sample", run: "busyShare", expect: [{ type: "log", equals: "Busy: 63% of working time" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function fitsPreference(start, preferred) {", replace: BUSY_FN + "\n\nfunction fitsPreference(start, preferred) {" }] }, explanation: "The same functions answer more than one question." },
    { id: "x4", kind: "test", title: "Test the buffer", objective: "Protect the clash check with a test.", instructions: "Add a test: with a time taken from 09:00 to 09:30 and a 15-minute buffer, a 30-minute request on an empty Tuesday is not offered 09:30. Verify runs your tests on the real code and on a version without the buffer in the clash check.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the \"already offered\" test.", "Expect the first option not to be Tue 09:30.", "hhmm(options[0].start) !== \"Tue 09:30\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "      const clash = taken.concat(options).some(o => t < o.end.getTime() + buf && t + len > o.start.getTime() - buf);", replace: "      const clash = taken.concat(options).some(o => t < o.end.getTime() && t + len > o.start.getTime());" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches a missing buffer" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"bad requests are explained\"", replace: "    test_(\"the buffer applies after a reserved time\", () => {\n      const free = freeTimes([], settings, tue, wed);\n      const options = optionsFor(req(30), free, [{ start: t(tue, 9), end: t(tue, 9, 30) }], settings);\n      assertEqual_(hhmm(options[0].start) !== \"Tue 09:30\", true);\n    }),\n    test_(\"bad requests are explained\"" }] }, explanation: "Buffers are invisible until they are missing." },
    { id: "x5", kind: "extend", title: "Name the busy event", objective: "Explain No times available better.", instructions: "When a request gets no times, add the titles of the events on its days to the note: … to Wed 18 Mar. Busy: Spring Product Workshop.", starter: { dataset: "sample", code: "solution" }, expected: "Omar's note names the workshop.", hints: ["Keep the busy list in a variable in proposeAppointments().", "Filter events that overlap req.earliest..req.latestEnd.", "Join their titles with \", \"."], verify: { cases: [{ dataset: "sample", run: "proposeAppointments", expect: [R_CELL("L6", "No free 30-minute time from Wed 18 Mar to Wed 18 Mar. Busy: Spring Product Workshop.")] }] }, solution: { patches: [{ file: "Code.gs", find: "  const free = freeTimes(busyTimes(calendarFor(settings), range.start, range.end), settings, range.start, range.end);\n  const sh = sheet_(ss, APPT_CONFIG.requestsSheet);", replace: "  const busy = busyTimes(calendarFor(settings), range.start, range.end);\n  const free = freeTimes(busy, settings, range.start, range.end);\n  const sh = sheet_(ss, APPT_CONFIG.requestsSheet);" }, { file: "Code.gs", find: " + \" to \" + day_(new Date(req.latestEnd.getTime() - 1)) + \".\"];", replace: " + \" to \" + day_(new Date(req.latestEnd.getTime() - 1)) + \". Busy: \" + busy.filter(b => b.start < req.latestEnd && b.end > req.earliest).map(b => b.title).join(\", \") + \".\"];" }] }, explanation: "A reason helps you decide whether to move something." },
  ],
  investigations: [
    { id: "d1", title: "Nobody gets a time", scenario: "Someone typed Working Days as Monday-Friday. Since then every new request says No times available.", start: "sample", ops: [setCell("Scheduling Settings", "B8", "Monday-Friday")], expected: "Dana: Proposed", actual: "Ran without an error, but every new request is No times available, although the calendar has free time on Tuesday, Thursday and Friday.", symptoms: ["Every request has no times", "List free times shows nothing", "The calendar is not full"], objective: "Find why no day counts as a working day.", hints: ["Run List free times: how many rows?", "How does readSettings() split Working Days?", "What does \"Monday-Friday\".slice(0, 3) give?"], cause: { question: "What is the cause?", options: ["Working Days is split on commas, so Monday-Friday becomes just Mon and only Mondays (none in the range) are working days", "The buffer is too long", "The calendar ID is wrong", "Days Ahead is 0"], answer: 0 }, fix: { solution: false, ops: [setCell("Scheduling Settings", "B8", "Mon, Tue, Wed, Thu, Fri")] }, verify: { cases: [{ useCurrentState: true, run: "proposeAppointments", expect: [R_CELL("H3", "Proposed")] }] }, explanation: "Settings are code written by people. Here the fix is the data: list the days, separated by commas.", prevention: "Validate Working Days and log the days the script understood." },
    { id: "d2", title: "Back-to-back proposals", scenario: "After a refactor Dana is offered Tuesday 11:00, straight after Keiko's 10:30–11:00, with no break.", start: "sample", patches: [{ file: "Code.gs", find: "      const clash = taken.concat(options).some(o => t < o.end.getTime() + buf && t + len > o.start.getTime() - buf);", replace: "      const clash = taken.concat(options).some(o => t < o.end.getTime() && t + len > o.start.getTime());" }], expected: "Dana: Tue 11:30", actual: "Ran without an error, but Dana's first option is Tuesday 11:00.", symptoms: ["Proposals touch each other", "Events still have their buffer", "Only proposals are affected"], objective: "Find why the buffer is missing between proposals.", hints: ["Where is buf used?", "Compare the clash line with the original.", "Events get their buffer in freeTimes(); proposals only here."], cause: { question: "What is the cause?", options: ["The clash check no longer adds the buffer around taken times", "Keiko's row is not reserved", "The slot grid changed", "The calendar is empty"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "proposeAppointments", expect: [R_CELL("I3", T(17, 11, 30))] }] }, explanation: "Events are cut out with a buffer in freeTimes(); proposals are only checked in optionsFor(), so the buffer must be there too.", prevention: "Keep the buffer test in Tests.gs." },
    { id: "d3", title: "A time during the workshop", scenario: "After a change to busyTimes(), Omar is offered Wednesday 09:00, the day of the all-day Spring Product Workshop.", start: "sample", patches: [{ file: "Code.gs", find: "  return cal.getEvents(start, end).map(e => ({ start: e.getStartTime(), end: e.getEndTime(), title: e.getTitle() }));", replace: "  return cal.getEvents(start, end).filter(e => !e.isAllDayEvent()).map(e => ({ start: e.getStartTime(), end: e.getEndTime(), title: e.getTitle() }));" }], expected: "Omar: No times available", actual: "Ran without an error, but Omar is offered Wednesday 09:00 and Dana a Wednesday time too.", symptoms: ["Wednesday looks free", "Timed events are respected", "The Calendar tab shows the workshop"], objective: "Find why the all-day event is ignored.", hints: ["Which events does busyTimes() keep?", "What is isAllDayEvent() for the workshop?", "Compare with the original."], cause: { question: "What is the cause?", options: ["The new filter drops all-day events, so Wednesday has no busy time", "The workshop is on another calendar", "Working Days excludes Wednesday", "The buffer is 0"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "proposeAppointments", expect: [R_CELL("H6", "No times available")] }] }, explanation: "An all-day event is busy for the whole day unless you decide otherwise; filtering it needs a reason, such as a free/busy setting.", prevention: "Keep the all-day test in Tests.gs." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are proposals written to the sheet instead of booked in the calendar?", options: ["The person has not accepted yet; booking before that would block time and send nothing useful", "CalendarApp cannot create events", "Sheets are faster", "To avoid authorization"], answer: 0, explain: "Propose, then book.", misconception: "Booking is the next project's job, after approval.", codeRef: "h4", concept: "Human approval" },
    { id: "q2", category: "concept", type: "mc", q: "Why are earlier proposals reserved?", options: ["So two people are never offered the same time", "To speed up the script", "Calendar requires it", "To delete old rows"], answer: 0, explain: "The calendar does not know about proposals.", misconception: "Only events are visible to getEvents().", codeRef: "h3", concept: "Reservations" },
    { id: "q3", category: "method", type: "mc", q: "Which call returns the events between two dates?", options: ["calendar.getEvents(start, end)", "calendar.getEventsBetween(start, end)", "CalendarApp.find(start, end)", "calendar.listEvents()"], answer: 0, explain: "Overlapping events, all-day included.", misconception: "getEventsForDay() is for one day.", codeRef: "h1", concept: "Reading events" },
    { id: "q4", category: "method", type: "mc", q: "What does getStartTime() return for an all-day event?", options: ["Midnight at the start of the day", "null", "An error", "The time the event was created"], answer: 0, explain: "So the whole day is busy.", misconception: "isAllDayEvent() tells you which kind it is.", codeRef: "h1", concept: "All-day events" },
    { id: "q5", category: "prediction", type: "predict", q: "Day Start 09:00, Slot Minutes 30, a free window starts at 10:15. What is the first possible start?", answer: "10:30", accept: ["10:30"], explain: "Rounded up to the grid.", misconception: "Not 10:15.", codeRef: "h2", concept: "Slot grid" },
    { id: "q6", category: "prediction", type: "predict", q: "An event runs 13:00–14:30 with a 15-minute buffer. When does the free time after it start?", answer: "14:45", accept: ["14:45"], explain: "End plus buffer.", misconception: "Not 14:30.", codeRef: "h1", concept: "Buffers" },
    { id: "q7", category: "debugging", type: "mc", q: "Every request suddenly gets No times available. What do you check first?", options: ["The settings: Working Days, Day Start/End and Days Ahead, by running List free times", "Gmail", "The trigger", "The requests' emails"], answer: 0, explain: "No free time means the settings or the calendar.", misconception: "Free Times shows what the script sees.", codeRef: "h5", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does the manifest use the calendar.readonly scope?", options: ["The script only reads the calendar, so it asks for no more access than it needs", "It is the only calendar scope", "Read-only is faster", "To hide events"], answer: 0, explain: "Least privilege.", misconception: "Booking would need the full scope.", codeRef: "h1", concept: "Scopes" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the afternoon test: return start.____() >= 12;", answer: "getHours", accept: ["getHours", "getHours()"], explain: "The hour in the script's time zone.", misconception: "getDay() is the weekday.", codeRef: "h2", concept: "Dates" },
    { id: "q10", category: "transfer", type: "short", q: "What else could you schedule with free-time search?", answer: "Interviews, office hours, maintenance windows, room bookings, tutoring, support calls.", rubric: ["Names what is scheduled", "Names the constraints (hours, length, buffer)", "Says who approves before booking"], explain: "Any time-boxed resource.", misconception: "It is not only for clients.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "appointment scheduling assistant", focus: "how free times are calculated with buffers and how options are chosen without clashes",
    planVars: { WHO: "clients booking consultations" },
    planTask: "I want a Google Apps Script that reads my Google Calendar and proposes up to three appointment times for {{WHO}} from a request sheet, inside working hours with buffers, without booking anything.",
    modifyVars: { FEATURES: "Different hours on Fridays; a draft email listing the options; skipping events marked as free" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the calendar read-only, keep reservations and never create events.",
    modifyTitle: "Grow the scheduling assistant", modifyWhen: "When your availability rules get more detailed.",
    symptom: "Two people were offered the same time",
    constraints: "Read-only calendar; buffer around events and proposals; slot grid; one option per day; rows with a Status skipped; nothing booked",
  }),
  tests: [
    { id: "t1", name: "Every request gets the right result", kind: "local", dataset: "sample", run: "proposeAppointments", expect: [OUT_CHECK, { type: "log", equals: LOG }], explain: "Options, no times and check request." },
    { id: "t2", name: "The calendar is never changed", kind: "local", dataset: "sample", runs: ["proposeAppointments", "listFreeTimes"], expect: [{ type: "calendarUnchanged" }, { type: "noInvites" }], explain: "Read-only." },
    { id: "t3", name: "Free times are right", kind: "local", dataset: "sample", run: "listFreeTimes", expect: [{ type: "sheetValues", sheet: "Free Times", range: "A1:D8", values: FREE }, { type: "log", equals: FREE_LOG }], explain: "Working hours minus busy times." },
    { id: "t4", name: "Impossible working hours stop the run", kind: "local", dataset: "invalid", run: "proposeAppointments", expect: [{ type: "throws", message: "Day End must be after Day Start." }, R_CELL("H3", "")], explain: "Fail before writing." },
    { id: "t5", name: "Running twice proposes nothing new", kind: "local", dataset: "sample", runs: ["proposeAppointments", "proposeAppointments"], expect: [OUT_CHECK], explain: "Rows with a Status are skipped." },
    { id: "t6", name: "Larger data: spaces, capitals, reversed dates", kind: "local", dataset: "larger", run: "proposeAppointments", expect: [R_CELL("H8", "Proposed"), R_CELL("I8", T(17, 15, 0)), R_CELL("H9", "Check request"), R_CELL("L9", "Latest is before Earliest.")], explain: "Messy requests still work or are explained." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupScheduling", "setupScheduling", "onOpen"], expect: [{ type: "menu", name: "Appointments", items: MENU }, { type: "rowCount", sheet: "Appointment Requests", rows: 2 }, { type: "rowCount", sheet: "Scheduling Settings", rows: 8 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real Google Calendar: propose times for yourself", kind: "manual", manual: "Install the script, run setupScheduling, and run proposeAppointments. Compare the options with your real calendar: each should be free, inside working hours, with a buffer around your meetings. Check that no event was created.", explain: "Checked against a real calendar." },
  ],
  extension: {
    title: "Draft the offer email",
    brief: "Add prepareOfferDrafts(): for each Proposed row without a draft, create a Gmail draft to the requester listing the options as text, and write the draft ID into a new Offer Draft column.",
    requirements: ["Never send.", "One draft per row, even when run again.", "Format times with Utilities.formatDate in the script's time zone."],
    acceptance: ["Dana's draft lists three times.", "A second run creates no drafts.", "All existing tests pass."],
    hints: ["Add the column header after Notes.", "Use GmailApp.createDraft(to, subject, body).", "The Gmail scope must be added to the manifest."],
  },
  reflection: ["How long does finding a time take you today?", "How much buffer do you need between meetings?", "Should the script ever book directly?", "How would you handle two calendars?", "What would you tell someone who gets no options?"],
  reliability: {
    runTwice: "Rows with a Status are skipped and their options are reserved, so a second run proposes nothing new and never offers a time twice.",
    missingData: "Impossible settings stop the run; invalid emails, lengths and dates mark the row Check request with a reason; no free time marks it No times available.",
    serviceFails: "Each row is written as it is handled; if Calendar fails, nothing is written, and rows already written keep their options for the next run.",
    permissions: "The current spreadsheet and read-only access to Google Calendar.",
    resources: "Writes Appointment Requests (Status, options, notes) and Free Times. Never creates, changes or deletes events; never sends invitations.",
    recovery: "Clear a row's Status and options to propose again; delete Free Times at any time.",
  },
  install: workInstall({
    calendar: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupScheduling() once: it creates Scheduling Settings and Appointment Requests with one practice request. Leave Calendar ID blank for your main calendar.",
    run: "proposeAppointments (or Appointments → Propose times after reloading); listFreeTimes to see what the script sees.",
    verify: "New requests get Proposed with up to three dates, No times available or Check request; your calendar has no new events.",
    troubleshoot: [
      { problem: "Calendar not found", fix: "The Calendar ID is wrong or the calendar is not shared with you; leave it blank for your default calendar." },
      { problem: "Every request says No times available", fix: "Check Working Days (comma-separated day names), Day Start/End and Days Ahead; run listFreeTimes." },
    ],
    reset: "Clear Status, Option 1–3 and Notes of the rows you want proposed again.",
  }),
  recording: {
    hook: "In this lesson we'll build an appointment assistant with Google Calendar and Apps Script: free times with buffers, three fair options per request, and nothing booked until you decide.",
    objectives: ["Read busy times", "Calculate free times", "Choose options without clashes", "Propose, never book"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Scrolling the calendar.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The week", show: "Calendar tab.", click: "Run tab → Calendar", type: "", highlight: "", explain: "Seven events.", expected: "The simulated calendar.", action: { tab: "run", sheet: "@calendar" } },
      { title: "Free times", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Cut out busy time.", expected: "freeTimes highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "List free times", show: "Run tab.", click: "Function menu → List free times → Run", type: "", highlight: "h1", explain: "Seven windows.", expected: "Free Times.", action: { tab: "run", run: "listFreeTimes", sheet: "Free Times" } },
      { title: "Options", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Grid, preference, clash.", expected: "optionsFor highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Propose", show: "Run tab.", click: "Function menu → Propose times for new requests → Run", type: "", highlight: "h4", explain: "Options in the rows.", expected: "Appointment Requests.", action: { tab: "run", run: "proposeAppointments", sheet: "Appointment Requests" } },
      { title: "No buffer", show: "Experiment 1.", click: "Experiments → No buffer", type: "", highlight: "h2", explain: "Back-to-back.", expected: "Dana at 11:00.", action: { tab: "experiments" } },
      { title: "Reservations", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Never twice.", expected: "reservedTimes highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → A time during the workshop", type: "", highlight: "h1", explain: "All-day events.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the scheduling assistant", type: "", highlight: "", explain: "Offer emails.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an appointment assistant that proposes without booking. Next, we'll create and update approved events from a sheet.",
    optional: "Show the larger dataset: a request with Latest before Earliest.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupScheduling.", "Run proposeAppointments and complete the read-only authorization.", "Compare the options with your calendar.", "Check that no event was created.", "Clear the practice row."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Find Free Appointment Times in Google Calendar",
    alt: "Propose Appointment Slots from Google Calendar with Apps Script",
    thumbnail: "A week calendar with grey busy blocks and three green proposed slots, text \"3 fair options, nothing booked\".",
    chapters: ["Finding a time by hand", "Reading busy times", "Free times and buffers", "The slot grid", "Preferences and days", "Reserving proposals", "Writing the options", "Debug the all-day event", "Extend with AI"],
  },
  officialReferences: [
    { label: "Calendar.getEvents()", url: "https://developers.google.com/apps-script/reference/calendar/calendar#getEvents(Date,Date)" },
    { label: "CalendarEvent class", url: "https://developers.google.com/apps-script/reference/calendar/calendar-event" },
    { label: "CalendarApp.getCalendarById()", url: "https://developers.google.com/apps-script/reference/calendar/calendar-app#getCalendarById(String)" },
    { label: "Authorization scopes", url: "https://developers.google.com/apps-script/concepts/scopes" },
  ],
  glossary: [
    ["Busy time", "An interval taken by a calendar event."],
    ["Free time", "Working hours minus busy times and buffers."],
    ["Buffer", "Minutes kept free before and after each event or proposal."],
    ["Slot grid", "The allowed start times: Day Start plus multiples of Slot Minutes."],
    ["Reservation", "A time already offered in the sheet, not yet in the calendar."],
    ["Read-only scope", "Permission to read a service without changing it."],
  ],
};
