// Project 50 — Complete Event and Training Management System. Authored lesson content.
// Source code lives in collections/05-forms-calendar-tasks/project-050-event-training-management-system/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/05-forms-calendar-tasks/project-050-event-training-management-system/solution/Code.gs", import.meta.url), "utf8");
const S_SEAT = "  // Step 2: \"Invalid email\", \"Unknown session\", \"Session not open\", \"Duplicate\", then \"Confirmed\" while seats are left, else \"Full\".\n  return \"Confirmed\";";
const S_EVENT = "  // Step 3: cancelled → \"cancel\" once; approved without an event → \"create\"; a changed title, time or place → \"update\"; otherwise \"none\".\n  return \"none\";";
const S_BRIEF = "  // Step 4: replace each {{placeholder}}, then add one list item per confirmed participant.\n  doc.saveAndClose();";
const S_MSG = "  // Step 5: a confirmation for Confirmed rows, a \"session full\" message for Full rows, otherwise null.\n  return null;";
const STAGE2 = stubFunctions(SRC, { eventAction: S_EVENT, fillBrief: S_BRIEF, messageFor: S_MSG });
const STAGE3 = stubFunctions(SRC, { fillBrief: S_BRIEF, messageFor: S_MSG });
const STAGE4 = stubFunctions(SRC, { messageFor: S_MSG });

const at = (day, hh, mm) => "2026-03-" + String(day).padStart(2, "0") + "T" + String(hh + (day > 8 ? 4 : 5)).padStart(2, "0") + ":" + mm + ":00Z";
const CHOICES = ["S-201 · Sheets Basics", "S-202 · Apps Script Intro", "S-203 · Forms Deep Dive"];
const ITEMS = [{ type: "TEXT", title: "Full name", required: true }, { type: "TEXT", title: "Email", required: true }, { type: "MULTIPLE_CHOICE", title: "Session", choices: CHOICES, required: true }];
const resp = (id, day, hh, mm, name, email, session) => ({ id, timestamp: at(day, hh, mm), answers: { "Full name": name, "Email": email, "Session": session } });
const RESPONSES = [
  resp("resp-0001", 9, 10, "00", "Ana Silva", "ana.silva@example.com", CHOICES[0]),
  resp("resp-0002", 10, 11, "20", "Ben Okafor", "ben@lakeside.example", CHOICES[1]),
  resp("resp-0003", 11, 9, "15", "Keiko Sato", "keiko@sato.example", CHOICES[0]),
  resp("resp-0004", 11, 14, "00", "Luis Ortega", "luis.ortega(at)example.org", CHOICES[1]),
  resp("resp-0005", 12, 8, "30", "Maya Chen", "maya.chen@example.com", CHOICES[0]),
  resp("resp-0006", 12, 16, "45", "Priya Nair", "priya.nair@example.com", CHOICES[0]),
  resp("resp-0007", 13, 10, "00", "Omar Haddad", "omar@cedar.example", CHOICES[2]),
  resp("resp-0008", 13, 12, "00", "Ana Silva", "ana.silva@example.com", CHOICES[0]),
  resp("resp-0009", 14, 9, "30", "Dev Patel", "dev.patel@example.com", CHOICES[1]),
];
const FORM = (responses) => [{ id: "form-training-signup", title: "Spring Training sign-up", accepting: true, items: ITEMS, responses }];
const SET = [["Setting", "Value"], ["Programme", "Spring Training Programme"], ["Organizer", "Sam Rivera"], ["Form ID", "form-training-signup"], ["Calendar ID", "learner@example.com"], ["Training Folder ID", "virtual-folder-training"], ["Brief Template ID", "virtual-template-brief"]];
const SH = ["Session ID", "Title", "Date", "Start", "End", "Location", "Capacity", "Status", "Calendar Event ID", "Folder URL", "Brief URL", "Notes"];
const SESSIONS = [SH,
  ["S-201", "Sheets Basics", "2026-03-18", "'09:00", "'11:00", "Room A", 3, "Approved", "", "", "", ""],
  ["S-202", "Apps Script Intro", "2026-03-19", "'13:00", "'16:00", "Room B", 2, "Approved", "ev-s202@virtual.calendar", "", "", ""],
  ["S-203", "Forms Deep Dive", "2026-03-20", "'10:00", "'12:00", "Online", 4, "Proposed", "", "", "", ""],
  ["S-204", "Calendar Tips", "2026-03-17", "'14:00", "'15:00", "Room A", 5, "Cancelled", "ev-s204@virtual.calendar", "", "", ""],
  ["S-205", "Docs Workshop", "2026-03-24", "'10:00", "'09:00", "Room B", 3, "Approved", "", "", "", ""]];
const RH = ["Response ID", "Registered At", "Name", "Email", "Session ID", "Status", "Draft"];
const REGS = [RH,
  ["resp-0001", { __date: at(9, 10, "00") }, "Ana Silva", "ana.silva@example.com", "S-201", "Confirmed", "Draft r-0011"],
  ["resp-0002", { __date: at(10, 11, "20") }, "Ben Okafor", "ben@lakeside.example", "S-202", "Confirmed", "Draft r-0012"]];
const AUDIT = [["Time", "Step", "Detail"]];
const TEMPLATE = "! Session brief: {{Title}}\nProgramme: {{Programme}}\nSession: {{Session ID}}\nWhen: {{When}}\nWhere: {{Location}}\nSeats taken: {{Seats}}\n## Participants";
const DRIVE = { folders: [{ id: "virtual-folder-training", name: "Training Packs" }, { id: "virtual-folder-s202", name: "S-202 Apps Script Intro", parent: "virtual-folder-training" }], files: [{ id: "virtual-template-brief", name: "Session Brief Template", doc: TEMPLATE }] };
const EVENTS = [
  { title: "Team stand-up", start: "2026-03-17 09:00", end: "2026-03-17 10:00" },
  { id: "ev-s202@virtual.calendar", title: "Apps Script Intro", start: "2026-03-19 13:00", end: "2026-03-19 16:00", location: "Room C", tags: { sessionId: "S-202" } },
  { id: "ev-s204@virtual.calendar", title: "Calendar Tips", start: "2026-03-17 14:00", end: "2026-03-17 15:00", location: "Room A", tags: { sessionId: "S-204" } },
];
const CAL = { calendars: [{ id: "learner@example.com", name: "Learner", owned: true, events: EVENTS }] };
const ds = (label, sheets, responses) => ({ label, sheets, forms: FORM(responses || RESPONSES), calendar: CAL, drive: DRIVE, gmail: { labels: [], threads: [] } });
const BASE = { "System Settings": SET, "Sessions": SESSIONS, "Registrations": REGS, "Audit Log": AUDIT };

const IMPORT_LOG = "7 new sign-up(s): 3 Confirmed, 1 Full, 1 Duplicate, 1 Session not open, 1 Invalid email.";
const IMPORT_AGAIN = "0 new sign-up(s).";
const STATUS = [["Name", "Email", "Session ID", "Status"],
  ["Ana Silva", "ana.silva@example.com", "S-201", "Confirmed"], ["Ben Okafor", "ben@lakeside.example", "S-202", "Confirmed"],
  ["Keiko Sato", "keiko@sato.example", "S-201", "Confirmed"], ["Luis Ortega", "luis.ortega(at)example.org", "S-202", "Invalid email"],
  ["Maya Chen", "maya.chen@example.com", "S-201", "Confirmed"], ["Priya Nair", "priya.nair@example.com", "S-201", "Full"],
  ["Omar Haddad", "omar@cedar.example", "S-203", "Session not open"], ["Ana Silva", "ana.silva@example.com", "S-201", "Duplicate"],
  ["Dev Patel", "dev.patel@example.com", "S-202", "Confirmed"]];
