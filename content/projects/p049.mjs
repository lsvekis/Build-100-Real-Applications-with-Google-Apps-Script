// Project 49 — Reminder and Deadline Management Application. Authored lesson content.
// Source code lives in collections/05-forms-calendar-tasks/project-049-reminder-deadline-management/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/05-forms-calendar-tasks/project-049-reminder-deadline-management/solution/Code.gs", import.meta.url), "utf8");
const S_DAYS = "  // Step 2: whole days from a to b, ignoring the time of day (negative when b is earlier).\n  return 0;";
const S_MSG = "  // Step 3: subject \"Deadlines: N overdue, M due soon\" and a body with an Overdue list, then a Due soon list.\n  return { subject: \"\", body: \"\" };";
const S_MARK = "  // Step 4: done → \"done\" once; no event → \"create\" from today on; a different date → \"move\"; otherwise \"none\".\n  return \"none\";";
const STAGE2 = stubFunctions(SRC, { reminderFor: S_MSG, markerAction: S_MARK });
const STAGE3 = stubFunctions(SRC, { markerAction: S_MARK });

const TODAY = { __date: "2026-03-16T04:00:00.000Z" };
const SET = [["Setting", "Value"], ["Reminder Days", 7], ["Calendar ID", "learner@example.com"]];
const H = ["Deadline ID", "Item", "Owner", "Due", "Status", "Calendar Event ID", "Last Reminder", "Notes"];
const ROWS = [H,
  ["D-101", "Submit expense report", "dana.kim@example.com", "2026-03-13", "Open", "", "", ""],
  ["D-102", "Renew software licence", "sam.rivera@example.com", "2026-03-18", "Open", "", "", ""],
  ["D-103", "Quarterly tax filing", "sam.rivera@example.com", "2026-03-31", "Open", "", "", ""],
  ["D-104", "Book venue", "keiko@sato.example", "2026-03-20", "Open", "ev-d104@virtual.calendar", "", ""],
  ["D-105", "Send newsletter", "dana.kim@example.com", "2026-03-17", "Done", "ev-d105@virtual.calendar", "", ""],
  ["D-106", "Order supplies", "keiko(at)sato.example", "2026-03-19", "Open", "", "", ""],
  ["D-107", "Update website", "dana.kim@example.com", "2026-03-16", "Open", "", "", ""],
  ["D-108", "Prepare slides", "keiko@sato.example", "", "Open", "", "", ""]];
const EVENTS = [
  { title: "Team stand-up", start: "2026-03-17 09:00", end: "2026-03-17 10:00" },
  { id: "ev-d104@virtual.calendar", title: "Due: Book venue", date: "2026-03-19", tags: { deadlineId: "D-104" } },
  { id: "ev-d105@virtual.calendar", title: "Due: Send newsletter", date: "2026-03-17", tags: { deadlineId: "D-105" } },
];
const CAL = { calendars: [{ id: "learner@example.com", name: "Learner", owned: true, events: EVENTS }] };
const ds = (label, sheets) => ({ label, sheets, calendar: CAL, gmail: { labels: [], threads: [] } });
const BASE = { "Deadline Settings": SET, "Deadlines": ROWS };
const DANA = "Hi Dana,\n\nOverdue:\n- Submit expense report (due Fri 13 Mar, 3 days ago)\n\nDue soon:\n- Update website (due today)\n\nThis reminder was prepared from the Deadlines sheet.";
const SAM = "Hi Sam,\n\nDue soon:\n- Renew software licence (due Wed 18 Mar, in 2 days)\n\nThis reminder was prepared from the Deadlines sheet.";
const KEIKO = "Hi Keiko,\n\nDue soon:\n- Book venue (due Fri 20 Mar, in 4 days)\n\nThis reminder was prepared from the Deadlines sheet.";
const REMIND_LOG = "Prepared 3 reminder draft(s) for 4 deadline(s): 1 overdue, 3 due within 7 days. Nothing was sent.";
const REMIND_AGAIN = "Prepared 0 reminder draft(s) for 0 deadline(s): 0 overdue, 0 due within 7 days. Nothing was sent.";
const GH = [["Last Reminder", "Notes"], [TODAY, ""], [TODAY, ""], ["", ""], [TODAY, ""], ["", ""], ["", "Error: invalid owner email"], [TODAY, ""], ["", "No due date"]];
const MARK_LOG = "Calendar markers: 3 created, 1 moved, 1 marked done, 0 unchanged. Nothing was deleted and no invitations were sent.";
const MARK_AGAIN = "Calendar markers: 0 created, 0 moved, 0 marked done, 5 unchanged. Nothing was deleted and no invitations were sent.";
const FCOL = [["Calendar Event ID"], [""], ["ev0002@virtual.calendar"], ["ev0003@virtual.calendar"], ["ev-d104@virtual.calendar"], ["ev-d105@virtual.calendar"], [""], ["ev0004@virtual.calendar"], [""]];
const MENU = ["Prepare reminder drafts→prepareReminders", "Update calendar markers→markDeadlinesInCalendar"];
const setCell = (a1, value) => ({ op: "setCell", sheet: "Deadlines", a1, value });
const D_CELL = (a1, value) => ({ type: "cell", sheet: "Deadlines", a1, value });
const DRAFTS_CHECK = [{ type: "draft", to: "dana.kim@example.com", subject: "Deadlines: 1 overdue, 1 due soon", includes: DANA }, { type: "draft", to: "sam.rivera@example.com", subject: "Deadlines: 1 due soon", includes: SAM }, { type: "draft", to: "keiko@sato.example", includes: KEIKO }, { type: "draftCount", count: 3 }, { type: "noSend" }];
const MARK_CHECK = [{ type: "sheetValues", sheet: "Deadlines", range: "F1:F9", values: FCOL }, { type: "event", title: "Due: Renew software licence", start: "2026-03-18 00:00", allDay: true, tags: { deadlineId: "D-102" } }, { type: "event", title: "Due: Book venue", start: "2026-03-20 00:00" }, { type: "event", title: "[Done] Due: Send newsletter" }, { type: "noInvites" }];
const WEEK_FN = `/** Logs how many open deadlines fall in each of the next four weeks. */
function deadlinesByWeek() {
  const ctx = context_();
  const weeks = [0, 0, 0, 0];
  ctx.rows.forEach(r => {
    const d = checkRow(r);
    if (d.problem || d.done) return;
    const days = daysBetween(ctx.today, d.due);
    if (days >= 0 && days < 28) weeks[Math.floor(days / 7)]++;
  });
  const text = weeks.map((n, i) => "week " + (i + 1) + ": " + n).join(", ");
  console.log(text);
  return text;
}`;
const TRACE = JSON.stringify([
  ["D-101 Submit expense report", "3 days overdue", "in Dana's draft; no new marker (in the past)"],
  ["D-102 Renew software licence", "due in 2 days", "in Sam's draft; marker created"],
  ["D-103 Quarterly tax filing", "due in 15 days", "no reminder yet; marker created"],
  ["D-104 Book venue", "marker on 19 Mar, due 20 Mar", "in Keiko's draft; marker moved"],
  ["D-105 Send newsletter", "Done", "marker renamed [Done]"],
  ["D-106 / D-108", "bad email / no due date", "explained in Notes"],
  ["D-107 Update website", "due today", "in Dana's draft; marker created"],
]);

