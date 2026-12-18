// Project 46 — Google Calendar Event Management Tool. Authored lesson content.
// Source code lives in collections/05-forms-calendar-tasks/project-046-calendar-event-management-tool/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/05-forms-calendar-tasks/project-046-calendar-event-management-tool/solution/Code.gs", import.meta.url), "utf8");
const S_SPEC = "  // Step 2: turn the row into { title, start, end, location, description, guests }, or { error } when the title, date, times or guests are wrong.\n  return { error: \"toSpec is not written yet\" };";
const S_DIFF = "  // Step 3: list the fields that differ between the calendar event and the row: title, start time, end time, location, description, guests.\n  return [];";
const S_APPLY = "  // Step 4: for rows with Approved = Yes create or update the event (tag it with the Event ID; sendInvites false); for Approved = Cancelled rename it. Write Status, Calendar Event ID and Last Synced.\n  console.log(\"applyApprovedEvents is not written yet.\");";
const STAGE2 = stubFunctions(SRC, { differences: S_DIFF, applyApprovedEvents: S_APPLY });
const STAGE3 = stubFunctions(SRC, { applyApprovedEvents: S_APPLY });

const T = (day, hh, mm) => ({ __date: "2026-03-" + String(day).padStart(2, "0") + "T" + String(hh + 4).padStart(2, "0") + ":" + String(mm || 0).padStart(2, "0") + ":00.000Z" });
const NOW = T(16, 9, 0);
const SET = [["Setting", "Value"], ["Calendar ID", "learner@example.com"]];
const H = ["Event ID", "Title", "Date", "Start", "End", "Location", "Description", "Guests", "Approved", "Status", "Calendar Event ID", "Last Synced"];
const ROWS = [H,
  ["E-101", "Onboarding: Week 1", "2026-03-17", "15:00", "16:30", "Room 2", "Welcome session for new starters.", "", "Yes", "Created", "ev-e101@virtual.calendar", T(12, 10, 0)],
  ["E-102", "Apps Script clinic", "2026-03-19", "12:00", "13:00", "Room 1", "Bring your questions.", "ana.silva@example.com, ben@lakeside.example", "Yes", "", "", ""],
  ["E-103", "Team retro", "2026-03-17", "13:30", "14:00", "Room 3", "", "", "Yes", "", "", ""],
  ["E-104", "Budget follow-up", "2026-03-20", "10:00", "10:30", "Room 1", "", "", "", "", "", ""],
  ["E-105", "Vendor demo", "2026-03-20", "11:00", "10:00", "Room 2", "", "", "Yes", "", "", ""],
  ["E-106", "Product launch prep", "2026-03-19", "16:00", "17:00", "Room 1", "", "", "Cancelled", "Created", "ev-e106@virtual.calendar", T(12, 10, 5)]];
const ev = (title, day, sh, sm, eh, em, extra) => Object.assign({ title, start: "2026-03-" + day + " " + sh + ":" + sm, end: "2026-03-" + day + " " + eh + ":" + em }, extra || {});
const EVENTS = [
  ev("Team stand-up", 17, "09", "00", "10", "00"),
  ev("Client review", 17, "13", "00", "14", "30"),
  { title: "Spring Product Workshop", date: "2026-03-18" },
  ev("Budget planning", 19, "09", "30", "11", "30"),
  ev("1:1 with Sam", 19, "15", "00", "16", "00"),
  ev("Lunch and learn", 20, "12", "00", "13", "00"),
  ev("Quarter close", 20, "14", "00", "17", "00"),
  ev("Onboarding: Week 1", 17, "15", "00", "16", "00", { id: "ev-e101@virtual.calendar", location: "Room 2", description: "Welcome session for new starters.", tags: { sheetEventId: "E-101" } }),
  ev("Product launch prep", 19, "16", "00", "17", "00", { id: "ev-e106@virtual.calendar", location: "Room 1", tags: { sheetEventId: "E-106" } }),
];
const CAL = (events) => ({ calendars: [{ id: "learner@example.com", name: "Learner", owned: true, events }] });
const ds = (label, sheets, calendar) => ({ label, sheets, calendar });
const BASE = { "Event Settings": SET, "Event Requests": ROWS };
const PREVIEW = [["Status"], ["Ready to update: end time"], ["Ready to create"], ["Conflict with Client review"], ["Ready to create"], ["Error: End is not after Start"], ["Ready to mark cancelled"]];
const PREVIEW_LOG = "Preview: 2 to create, 1 to update, 1 to mark cancelled, 1 conflict(s), 1 error(s), 0 unchanged. Nothing was changed in Calendar.";
const APPLIED = [["Status", "Calendar Event ID", "Last Synced"],
  ["Updated: end time", "ev-e101@virtual.calendar", NOW],
  ["Created", "ev0008@virtual.calendar", NOW],
  ["Conflict with Client review", "", ""],
  ["Waiting for approval", "", ""],
  ["Error: End is not after Start", "", ""],
  ["Marked cancelled", "ev-e106@virtual.calendar", NOW]];