const CAL_LOG = "Calendar: 1 created, 1 updated, 1 marked cancelled, 0 unchanged. No invitations were sent and nothing was deleted.";
const CAL_AGAIN = "Calendar: 0 created, 0 updated, 0 marked cancelled, 3 unchanged. No invitations were sent and nothing was deleted.";
const PACK_LOG = "Session packs: 2 brief(s) created (1 new folder(s), 1 reused), 0 unchanged. Nothing was shared or deleted.";
const PACK_AGAIN = "Session packs: 0 brief(s) created (0 new folder(s), 0 reused), 2 unchanged. Nothing was shared or deleted.";
const DRAFT_LOG = "Prepared 4 draft(s): 3 confirmation, 1 session full. Nothing was sent.";
const DRAFT_AGAIN = "Prepared 0 draft(s): 0 confirmation, 0 session full. Nothing was sent.";
const NOTES = [["Calendar Event ID", "Notes"], ["ev0002@virtual.calendar", ""], ["ev-s202@virtual.calendar", ""], ["", ""], ["ev-s204@virtual.calendar", ""], ["", "Error: End is not after Start"]];
const BRIEF_201 = "Session brief: Sheets Basics\nProgramme: Spring Training Programme\nSession: S-201\nWhen: Wednesday 18 March, 09:00–11:00\nWhere: Room A\nSeats taken: 3 of 3\nParticipants\nAna Silva (ana.silva@example.com)\nKeiko Sato (keiko@sato.example)\nMaya Chen (maya.chen@example.com)";
const KEIKO = "Hi Keiko,\n\nYour place is confirmed for Sheets Basics (S-201) on Wednesday 18 March, 09:00–11:00, Room A.\n\nSee you there,\nSam Rivera";
const PRIYA = "Hi Priya,\n\nSheets Basics (S-201) on Wednesday 18 March is full, so we could not confirm your place. Reply to this message if another session suits you.\n\nSam Rivera";
const DEV = "Hi Dev,\n\nYour place is confirmed for Apps Script Intro (S-202) on Thursday 19 March, 13:00–16:00, Room B.\n\nSee you there,\nSam Rivera";
const DRAFT_COL = [["Draft"], ["Draft r-0011"], ["Draft r-0012"], ["Draft r-0101"], [""], ["Draft r-0102"], ["Draft r-0103"], [""], [""], ["Draft r-0104"]];
const MENU = ["Run everything→runEventSystem", "1. Import sign-ups→importRegistrations", "2. Schedule sessions→scheduleSessions", "3. Build session packs→buildSessionPacks", "4. Prepare confirmation drafts→prepareConfirmations"];
const setCell = (sheet, a1, value) => ({ op: "setCell", sheet, a1, value });
const R_CELL = (a1, value) => ({ type: "cell", sheet: "Registrations", a1, value });
const IMPORT_CHECK = [{ type: "sheetValues", sheet: "Registrations", range: "C1:F10", values: STATUS }, { type: "log", equals: IMPORT_LOG }];
const CAL_CHECK = [{ type: "sheetValues", sheet: "Sessions", range: "I1:I6", values: NOTES.map(r => [r[0]]) }, { type: "sheetValues", sheet: "Sessions", range: "L1:L6", values: NOTES.map(r => [r[1]]) },
  { type: "event", title: "Sheets Basics", start: "2026-03-18 09:00", end: "2026-03-18 11:00", location: "Room A", tags: { sessionId: "S-201" } },
  { type: "event", id: "ev-s202@virtual.calendar", location: "Room B" }, { type: "event", title: "[Cancelled] Calendar Tips" },
  { type: "eventCount", count: 4 }, { type: "noInvites" }];
const PACK_CHECK = [{ type: "folderExists", folder: "S-201 Sheets Basics", parent: "Training Packs" }, { type: "folderCount", parent: "Training Packs", count: 2 },
  { type: "docExists", doc: "Brief – S-201 Sheets Basics", folder: "S-201 Sheets Basics" }, { type: "docExists", doc: "Brief – S-202 Apps Script Intro", folder: "S-202 Apps Script Intro" },
  { type: "docText", doc: "Brief – S-201 Sheets Basics", equals: BRIEF_201 }, { type: "docText", doc: "Session Brief Template", includes: "{{Title}}" }];
const DRAFT_CHECK = [{ type: "draft", to: "keiko@sato.example", subject: "Confirmed: Sheets Basics (S-201)", includes: KEIKO }, { type: "draft", to: "priya.nair@example.com", subject: "Session full: Sheets Basics (S-201)", includes: PRIYA },
  { type: "draft", to: "dev.patel@example.com", includes: DEV }, { type: "draftCount", count: 4 }, { type: "noSend" }, { type: "sheetValues", sheet: "Registrations", range: "G1:G10", values: DRAFT_COL }];
const REPORT_FN = `/** Logs the seats taken in each open session. */
function seatsReport() {
  const ctx = context_();
  const text = ctx.sessions.filter(s => !s.problem && s.status === "Approved")
    .map(s => s.id + " " + s.title + ": " + participants_(ctx, s).length + " of " + s.capacity).join(", ");
  console.log(text);
  return text;
}`;
const TRACE = JSON.stringify([
  ["1. Import", "7 new form responses", "3 Confirmed, Priya Full, Ana Duplicate, Omar Session not open, Luis Invalid email"],
  ["2. Calendar", "S-201 approved, S-202 in Room C, S-204 cancelled", "1 created, 1 updated, 1 marked [Cancelled]"],
  ["2. Calendar", "S-205 ends before it starts", "Notes: Error: End is not after Start"],
  ["3. Packs", "S-201 and S-202 approved", "Folder S-201 created, S-202 reused, 2 briefs"],
  ["4. Drafts", "4 rows without a draft", "3 confirmations and 1 session full"],
  ["Audit Log", "each step", "5 rows: Import, Calendar, Packs, Drafts, Run"],
]);