export default {
  number: 49,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "A deadline manager for a shared sheet: it finds overdue and upcoming deadlines, prepares one Gmail reminder draft per owner (at most once a day), and keeps an all-day Google Calendar marker for every open deadline, created once, moved when the due date changes and marked [Done] when the work is finished. A daily trigger can run both steps every morning. Nothing is sent and nothing is deleted.",
  problem: "Deadlines live in a spreadsheet that nobody opens until it is too late. Reminders are typed by hand, people get the same nudge twice or not at all, and the calendar shows none of the dates the team actually works to.",
  audience: "Team leads, office managers, finance and HR teams, and anyone who owns a list of due dates.",
  value: "Every owner gets one clear reminder of what is late and what is coming, and every deadline shows up in the calendar where people already look.",
  preview: "With the sample data the Deadlines sheet has eight rows. Preparing reminders makes three drafts: Dana's lists one overdue expense report and the website due today, Sam's the licence due in two days and Keiko's the venue due in four. A bad email and a missing due date are explained in Notes. Updating markers creates three all-day events, moves the venue marker from the 19th to the 20th and renames the finished newsletter's marker to [Done] Due: Send newsletter.",
  prerequisites: ["Project 31 (Gmail drafts).", "Project 46 (calendar events with tags)."],
  services: ["SpreadsheetApp", "GmailApp", "CalendarApp", "Utilities", "ScriptApp (optional trigger)"],
  learningObjectives: [
    "Calculate whole days between dates in the script's time zone.",
    "Group deadlines by owner and prepare one reminder draft each.",
    "Remember what was reminded today so repeated runs do not nag twice.",
    "Create all-day calendar markers with tags and move them when dates change.",
    "Mark finished work in the calendar without deleting anything.",
    "Schedule the whole run every morning with a time-driven trigger.",
  ],
  concepts: {
    js: [
      { name: "Date.UTC() on local parts", text: "Turns two dates into day numbers so the time of day does not matter." },
      { name: "Grouping with an order array", text: "groups[owner] plus order keeps owners in sheet order." },
      { name: "Template building", text: "Lines joined with \\n and sections joined with blank lines." },
      { name: "Small decision functions", text: "markerAction() returns a word; the caller acts on it." },
      { name: "Ternary chains", text: "due today, due tomorrow, in N days or N days ago." },
    ],
    services: [
      { name: "GmailApp.createDraft()", text: "One reminder per owner." },
      { name: "Calendar.createAllDayEvent(title, date)", text: "A marker on the due date." },
      { name: "CalendarEvent.setAllDayDate(date)", text: "Moves a marker when the due date changes." },
      { name: "ScriptApp.newTrigger().timeBased().everyDays(1).atHour(8)", text: "The daily run (Triggers.gs)." },
    ],
    classes: [
      { name: "Deadline row", text: "Deadline ID, Item, Owner, Due, Status, Calendar Event ID, Last Reminder, Notes." },
      { name: "Reminder item", text: "{ row, item, due, days }; negative days are overdue." },
    ],
    methods: [
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "Prepared, never sent.", context: "Any (needs Gmail authorization)", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
      { name: "Calendar.createAllDayEvent(title, date)", returns: "CalendarEvent", params: "String, Date", text: "An all-day event on that date.", context: "Any (needs Calendar authorization)", doc: "https://developers.google.com/apps-script/reference/calendar/calendar#createAllDayEvent(String,Date)" },
      { name: "CalendarEvent.setAllDayDate(date)", returns: "CalendarEvent", params: "Date", text: "Moves an all-day event to another day.", context: "Any", doc: "https://developers.google.com/apps-script/reference/calendar/calendar-event#setAllDayDate(Date)" },
      { name: "CalendarEvent.getAllDayStartDate()", returns: "Date", params: "", text: "Midnight of the event's day.", context: "Any", doc: "https://developers.google.com/apps-script/reference/calendar/calendar-event#getAllDayStartDate()" },
      { name: "ClockTriggerBuilder.everyDays(n).atHour(h)", returns: "ClockTriggerBuilder", params: "Integer", text: "Every day between h and h+1.", context: "Real editor only", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#everyDays(Integer)" },
    ],
    mistakes: [
      "Subtracting Dates and dividing by 86,400,000 when one has a time of day.",
      "One email per deadline instead of one per owner.",
      "Reminding again every time the script runs.",
      "Creating a new marker every day instead of moving the existing one.",
      "Deleting markers of finished work, losing the history.",
    ],
    limitations: [
      "One owner per deadline; shared ownership needs one row each.",
      "Markers are created from today on; overdue deadlines get none.",
      "Status is Open or Done; other words count as open (investigation 1).",
      "The trigger is installed in the real editor; the simulator does not run triggers.",
    ],
  },
  requirements: [
    "Deadline Settings: Reminder Days, Calendar ID (blank = default).",
    "Deadlines: one row per deadline; Status Open or Done.",
    "prepareReminders(): one draft per owner with overdue and soon-due open deadlines not reminded today; Last Reminder and Notes written; never sent.",
    "markDeadlinesInCalendar(): an all-day marker per open deadline from today on, tagged with its ID; moved when the date changes; [Done] when finished; never deleted, no invitations.",
    "Triggers.gs: an optional daily trigger for dailyDeadlineRun().",
  ],
  entry: "prepareReminders",
  functions: [
    { name: "prepareReminders", label: "Prepare reminder drafts", file: "Code.gs" },
    { name: "markDeadlinesInCalendar", label: "Update calendar markers", file: "Code.gs" },
    { name: "dailyDeadlineRun", label: "Run both (what the trigger runs)", file: "Code.gs" },
    { name: "onOpen", label: "Add the Deadlines menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupDeadlines", label: "Create the sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Reminders and calendar markers" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for days, messages and markers" },
    { name: "Triggers.gs", path: "solution/Triggers.gs", role: "Optional: runs dailyDeadlineRun every morning (real Apps Script only)", runnable: false },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets with two practice deadlines" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Deadlines",
  outputSheet: "Deadlines",
  datasets: {
    sample: ds("Sample (8 deadlines, 2 markers already in the calendar)", BASE),
    larger: ds("Larger (spaces and capitals in owners, done typed in lower case, a deadline tomorrow)", Object.assign({}, BASE, { "Deadlines": ROWS.concat([["D-109", "Approve budget", " SAM.RIVERA@example.com ", "2026-03-17", "Open", "", "", ""], ["D-110", "File minutes", "keiko@sato.example", "2026-03-18", "done", "", "", ""]]) })),
    invalid: ds("Invalid (Reminder Days is zero)", Object.assign({}, BASE, { "Deadline Settings": [["Setting", "Value"], ["Reminder Days", 0], ["Calendar ID", ""]] })),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Dana's reminder draft", dataset: "sample", run: "prepareReminders", text: DANA, expect: [{ type: "draft", to: "dana.kim@example.com", includes: DANA }] },
    { label: "Execution log of markDeadlinesInCalendar", dataset: "sample", run: "markDeadlinesInCalendar", text: MARK_LOG, expect: [{ type: "log", equals: MARK_LOG }] },
  ],
  config: {
    sheets: ["Deadline Settings (Reminder Days, Calendar ID)", "Deadlines (one row per deadline)"],
    values: [{ key: "Reminder Days", value: "7", note: "deadlines due within this many days are reminded" }, { key: "tagKey", value: "deadlineId", note: "DL_CONFIG: links each marker to its row" }, { key: "markerPrefix / donePrefix", value: "Due: / [Done] ", note: "DL_CONFIG: marker titles" }],
    scriptProperties: [],
    folderIds: [{ key: "Calendar ID", note: "Deadline Settings; Calendar settings → Integrate calendar → Calendar ID; blank = default" }],
    api: "None. GmailApp, CalendarApp, SpreadsheetApp and Utilities are built-in services; ScriptApp is only used by the optional trigger.",
  },
  architecture: {
    stages: [
      { id: "rows", label: "Check rows", kind: "data", highlight: "h1", input: "Deadlines", output: "{ id, item, owner, due, done } or a problem", methods: ["Range.getValues()"], text: "Problems go to Notes.", errors: "Error: invalid owner email" },
      { id: "days", label: "Days until due", kind: "process", highlight: "h2", input: "Today, due", output: "-3, 0, 2 …", methods: ["Date.UTC()"], text: "Time of day ignored.", errors: "" },
      { id: "remind", label: "Reminder per owner", kind: "output", highlight: "h3", input: "Grouped items", output: "Gmail drafts", methods: ["GmailApp.createDraft()"], text: "Once a day.", errors: "" },
      { id: "markers", label: "Calendar markers", kind: "output", highlight: "h4", input: "Open deadlines", output: "All-day events", methods: ["Calendar.createAllDayEvent()", "CalendarEvent.setAllDayDate()"], text: "Create, move, done.", errors: "Calendar not found …" },
      { id: "trigger", label: "Every morning", kind: "output", highlight: "h5", input: "Clock", output: "dailyDeadlineRun", methods: ["ScriptApp.newTrigger()"], text: "Optional, real editor.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Check each row", file: "Code.gs", start: "function checkRow(r) {", end: "  return { id: id, item: item, owner: owner, due: r[DC.due], done: /^done$/i.test(String(r[DC.status]).trim()) };",
      explain: "A row needs an ID and an item, a valid owner address (trimmed and lower-cased) and a real due date. Anything else becomes a problem that prepareReminders() writes into Notes. Status counts as done only when it says Done.",
      why: "Bad rows are explained where people look, and never produce a broken email or event.",
      input: "D-106, keiko(at)sato.example", output: "{ problem: \"Error: invalid owner email\" }",
      methods: ["RegExp.prototype.test()", "String.prototype.toLowerCase()"], concepts: ["validation"],
      risks: "Status words other than Done count as open (investigation 1).",
      modify: "Accept Complete and Finished as done too." },
    { id: "h2", title: "Whole days between dates", file: "Code.gs", start: "function daysBetween(a, b) {", end: "  return Math.round((day(b) - day(a)) / 86400000);",
      explain: "Each date is turned into a day number from its year, month and day in the script's time zone, ignoring the time. The difference in days is then exact: 13 March is -3 days from 16 March whatever time either date has.",
      why: "\"Due today\" must mean today, not \"less than 24 hours from now\".",
      input: "16 Mar 09:00 → 13 Mar", output: "-3",
      methods: ["Date.UTC()", "Date.prototype.getDate()"], concepts: ["calendar days", "time zones"],
      risks: "Subtracting raw times would make a deadline due today at midnight look like yesterday.",
      modify: "Skip weekends when counting." },
    { id: "h3", title: "One reminder per owner", file: "Code.gs", start: "function reminderFor(owner, items) {", end: "  return { subject: subject, body: \"Hi \" + name + \",\\n\\n\" + parts.join(\"\\n\\n\") + \"\\n\\nThis reminder was prepared from the Deadlines sheet.\" };",
      explain: "An owner's items are split into overdue and due soon, each line saying how late or how close it is. The subject counts both. The greeting uses the first part of the email address.",
      why: "One readable message beats five separate nudges.",
      input: "Dana: expenses -3, website 0", output: "Deadlines: 1 overdue, 1 due soon",
      methods: ["Utilities.formatDate()", "Array.prototype.filter()"], concepts: ["message templates"],
      risks: "Listing done items would teach people to ignore the reminder.",
      modify: "Add a link to the sheet in the body." },
    { id: "h4", title: "Create, move or mark done", file: "Code.gs", start: "function markerAction(d, ev, today) {", end: "  return ev.getAllDayStartDate().getTime() !== d.due.getTime() ? \"move\" : \"none\";",
      explain: "A finished deadline's marker is renamed once. An open deadline without a marker gets one if it is due today or later. A marker on the wrong day is moved. Everything else is left alone.",
      why: "The calendar follows the sheet without ever creating duplicates or deleting history.",
      input: "Book venue: marker 19 Mar, due 20 Mar", output: "move",
      methods: ["CalendarEvent.getAllDayStartDate()", "CalendarEvent.getTitle()"], concepts: ["reconciliation"],
      risks: "Creating markers for overdue items fills past days with noise (investigation 3).",
      modify: "Colour markers red when the deadline is within two days." },
    { id: "h5", title: "Every morning", file: "Triggers.gs", start: "function installDailyDeadlineTrigger() {", end: "  ScriptApp.newTrigger(\"dailyDeadlineRun\").timeBased().everyDays(1).atHour(8).create();",
      explain: "The trigger is installed once, after checking that it does not exist yet. It runs dailyDeadlineRun(), which prepares reminders and updates markers, every day between 8 and 9 in the script's time zone.",
      why: "Reminders only help if they arrive before people start their day.",
      input: "No trigger", output: "A daily trigger",
      methods: ["ScriptApp.getProjectTriggers()", "ScriptApp.newTrigger()", "ClockTriggerBuilder.everyDays()", "ClockTriggerBuilder.atHour()"], concepts: ["scheduling", "idempotent setup"],
      risks: "Installing twice would run everything twice each morning; Last Reminder would still stop double drafts.",
      modify: "Run only on weekdays." },
  ],
  buildSteps: [
    { title: "Look at the deadlines", action: "Open Deadlines and the Calendar tab.", control: "Data tab", data: "Eight deadlines, two markers.", expected: "Which deadline is overdue?", explain: "The expense report, due 13 March.", checkpoint: { label: "Deadlines and markers are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Deadlines", rows: 9 }, { type: "eventCount", count: 3 }] } },
    { title: "Days until due", action: "Write daysBetween(). Click Check Step: it runs prepareReminders (messages come next).", control: "Check Step", code: STAGE2, expected: "Three drafts, the right rows reminded, problems in Notes.", explain: "Calendar days.", checkpoint: { label: "The right deadlines are picked", cases: [{ dataset: "sample", run: "prepareReminders", expect: [{ type: "sheetValues", sheet: "Deadlines", range: "G1:H9", values: GH }, { type: "log", equals: REMIND_LOG }] }] } },
    { title: "Write the reminders", action: "Write reminderFor(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Dana's draft lists one overdue and one due today.", explain: "One message per owner.", checkpoint: { label: "Drafts are right", cases: [{ dataset: "sample", run: "prepareReminders", expect: DRAFTS_CHECK }] } },
    { title: "Calendar markers", action: "Write markerAction(). Click Check Step: it updates the markers.", control: "Check Step", code: "@solution", expected: "Three created, one moved, one marked done.", explain: "Create, move, done.", checkpoint: { label: "Markers are right", cases: [{ dataset: "sample", run: "markDeadlinesInCalendar", expect: MARK_CHECK.concat([{ type: "log", equals: MARK_LOG }]) }] } },
    { title: "The daily run, twice", action: "Click Check Step: it runs dailyDeadlineRun twice.", control: "Check Step", code: "@solution", expected: "Still three drafts and six events.", explain: "Last Reminder and event IDs remember.", checkpoint: { label: "Repeated runs change nothing", cases: [{ dataset: "sample", runs: ["dailyDeadlineRun", "dailyDeadlineRun"], expect: [{ type: "draftCount", count: 3 }, { type: "eventCount", count: 6 }, { type: "log", includes: MARK_AGAIN }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A longer horizon", start: "sample", predict: { question: "Reminder Days becomes 16. What is the subject of Sam's draft?", choices: ["Deadlines: 2 due soon", "Deadlines: 1 due soon", "No draft"], answer: "Deadlines: 2 due soon" }, change: "Set Deadline Settings!B2 to 16.", ops: [{ op: "setCell", sheet: "Deadline Settings", a1: "B2", value: 16 }], run: "prepareReminders", expected: "The tax filing (15 days away) joins Sam's reminder.", expect: [{ type: "draft", to: "sam.rivera@example.com", subject: "Deadlines: 2 due soon", includes: "Quarterly tax filing (due Tue 31 Mar, in 15 days)" }], explain: "The horizon is a setting." },
    { id: "e2", title: "Dana files her expenses", start: "sample", predict: { question: "The expense report is marked Done. What is Dana's subject?", choices: ["Deadlines: 1 due soon", "Deadlines: 1 overdue, 1 due soon", "No draft"], answer: "Deadlines: 1 due soon" }, change: "Set Deadlines!E2 to Done.", ops: [setCell("E2", "Done")], run: "prepareReminders", expected: "Only the website is left in her reminder.", expect: [{ type: "draft", to: "dana.kim@example.com", subject: "Deadlines: 1 due soon" }], explain: "Done items are never reminded." },
    { id: "e3", title: "Already reminded", start: "sample", predict: { question: "Keiko was already reminded today. How many drafts are prepared?", choices: ["2", "3"], answer: "2" }, change: "Set Deadlines!G5 to today.", ops: [setCell("G5", "2026-03-16")], run: "prepareReminders", expected: "Dana and Sam only.", expect: [{ type: "draftCount", count: 2 }, { type: "log", includes: "Prepared 2 reminder draft(s)" }], explain: "Last Reminder stops nagging." },
    { id: "e4", title: "Licence renewed early", start: "sample", predict: { question: "The licence is Done before any marker exists. How many markers are created?", choices: ["2", "3"], answer: "2" }, change: "Set Deadlines!E3 to Done.", ops: [setCell("E3", "Done")], run: "markDeadlinesInCalendar", expected: "No marker for finished work.", expect: [{ type: "log", includes: "2 created" }, { type: "eventCount", titleIncludes: "Renew software licence", count: 0 }], explain: "Markers are for open deadlines." },
    { id: "e5", title: "An extension", start: "sample", predict: { question: "The expense report is now due 20 March. Does it get a marker?", choices: ["Yes", "No"], answer: "Yes" }, change: "Set Deadlines!D2 to 2026-03-20.", ops: [setCell("D2", "2026-03-20")], run: "markDeadlinesInCalendar", expected: "It is no longer overdue, so a marker is created on the 20th.", expect: [{ type: "event", title: "Due: Submit expense report", start: "2026-03-20 00:00" }, { type: "log", includes: "4 created" }], explain: "The date decides." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the run", objective: "Follow the deadlines through both steps.", instructions: "Use the trace, the drafts and the Calendar tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run both functions.", "Why does the expense report get no marker?", "What happens to the venue marker?"], verify: { answers: [{ q: "Why does the overdue expense report get no calendar marker? (a few words)", accept: ["it is in the past", "overdue", "the date has passed", "due date is in the past", "past"] }, { q: "To which day is the venue marker moved?", accept: ["20 March", "20 Mar", "Fri 20 Mar", "Friday", "the 20th", "20"] }, { q: "How many reminder drafts does Dana get?", accept: ["1", "one"] }] }, solution: { text: "Its date is in the past; Friday 20 March; one, listing both of her items." }, explanation: "Markers look forward; reminders group." },
    { id: "x2", kind: "modify", title: "Another marker label", objective: "Change the configuration.", instructions: "Title new markers Deadline – Item (with an en dash and spaces) by changing DL_CONFIG only.", starter: { dataset: "sample", code: "solution" }, expected: "Deadline – Renew software licence.", hints: ["Look at the top of Code.gs.", "markerPrefix.", "\"Deadline – \"."], verify: { cases: [{ dataset: "sample", run: "markDeadlinesInCalendar", expect: [{ type: "event", title: "Deadline – Renew software licence" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  markerPrefix: \"Due: \",", replace: "  markerPrefix: \"Deadline – \"," }] }, explanation: "Labels belong in configuration." },
    { id: "x3", kind: "build", title: "Deadlines by week", objective: "Reuse checkRow() and daysBetween().", instructions: "Add deadlinesByWeek(). It logs how many open deadlines fall in each of the next four weeks: week 1: 3, week 2: 0, week 3: 1, week 4: 0", starter: { dataset: "sample", code: "solution" }, expected: "week 1: 3, week 2: 0, week 3: 1, week 4: 0", hints: ["Use context_() and checkRow().", "Week = Math.floor(days / 7).", "Skip negative days."], verify: { cases: [{ dataset: "sample", run: "deadlinesByWeek", expect: [{ type: "log", equals: "week 1: 3, week 2: 0, week 3: 1, week 4: 0" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function context_() {", replace: WEEK_FN + "\n\nfunction context_() {" }] }, explanation: "Small helpers make new reports cheap." },
    { id: "x4", kind: "test", title: "Test the day count", objective: "Protect daysBetween() with a test.", instructions: "Add a test: from 16 March 09:00 to 17 March 08:00 is 1 day. Verify runs your tests on the real code and on a version that divides the raw time difference.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["daysBetween(new Date(2026, 2, 16, 9), new Date(2026, 2, 17, 8)).", "Expect 1.", "The raw difference is 23 hours."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return Math.round((day(b) - day(a)) / 86400000);", replace: "  return Math.floor((b - a) / 86400000);" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches raw time differences" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"bad rows are explained\"", replace: "    test_(\"tomorrow is one day away whatever the time\", () => {\n      assertEqual_(daysBetween(new Date(2026, 2, 16, 9), new Date(2026, 2, 17, 8)), 1);\n    }),\n    test_(\"bad rows are explained\"" }] }, explanation: "Calendar days and elapsed time are different things." },
    { id: "x5", kind: "extend", title: "Red for urgent", objective: "Use another CalendarEvent setter.", instructions: "When a marker is created for a deadline due within 2 days, colour it red with created.setColor(CalendarApp.EventColor.RED).", starter: { dataset: "sample", code: "solution" }, expected: "The licence (2 days) and the website (today) are red; the tax filing is not.", hints: ["After setTag().", "Use daysBetween(ctx.today, d.due) <= 2.", "CalendarApp.EventColor.RED."], verify: { cases: [{ dataset: "sample", run: "markDeadlinesInCalendar", expect: [{ type: "js", expr: "(() => { const ev = state.calendar.calendars[0].events; const c = (t) => (ev.find(e => e.title === t) || {}).color; return c('Due: Renew software licence') === '11' && c('Due: Update website') === '11' && c('Due: Quarterly tax filing') !== '11'; })()", label: "Urgent markers are red" }] }] }, solution: { patches: [{ file: "Code.gs", find: "      created.setTag(DL_CONFIG.tagKey, d.id);", replace: "      created.setTag(DL_CONFIG.tagKey, d.id);\n      if (daysBetween(ctx.today, d.due) <= 2) created.setColor(CalendarApp.EventColor.RED);" }] }, explanation: "Colour carries urgency at a glance." },
  ],
  investigations: [
    { id: "d1", title: "Reminded about finished work", scenario: "Sam renewed the licence and typed Completed in Status, but he still gets a reminder for it.", start: "sample", ops: [setCell("E3", "Completed")], expected: "Two drafts (Dana, Keiko)", actual: "Ran without an error, but Sam's draft still lists Renew software licence.", symptoms: ["A finished item is reminded", "Only rows with a different status word", "Done rows are fine"], objective: "Find why the deadline still counts as open.", hints: ["What does checkRow() treat as done?", "Read Status in row 3.", "Exact word."], cause: { question: "What is the cause?", options: ["Only the word Done counts as done; Completed is treated as open", "Sam's address is wrong", "Reminder Days is too long", "The draft was not saved"], answer: 0 }, fix: { solution: false, ops: [setCell("E3", "Done")] }, verify: { cases: [{ useCurrentState: true, run: "prepareReminders", expect: [{ type: "draftCount", count: 2 }] }] }, explanation: "The status vocabulary is part of the design. Use Done, or extend the check (exercise idea in card 1).", prevention: "Add data validation with Open and Done to the Status column." },
    { id: "d2", title: "Reminded twice a day", scenario: "After a refactor, running the reminders twice prepares six drafts instead of three.", start: "sample", patches: [{ file: "Code.gs", find: "    groups[owner].forEach(x => ctx.sh.getRange(x.row + 2, DC.reminded + 1).setValue(ctx.today));\n", replace: "" }], run: "prepareReminders", expected: "3 drafts after two runs", actual: "Ran without an error, but each run prepares the same three drafts and Last Reminder stays empty.", symptoms: ["Duplicate drafts", "Last Reminder is empty", "The log looks normal"], objective: "Find why reminders are not remembered.", hints: ["What does the skip rule read?", "Where is Last Reminder written?", "Compare with the original."], cause: { question: "What is the cause?", options: ["Last Reminder is no longer written, so every run sees the deadlines as not reminded today", "Gmail duplicates drafts", "The trigger runs twice", "daysBetween is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["prepareReminders", "prepareReminders"], expect: [{ type: "draftCount", count: 3 }] }] }, explanation: "The sheet is the memory; without it the daily trigger would nag every run.", prevention: "Run twice whenever you test a reminder." },
    { id: "d3", title: "Markers in the past", scenario: "After a change to markerAction(), the overdue expense report got a marker on 13 March, and next month every late item will too.", start: "sample", patches: [{ file: "Code.gs", find: "  if (!ev) return d.due >= today ? \"create\" : \"none\";", replace: "  if (!ev) return \"create\";" }], run: "markDeadlinesInCalendar", expected: "No marker for D-101", actual: "Ran without an error, but the log says 4 created and the calendar shows Due: Submit expense report on Friday 13 March.", symptoms: ["Markers on past days", "Only overdue rows", "Future markers are fine"], objective: "Find why overdue deadlines get markers.", hints: ["When should a marker be created?", "Which condition was removed?", "Compare with the original."], cause: { question: "What is the cause?", options: ["The due >= today check was removed, so overdue deadlines get markers in the past", "The calendar ID is wrong", "The tag is missing", "The status is Open"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "markDeadlinesInCalendar", expect: [{ type: "eventCount", titleIncludes: "Submit expense report", count: 0 }] }] }, explanation: "Markers help people plan; a marker in the past helps nobody. Overdue items belong in the reminder.", prevention: "Keep the overdue-marker test in Tests.gs." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why one reminder per owner instead of one per deadline?", options: ["One message with everything is easier to act on than many small ones", "Gmail limits drafts", "It is faster to code", "Owners prefer email"], answer: 0, explain: "Respect attention.", misconception: "More emails do not mean more action.", codeRef: "h3", concept: "Message design" },
    { id: "q2", category: "concept", type: "mc", q: "Why is a finished deadline's marker renamed instead of deleted?", options: ["The calendar keeps a record that the work was done, and renaming can be undone", "Deleting is not possible", "To save quota", "To send an invitation"], answer: 0, explain: "History matters.", misconception: "Nothing is ever deleted by these tools.", codeRef: "h4", concept: "Safe changes" },
    { id: "q3", category: "method", type: "mc", q: "Which call moves an all-day marker to another day?", options: ["event.setAllDayDate(date)", "event.setTime(date)", "event.move(date)", "calendar.moveEvent(id, date)"], answer: 0, explain: "The all-day setter.", misconception: "setTime() makes it a timed event.", codeRef: "h4", concept: "All-day events" },
    { id: "q4", category: "method", type: "mc", q: "Which builder runs a function every day around 8:00?", options: ["ScriptApp.newTrigger(fn).timeBased().everyDays(1).atHour(8).create()", "ScriptApp.daily(fn, 8)", "Utilities.schedule(fn, \"08:00\")", "ScriptApp.newTrigger(fn).onOpen()"], answer: 0, explain: "A clock trigger.", misconception: "atHour() picks the hour window.", codeRef: "h5", concept: "Triggers" },
    { id: "q5", category: "prediction", type: "predict", q: "Today is Monday 16 March. How many days is a deadline on Friday 13 March from today?", answer: "-3", accept: ["-3", "minus 3", "3 days ago"], explain: "Negative means overdue.", misconception: "Not 3.", codeRef: "h2", concept: "Day counts" },
    { id: "q6", category: "prediction", type: "predict", q: "Reminder Days is 7. Is a deadline 7 days away reminded today? (yes or no)", answer: "no", accept: ["no", "No"], explain: "days < 7 only.", misconception: "The window is 0–6 days.", codeRef: "h2", concept: "Windows" },
    { id: "q7", category: "debugging", type: "mc", q: "People say they get the same reminder twice a day. What do you check first?", options: ["Whether Last Reminder is being written, and whether two triggers exist", "The time zone of Gmail", "The marker titles", "The owner names"], answer: 0, explain: "Memory and schedule.", misconception: "Two triggers and no memory both cause it.", codeRef: "h5", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does markerAction() only return a word?", options: ["The decision can be tested with a fake event; the caller does the calendar work", "Apps Script cannot return objects", "To save memory", "Calendar requires it"], answer: 0, explain: "Decide, then act.", misconception: "Tests.gs uses fake events.", codeRef: "h4", concept: "Testable design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the skip rule: if (days >= ctx.settings.____) return;", answer: "reminderDays", accept: ["reminderDays"], explain: "The horizon setting.", misconception: "Not 7: it is configurable.", codeRef: "h3", concept: "Settings" },
    { id: "q10", category: "transfer", type: "short", q: "What other dates could you remind people about this way?", answer: "Contract renewals, certificate expiries, invoice due dates, review dates, licence renewals, birthdays.", rubric: ["Names the dates", "Names the owner field", "Says how repeats are prevented"], explain: "Any owned date.", misconception: "Not only project deadlines.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "deadline reminder manager", focus: "how deadlines are grouped into one reminder per owner and how calendar markers are created, moved and marked done",
    planVars: { WHAT: "contract renewals" },
    planTask: "I want a Google Apps Script that reads {{WHAT}} from a sheet, prepares one Gmail reminder draft per owner for overdue and upcoming items at most once a day, and keeps an all-day calendar marker per open item, running every morning.",
    modifyVars: { FEATURES: "Red markers for urgent items; a weekly summary for the manager; skipping weekends" },
    modifyTask: "Add these features: {{FEATURES}}. Keep drafts unsent, keep one reminder per owner per day and never delete markers.",
    modifyTitle: "Grow the deadline manager", modifyWhen: "When more teams use the sheet.",
    symptom: "People get the same reminder twice",
    constraints: "Calendar days in the script's time zone; one draft per owner per day; markers tagged, moved and marked done; nothing sent or deleted; optional daily trigger",
  }),
  tests: [
    { id: "t1", name: "Reminder drafts are right", kind: "local", dataset: "sample", run: "prepareReminders", expect: DRAFTS_CHECK.concat([{ type: "log", equals: REMIND_LOG }]), explain: "One per owner." },
    { id: "t2", name: "Rows remember the reminder and explain problems", kind: "local", dataset: "sample", run: "prepareReminders", expect: [{ type: "sheetValues", sheet: "Deadlines", range: "G1:H9", values: GH }], explain: "Last Reminder and Notes." },
    { id: "t3", name: "Running twice prepares nothing new", kind: "local", dataset: "sample", runs: ["prepareReminders", "prepareReminders"], expect: [{ type: "draftCount", count: 3 }, { type: "log", includes: REMIND_AGAIN }], explain: "Once a day." },
    { id: "t4", name: "Reminder Days of 0 stops the run", kind: "local", dataset: "invalid", run: "prepareReminders", expect: [{ type: "throws", message: "Reminder Days must be a whole number of 1 or more." }, { type: "draftCount", count: 0 }], explain: "Fail fast." },
    { id: "t5", name: "Calendar markers are right", kind: "local", dataset: "sample", run: "markDeadlinesInCalendar", expect: MARK_CHECK.concat([{ type: "log", equals: MARK_LOG }]), explain: "Create, move, done." },
    { id: "t6", name: "Larger data: messy owners and lower-case done", kind: "local", dataset: "larger", run: "dailyDeadlineRun", expect: [{ type: "draft", to: "sam.rivera@example.com", subject: "Deadlines: 2 due soon", includes: "Approve budget (due tomorrow)" }, { type: "eventCount", titleIncludes: "File minutes", count: 0 }], explain: "Trimmed, lower-cased; done is done." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupDeadlines", "setupDeadlines", "onOpen"], expect: [{ type: "menu", name: "Deadlines", items: MENU }, { type: "rowCount", sheet: "Deadlines", rows: 3 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real Gmail and Calendar: your own deadlines", kind: "manual", manual: "Install the script, run setupDeadlines, then prepareReminders and markDeadlinesInCalendar. Open Gmail Drafts (one draft to you) and Calendar (one all-day marker in two days). Change the due date and run markDeadlinesInCalendar again: the marker moves. Run installDailyDeadlineTrigger if you want it every morning; remove the trigger, drafts and markers afterwards.", explain: "Checked with real Gmail and Calendar." },
  ],
  extension: {
    title: "A weekly summary for the manager",
    brief: "Add a Manager setting and draftWeeklyDigest(): on Mondays, a draft to the manager listing every overdue deadline and its owner, prepared once per week.",
    requirements: ["Never send.", "Once per ISO week, remembered in Script Properties.", "Reuse checkRow() and daysBetween()."],
    acceptance: ["On a Monday the draft lists the overdue expense report and Dana.", "A second run the same week prepares nothing.", "All existing tests pass."],
    hints: ["new Date().getDay() === 1 is Monday.", "PropertiesService.getScriptProperties().", "Call it from dailyDeadlineRun()."],
  },
  reflection: ["Which deadlines does your team miss most often?", "How many days of warning do people need?", "Should overdue items go to a manager too?", "Where do people look first: inbox or calendar?", "What makes a reminder feel helpful rather than nagging?"],
  reliability: {
    runTwice: "Last Reminder stops a second draft on the same day, and stored event IDs with tags mean markers are moved or left alone, never duplicated.",
    missingData: "Rows without an ID or item, with a bad owner email or no due date are explained in Notes and skipped; a wrong Calendar ID or Reminder Days stops the run.",
    serviceFails: "Each owner's rows are stamped right after their draft, and each marker's ID right after it is created, so a failure part-way leaves a consistent sheet for the next run.",
    permissions: "The current spreadsheet, Gmail (drafts), Google Calendar (create and edit events) and script.scriptapp for the optional trigger.",
    resources: "Writes Last Reminder, Notes and Calendar Event ID; creates Gmail drafts and all-day events; renames and moves its own markers. Never sends, never deletes, never invites.",
    recovery: "Clear Last Reminder to remind again today; clear a Calendar Event ID to create a new marker; remove [Done] from a marker title by hand if needed.",
  },
  install: workInstall({
    calendar: true, gmail: true, triggers: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "Triggers.gs (optional)"],
    data: "Run setupDeadlines() once: it creates Deadline Settings and Deadlines with two practice deadlines owned by you.",
    run: "prepareReminders and markDeadlinesInCalendar (or the Deadlines menu after reloading). Run installDailyDeadlineTrigger once to do both every morning.",
    verify: "Gmail Drafts has one reminder to you; Calendar shows an all-day Due: marker; the sheet shows Last Reminder and Calendar Event ID.",
    troubleshoot: [
      { problem: "Calendar not found", fix: "The Calendar ID in Deadline Settings is wrong; leave it blank for your default calendar." },
      { problem: "A finished deadline is still reminded", fix: "Status must say Done exactly." },
    ],
    reset: "Delete the practice drafts and markers, remove the trigger with removeDailyDeadlineTrigger, and clear Last Reminder and Calendar Event ID.",
  }),
  recording: {
    hook: "In this lesson we'll build a deadline manager with Apps Script: one reminder draft per owner, calendar markers that move with the dates, and a trigger that does it every morning.",
    objectives: ["Count calendar days", "Group reminders by owner", "Keep calendar markers in step", "Schedule the daily run"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Missed deadlines.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The deadlines", show: "Data tab.", click: "Data tab → Deadlines", type: "", highlight: "", explain: "Eight rows.", expected: "The sheet.", action: { tab: "data" } },
      { title: "Days until due", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Calendar days.", expected: "daysBetween highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Prepare reminders", show: "Run tab.", click: "Function menu → Prepare reminder drafts → Run", type: "", highlight: "h3", explain: "Three drafts.", expected: "The Gmail tab.", action: { tab: "run", run: "prepareReminders", sheet: "@gmail" } },
      { title: "Markers", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Create, move, done.", expected: "markerAction highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Update markers", show: "Run tab.", click: "Function menu → Update calendar markers → Run", type: "", highlight: "h4", explain: "Three new, one moved.", expected: "The Calendar tab.", action: { tab: "run", run: "markDeadlinesInCalendar", sheet: "@calendar" } },
      { title: "An extension", show: "Experiment 5.", click: "Experiments → An extension", type: "", highlight: "h4", explain: "Dates decide.", expected: "A new marker.", action: { tab: "experiments" } },
      { title: "Every morning", show: "Card 5.", click: "Code tab → card 5", type: "", highlight: "h5", explain: "A clock trigger.", expected: "Triggers.gs highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Reminded twice a day", type: "", highlight: "h3", explain: "The sheet remembers.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the deadline manager", type: "", highlight: "", explain: "Weekly summaries.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a deadline manager. Next, we'll combine Forms, Calendar, Drive, Docs and drafts into one complete event and training system.",
    optional: "Show the larger dataset: an owner typed with spaces and capitals.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs, Tests.gs and Triggers.gs.", "Run setupDeadlines.", "Run prepareReminders and markDeadlinesInCalendar.", "Check Gmail Drafts and Calendar.", "Change a due date and update markers again.", "Remove the practice drafts, markers and trigger."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Deadline Reminders and Calendar Markers",
    alt: "Prepare Deadline Reminders and Calendar Markers with Apps Script",
    thumbnail: "A deadline sheet beside a calendar with Due: markers and a reminder draft, text \"Never miss a due date\".",
    chapters: ["Missed deadlines", "Checking rows", "Calendar days", "One reminder per owner", "Remembering reminders", "Calendar markers", "The daily trigger", "Debug the double reminders", "Extend with AI"],
  },
  officialReferences: [
    { label: "Calendar.createAllDayEvent()", url: "https://developers.google.com/apps-script/reference/calendar/calendar#createAllDayEvent(String,Date)" },
    { label: "CalendarEvent.setAllDayDate()", url: "https://developers.google.com/apps-script/reference/calendar/calendar-event#setAllDayDate(Date)" },
    { label: "GmailApp.createDraft()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
    { label: "Time-driven triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable#time-driven_triggers" },
  ],
  glossary: [
    ["Deadline", "A date by which an item must be done, owned by one person."],
    ["Horizon", "How many days ahead deadlines are reminded."],
    ["Calendar day", "A date regardless of the time of day."],
    ["Marker", "An all-day calendar event that shows a deadline."],
    ["Time-driven trigger", "An Apps Script trigger that runs a function on a schedule."],
    ["Digest", "One message that collects several items for one person."],
  ],
};