const APPLY_LOG = "Applied: 1 created, 1 updated, 1 marked cancelled, 3 skipped. No invitations were sent and nothing was deleted.";
const APPLY_AGAIN = "Applied: 0 created, 0 updated, 0 marked cancelled, 3 skipped. No invitations were sent and nothing was deleted.";
const MENU = ["Preview changes→previewEvents", "Apply approved rows→applyApprovedEvents"];
const setCell = (a1, value) => ({ op: "setCell", sheet: "Event Requests", a1, value });
const E_CELL = (a1, value) => ({ type: "cell", sheet: "Event Requests", a1, value });
const PREVIEW_CHECK = { type: "sheetValues", sheet: "Event Requests", range: "J1:J7", values: PREVIEW };
const APPLY_CHECK = { type: "sheetValues", sheet: "Event Requests", range: "J1:L7", values: APPLIED };
const AGENDA_FN = `/** Logs the sheet's events that are in the calendar, in time order. */
function listSheetEvents() {
  const ctx = context_();
  const lines = ctx.rows.filter(r => String(r[COL.eventId]).trim())
    .map(r => ctx.cal.getEventById(String(r[COL.eventId]).trim()))
    .filter(e => e)
    .sort((a, b) => a.getStartTime() - b.getStartTime())
    .map(e => Utilities.formatDate(e.getStartTime(), Session.getScriptTimeZone(), "EEE HH:mm") + " " + e.getTitle());
  console.log(lines.join("; "));
  return lines;
}`;
const TRACE = JSON.stringify([
  ["E-101 Onboarding", "has an event; the row now ends at 16:30", "Ready to update: end time"],
  ["E-102 Apps Script clinic", "no event yet; Thursday 12:00 is free", "Ready to create"],
  ["E-103 Team retro", "Tuesday 13:30 overlaps Client review", "Conflict"],
  ["E-104 Budget follow-up", "free, but Approved is empty", "Ready to create (apply waits)"],
  ["E-105 Vendor demo", "ends before it starts", "Error"],
  ["E-106 Product launch prep", "Approved = Cancelled", "Ready to mark cancelled"],
]);