export default {
  number: 50,
  difficulty: "Advanced",
  learningMinutes: 90,
  quickVideoMinutes: 12,
  completeVideoMinutes: 30,
  description: "The capstone of Collection 5: one spreadsheet runs a training programme from sign-up to session day. It imports sign-ups from a Google Form and gives seats in the order people signed up, schedules approved sessions in Google Calendar, builds a Drive folder and a Google Docs brief for each session from a template, prepares confirmation and \"session full\" drafts in Gmail, and writes every step to an audit log. An optional form-submit trigger runs the whole workflow. Nothing is sent, shared or deleted, and no invitations go out.",
  problem: "A training programme lives in five places: a sign-up form, a spreadsheet, a calendar, a shared folder and someone's inbox. Each new sign-up means copying a row, checking seats, updating the calendar, editing the attendee list and writing an email, and one missed step leaves someone without a seat or a session without a room.",
  audience: "Training coordinators, HR and learning teams, event organizers, community groups and anyone who runs sessions people sign up for.",
  value: "One run keeps the form, the sheet, the calendar, the session folders and the confirmation emails in step, and the audit log shows exactly what happened and when.",
  preview: "With the sample data the form has nine responses, two already imported. Running everything imports seven sign-ups (Keiko, Maya and Dev get seats, Priya finds Sheets Basics full, Ana's second sign-up is a duplicate, Omar picked a session that is only proposed and Luis typed (at) in his email). The calendar gets a new Sheets Basics event, Apps Script Intro moves from Room C to Room B and Calendar Tips is renamed [Cancelled]. Training Packs gains a folder and two session briefs listing the participants, Gmail has four drafts, and the Audit Log has five new rows.",
  prerequisites: ["Project 13 (documents from a template).", "Project 23 (folders that are reused).", "Project 43 (form registrations).", "Project 46 (calendar events with tags)."],
  services: ["SpreadsheetApp", "FormApp", "CalendarApp", "DriveApp", "DocumentApp", "GmailApp", "Utilities", "ScriptApp (optional trigger)"],
  learningObjectives: [
    "Combine Forms, Sheets, Calendar, Drive, Docs and Gmail in one workflow.",
    "Import only new form responses and give seats in sign-up order.",
    "Keep one calendar event per session: create, update or mark cancelled.",
    "Build a folder and a Docs brief per session from a template, reusing what exists.",
    "Prepare one draft per registration and remember it in the sheet.",
    "Write an audit log and design every step so that running it twice changes nothing.",
    "Run the whole workflow from a form-submit trigger.",
  ],
  concepts: {
    js: [
      { name: "Set of known IDs", text: "new Set(ids) skips responses already imported." },
      { name: "Lookup object", text: "byId[sessionId] finds a session in one step." },
      { name: "Decision functions", text: "seatFor(), eventAction() and messageFor() return a value; the caller does the work." },
      { name: "Object.keys() loop", text: "Replaces every {{placeholder}} from one fields object." },
      { name: "Shared context", text: "context_() reads settings, sessions and registrations once per step." },
    ],
    services: [
      { name: "FormApp.openById().getResponses()", text: "Sign-ups from the form." },
      { name: "Calendar.createEvent(title, start, end, options)", text: "One event per approved session, without guests." },
      { name: "Folder.getFoldersByName() / createFolder()", text: "Reuse a session folder or create it." },
      { name: "File.makeCopy(name, folder)", text: "A brief from the template." },
      { name: "Body.replaceText() / appendListItem()", text: "Fill in the brief and list the participants." },
      { name: "GmailApp.createDraft()", text: "Confirmations, never sent." },
      { name: "ScriptApp.newTrigger().forForm(id).onFormSubmit()", text: "The optional trigger (Triggers.gs)." },
    ],
    classes: [
      { name: "Session row", text: "Session ID, Title, Date, Start, End, Location, Capacity, Status, Calendar Event ID, Folder URL, Brief URL, Notes." },
      { name: "Registration row", text: "Response ID, Registered At, Name, Email, Session ID, Status, Draft." },
      { name: "Audit row", text: "Time, Step, Detail." },
    ],
    methods: [
      { name: "FormApp.openById(id).getResponses()", returns: "FormResponse[]", params: "String", text: "Every response of the form.", context: "Any (needs Forms authorization)", doc: "https://developers.google.com/apps-script/reference/forms/form#getResponses()" },
      { name: "Calendar.createEvent(title, start, end, options)", returns: "CalendarEvent", params: "String, Date, Date, Object", text: "A timed event; options can hold location and description.", context: "Any (needs Calendar authorization)", doc: "https://developers.google.com/apps-script/reference/calendar/calendar#createEvent(String,Date,Date,Object)" },
      { name: "File.makeCopy(name, destination)", returns: "File", params: "String, Folder", text: "A copy of the template inside the session folder.", context: "Any (needs Drive authorization)", doc: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
      { name: "Body.appendListItem(text)", returns: "ListItem", params: "String", text: "One bullet per participant.", context: "Any (needs Docs authorization)", doc: "https://developers.google.com/apps-script/reference/document/body#appendListItem(String)" },
      { name: "TriggerBuilder.forForm(key).onFormSubmit()", returns: "FormTriggerBuilder", params: "String", text: "Runs a function after each submission.", context: "Real editor only", doc: "https://developers.google.com/apps-script/reference/script/trigger-builder#forForm(String)" },
    ],
    mistakes: [
      "Re-importing every response on each run.",
      "Counting duplicates and cancelled rows as taken seats.",
      "Creating a new event or brief on every run instead of reusing the stored ID or URL.",
      "Adding guests to events, which sends invitations.",
      "Deleting cancelled events instead of marking them, losing the record.",
      "Writing a draft without remembering it in the sheet.",
    ],
    limitations: [
      "A brief is built once; clear Brief URL to rebuild it after late sign-ups (see the extension).",
      "No waiting list: a full session answers Full.",
      "Session status is Approved, Proposed or Cancelled; other words count as not open.",
      "The form-submit trigger is installed in the real editor; the simulator does not run triggers.",
    ],
  },
  requirements: [
    "System Settings: Programme, Organizer, Form ID, Calendar ID (blank = default), Training Folder ID, Brief Template ID.",
    "importRegistrations(): new responses only, oldest first; Confirmed while seats last, otherwise Full; Duplicate, Session not open, Unknown session and Invalid email are explained.",
    "scheduleSessions(): one tagged event per approved session; updated when title, time or place change; [Cancelled] when cancelled; never deleted, no guests.",
    "buildSessionPacks(): a session folder (reused when it exists) and a brief copied from the template, listing confirmed participants; URLs written back.",
    "prepareConfirmations(): one draft per Confirmed or Full row without one; never sent.",
    "Every step appends a row to Audit Log; runEventSystem() runs all four in order.",
  ],
  entry: "runEventSystem",
  functions: [
    { name: "runEventSystem", label: "Run everything (what the trigger runs)", file: "Code.gs" },
    { name: "importRegistrations", label: "1. Import sign-ups from the form", file: "Code.gs" },
    { name: "scheduleSessions", label: "2. Schedule sessions in Calendar", file: "Code.gs" },
    { name: "buildSessionPacks", label: "3. Build session folders and briefs", file: "Code.gs" },
    { name: "prepareConfirmations", label: "4. Prepare confirmation drafts", file: "Code.gs" },
    { name: "onOpen", label: "Add the Training menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupTrainingSystem", label: "Create the sheets and practice resources", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "The four steps, the audit log and the helpers" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for seats, events, messages and session rows" },
    { name: "Triggers.gs", path: "solution/Triggers.gs", role: "Optional: runs runEventSystem after every form submission (real Apps Script only)", runnable: false },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates a practice form, folder, brief template and the four sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Registrations",
  outputSheet: "Audit Log",
  datasets: {
    sample: ds("Sample (5 sessions, 9 form responses, 2 already imported)", BASE),
    larger: ds("Larger (lower-case status, an email with spaces and capitals, a session answer without an ID)", Object.assign({}, BASE, { "Sessions": SESSIONS.map((r, i) => i === 3 ? r.map((v, j) => j === 7 ? "approved" : v) : r) }),
      RESPONSES.concat([resp("resp-0010", 15, 8, "40", "  Farah   Haddad ", " Farah@Cedar.Example ", CHOICES[2]), resp("resp-0011", 15, 9, "10", "George Li", "george.li@example.com", "Docs Workshop")])),
    invalid: ds("Invalid (Training Folder ID is blank)", Object.assign({}, BASE, { "System Settings": SET.map(r => r[0] === "Training Folder ID" ? [r[0], ""] : r) })),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Keiko's confirmation draft", dataset: "sample", run: "runEventSystem", text: KEIKO, expect: [{ type: "draft", to: "keiko@sato.example", includes: KEIKO }] },
    { label: "The Sheets Basics brief (simulated Google Doc)", dataset: "sample", run: "runEventSystem", text: BRIEF_201, expect: [{ type: "docText", doc: "Brief – S-201 Sheets Basics", equals: BRIEF_201 }] },
    { label: "Execution log of scheduleSessions", dataset: "sample", run: "scheduleSessions", text: CAL_LOG, expect: [{ type: "log", equals: CAL_LOG }] },
  ],
  config: {
    sheets: ["System Settings (six settings)", "Sessions (one row per session)", "Registrations (filled from the form)", "Audit Log (one row per step)"],
    values: [{ key: "questions", value: "Full name, Email, Session", note: "SYS: form question titles" }, { key: "tagKey", value: "sessionId", note: "SYS: links each event to its session" }, { key: "cancelPrefix / briefPrefix", value: "[Cancelled] / Brief – ", note: "SYS: titles" }],
    scriptProperties: [],
    folderIds: [{ key: "Form ID", note: "System Settings; from the form's edit URL, between /d/ and /edit" }, { key: "Training Folder ID", note: "System Settings; the folder that holds one folder per session" }, { key: "Brief Template ID", note: "System Settings; a Google Doc with {{Title}}, {{Programme}}, {{Session ID}}, {{When}}, {{Location}} and {{Seats}}" }, { key: "Calendar ID", note: "System Settings; blank = your default calendar" }],
    api: "None. FormApp, CalendarApp, DriveApp, DocumentApp, GmailApp, SpreadsheetApp and Utilities are built-in services; ScriptApp is only used by the optional trigger.",
  },
  architecture: {
    stages: [
      { id: "import", label: "Import sign-ups", kind: "data", highlight: "h1", input: "Form responses", output: "Registrations with a status", methods: ["FormApp.openById()", "Form.getResponses()"], text: "New responses only, oldest first.", errors: "Invalid email, Session not open" },
      { id: "calendar", label: "Schedule sessions", kind: "output", highlight: "h2", input: "Approved sessions", output: "Calendar events", methods: ["Calendar.createEvent()", "CalendarEvent.setTime()"], text: "Create, update, cancel.", errors: "Error: End is not after Start" },
      { id: "packs", label: "Session packs", kind: "output", highlight: "h3", input: "Template, participants", output: "Folder and brief per session", methods: ["File.makeCopy()", "Body.replaceText()"], text: "Built once, reused folders.", errors: "Missing in System Settings …" },
      { id: "drafts", label: "Confirmations", kind: "output", highlight: "h4", input: "Registrations without a draft", output: "Gmail drafts", methods: ["GmailApp.createDraft()"], text: "Never sent.", errors: "" },
      { id: "audit", label: "Audit and trigger", kind: "output", highlight: "h5", input: "Each step", output: "Audit Log rows", methods: ["Sheet.appendRow()", "ScriptApp.newTrigger()"], text: "What happened, when.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "A seat for each sign-up", file: "Code.gs", start: "function seatFor(a, s, rows) {", end: "  return taken < s.capacity ? \"Confirmed\" : \"Full\";",
      explain: "A sign-up is checked in order: a valid email, a known session, a session that is approved, not already holding a place. Then it gets a seat if fewer Confirmed rows exist for that session than its capacity. Cancelled rows are not counted, so a cancellation frees a seat for the next new sign-up.",
      why: "Seats go fairly, in the order people signed up, and every refusal has a reason people understand.",
      input: "Priya, S-201 with 3 Confirmed of 3", output: "\"Full\"",
      methods: ["Array.prototype.filter()", "Array.prototype.some()", "RegExp.prototype.test()"], concepts: ["allocation", "validation"],
      risks: "Counting Duplicate or Full rows as taken would turn people away from free seats.",
      modify: "Add a waiting list as in Project 43." },
    { id: "h2", title: "Create, update or cancel", file: "Code.gs", start: "function eventAction(s, ev) {", end: "  return same ? \"none\" : \"update\";",
      explain: "A cancelled session's event is renamed once. An approved session without an event gets one. If the title, start, end or location differ from the sheet, the event is updated. Proposed sessions are left alone.",
      why: "The calendar follows the sheet without duplicates and without deleting anything.",
      input: "S-202 in Room C, sheet says Room B", output: "update",
      methods: ["CalendarEvent.getStartTime()", "CalendarEvent.getLocation()"], concepts: ["reconciliation"],
      risks: "Comparing Dates with === compares objects, so getTime() is needed.",
      modify: "Also update the description when the organizer changes." },
    { id: "h3", title: "Fill in the brief", file: "Code.gs", start: "function fillBrief(doc, s, people, settings) {", end: "  doc.saveAndClose();",
      explain: "Every {{placeholder}} in the copied template is replaced from one fields object, the date and time are formatted in the script's time zone, and each confirmed participant becomes a bullet at the end.",
      why: "Trainers get a ready document in the session folder without copying anything by hand.",
      input: "S-201, Ana, Keiko, Maya", output: "Seats taken: 3 of 3 and three bullets",
      methods: ["Body.replaceText()", "Body.appendListItem()", "Utilities.formatDate()"], concepts: ["templates"],
      risks: "replaceText() takes a regular expression, so the braces are escaped.",
      modify: "Add a {{Trainer}} placeholder from a new Sessions column." },
    { id: "h4", title: "The right message", file: "Code.gs", start: "function messageFor(r, s, settings) {", end: "    return { subject: \"Session full: \" + what, body: \"Hi \" + first + \",\\n\\n\" + what + \" on \" + day + \" is full, so we could not confirm your place. Reply to this message if another session suits you.\\n\\n\" + settings.organizer };",
      explain: "Only rows for approved sessions get a draft. Confirmed rows get the date, time and room; Full rows get a polite refusal; every other status gets nothing, because Notes and the status already explain it.",
      why: "People hear back once, with the details they need.",
      input: "Keiko, Confirmed, S-201", output: "Confirmed: Sheets Basics (S-201)",
      methods: ["Utilities.formatDate()"], concepts: ["message design"],
      risks: "Sending confirmations for a cancelled session would be worse than sending nothing.",
      modify: "Add the session folder link for trainers only." },
    { id: "h5", title: "Run on every sign-up", file: "Triggers.gs", start: "function installFormSubmitTrigger() {", end: "  ScriptApp.newTrigger(\"runEventSystem\").forForm(formId).onFormSubmit().create();",
      explain: "The trigger is installed once, after checking that it does not exist. After every form submission Google runs runEventSystem(), which does all four steps and writes the audit rows.",
      why: "Each step is safe to repeat, so running everything after each sign-up keeps every service up to date.",
      input: "No trigger", output: "A form-submit trigger",
      methods: ["ScriptApp.getProjectTriggers()", "ScriptApp.newTrigger()", "TriggerBuilder.forForm()", "FormTriggerBuilder.onFormSubmit()"], concepts: ["event-driven automation", "idempotent setup"],
      risks: "Steps that are not safe to repeat would create duplicates on every submission.",
      modify: "Run only the import and drafts on submit, and the rest nightly." },
  ],
  buildSteps: [
    { title: "Look at the system", action: "Open the Data tab: System Settings, Sessions, Registrations, then the Forms, Calendar and Drive tabs.", control: "Data tab", data: "Five sessions, nine responses, three events, one template.", expected: "Which sessions are approved?", explain: "S-201, S-202 and S-205 (which has a bad time).", checkpoint: { label: "The system is loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Registrations", rows: 3 }, { type: "eventCount", count: 3 }, { type: "docExists", doc: "Session Brief Template" }] } },
    { title: "Give seats", action: "Write seatFor(). Click Check Step: it runs importRegistrations.", control: "Check Step", code: STAGE2, expected: "Three Confirmed, Priya Full and three explained refusals.", explain: "In sign-up order.", checkpoint: { label: "Every sign-up has the right status", cases: [{ dataset: "sample", run: "importRegistrations", expect: IMPORT_CHECK }] } },
    { title: "Schedule the sessions", action: "Write eventAction(). Click Check Step: it runs scheduleSessions.", control: "Check Step", code: STAGE3, expected: "One created, one updated, one marked cancelled.", explain: "The calendar follows the sheet.", checkpoint: { label: "Events are right", cases: [{ dataset: "sample", run: "scheduleSessions", expect: CAL_CHECK.concat([{ type: "log", equals: CAL_LOG }]) }] } },
    { title: "Build the session packs", action: "Write fillBrief(). Click Check Step: it imports sign-ups, then builds the packs.", control: "Check Step", code: STAGE4, expected: "Two briefs; Sheets Basics lists three participants.", explain: "Template, folder, list.", checkpoint: { label: "Folders and briefs are right", cases: [{ dataset: "sample", runs: ["importRegistrations", "buildSessionPacks"], expect: PACK_CHECK.concat([{ type: "log", includes: PACK_LOG }]) }] } },
    { title: "Prepare the drafts", action: "Write messageFor(). Click Check Step: it runs everything.", control: "Check Step", code: "@solution", expected: "Four drafts, remembered in the Draft column.", explain: "Never sent.", checkpoint: { label: "Drafts are right", cases: [{ dataset: "sample", run: "runEventSystem", expect: DRAFT_CHECK.concat([{ type: "rowCount", sheet: "Audit Log", rows: 6 }]) }] } },
    { title: "Run it twice", action: "Click Check Step: it runs runEventSystem twice.", control: "Check Step", code: "@solution", expected: "Still 4 drafts, 4 events and 2 briefs.", explain: "Every step remembers.", checkpoint: { label: "A second run changes nothing", cases: [{ dataset: "sample", runs: ["runEventSystem", "runEventSystem"], expect: [{ type: "draftCount", count: 4 }, { type: "eventCount", count: 4 }, { type: "fileCount", folder: "S-201 Sheets Basics", count: 1 }, { type: "log", includes: IMPORT_AGAIN }, { type: "log", includes: CAL_AGAIN }, { type: "log", includes: PACK_AGAIN }, { type: "log", includes: DRAFT_AGAIN }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A cancellation", start: "sample", predict: { question: "Ana cancels her first place before the import. What is Priya's status?", choices: ["Confirmed", "Full", "Duplicate"], answer: "Confirmed" }, change: "Set Registrations!F2 to Cancelled.", ops: [setCell("Registrations", "F2", "Cancelled")], run: "importRegistrations", expected: "Priya gets the freed seat; Ana's second sign-up is now Full.", expect: [R_CELL("F7", "Confirmed"), R_CELL("F9", "Full")], explain: "Only Confirmed rows hold seats." },
    { id: "e2", title: "Open the Forms session", start: "sample", predict: { question: "S-203 is approved. What is Omar's status?", choices: ["Confirmed", "Session not open", "Unknown session"], answer: "Confirmed" }, change: "Set Sessions!H4 to Approved.", ops: [setCell("Sessions", "H4", "Approved")], run: "importRegistrations", expected: "Omar gets a seat.", expect: [R_CELL("F8", "Confirmed")], explain: "Status decides who can sign up." },
    { id: "e3", title: "Back to Room C", start: "sample", predict: { question: "S-202's location becomes Room C again. How many events are updated?", choices: ["0", "1"], answer: "0" }, change: "Set Sessions!F3 to Room C.", ops: [setCell("Sessions", "F3", "Room C")], run: "scheduleSessions", expected: "The event already matches.", expect: [{ type: "log", includes: "0 updated" }, { type: "log", includes: "1 unchanged" }], explain: "Only differences cause updates." },
    { id: "e4", title: "Fix the time", start: "sample", predict: { question: "S-205 now ends at 11:00. How many events are created?", choices: ["1", "2"], answer: "2" }, change: "Set Sessions!E6 to 11:00.", ops: [setCell("Sessions", "E6", "'11:00")], run: "scheduleSessions", expected: "Docs Workshop is scheduled and its note is cleared.", expect: [{ type: "event", title: "Docs Workshop", start: "2026-03-24 10:00", end: "2026-03-24 11:00" }, { type: "cell", sheet: "Sessions", a1: "L6", value: "" }], explain: "Fix the data, run again." },
    { id: "e5", title: "A bigger room", start: "sample", predict: { question: "S-201's capacity becomes 4. What does the brief say?", choices: ["Seats taken: 4 of 4", "Seats taken: 3 of 4", "Seats taken: 3 of 3"], answer: "Seats taken: 4 of 4" }, change: "Set Sessions!G2 to 4.", ops: [setCell("Sessions", "G2", 4)], run: "runEventSystem", expected: "Priya is confirmed, listed in the brief and gets a confirmation.", expect: [{ type: "docText", doc: "Brief – S-201 Sheets Basics", includes: ["Seats taken: 4 of 4", "Priya Nair"] }, { type: "draft", to: "priya.nair@example.com", subject: "Confirmed: Sheets Basics (S-201)" }], explain: "One setting flows through every service." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Follow the run", objective: "Follow the sign-ups through all four steps.", instructions: "Run everything, look at the trace, Registrations, Calendar, Drive, Gmail and Audit Log, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run runEventSystem.", "Look at Omar's row and S-203.", "Count the drafts."], verify: { answers: [{ q: "Why does Omar not get a seat? (a few words)", accept: ["session not open", "not open", "proposed", "the session is proposed", "not approved", "S-203 is proposed"] }, { q: "How many drafts are prepared?", accept: ["4", "four"] }, { q: "Which session's event is renamed?", accept: ["Calendar Tips", "S-204", "S-204 Calendar Tips"] }] }, solution: { text: "S-203 is only Proposed; four drafts; Calendar Tips (S-204), which is cancelled." }, explanation: "Each step reads what the earlier steps wrote." },
    { id: "x2", kind: "modify", title: "Another cancel label", objective: "Change the configuration.", instructions: "Rename cancelled events with \"[Called off] \" instead, by changing SYS only.", starter: { dataset: "sample", code: "solution" }, expected: "[Called off] Calendar Tips.", hints: ["Look at the top of Code.gs.", "cancelPrefix.", "\"[Called off] \" with a space."], verify: { cases: [{ dataset: "sample", run: "scheduleSessions", expect: [{ type: "event", title: "[Called off] Calendar Tips" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  cancelPrefix: \"[Cancelled] \",", replace: "  cancelPrefix: \"[Called off] \"," }] }, explanation: "Labels belong in configuration." },
    { id: "x3", kind: "build", title: "Seats report", objective: "Reuse context_() and participants_().", instructions: "Add seatsReport(). It logs the seats taken in each approved session without a problem: S-201 Sheets Basics: 1 of 3, S-202 Apps Script Intro: 1 of 2", starter: { dataset: "sample", code: "solution" }, expected: "S-201 Sheets Basics: 1 of 3, S-202 Apps Script Intro: 1 of 2", hints: ["Filter ctx.sessions.", "participants_(ctx, s).length.", "Join with \", \"."], verify: { cases: [{ dataset: "sample", run: "seatsReport", expect: [{ type: "log", equals: "S-201 Sheets Basics: 1 of 3, S-202 Apps Script Intro: 1 of 2" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Appends one row to the Audit Log (created if missing). */", replace: REPORT_FN + "\n\n/** Appends one row to the Audit Log (created if missing). */" }] }, explanation: "Shared helpers make new reports cheap." },
    { id: "x4", kind: "test", title: "Test duplicates", objective: "Protect the duplicate rule with a test.", instructions: "Add a test: a second sign-up with the same email for the same session is Duplicate. Verify runs your tests on the real code and on a version without the duplicate check.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["seatFor({ email: \"a@example.com\" }, session(), [reg(\"a@example.com\", \"Confirmed\")]).", "Expect \"Duplicate\".", "Put it inside the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (held) return \"Duplicate\";\n", replace: "" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches missing duplicate checks" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a cancelled place frees its seat\"", replace: "    test_(\"a second sign-up by the same person is a duplicate\", () => {\n      assertEqual_(seatFor({ email: \"a@example.com\" }, session(), [reg(\"a@example.com\", \"Confirmed\")]), \"Duplicate\");\n    }),\n    test_(\"a cancelled place frees its seat\"" }] }, explanation: "Rules people rely on deserve a test." },
    { id: "x5", kind: "extend", title: "Green for training", objective: "Use another CalendarEvent setter.", instructions: "Colour every newly created session event pale green with created.setColor(CalendarApp.EventColor.PALE_GREEN).", starter: { dataset: "sample", code: "solution" }, expected: "Sheets Basics is pale green; the stand-up is not.", hints: ["After setTag().", "CalendarApp.EventColor.PALE_GREEN.", "Only for created events."], verify: { cases: [{ dataset: "sample", run: "scheduleSessions", expect: [{ type: "js", expr: "(() => { const ev = state.calendar.calendars[0].events; const c = (t) => (ev.find(e => e.title === t) || {}).color; return c('Sheets Basics') === '2' && c('Team stand-up') !== '2'; })()", label: "New session events are pale green" }] }] }, solution: { patches: [{ file: "Code.gs", find: "      created.setTag(SYS.tagKey, s.id);", replace: "      created.setTag(SYS.tagKey, s.id);\n      created.setColor(CalendarApp.EventColor.PALE_GREEN);" }] }, explanation: "Colour makes training sessions easy to spot." },
  ],
  investigations: [
    { id: "d1", title: "Nobody can sign up for Sheets Basics", scenario: "Someone retyped S-201's Session ID as S201. Now every new sign-up for Sheets Basics says Unknown session.", start: "sample", ops: [setCell("Sessions", "A2", "S201")], run: "importRegistrations", expected: "Keiko and Maya Confirmed", actual: "Ran without an error, but Keiko, Maya, Priya and Ana are all Unknown session.", symptoms: ["Only one session is affected", "The form still shows S-201", "Other sessions are fine"], objective: "Find why the session is not recognised.", hints: ["What does answers() take from the session answer?", "Compare it with Sessions!A2.", "One character."], cause: { question: "What is the cause?", options: ["The form answer starts with S-201 but the sheet now says S201, so the lookup finds no session", "The form is closed", "Capacity is 0", "The emails are invalid"], answer: 0 }, fix: { solution: false, ops: [setCell("Sessions", "A2", "S-201")] }, verify: { cases: [{ useCurrentState: true, run: "importRegistrations", expect: [R_CELL("F4", "Confirmed")] }] }, explanation: "The Session ID is the key that joins the form, the sheet, the calendar tag and the folder name. Keys must match exactly.", prevention: "Protect the Session ID column, or build the form choices from the Sessions sheet as in Project 41." },
    { id: "d2", title: "Empty briefs", scenario: "After a refactor of participants_(), every brief says \"No confirmed participants yet.\" although Registrations clearly has confirmed people.", start: "sample", patches: [{ file: "Code.gs", find: "  return ctx.regs.filter(r => String(r[RC.session]) === s.id && r[RC.status] === \"Confirmed\")", replace: "  return ctx.regs.filter(r => String(r[RC.session]) === s.title && r[RC.status] === \"Confirmed\")" }], run: "runEventSystem", expected: "The Sheets Basics brief lists three people", actual: "Ran without an error, but both briefs say Seats taken: 0 of 3 and No confirmed participants yet.", symptoms: ["Every brief is empty", "Statuses are right", "Drafts are right"], objective: "Find why no participant matches.", hints: ["What does column E of Registrations hold?", "What does participants_() compare it with?", "Compare with the original."], cause: { question: "What is the cause?", options: ["The registration's Session ID is compared with the session title instead of its ID", "The template has no Participants heading", "appendListItem is not supported", "The import ran after the packs"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "runEventSystem", expect: [{ type: "docText", doc: "Brief – S-201 Sheets Basics", includes: "Keiko Sato" }] }] }, explanation: "Join on IDs, not on names. Titles are for people; IDs are for code.", prevention: "Keep a test that builds a brief from two sessions with different IDs." },
    { id: "d3", title: "Two events for one session", scenario: "After a change to scheduleSessions(), running it twice puts Sheets Basics in the calendar twice.", start: "sample", patches: [{ file: "Code.gs", find: "      ctx.sessionSheet.getRange(s.row, SC.eventId + 1).setValue(created.getId());\n", replace: "" }], run: "scheduleSessions", expected: "One Sheets Basics event after two runs", actual: "Ran without an error, but Calendar Event ID stays empty and every run creates another Sheets Basics event.", symptoms: ["Duplicate events", "Calendar Event ID is empty", "The log looks normal"], objective: "Find why the event is not remembered.", hints: ["How does eventAction() know an event exists?", "Where is the ID written?", "Compare with the original."], cause: { question: "What is the cause?", options: ["The new event's ID is no longer written to the sheet, so every run thinks the session has no event", "The calendar duplicates events", "The tag is wrong", "The trigger runs twice"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["scheduleSessions", "scheduleSessions"], expect: [{ type: "eventCount", titleIncludes: "Sheets Basics", count: 1 }] }] }, explanation: "The sheet is the system's memory. With a form-submit trigger, this bug would add an event on every sign-up.", prevention: "Run every step twice when you test it." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why must every step be safe to run twice?", options: ["The trigger runs everything after each sign-up, so repeated runs must only add what is new", "Apps Script runs each function twice", "To save quota", "Gmail requires it"], answer: 0, explain: "Idempotent steps.", misconception: "Repeat runs are normal in automation.", codeRef: "h5", concept: "Idempotence" },
    { id: "q2", category: "concept", type: "mc", q: "Why does the Session ID appear in the form answer, the sheet, the event tag and the folder name?", options: ["It is the key that joins every service to the same session", "Google requires an ID", "To make titles longer", "For sorting only"], answer: 0, explain: "One key everywhere.", misconception: "Titles change; IDs should not.", codeRef: "h1", concept: "Keys" },
    { id: "q3", category: "method", type: "mc", q: "Which call creates a brief from the template inside the session folder?", options: ["template.makeCopy(name, folder)", "DocumentApp.copy(template)", "folder.addFile(template)", "DriveApp.duplicate(template, folder)"], answer: 0, explain: "makeCopy with a destination.", misconception: "The template itself is never edited.", codeRef: "h3", concept: "Templates" },
    { id: "q4", category: "method", type: "mc", q: "Which builder runs a function after each form submission?", options: ["ScriptApp.newTrigger(fn).forForm(formId).onFormSubmit().create()", "FormApp.onSubmit(fn)", "ScriptApp.newTrigger(fn).timeBased().everyMinutes(1)", "form.addTrigger(fn)"], answer: 0, explain: "A form trigger.", misconception: "A time trigger would poll instead.", codeRef: "h5", concept: "Triggers" },
    { id: "q5", category: "prediction", type: "predict", q: "S-201 has capacity 3 and Ana is already Confirmed. Keiko, Maya and Priya sign up in that order. What is Priya's status?", answer: "Full", accept: ["Full", "full"], explain: "Ana, Keiko, Maya hold the three seats.", misconception: "Existing rows count.", codeRef: "h1", concept: "Allocation" },
    { id: "q6", category: "prediction", type: "predict", q: "A session is Proposed and has no event. What does eventAction() return?", answer: "none", accept: ["none", "\"none\""], explain: "Only approved sessions are scheduled.", misconception: "Not create.", codeRef: "h2", concept: "Status" },
    { id: "q7", category: "debugging", type: "mc", q: "Every brief says \"No confirmed participants yet.\" What do you check first?", options: ["How participants_() matches registrations to the session", "The calendar ID", "The Gmail drafts", "The trigger"], answer: 0, explain: "The join.", misconception: "Statuses can be right while the join is wrong.", codeRef: "h3", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are the four steps separate functions that runEventSystem() calls in order?", options: ["Each can be run, tested and fixed alone, and the order makes later steps see earlier results", "Apps Script limits function length", "Triggers need four functions", "To make the menu longer"], answer: 0, explain: "Composable steps.", misconception: "One big function is harder to debug.", codeRef: "h5", concept: "Workflow design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the seat rule: return taken < s.____ ? \"Confirmed\" : \"Full\";", answer: "capacity", accept: ["capacity"], explain: "The Capacity column.", misconception: "Not a fixed number.", codeRef: "h1", concept: "Settings" },
    { id: "q10", category: "transfer", type: "short", q: "What other programme could this system run?", answer: "Conferences, webinars, open days, workshops, volunteer shifts, clinic appointments, onboarding cohorts.", rubric: ["Names the programme", "Names what the form collects", "Says what the session pack holds"], explain: "Any sign-up with sessions.", misconception: "Not only training.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "event and training management system", focus: "how sign-ups, calendar events, session folders, briefs and confirmation drafts stay in step and why every step is safe to repeat",
    planVars: { WHAT: "a volunteer shift programme" },
    planTask: "I want a Google Apps Script for {{WHAT}} that imports sign-ups from a Google Form, gives places in order, schedules approved sessions in Calendar, builds a Drive folder and a Docs brief per session, prepares confirmation drafts and writes an audit log.",
    modifyVars: { FEATURES: "A waiting list; refreshing briefs after late sign-ups; a reminder draft two days before each session" },
    modifyTask: "Add these features: {{FEATURES}}. Keep drafts unsent, never add guests, never delete events or files, and keep every step safe to run twice.",
    modifyTitle: "Grow the training system", modifyWhen: "When the programme gets bigger.",
    symptom: "Every brief says no confirmed participants",
    constraints: "Session ID as the key everywhere; new responses only; one tagged event per session; folders reused; briefs from a template; one draft per row; audit log; nothing sent, shared or deleted",
  }),
  tests: [
    { id: "t1", name: "Sign-ups are imported with the right statuses", kind: "local", dataset: "sample", run: "importRegistrations", expect: IMPORT_CHECK, explain: "In order, with reasons." },
    { id: "t2", name: "Sessions are scheduled without invitations", kind: "local", dataset: "sample", run: "scheduleSessions", expect: CAL_CHECK.concat([{ type: "log", equals: CAL_LOG }]), explain: "Create, update, cancel." },
    { id: "t3", name: "Folders and briefs are built", kind: "local", dataset: "sample", runs: ["importRegistrations", "buildSessionPacks"], expect: PACK_CHECK, explain: "Template copied, folder reused." },
    { id: "t4", name: "Everything: drafts and the audit log", kind: "local", dataset: "sample", run: "runEventSystem", expect: DRAFT_CHECK.concat([{ type: "rowCount", sheet: "Audit Log", rows: 6 }, { type: "cell", sheet: "Audit Log", a1: "B6", value: "Run" }]), explain: "Four drafts, five audit rows." },
    { id: "t5", name: "Running everything twice adds nothing", kind: "local", dataset: "sample", runs: ["runEventSystem", "runEventSystem"], expect: [{ type: "draftCount", count: 4 }, { type: "eventCount", count: 4 }, { type: "fileCount", folder: "S-202 Apps Script Intro", count: 1 }, { type: "rowCount", sheet: "Registrations", rows: 10 }, { type: "log", includes: DRAFT_AGAIN }], explain: "Idempotent." },
    { id: "t6", name: "A blank Training Folder ID stops the run", kind: "local", dataset: "invalid", run: "runEventSystem", expect: [{ type: "throws", message: "Missing in System Settings: Training Folder ID." }, { type: "draftCount", count: 0 }, { type: "eventCount", count: 3 }], explain: "Fail fast, change nothing." },
    { id: "t7", name: "Larger data: lower-case status, messy email, answer without an ID", kind: "local", dataset: "larger", run: "importRegistrations", expect: [{ type: "sheetValues", sheet: "Registrations", range: "C11:F12", values: [["Farah Haddad", "farah@cedar.example", "S-203", "Confirmed"], ["George Li", "george.li@example.com", "DOCS", "Unknown session"]] }, R_CELL("F8", "Confirmed")], explain: "Trimmed, lower-cased, explained." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t9", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupTrainingSystem", "setupTrainingSystem", "onOpen"], expect: [{ type: "menu", name: "Training", items: MENU }, { type: "rowCount", sheet: "Sessions", rows: 2 }, { type: "formCount", count: 1 }, { type: "folderExists", folder: "Training Packs (practice)" }], explain: "Idempotent setup." },
    { id: "t10", name: "Real Forms, Calendar, Drive, Docs and Gmail", kind: "manual", manual: "Install the script, run setupTrainingSystem, open the practice form and sign up once with your own email. Run runEventSystem: Registrations shows you as Confirmed, your calendar has a Practice session event (no invitation), Training Packs (practice) has a P-1 folder with a brief listing you, Gmail Drafts has your confirmation and Audit Log has five rows. Run it again: nothing new. Install the trigger if you want it on every sign-up; afterwards remove the trigger, drafts, event, form, folder and template.", explain: "Checked with the real services." },
  ],
  extension: {
    title: "Refresh briefs after late sign-ups",
    brief: "Add refreshBriefs(): for each session with a Brief URL, rewrite the participant list and the Seats line in the existing document instead of creating a new one.",
    requirements: ["Never create a second brief.", "Keep the template untouched.", "Write an audit row with the number of briefs refreshed."],
    acceptance: ["After a new confirmed sign-up, the existing brief lists the new person.", "The S-201 folder still has one file.", "All existing tests pass."],
    hints: ["DocumentApp.openByUrl(s.briefUrl).", "Remove list items with body.removeChild() before adding the new ones.", "Call it from runEventSystem() after buildSessionPacks()."],
  },
  reflection: ["Which step of your own events is still manual?", "Who needs the session brief, and what else should it contain?", "What should happen when a session is cancelled after people signed up?", "Which actions should always stay with a person?", "What would you look for first in the audit log after a complaint?"],
  reliability: {
    runTwice: "Response IDs, Calendar Event IDs, Brief URLs and the Draft column remember what was done, so a second run only adds what is new.",
    missingData: "Missing settings stop the run before anything changes; bad session rows are explained in Notes; bad sign-ups get a status that says why.",
    serviceFails: "Each step writes its IDs and URLs right after creating something, so a failure part-way leaves a sheet the next run can continue from; the audit log shows the last finished step.",
    permissions: "The current spreadsheet, Google Forms (read responses), Google Calendar (create and edit events), Google Drive and Docs (create folders, copy and edit the template copies), Gmail (drafts) and script.scriptapp for the optional trigger.",
    resources: "Writes Registrations, Sessions (IDs, URLs, Notes) and Audit Log; creates events without guests, session folders, briefs and Gmail drafts; renames cancelled events. Never sends, shares, invites or deletes.",
    recovery: "Clear a Brief URL to rebuild a brief, a Calendar Event ID to create a new event, or a Draft cell to prepare a draft again; remove [Cancelled] from an event title by hand if a session comes back.",
  },
  install: workInstall({
    forms: true, calendar: true, drive: true, docs: true, gmail: true, triggers: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "Triggers.gs (optional)"],
    data: "Run setupTrainingSystem() once: it creates a practice form, a Training Packs (practice) folder, a brief template and the four sheets with one practice session next week.",
    run: "Sign up once on the practice form, then run runEventSystem (or the Training menu after reloading). Run installFormSubmitTrigger once to run everything after every sign-up.",
    verify: "Registrations shows your sign-up as Confirmed; Calendar has the practice session; the P-1 folder has a brief listing you; Gmail Drafts has your confirmation; Audit Log has five rows.",
    troubleshoot: [
      { problem: "Missing in System Settings", fix: "Fill in the setting it names; setup fills them for the practice resources." },
      { problem: "Every sign-up says Unknown session", fix: "The form choice must start with the exact Session ID, such as P-1." },
    ],
    reset: "Remove the trigger with removeFormSubmitTrigger, delete the practice drafts, event, form, folder and template, and delete the four sheets.",
  }),
  recording: {
    hook: "In this lesson we'll build a complete event and training system with Apps Script: sign-ups from a form, sessions in Calendar, folders and briefs in Drive and Docs, confirmation drafts in Gmail and an audit log.",
    objectives: ["Import sign-ups and give seats", "Keep the calendar in step", "Build session packs from a template", "Prepare confirmations and audit every step"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Five places, one programme.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The data", show: "Data tab.", click: "Data tab → Sessions", type: "", highlight: "", explain: "Five sessions.", expected: "The sheet.", action: { tab: "data" } },
      { title: "Seats", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "In sign-up order.", expected: "seatFor highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Import", show: "Run tab.", click: "Function menu → 1. Import sign-ups → Run", type: "", highlight: "h1", explain: "Seven new rows.", expected: "Registrations.", action: { tab: "run", run: "importRegistrations", sheet: "Registrations" } },
      { title: "Calendar", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Create, update, cancel.", expected: "eventAction highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Briefs", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Template and list.", expected: "fillBrief highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Run everything", show: "Run tab.", click: "Function menu → Run everything → Run", type: "", highlight: "h5", explain: "Four steps, five audit rows.", expected: "The Audit Log.", action: { tab: "run", run: "runEventSystem", sheet: "Audit Log" } },
      { title: "A bigger room", show: "Experiment 5.", click: "Experiments → A bigger room", type: "", highlight: "h1", explain: "One setting, every service.", expected: "Priya confirmed.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Empty briefs", type: "", highlight: "h3", explain: "Join on IDs.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the training system", type: "", highlight: "", explain: "Waiting lists and refreshes.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've finished Collection 5 with a complete event and training system. Next, Collection 6 moves into user interfaces and web apps.",
    optional: "Show the larger dataset: a lower-case status and an answer without a session ID.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs, Tests.gs and Triggers.gs.", "Run setupTrainingSystem.", "Sign up on the practice form.", "Run runEventSystem.", "Check Calendar, Drive, Docs, Gmail Drafts and the Audit Log.", "Remove the practice resources and trigger."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Complete Event and Training Management System",
    alt: "Run Sign-ups, Calendar, Folders, Briefs and Confirmations with Apps Script",
    thumbnail: "A sign-up form, a calendar, a folder with a brief and a draft email joined by arrows to one sheet, text \"One sheet runs the programme\".",
    chapters: ["Five places, one programme", "Importing sign-ups", "Giving seats", "Scheduling sessions", "Session folders and briefs", "Confirmation drafts", "The audit log", "The form-submit trigger", "Debug the empty briefs", "Extend with AI"],
  },
  officialReferences: [
    { label: "Form.getResponses()", url: "https://developers.google.com/apps-script/reference/forms/form#getResponses()" },
    { label: "Calendar.createEvent()", url: "https://developers.google.com/apps-script/reference/calendar/calendar#createEvent(String,Date,Date,Object)" },
    { label: "File.makeCopy()", url: "https://developers.google.com/apps-script/reference/drive/file#makeCopy(String,Folder)" },
    { label: "Body.replaceText()", url: "https://developers.google.com/apps-script/reference/document/body#replaceText(String,String)" },
    { label: "Installable triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable" },
  ],
  glossary: [
    ["Session", "One scheduled meeting of a programme, with a capacity."],
    ["Registration", "One sign-up for one session, with a status."],
    ["Session pack", "The folder and brief prepared for a session."],
    ["Brief", "A document for the trainer with the details and participants."],
    ["Audit log", "A sheet that records what each step did and when."],
    ["Form-submit trigger", "An installable trigger that runs a function after each form submission."],
    ["Key", "An ID, such as the Session ID, that links records across services."],
  ],
};