export default {
  number: 46,
  difficulty: "Intermediate",
  learningMinutes: 65,
  quickVideoMinutes: 9,
  completeVideoMinutes: 24,
  description: "An event manager that keeps Google Calendar in step with a sheet of event requests. Preview checks every row (times, guests, conflicts with other events, what would change) without touching the calendar. Apply then creates or updates only the rows marked Approved, tags each event with its sheet ID, adds guests without sending invitations, and marks cancelled events by renaming them. Nothing is ever deleted.",
  problem: "Team events are typed into the calendar by hand from emails and spreadsheets. Times drift out of step, double bookings go unnoticed, nobody knows which calendar event belongs to which request, and cancelling means deleting something that cannot be brought back.",
  audience: "Office managers, training coordinators, team leads and anyone who runs a shared schedule from a sheet.",
  value: "The sheet becomes the single place to plan events; the calendar follows it only after a person approves, and every change is visible in the Status column first.",
  preview: "With the sample data the Event Requests sheet has six rows. Two were created before: the onboarding session now ends 30 minutes later, and the product launch prep is marked Cancelled. Preview shows two events to create, one update, one cancellation, a conflict between the team retro and the client review, and a vendor demo that ends before it starts. Apply updates the onboarding, creates the clinic with two guests (no invitations), skips the unapproved budget follow-up, and renames the launch prep to [Cancelled] Product launch prep.",
  prerequisites: ["Project 45 (reading Google Calendar).", "Project 20 or any project with a preview-then-apply pattern."],
  services: ["CalendarApp", "SpreadsheetApp"],
  learningObjectives: [
    "Create calendar events from sheet rows with CalendarApp.createEvent() and its options.",
    "Link each event to its row with an event tag and the stored event ID.",
    "Detect conflicts with Calendar.getEvents() before creating or moving an event.",
    "Compare an existing event with its row and update only the fields that changed.",
    "Separate preview from apply, and apply only rows a person approved.",
    "Cancel without deleting, and add guests without sending invitations.",
  ],
  concepts: {
    js: [
      { name: "Column constants", text: "COL.title instead of r[1] makes the code readable when columns move." },
      { name: "Plan objects", text: "planRow() returns { action, message, … }; preview and apply share it." },
      { name: "Regular expressions", text: "Times like 09:30 and guest emails are validated." },
      { name: "Date.prototype.getTime()", text: "Two Dates are equal when their times are equal, not with ===." },
      { name: "Fake objects in tests", text: "A small object with getEvents() replaces the calendar in unit tests." },
    ],
    services: [
      { name: "Calendar.createEvent(title, start, end, options)", text: "options: location, description, guests, sendInvites." },
      { name: "CalendarEvent.setTag() and getTag()", text: "A private key/value on the event: the sheet's Event ID." },
      { name: "CalendarApp.getEventById()", text: "Finds the event stored in the row." },
      { name: "CalendarEvent.setTime(), setTitle(), setLocation(), addGuest()", text: "Updates in place; addGuest() sends no email." },
    ],
    classes: [
      { name: "Event request row", text: "Event ID, Title, Date, Start, End, Location, Description, Guests, Approved, Status, Calendar Event ID, Last Synced." },
      { name: "Plan", text: "{ action: create | update | cancel | none | conflict | error, message, spec, event, changes }." },
    ],
    methods: [
      { name: "Calendar.createEvent(title, startTime, endTime, options)", returns: "CalendarEvent", params: "String, Date, Date, Object", text: "Creates the event; sendInvites: false sends nothing.", context: "Any (needs Calendar authorization)", doc: "https://developers.google.com/apps-script/reference/calendar/calendar#createEvent(String,Date,Date,Object)" },
      { name: "CalendarEvent.setTag(key, value)", returns: "CalendarEvent", params: "String, String", text: "Stores the sheet's Event ID on the event.", context: "Any", doc: "https://developers.google.com/apps-script/reference/calendar/calendar-event#setTag(String,String)" },
      { name: "CalendarApp.getEventById(iCalId)", returns: "CalendarEvent", params: "String", text: "Null when the event no longer exists.", context: "Any", doc: "https://developers.google.com/apps-script/reference/calendar/calendar-app#getEventById(String)" },
      { name: "CalendarEvent.setTime(startTime, endTime)", returns: "CalendarEvent", params: "Date, Date", text: "Moves or resizes the event.", context: "Any", doc: "https://developers.google.com/apps-script/reference/calendar/calendar-event#setTime(Date,Date)" },
      { name: "CalendarEvent.addGuest(email)", returns: "CalendarEvent", params: "String", text: "Adds a guest without sending an invitation email.", context: "Any", doc: "https://developers.google.com/apps-script/reference/calendar/calendar-event#addGuest(String)" },
    ],
    mistakes: [
      "Creating the event again on every run because the event ID was not stored.",
      "Counting the event's own old time as a conflict when moving it.",
      "Comparing two Dates with === (always false for different objects).",
      "Deleting cancelled events, losing the guest list and history.",
      "Passing sendInvites: true while testing, emailing real people.",
    ],
    limitations: [
      "One calendar; recurring events are not managed.",
      "Guests are only added, never removed; remove them in Calendar.",
      "Conflicts are checked against the same calendar only.",
      "If someone deletes an event in Calendar, the row says Missing in calendar; it is not recreated automatically.",
    ],
  },
  requirements: [
    "Event Settings: Calendar ID (blank = default calendar).",
    "Event Requests: one row per event; Approved is Yes, Cancelled or empty.",
    "previewEvents(): write what would happen into Status for every row; never change Calendar.",
    "applyApprovedEvents(): create (with tag, guests, no invitations), update changed fields, or mark cancelled, only for approved rows; write Status, Calendar Event ID and Last Synced; skip conflicts and errors.",
    "Never delete events and never send invitations.",
  ],
  entry: "previewEvents",
  functions: [
    { name: "previewEvents", label: "Preview changes", file: "Code.gs" },
    { name: "applyApprovedEvents", label: "Apply approved rows", file: "Code.gs" },
    { name: "onOpen", label: "Add the Events menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupEventSheets", label: "Create the sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Plans, preview, apply" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests with a fake calendar" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets with a practice row" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the calendar scope", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Event Requests",
  outputSheet: "Event Requests",
  datasets: {
    sample: ds("Sample (6 requests, 2 already in the calendar)", BASE, CAL(EVENTS)),
    larger: ds("Larger (spaces and capitals in guests, a time typed 9:00, a bad guest)", Object.assign({}, BASE, { "Event Requests": ROWS.concat([["E-107", "  Mentoring  ", "2026-03-20", "9:00", "9:30", "Room 4", "", " MAYA.CHEN@example.com ; keiko@sato.example ", "Yes", "", "", ""], ["E-108", "Interview", "2026-03-19", "14:00", "14:45", "Room 2", "", "hr(at)example.com", "Yes", "", "", ""]]) }), CAL(EVENTS)),
    invalid: ds("Invalid (the Calendar ID points to no calendar)", Object.assign({}, BASE, { "Event Settings": [["Setting", "Value"], ["Calendar ID", "team-calendar@group.calendar.example"]] }), CAL(EVENTS)),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Status after previewEvents", dataset: "sample", run: "previewEvents", table: PREVIEW, expect: [PREVIEW_CHECK, { type: "calendarUnchanged" }] },
    { label: "Execution log of applyApprovedEvents", dataset: "sample", run: "applyApprovedEvents", text: APPLY_LOG, expect: [{ type: "log", equals: APPLY_LOG }] },
  ],
  config: {
    sheets: ["Event Settings (Calendar ID)", "Event Requests (one row per event; Approved: Yes, Cancelled or empty)"],
    values: [{ key: "tagKey", value: "sheetEventId", note: "EVT_CONFIG: the event tag that stores the row's Event ID" }, { key: "cancelPrefix", value: "[Cancelled] ", note: "EVT_CONFIG: added to the title instead of deleting" }, { key: "sendInvites", value: "false", note: "guests are added, nobody is emailed" }],
    scriptProperties: [],
    folderIds: [{ key: "Calendar ID", note: "Event Settings; Calendar settings → Integrate calendar → Calendar ID; blank = your default calendar" }],
    api: "None. CalendarApp and SpreadsheetApp are built-in services.",
  },
  architecture: {
    stages: [
      { id: "rows", label: "Rows to specs", kind: "data", highlight: "h1", input: "Event Requests", output: "{ title, start, end, guests } or { error }", methods: ["Range.getValues()"], text: "Validated first.", errors: "Error: End is not after Start" },
      { id: "plan", label: "Plan each row", kind: "process", highlight: "h2", input: "Spec, calendar", output: "create / update / cancel / conflict", methods: ["CalendarApp.getEventById()", "Calendar.getEvents()"], text: "Read-only.", errors: "Missing in calendar …" },
      { id: "diff", label: "What changed", kind: "process", highlight: "h3", input: "Event, spec", output: "[\"end time\"]", methods: ["CalendarEvent.getStartTime()", "CalendarEvent.getGuestList()"], text: "Only changed fields.", errors: "" },
      { id: "apply", label: "Apply approved", kind: "output", highlight: "h4", input: "Plans", output: "Events created, updated, renamed", methods: ["Calendar.createEvent()", "CalendarEvent.setTag()", "CalendarEvent.setTime()"], text: "Approved rows only; no invitations.", errors: "" },
      { id: "status", label: "Status in the sheet", kind: "output", highlight: "h5", input: "Results", output: "Status, Calendar Event ID, Last Synced", methods: ["Range.setValues()"], text: "The sheet remembers.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "A row becomes an event spec", file: "Code.gs", start: "function toSpec(r) {", end: "  return { title: title, start: start, end: end, location: String(r[COL.location]).trim(), description: String(r[COL.description]).trim(), guests: guests };",
      explain: "Each field is checked in turn: a title, a real date, times that look like 09:30 (or time values), an end after the start and valid guest emails. The first problem becomes { error }, which the preview shows in Status. Start and end are built on the row's date in the script's time zone.",
      why: "Bad rows are explained in the sheet instead of creating broken events.",
      input: "Vendor demo, 11:00–10:00", output: "{ error: \"End is not after Start\" }",
      methods: ["RegExp.prototype.exec()", "String.prototype.split()"], concepts: ["validation", "parsing"],
      risks: "Accepting \"9\" as a time would create events at midnight.",
      modify: "Allow a Duration column instead of End." },
    { id: "h2", title: "Plan the row before doing anything", file: "Code.gs", start: "function planRow(r, cal) {", end: "  return { action: \"update\", message: \"Ready to update: \" + changes.join(\", \"), spec: spec, event: existing, changes: changes };",
      explain: "planRow() only reads. A stored Calendar Event ID that no longer exists is reported. Cancelled rows are checked first. Otherwise the row's time is checked against every other event; the row's own event (same ID or same tag) is not a conflict. Then the row is new (create), unchanged, or different (update with the list of changes).",
      why: "Preview and apply share the same decision, so what you preview is what you get.",
      input: "E-103 Team retro, Tue 13:30–14:00", output: "Conflict with Client review",
      methods: ["CalendarApp.getEventById()", "Calendar.getEvents()", "CalendarEvent.getTag()"], concepts: ["plan then act", "conflict detection"],
      risks: "Without excluding the row's own event, moving it by 30 minutes would conflict with itself.",
      modify: "Allow conflicts when a column says Allow overlap." },
    { id: "h3", title: "Only what changed", file: "Code.gs", start: "function differences(ev, spec) {", end: "  if (spec.guests.some(g => have.indexOf(g) < 0)) out.push(\"guests\");",
      explain: "Each field of the calendar event is compared with the row. Times are compared with getTime(), because two Date objects are never === each other. Guests count as changed only when the row lists someone not yet on the event.",
      why: "The Status tells you exactly what apply will change; unchanged events are left alone.",
      input: "Onboarding ends 16:00 in Calendar, 16:30 in the sheet", output: "[\"end time\"]",
      methods: ["CalendarEvent.getStartTime()", "CalendarEvent.getEndTime()", "CalendarEvent.getGuestList()", "Date.prototype.getTime()"], concepts: ["diffing", "equality"],
      risks: "Comparing Dates with !== reports every event as changed.",
      modify: "Report the old and new value: end time 16:00 → 16:30." },
    { id: "h4", title: "Create with a tag, no invitations", file: "Code.gs", start: "      const ev = ctx.cal.createEvent(plan.spec.title, plan.spec.start, plan.spec.end, { location: plan.spec.location, description: plan.spec.description, guests: plan.spec.guests.join(\",\"), sendInvites: false });", end: "      eventId = ev.getId(); status = \"Created\"; synced = new Date(); created++;",
      explain: "Approved new rows become events with their location, description and guests; sendInvites: false means nobody is emailed. The tag stores the sheet's Event ID on the event, and the event's ID goes back into the row.",
      why: "Two links, one in each direction: the row knows its event and the event knows its row.",
      input: "E-102 Apps Script clinic", output: "Created, ev0008@virtual.calendar",
      methods: ["Calendar.createEvent()", "CalendarEvent.setTag()", "CalendarEvent.getId()"], concepts: ["linking records", "safe defaults"],
      risks: "Forgetting to store the ID creates a duplicate on every run.",
      modify: "Colour events by Location with setColor()." },
    { id: "h5", title: "Write the result back", file: "Code.gs", start: "    ctx.sh.getRange(i + 2, COL.status + 1, 1, 3).setValues([[status, eventId, synced]]);", end: "  console.log(\"Applied: \" + created + \" created, \" + updated + \" updated, \" + cancelled + \" marked cancelled, \" + skipped + \" skipped. No invitations were sent and nothing was deleted.\");",
      explain: "Every row gets its Status, its Calendar Event ID and Last Synced in one call. Rows that were skipped keep their ID and date, and their Status says why.",
      why: "The sheet is the audit trail: you can see what happened to every request.",
      input: "6 rows", output: "Updated, Created, Conflict, Waiting for approval, Error, Marked cancelled",
      methods: ["Range.setValues()"], concepts: ["audit trail"],
      risks: "Writing only successes would hide why the retro was not created.",
      modify: "Add a run log sheet with one line per change." },
  ],
  buildSteps: [
    { title: "Look at the requests", action: "Open Event Requests and the Calendar tab.", control: "Data tab", data: "Six requests; two already have events.", expected: "Which request clashes with the calendar?", explain: "The team retro and the client review.", checkpoint: { label: "Requests and events are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Event Requests", rows: 7 }, { type: "eventCount", count: 9 }] } },
    { title: "Rows to specs", action: "Write toSpec(). Click Check Step: it runs previewEvents.", control: "Check Step", code: STAGE2, expected: "Ready to create, a conflict and an error.", explain: "Validated rows.", checkpoint: { label: "The preview finds creates, conflicts and errors", cases: [{ dataset: "sample", run: "previewEvents", expect: [E_CELL("J3", "Ready to create"), E_CELL("J4", "Conflict with Client review"), E_CELL("J6", "Error: End is not after Start"), { type: "calendarUnchanged" }] }] } },
    { title: "What changed", action: "Write differences(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "The onboarding row is Ready to update: end time.", explain: "Only changed fields.", checkpoint: { label: "The whole preview is right", cases: [{ dataset: "sample", run: "previewEvents", expect: [PREVIEW_CHECK, { type: "log", equals: PREVIEW_LOG }] }] } },
    { title: "Apply approved rows", action: "Write applyApprovedEvents(). Click Check Step.", control: "Check Step", code: "@solution", expected: "One created, one updated, one marked cancelled.", explain: "Approved rows only.", checkpoint: { label: "Events are applied", cases: [{ dataset: "sample", run: "applyApprovedEvents", expect: [APPLY_CHECK, { type: "event", title: "Apps Script clinic", start: "2026-03-19 12:00", location: "Room 1", tags: { sheetEventId: "E-102" } }, { type: "event", title: "[Cancelled] Product launch prep" }, { type: "noInvites" }] }] } },
    { title: "Apply again", action: "Click Check Step: it applies twice.", control: "Check Step", code: "@solution", expected: "Nothing new; still nine plus one events.", explain: "IDs and tags remember.", checkpoint: { label: "Repeated runs change nothing", cases: [{ dataset: "sample", runs: ["applyApprovedEvents", "applyApprovedEvents"], expect: [{ type: "eventCount", count: 10 }, { type: "log", equals: APPLY_AGAIN }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Move the retro", start: "sample", predict: { question: "The team retro moves to 14:30–15:00. What does the preview say?", choices: ["Ready to create", "Conflict with Client review", "Conflict with Onboarding: Week 1"], answer: "Ready to create" }, change: "Set Event Requests!D4 to 14:30 and E4 to 15:00.", ops: [setCell("D4", "14:30"), setCell("E4", "15:00")], run: "previewEvents", expected: "14:30 is exactly when the review ends, so there is no overlap.", expect: [E_CELL("J4", "Ready to create")], explain: "Touching is not overlapping." },
    { id: "e2", title: "Approve the follow-up", start: "sample", predict: { question: "Approved for the budget follow-up becomes Yes. How many events are created?", choices: ["2", "1", "0"], answer: "2" }, change: "Set Event Requests!I5 to Yes.", ops: [setCell("I5", "Yes")], run: "applyApprovedEvents", expected: "The clinic and the follow-up are created.", expect: [E_CELL("J5", "Created"), { type: "log", includes: "2 created" }], explain: "Approval is the gate." },
    { id: "e3", title: "A new room", start: "sample", predict: { question: "The onboarding moves to Room 5 as well. What does the preview say?", choices: ["Ready to update: end time, location", "Ready to update: location", "Ready to create"], answer: "Ready to update: end time, location" }, change: "Set Event Requests!F2 to Room 5.", ops: [setCell("F2", "Room 5")], run: "previewEvents", expected: "Both changes are listed.", expect: [E_CELL("J2", "Ready to update: end time, location")], explain: "Each field is compared." },
    { id: "e4", title: "Someone deleted the event", start: "sample", predict: { question: "The onboarding's Calendar Event ID points to an event that is gone. What happens on apply?", choices: ["The row says Missing in calendar", "A new event is created", "The script stops"], answer: "The row says Missing in calendar" }, change: "Set Event Requests!K2 to an ID that does not exist.", ops: [setCell("K2", "ev-deleted@virtual.calendar")], run: "applyApprovedEvents", expected: "The row is reported, not recreated.", expect: [E_CELL("J2", "Missing in calendar: clear Calendar Event ID to create it again"), { type: "log", includes: "0 updated" }], explain: "A person decides whether to recreate it." },
    { id: "e5", title: "A guest for the onboarding", start: "sample", predict: { question: "A guest is added to the onboarding row. Is anyone emailed on apply?", choices: ["No", "Yes"], answer: "No" }, change: "Set Event Requests!H2 to maya.chen@example.com.", ops: [setCell("H2", "maya.chen@example.com")], run: "applyApprovedEvents", expected: "Updated: end time, guests; no invitation is sent.", expect: [E_CELL("J2", "Updated: end time, guests"), { type: "event", title: "Onboarding: Week 1", guests: ["maya.chen@example.com"] }, { type: "noInvites" }], explain: "addGuest() sends no email." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the plan", objective: "Follow each row through planRow().", instructions: "Use the trace, the preview and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Preview changes.", "Which event overlaps the retro?", "What does Approved say for the follow-up?"], verify: { answers: [{ q: "Which event blocks the team retro?", accept: ["Client review", "the client review"] }, { q: "Why is the budget follow-up not created on apply? (a few words)", accept: ["not approved", "Approved is empty", "no approval", "waiting for approval"] }, { q: "What is added to a cancelled event's title?", accept: ["[Cancelled] ", "[Cancelled]", "Cancelled"] }] }, solution: { text: "Client review; it is not approved; [Cancelled] ." }, explanation: "Conflicts, approval and cancellation." },
    { id: "x2", kind: "modify", title: "A different cancellation label", objective: "Change the configuration.", instructions: "Mark cancelled events with the prefix CANCELLED – (with spaces) by changing EVT_CONFIG only.", starter: { dataset: "sample", code: "solution" }, expected: "The launch prep becomes CANCELLED – Product launch prep.", hints: ["Look at the top of Code.gs.", "cancelPrefix.", "\"CANCELLED – \"."], verify: { cases: [{ dataset: "sample", run: "applyApprovedEvents", expect: [{ type: "event", title: "CANCELLED – Product launch prep" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  cancelPrefix: \"[Cancelled] \",", replace: "  cancelPrefix: \"CANCELLED – \"," }] }, explanation: "Labels are policy; keep them in one place." },
    { id: "x3", kind: "build", title: "List the sheet's events", objective: "Write a report that reads the linked events.", instructions: "Add listSheetEvents(). After apply it logs the linked events in time order: Tue 15:00 Onboarding: Week 1; Thu 12:00 Apps Script clinic; Thu 16:00 [Cancelled] Product launch prep", starter: { dataset: "sample", code: "solution" }, expected: "Tue 15:00 Onboarding: Week 1; Thu 12:00 Apps Script clinic; Thu 16:00 [Cancelled] Product launch prep", hints: ["Use context_() for the calendar and rows.", "getEventById() for each stored ID.", "Sort by getStartTime()."], verify: { cases: [{ dataset: "sample", runs: ["applyApprovedEvents", "listSheetEvents"], expect: [{ type: "log", equals: "Tue 15:00 Onboarding: Week 1; Thu 12:00 Apps Script clinic; Thu 16:00 [Cancelled] Product launch prep" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function context_() {", replace: AGENDA_FN + "\n\nfunction context_() {" }] }, explanation: "The stored IDs make the calendar searchable from the sheet." },
    { id: "x4", kind: "test", title: "Test the date comparison", objective: "Protect differences() with a test.", instructions: "Add a test: an event and a row with the same times give no changes. Verify runs your tests on the real code and on a version that compares Dates with !==.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Use fakeEvent(\"ev-1\", \"Clinic\", at(12), at(13)).", "differences(ev, toSpec(row(\"E-1\", \"Clinic\", \"12:00\", \"13:00\")))", "Expect []."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (ev.getStartTime().getTime() !== spec.start.getTime()) out.push(\"start time\");", replace: "  if (ev.getStartTime() !== spec.start) out.push(\"start time\");" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches Dates compared with !==" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a cancelled row is marked once\"", replace: "    test_(\"the same times are not a change\", () => {\n      assertEqual_(differences(fakeEvent(\"ev-1\", \"Clinic\", at(12), at(13)), toSpec(row(\"E-1\", \"Clinic\", \"12:00\", \"13:00\"))), []);\n    }),\n    test_(\"a cancelled row is marked once\"" }] }, explanation: "Date equality is a classic bug; a test keeps it fixed." },
    { id: "x5", kind: "extend", title: "Colour by approval", objective: "Use another CalendarEvent setter.", instructions: "When an event is created, colour it green with ev.setColor(CalendarApp.EventColor.PALE_GREEN).", starter: { dataset: "sample", code: "solution" }, expected: "The clinic is pale green.", hints: ["After setTag().", "CalendarApp.EventColor.PALE_GREEN.", "Chain or a new line."], verify: { cases: [{ dataset: "sample", run: "applyApprovedEvents", expect: [{ type: "js", expr: "state.calendar.calendars[0].events.find(e => e.title === 'Apps Script clinic').color === '2'", label: "The clinic is pale green" }] }] }, solution: { patches: [{ file: "Code.gs", find: "      ev.setTag(EVT_CONFIG.tagKey, id);", replace: "      ev.setTag(EVT_CONFIG.tagKey, id);\n      ev.setColor(CalendarApp.EventColor.PALE_GREEN);" }] }, explanation: "Colours make sheet-managed events easy to spot." },
  ],
  investigations: [
    { id: "d1", title: "An event that exists is ready to create", scenario: "Someone cleared the Calendar Event ID column while tidying the sheet. Now the preview says Ready to create for the onboarding session, which is already in the calendar.", start: "sample", ops: [setCell("K2", "")], expected: "E-101: Ready to update: end time", actual: "Ran without an error, but the onboarding row says Ready to create; applying would put a second Onboarding: Week 1 in the calendar.", symptoms: ["Preview offers to create an event that already exists", "Calendar Event ID is empty", "No conflict is reported"], objective: "Find why the row lost track of its event.", hints: ["How does planRow() find the existing event?", "Look at column K of row 2.", "Why is the existing event not reported as a conflict?"], cause: { question: "What is the cause?", options: ["The Calendar Event ID was cleared, so planRow() thinks the row is new; the tag stops it counting as a conflict", "The onboarding was deleted in Calendar", "Approved is empty", "The end time is wrong"], answer: 0 }, fix: { solution: false, ops: [setCell("K2", "ev-e101@virtual.calendar")] }, verify: { cases: [{ useCurrentState: true, run: "previewEvents", expect: [E_CELL("J2", "Ready to update: end time")] }] }, explanation: "The stored ID is the row's link to its event. Restoring it fixes the row; the tag (sheetEventId) is what you would search for to find the ID again.", prevention: "Protect the Calendar Event ID column, or extend planRow() to search for the tag when the ID is empty." },
    { id: "d2", title: "An event conflicts with itself", scenario: "After a refactor of the conflict check, the onboarding row says Conflict with Onboarding: Week 1 when its end time changes.", start: "sample", patches: [{ file: "Code.gs", find: "    .filter(e => e.getId() !== calId && e.getTag(EVT_CONFIG.tagKey) !== id)\n", replace: "" }], expected: "E-101: Ready to update: end time", actual: "Ran without an error, but the onboarding row says Conflict with Onboarding: Week 1 and the launch prep is fine only because it is cancelled.", symptoms: ["A row conflicts with an event of the same name", "Only rows with an event are affected", "New rows are fine"], objective: "Find why the row's own event counts as a conflict.", hints: ["Which events does getEvents() return for 15:00–16:30?", "Is the row's own event among them?", "Compare the chain with the original."], cause: { question: "What is the cause?", options: ["The filter that removes the row's own event (same ID or tag) was deleted", "The onboarding was booked twice", "The time zone is wrong", "Approved is Yes"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "previewEvents", expect: [E_CELL("J2", "Ready to update: end time")] }] }, explanation: "When you move an event, its old time is in the calendar; that is not a conflict.", prevention: "Keep the \"own event is not a conflict\" test in Tests.gs." },
    { id: "d3", title: "Guests got invitations", scenario: "After a change to the create call, the Calendar tab shows simulated invitations for Ana and Ben when the clinic was created.", start: "sample", patches: [{ file: "Code.gs", find: "guests: plan.spec.guests.join(\",\"), sendInvites: false });", replace: "guests: plan.spec.guests.join(\",\"), sendInvites: true });" }], expected: "No invitations", actual: "Ran without an error, but the clinic was created with two simulated invitations.", symptoms: ["Invitations recorded for new events", "Updated events are fine", "The trace mentions SIMULATED invitations"], objective: "Find why invitations are sent.", hints: ["Read the trace line for createEvent.", "Look at the options object.", "What does sendInvites do?"], cause: { question: "What is the cause?", options: ["sendInvites was switched to true in createEvent's options", "addGuest() sends invitations", "The guests column has spaces", "The tag is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "applyApprovedEvents", expect: [{ type: "noInvites" }] }] }, explanation: "Invitations email real people. The academy's tools never send them; a person sends them from Calendar when ready.", prevention: "Keep sendInvites: false in one place and test for noInvites." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is there a separate preview?", options: ["To see every change and problem before anything in Calendar is touched", "Calendar requires it", "It is faster", "To send invitations"], answer: 0, explain: "Plan, then act.", misconception: "Preview and apply share planRow().", codeRef: "h2", concept: "Preview then apply" },
    { id: "q2", category: "concept", type: "mc", q: "Why are cancelled events renamed instead of deleted?", options: ["Renaming can be undone and keeps the guests and history; deleting cannot", "Apps Script cannot delete events", "To save quota", "Deleted events come back"], answer: 0, explain: "Reversible actions.", misconception: "A person deletes it in Calendar if needed.", codeRef: "h2", concept: "Safe changes" },
    { id: "q3", category: "method", type: "mc", q: "Which option stops createEvent() from emailing guests?", options: ["sendInvites: false", "notify: false", "guests: \"\"", "silent: true"], answer: 0, explain: "A documented advanced argument.", misconception: "Leaving guests out also avoids it, but then they are not on the event.", codeRef: "h4", concept: "Invitations" },
    { id: "q4", category: "method", type: "mc", q: "How does an event remember which row it belongs to?", options: ["event.setTag(\"sheetEventId\", id)", "event.setDescription(id)", "event.setId(id)", "PropertiesService"], answer: 0, explain: "Tags are private key/values on the event.", misconception: "setId() does not exist.", codeRef: "h4", concept: "Event tags" },
    { id: "q5", category: "prediction", type: "predict", q: "An event runs 13:00–14:30. A row asks for 14:30–15:00. Conflict or not? (answer conflict or free)", answer: "free", accept: ["free", "Free", "not a conflict", "no"], explain: "getEvents() returns events that overlap; touching is not overlapping.", misconception: "End equals start is fine.", codeRef: "h2", concept: "Overlap" },
    { id: "q6", category: "prediction", type: "predict", q: "Apply runs twice on the sample. How many events are created on the second run?", answer: "0", accept: ["0", "none", "zero"], explain: "The IDs are stored.", misconception: "Not 1.", codeRef: "h5", concept: "Idempotency" },
    { id: "q7", category: "debugging", type: "mc", q: "Preview says Ready to create for an event you can see in Calendar. What do you check first?", options: ["Whether the row's Calendar Event ID was cleared or changed", "The time zone", "Gmail", "The menu"], answer: 0, explain: "The ID is the link.", misconception: "The tag can find it again.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is planRow() free of any calendar changes?", options: ["So preview can call it safely and apply acts on exactly the same plan", "Calendar is read-only", "To make it slower", "To avoid tests"], answer: 0, explain: "Pure decisions, separate actions.", misconception: "Side effects belong in apply.", codeRef: "h2", concept: "Separation" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the time comparison: ev.getEndTime().____() !== spec.end.getTime()", answer: "getTime", accept: ["getTime", "getTime()"], explain: "Compare milliseconds.", misconception: "Dates are objects.", codeRef: "h3", concept: "Equality" },
    { id: "q10", category: "transfer", type: "short", q: "What else could be kept in step with a sheet this way?", answer: "Room bookings, course schedules, shift rotas, holiday calendars, maintenance windows, release dates.", rubric: ["Names the records", "Names the link (ID or tag)", "Says who approves"], explain: "Sheet as source, calendar as view.", misconception: "Not only events for teams.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "calendar event manager", focus: "how rows are previewed (create, update, cancel, conflict) and how approved rows are applied without invitations",
    planVars: { WHAT: "training sessions" },
    planTask: "I want a Google Apps Script that keeps Google Calendar events for {{WHAT}} in step with a sheet: preview first, then create or update only approved rows, tag each event with its row ID, never delete and never send invitations.",
    modifyVars: { FEATURES: "Colours by location; a run log sheet; finding a lost event by its tag" },
    modifyTask: "Add these features: {{FEATURES}}. Keep preview and apply separate, keep sendInvites false and never delete events.",
    modifyTitle: "Grow the event manager", modifyWhen: "When more people plan events in the sheet.",
    symptom: "An event was created twice",
    constraints: "Preview never changes Calendar; only Approved rows are applied; Event ID tag and stored event ID; no invitations; cancel by renaming; never delete",
  }),
  tests: [
    { id: "t1", name: "The preview is right and changes nothing", kind: "local", dataset: "sample", run: "previewEvents", expect: [PREVIEW_CHECK, { type: "log", equals: PREVIEW_LOG }, { type: "calendarUnchanged" }], explain: "Read-only preview." },
    { id: "t2", name: "Apply creates, updates and marks cancelled", kind: "local", dataset: "sample", run: "applyApprovedEvents", expect: [APPLY_CHECK, { type: "log", equals: APPLY_LOG }, { type: "event", title: "Onboarding: Week 1", end: "2026-03-17 16:30" }, { type: "event", title: "Apps Script clinic", guests: ["ana.silva@example.com", "ben@lakeside.example"] }], explain: "Approved rows only." },
    { id: "t3", name: "No invitations, nothing deleted, repeat runs are safe", kind: "local", dataset: "sample", runs: ["applyApprovedEvents", "applyApprovedEvents"], expect: [{ type: "noInvites" }, { type: "eventCount", count: 10 }, { type: "log", equals: APPLY_AGAIN }], explain: "Safe to run again." },
    { id: "t4", name: "A wrong Calendar ID stops the run", kind: "local", dataset: "invalid", run: "previewEvents", expect: [{ type: "throws", message: "Calendar not found: team-calendar@group.calendar.example" }, { type: "calendarUnchanged" }], explain: "Fail fast." },
    { id: "t5", name: "Unapproved and conflicting rows are skipped", kind: "local", dataset: "sample", run: "applyApprovedEvents", expect: [{ type: "eventCount", title: "Team retro", count: 0 }, { type: "eventCount", title: "Budget follow-up", count: 0 }], explain: "The gate holds." },
    { id: "t6", name: "Larger data: messy guests and a bad guest", kind: "local", dataset: "larger", run: "applyApprovedEvents", expect: [{ type: "event", title: "Mentoring", start: "2026-03-20 09:00", guests: ["maya.chen@example.com", "keiko@sato.example"] }, E_CELL("J9", "Error: Invalid guest hr(at)example.com")], explain: "Trimmed, lower-cased, explained." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests with a fake calendar." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupEventSheets", "setupEventSheets", "onOpen"], expect: [{ type: "menu", name: "Events", items: MENU }, { type: "rowCount", sheet: "Event Requests", rows: 2 }, { type: "calendarUnchanged" }], explain: "Setup adds no events." },
    { id: "t9", name: "Real Google Calendar: one practice event", kind: "manual", manual: "Install the script, run setupEventSheets and previewEvents. Type Yes in Approved and run applyApprovedEvents: one event appears tomorrow at 16:00. Change End to 16:45, preview and apply again: the event is updated, not duplicated. Type Cancelled and apply: it is renamed. Delete the practice event yourself in Calendar.", explain: "Checked with a real calendar." },
  ],
  extension: {
    title: "Find a lost event by its tag",
    brief: "When Calendar Event ID is empty, search the row's date for an event whose sheetEventId tag equals the row's Event ID, and relink it instead of creating a duplicate.",
    requirements: ["Search only the row's day.", "Preview says Relink found event.", "Apply writes the found ID and then updates as usual."],
    acceptance: ["Clearing K2 and previewing shows Relink found event.", "Apply relinks without creating a second onboarding.", "All existing tests pass."],
    hints: ["Use cal.getEventsForDay(spec.start).", "Filter by e.getTag(EVT_CONFIG.tagKey) === id.", "Return a new action, relink."],
  },
  reflection: ["Who should approve calendar changes in your team?", "What would you rather rename than delete?", "Which conflicts are acceptable?", "When should guests be invited, and by whom?", "What would you log for an audit?"],
  reliability: {
    runTwice: "Created events store their ID in the row and carry a tag with the row's Event ID, so a second apply finds them and reports Unchanged.",
    missingData: "Rows with a missing title, a bad date or time, an end before the start or a bad guest get an Error status; a stored ID whose event is gone is reported, not recreated.",
    serviceFails: "Each row is written right after its change, so if Calendar fails part-way the rows already applied keep their IDs and the next run continues.",
    permissions: "The current spreadsheet and Google Calendar (create and edit events).",
    resources: "Creates, updates and renames events in one calendar; adds guests without invitations. Never deletes events and never sends email.",
    recovery: "Fix the row and apply again; remove [Cancelled] from a title to reinstate an event; delete practice events yourself in Calendar.",
  },
  install: workInstall({
    calendar: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupEventSheets() once: it creates Event Settings and Event Requests with one practice row for tomorrow. Leave Calendar ID blank for your main calendar, or use a test calendar's ID.",
    run: "previewEvents first; then type Yes in Approved and run applyApprovedEvents (or use the Events menu after reloading).",
    verify: "Status shows what happened to each row; approved events appear in Calendar with no invitations sent.",
    troubleshoot: [
      { problem: "Calendar not found", fix: "The Calendar ID is wrong or you cannot edit that calendar; leave it blank or copy the ID from Calendar settings." },
      { problem: "Missing in calendar", fix: "The event was deleted in Calendar. Clear the Calendar Event ID cell to create it again." },
    ],
    reset: "Delete the practice event in Calendar and clear Status, Calendar Event ID and Last Synced of the practice row.",
  }),
  recording: {
    hook: "In this lesson we'll manage Google Calendar events from a sheet with Apps Script: preview every change, apply only approved rows, and never delete or send an invitation by accident.",
    objectives: ["Plan each row", "Detect conflicts", "Create and update approved events", "Cancel safely"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Calendars out of step.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The calendar", show: "Calendar tab.", click: "Run tab → Calendar", type: "", highlight: "", explain: "Nine events, two linked.", expected: "The simulated calendar.", action: { tab: "run", sheet: "@calendar" } },
      { title: "Rows to specs", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Validation.", expected: "toSpec highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Plan", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Read-only decisions.", expected: "planRow highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Preview", show: "Run tab.", click: "Function menu → Preview changes → Run", type: "", highlight: "h2", explain: "Status for every row.", expected: "Event Requests.", action: { tab: "run", run: "previewEvents", sheet: "Event Requests" } },
      { title: "Apply", show: "Run tab.", click: "Function menu → Apply approved rows → Run", type: "", highlight: "h4", explain: "Created, updated, cancelled.", expected: "The Calendar tab.", action: { tab: "run", run: "applyApprovedEvents", sheet: "@calendar" } },
      { title: "Approve the follow-up", show: "Experiment 2.", click: "Experiments → Approve the follow-up", type: "", highlight: "h4", explain: "Approval is the gate.", expected: "Two created.", action: { tab: "experiments" } },
      { title: "Only what changed", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "getTime().", expected: "differences highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Guests got invitations", type: "", highlight: "h4", explain: "sendInvites.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the event manager", type: "", highlight: "", explain: "Relinking by tag.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an event manager with approval. Next, we'll create and summarise Google Tasks from a sheet.",
    optional: "Show the larger dataset: guests with spaces and capitals, and a bad guest address.",
    real: ["Create a Google Sheet (ideally with a test calendar).", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupEventSheets and previewEvents.", "Type Yes in Approved and run applyApprovedEvents.", "Change the End time, preview and apply again.", "Type Cancelled and apply.", "Delete the practice event in Calendar."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Manage Google Calendar Events from a Sheet",
    alt: "Create and Update Approved Calendar Events with Apps Script",
    thumbnail: "A sheet with Ready to create, Conflict and Updated statuses beside a calendar week, text \"Preview, approve, apply\".",
    chapters: ["Calendars out of step", "Rows to event specs", "Planning each row", "Conflicts", "What changed", "Apply approved rows", "Cancel without deleting", "Debug the invitations", "Extend with AI"],
  },
  officialReferences: [
    { label: "Calendar.createEvent() with options", url: "https://developers.google.com/apps-script/reference/calendar/calendar#createEvent(String,Date,Date,Object)" },
    { label: "CalendarEvent class", url: "https://developers.google.com/apps-script/reference/calendar/calendar-event" },
    { label: "CalendarApp.getEventById()", url: "https://developers.google.com/apps-script/reference/calendar/calendar-app#getEventById(String)" },
    { label: "Calendar.getEvents()", url: "https://developers.google.com/apps-script/reference/calendar/calendar#getEvents(Date,Date)" },
  ],
  glossary: [
    ["Preview", "A run that reports what would change without changing anything."],
    ["Approval gate", "A column a person fills in before a change is applied."],
    ["Event tag", "A private key/value stored on a calendar event by a script."],
    ["Conflict", "Another event whose time overlaps the requested time."],
    ["Diff", "The list of fields that differ between two versions of a record."],
    ["Invitation", "An email Calendar sends to guests; never sent by these tools."],
  ],
};
