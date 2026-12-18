// Project 43 — Event Registration Management System. Authored lesson content.
// Source code lives in collections/05-forms-calendar-tasks/project-043-event-registration-management/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/05-forms-calendar-tasks/project-043-event-registration-management/solution/Code.gs", import.meta.url), "utf8");
const S_ALLOC = "  // Step 3: give each registration a status in row order: Cancelled stays, then invalid email, unknown session, duplicate, Confirmed up to capacity, Waitlisted with a position, or Full.\n  return regs.map(r => ({ session: String(r.session).trim(), status: \"\" }));";
const S_DRAFT = "  // Step 4: a confirmation for Confirmed rows without one, a waiting-list message for Waitlisted rows without one, otherwise null.\n  return null;";
const S_PREP = "  // Step 4: create the drafts draftFor() returns and write their IDs into the row. Never send.\n  console.log(\"prepareRegistrationDrafts is not written yet.\");";
const STAGE2 = stubFunctions(SRC, { allocate: S_ALLOC, draftFor: S_DRAFT, prepareRegistrationDrafts: S_PREP });
const STAGE3 = stubFunctions(SRC, { draftFor: S_DRAFT, prepareRegistrationDrafts: S_PREP });

const at = (day, hh, mm) => "2026-03-" + String(day).padStart(2, "0") + "T" + String(hh + (day > 8 ? 4 : 5)).padStart(2, "0") + ":" + mm + ":00Z";
const ITEMS = [{ type: "TEXT", title: "Full name", required: true }, { type: "TEXT", title: "Email", required: true }, { type: "MULTIPLE_CHOICE", title: "Session", choices: ["Morning workshop", "Afternoon workshop"], required: true }, { type: "PARAGRAPH_TEXT", title: "Dietary needs" }];
const resp = (id, day, hh, mm, name, email, session, dietary) => ({ id, timestamp: at(day, hh, mm), answers: Object.assign({ "Full name": name, "Email": email, "Session": session }, dietary ? { "Dietary needs": dietary } : {}) });
const RESPONSES = [
  resp("resp-0001", 9, 10, "00", "Ana Silva", "ana.silva@example.com", "Morning workshop"),
  resp("resp-0002", 9, 11, "20", "Ben Okafor", "ben@lakeside.example", "Afternoon workshop", "Vegetarian"),
  resp("resp-0003", 10, 9, "15", "Farah Haddad", "farah@cedar.example", "Morning workshop"),
  resp("resp-0004", 10, 14, "00", "George Li", "george.li@example.com", "Afternoon workshop"),
  resp("resp-0005", 11, 8, "30", "Keiko Sato", "keiko@sato.example", "Morning workshop", "No nuts"),
  resp("resp-0006", 11, 16, "45", "Luis Ortega", "luis.ortega(at)example.org", "Afternoon workshop"),
  resp("resp-0007", 12, 12, "00", "Maya Chen", "maya.chen@example.com", "Morning workshop"),
  resp("resp-0008", 13, 9, "00", "Ana Silva", "ana.silva@example.com", "Morning workshop"),
  resp("resp-0009", 14, 10, "30", "Priya Nair", "priya.nair@example.com", "Afternoon workshop"),
  resp("resp-0010", 15, 18, "00", "Omar Haddad", "omar@cedar.example", "Afternoon workshop"),
];
const FORM = (responses, accepting) => [{ id: "form-spring-workshop", title: "Spring Product Workshop registration", accepting: accepting !== false, items: ITEMS, responses }];
const SET = [["Setting", "Value"], ["Event Name", "Spring Product Workshop"], ["Event Date", "2026-03-18"], ["Organizer", "Sam Rivera"], ["Close When Full", "Yes"], ["Form ID", "form-spring-workshop"]];
const SESS = [["Session", "Capacity", "Waitlist"], ["Morning workshop", 3, 2], ["Afternoon workshop", 2, 1]];
const PH = ["Response ID", "Registered At", "Name", "Email", "Session", "Dietary Needs", "Status", "Waitlist #", "Confirmation Draft", "Waitlist Draft"];
const PART = [PH,
  ["resp-0001", { __date: at(9, 10, "00") }, "Ana Silva", "ana.silva@example.com", "Morning workshop", "", "Confirmed", "", "Draft r-0011", ""],
  ["resp-0002", { __date: at(9, 11, "20") }, "Ben Okafor", "ben@lakeside.example", "Afternoon workshop", "Vegetarian", "Confirmed", "", "Draft r-0012", ""],
  ["resp-0003", { __date: at(10, 9, "15") }, "Farah Haddad", "farah@cedar.example", "Morning workshop", "", "Cancelled", "", "Draft r-0013", ""],
  ["resp-0004", { __date: at(10, 14, "00") }, "George Li", "george.li@example.com", "Afternoon workshop", "", "Confirmed", "", "Draft r-0014", ""]];
const ds = (label, sheets, forms) => ({ label, sheets, forms, gmail: { labels: [], threads: [] } });
const BASE = { "Registration Settings": SET, "Sessions": SESS, "Participants": PART };
const STATUS = [["Name", "Status", "Waitlist #"], ["Ana Silva", "Confirmed", ""], ["Ben Okafor", "Confirmed", ""], ["Farah Haddad", "Cancelled", ""], ["George Li", "Confirmed", ""], ["Keiko Sato", "Confirmed", ""], ["Luis Ortega", "Invalid email", ""], ["Maya Chen", "Confirmed", ""], ["Ana Silva", "Duplicate", ""], ["Priya Nair", "Waitlisted", 1], ["Omar Haddad", "Full", ""]];
const STATUS_GH = STATUS.map(r => [r[1], r[2]]);
const DRAFTS = [["Confirmation Draft", "Waitlist Draft"], ["Draft r-0011", ""], ["Draft r-0012", ""], ["Draft r-0013", ""], ["Draft r-0014", ""], ["Draft r-0101", ""], ["", ""], ["Draft r-0102", ""], ["", ""], ["", "Draft r-0103"], ["", ""]];
const SYNC_LOG = "6 new registration(s). Morning workshop: 3 of 3 seats, 0 waitlisted. Afternoon workshop: 2 of 2 seats, 1 waitlisted. Registration stays open.";
const SYNC_AGAIN = "0 new registration(s). Morning workshop: 3 of 3 seats, 0 waitlisted. Afternoon workshop: 2 of 2 seats, 1 waitlisted. Registration stays open.";
const PREP_LOG = "Prepared 3 draft(s): 2 confirmation, 1 waiting list. Nothing was sent.";
const KEIKO = "Hi Keiko,\n\nYour seat is confirmed for the Morning workshop of Spring Product Workshop on Wednesday 18 March.\n\nDietary needs noted: No nuts\n\nSee you there,\nSam Rivera";
const PRIYA = "Hi Priya,\n\nThe Afternoon workshop is full, so you are number 1 on the waiting list. We'll write again if a seat opens up.\n\nSam Rivera";
const MENU = ["Update registrations→syncRegistrations", "Prepare confirmation drafts→prepareRegistrationDrafts"];
const part = (a1, value) => ({ op: "setCell", sheet: "Participants", a1, value });
const P_CELL = (a1, value) => ({ type: "cell", sheet: "Participants", a1, value });
const OPEN = "state.forms.list[0].accepting";
const SEATS_FN = `/** Logs the seats left in each session. */
function seatsLeft() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sessions = readSessions(ss.getSheetByName(REG_CONFIG.sessionsSheet).getDataRange().getValues());
  const rows = ss.getSheetByName(REG_CONFIG.participantsSheet).getDataRange().getValues().slice(1);
  const text = sessions.map(s => s.name + " " + (s.capacity - rows.filter(r => r[4] === s.name && r[6] === "Confirmed").length)).join(", ");
  console.log("Seats left: " + text);
  return text;
}`;
const TRACE = JSON.stringify(STATUS.slice(1).map((r, i) => [r[0], PART[i + 1] ? PART[i + 1][4] : RESPONSES[i].answers.Session, r[1] + (r[2] ? " #" + r[2] : "")]));

export default {
  number: 43,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "A registration desk for an event with sessions: registrations come in through a Google Form, seats are given in the order people registered, the next people go on a waiting list, and the form closes itself when every place is taken. When you mark someone Cancelled, the first person on the waiting list moves up. Confirmation and waiting-list emails are prepared as Gmail drafts, once each.",
  problem: "Registrations arrive faster than anyone can count seats. Sessions get overbooked, people register twice, cancellations are never passed on to the waiting list, and the form stays open long after the event is full.",
  audience: "Event organisers, trainers, schools, community groups and HR teams running sessions with limited places.",
  value: "The Participants sheet always shows who has a seat, who is waiting and why anyone was turned away, and every person gets the right email exactly once.",
  preview: "With the sample data the Spring Product Workshop has a morning session with 3 seats and a waiting list of 2, and an afternoon session with 2 seats and a waiting list of 1. Four people were added last week and Farah has since cancelled. Updating registrations adds six new responses: Keiko and Maya take the morning seats, including Farah's, Ana's second registration is a duplicate, Luis's address is invalid, Priya is first on the afternoon waiting list and Omar finds it full. Preparing drafts makes two confirmations and one waiting-list message.",
  prerequisites: ["Project 31 (Gmail drafts).", "Project 41 (Google Forms)."],
  services: ["FormApp", "GmailApp", "SpreadsheetApp", "Utilities", "ScriptApp (optional trigger)"],
  learningObjectives: [
    "Read Google Form responses with FormApp and find answers by question title.",
    "Add only new responses to a sheet, keyed by the response ID.",
    "Allocate limited seats in registration order with a waiting list per session.",
    "Keep manual decisions (Cancelled) and let the waiting list move up.",
    "Close a form automatically when every place is taken.",
    "Prepare confirmation and waiting-list drafts once each, never sending.",
  ],
  concepts: {
    js: [
      { name: "Counters in objects", text: "seats[session] and waits[session] count as rows are placed." },
      { name: "Array.prototype.sort()", text: "Oldest registrations first." },
      { name: "Composite keys", text: "email|session finds duplicates." },
      { name: "Closures", text: "place(r) is a small function inside allocate()." },
      { name: "Object.assign()", text: "Adds the session to each placement." },
    ],
    services: [
      { name: "FormApp.openById()", text: "Opens the registration form." },
      { name: "Form.getResponses() and FormResponse.getItemResponses()", text: "Every answer of every registration." },
      { name: "Form.setAcceptingResponses(false)", text: "Closes registration." },
      { name: "GmailApp.createDraft()", text: "Confirmation and waiting-list drafts." },
    ],
    classes: [
      { name: "Participant row", text: "Response ID, Registered At, Name, Email, Session, Dietary Needs, Status, Waitlist #, Confirmation Draft, Waitlist Draft." },
      { name: "Session", text: "Name, Capacity, Waitlist." },
    ],
    methods: [
      { name: "FormApp.openById(id)", returns: "Form", params: "String", text: "The form whose ID is in Registration Settings.", context: "Any (needs Forms authorization)", doc: "https://developers.google.com/apps-script/reference/forms/form-app#openById(String)" },
      { name: "Form.getResponses()", returns: "FormResponse[]", params: "", text: "All responses, oldest first.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/form#getResponses()" },
      { name: "ItemResponse.getResponse()", returns: "Object", params: "", text: "The answer: text for most questions, a list for checkboxes.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/item-response#getResponse()" },
      { name: "Form.setAcceptingResponses(enabled)", returns: "Form", params: "Boolean", text: "false closes the form.", context: "Any", doc: "https://developers.google.com/apps-script/reference/forms/form#setAcceptingResponses(Boolean)" },
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "One email per person, in Drafts.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
    ],
    mistakes: [
      "Giving seats in sheet order after someone sorted the sheet by name.",
      "Overwriting a Cancelled that the organiser typed.",
      "Counting a person who registered twice as two seats.",
      "Sending a confirmation to someone who only moved up the waiting list without telling them.",
      "Leaving the form open after the event is full.",
    ],
    limitations: [
      "One event per spreadsheet; sessions are matched by their exact name.",
      "Someone who moves up from the waiting list gets a confirmation draft; the waiting-list message stays in their row.",
      "Registrations after the form closes are not possible; reopen it in Google Forms if a seat frees up.",
      "The trigger is installed in the real editor; the simulator does not run triggers.",
    ],
  },
  requirements: [
    "Registration Settings: Event Name, Event Date, Organizer, Close When Full, Form ID.",
    "Sessions: Session, Capacity, Waitlist.",
    "syncRegistrations(): add responses whose ID is not in Participants, sort by registration time, recompute Status and Waitlist #, keep Cancelled, and close the form when every seat and waiting-list place is taken (if Close When Full is Yes).",
    "prepareRegistrationDrafts(): a confirmation draft for Confirmed rows without one and a waiting-list draft for Waitlisted rows without either; draft IDs written into the row. Never send.",
  ],
  entry: "syncRegistrations",
  functions: [
    { name: "syncRegistrations", label: "Update registrations from the form", file: "Code.gs" },
    { name: "prepareRegistrationDrafts", label: "Prepare confirmation drafts", file: "Code.gs" },
    { name: "onOpen", label: "Add the Registration menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupRegistration", label: "Create the sheets and a practice form", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Responses, seats, waiting list and drafts" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for allocation and drafts" },
    { name: "Triggers.gs", path: "solution/Triggers.gs", role: "Optional: updates registrations after each submission (real Apps Script only)", runnable: false },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the sheets and a practice registration form" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Participants",
  outputSheet: "Participants",
  datasets: {
    sample: ds("Sample (2 sessions, 4 known and 6 new registrations, 1 cancellation)", BASE, FORM(RESPONSES)),
    larger: ds("Larger (extra spaces, capitals in an email, one session renamed in the form)", BASE, FORM(RESPONSES.concat([resp("resp-0011", 16, 8, "15", "  Dana   Kim ", " Dana.Kim@Example.com ", "Morning workshop"), resp("resp-0012", 16, 8, "40", "Ivan Petrov", "ivan@example.com", "Evening workshop")]))),
    invalid: ds("Invalid (the Form ID in the settings points to no form)", Object.assign({}, BASE, { "Registration Settings": SET.map(r => r[0] === "Form ID" ? ["Form ID", "form-does-not-exist"] : r) }), FORM(RESPONSES)),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Participants after syncRegistrations (Name, Status, Waitlist #)", dataset: "sample", run: "syncRegistrations", table: STATUS, expect: [{ type: "sheetValues", sheet: "Participants", range: "G1:H11", values: STATUS_GH }] },
    { label: "Execution log of syncRegistrations", dataset: "sample", run: "syncRegistrations", text: SYNC_LOG, expect: [{ type: "log", equals: SYNC_LOG }] },
  ],
  config: {
    sheets: ["Registration Settings (event, organizer, Close When Full, Form ID)", "Sessions (name, capacity, waiting-list size)", "Participants (one row per response; Status is recomputed except Cancelled, which you type)"],
    values: [{ key: "Close When Full", value: "Yes", note: "closes the form when every seat and waiting-list place is taken" }, { key: "Question titles", value: "Full name, Email, Session, Dietary needs", note: "REG_CONFIG.questions; must match the form" }, { key: "Cancelled", value: "typed in Status", note: "kept on every run; frees the seat" }],
    scriptProperties: [],
    folderIds: [{ key: "Form ID", note: "Registration Settings; the part of the form's edit URL after /d/" }],
    api: "None. FormApp, GmailApp, SpreadsheetApp and Utilities are built-in services; ScriptApp is only used by the optional trigger.",
  },
  architecture: {
    stages: [
      { id: "read", label: "New responses", kind: "data", highlight: "h1", input: "The form", output: "New Participants rows", methods: ["FormApp.openById()", "Form.getResponses()"], text: "Keyed by response ID.", errors: "No item with the given ID could be found …" },
      { id: "answers", label: "Answers by title", kind: "process", highlight: "h2", input: "FormResponse", output: "{ name, email, session, dietary }", methods: ["FormResponse.getItemResponses()"], text: "Titles, not positions.", errors: "" },
      { id: "seats", label: "Seats and waiting list", kind: "process", highlight: "h3", input: "Rows, sessions", output: "Status and position", methods: [], text: "Registration order.", errors: "" },
      { id: "close", label: "Close when full", kind: "output", highlight: "h4", input: "Counts", output: "Form closed", methods: ["Form.setAcceptingResponses()"], text: "Only when everything is taken.", errors: "" },
      { id: "drafts", label: "Drafts once", kind: "output", highlight: "h5", input: "Statuses", output: "Drafts, IDs in rows", methods: ["GmailApp.createDraft()"], text: "Never sent.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Only new responses", file: "Code.gs", start: "  const known = new Set(rows.map(r => String(r[0])));", end: "  rows.sort((x, y) => x[1] - y[1]);",
      explain: "Response IDs already in Participants go into a Set. Each response from the form whose ID is not there becomes a new row. Then all rows are sorted by registration time, so seats are given in the order people registered, even if someone sorted the sheet by name.",
      why: "The response ID never changes; the sheet's order can.",
      input: "10 responses, 4 known", output: "6 new rows",
      methods: ["Form.getResponses()", "FormResponse.getId()", "Array.prototype.sort()"], concepts: ["natural keys", "ordering"],
      risks: "Allocating in sheet order would give Farah's seat to whoever sorts first alphabetically.",
      modify: "Ignore responses received after the event date." },
    { id: "h2", title: "Answers by question title", file: "Code.gs", start: "function answers(resp) {", end: "    dietary: String(byTitle[q.dietary] || \"\").trim(),",
      explain: "Each ItemResponse knows its item, so the answers are collected into an object keyed by question title. The titles live in REG_CONFIG.questions. If the form collects email addresses instead of asking for one, getRespondentEmail() fills the gap.",
      why: "Adding or reordering questions in the form does not break the script.",
      input: "Full name: \"  Dana   Kim \"", output: "name: \"Dana Kim\"",
      methods: ["FormResponse.getItemResponses()", "ItemResponse.getItem()", "ItemResponse.getResponse()"], concepts: ["lookup by name", "cleaning input"],
      risks: "Renaming a question in the form empties that field; investigation 1 shows the session case.",
      modify: "Read a T-shirt size question." },
    { id: "h3", title: "Seats, then the waiting list", file: "Code.gs", start: "function allocate(regs, sessions) {", end: "  return regs.map(r => Object.assign({ session: String(r.session).trim() }, place(r)));",
      explain: "Rows are placed in order. Cancelled stays and takes no seat. Invalid emails, unknown sessions and second registrations of the same email for the same session get no seat. The rest are Confirmed until the session's capacity is reached, then Waitlisted with a position, then Full.",
      why: "Recomputing everything on each run means a cancellation automatically moves the waiting list up.",
      input: "Morning: Ana, Farah (Cancelled), Keiko, Maya, Ana again", output: "Confirmed, Cancelled, Confirmed, Confirmed, Duplicate",
      methods: ["Array.prototype.map()", "Array.prototype.find()", "String.prototype.toLowerCase()"], concepts: ["allocation", "state machines"],
      risks: "Storing Confirmed permanently would leave the freed seat empty.",
      modify: "Give a priority group seats first." },
    { id: "h4", title: "Close the form when everything is taken", file: "Code.gs", start: "  const full = sessions.every(s => count(placed, s.name, \"Confirmed\") >= s.capacity && count(placed, s.name, \"Waitlisted\") >= s.waitlist);", end: "  if (full && settings.closeWhenFull && form.isAcceptingResponses()) { form.setAcceptingResponses(false); closing = \"Every place is taken: the form is now closed.\"; }",
      explain: "When every session has all its seats and all its waiting-list places filled, and Close When Full is Yes, the form stops accepting responses. Checking isAcceptingResponses() first means it is closed once, not on every run.",
      why: "People should not register for a place that does not exist.",
      input: "Morning 3/3 + 2/2, Afternoon 2/2 + 1/1", output: "Form closed",
      methods: ["Form.isAcceptingResponses()", "Form.setAcceptingResponses()"], concepts: ["automatic limits"],
      risks: "Closing when only the seats are full would cut off the waiting list.",
      modify: "Reopen the form when a cancellation frees a place." },
    { id: "h5", title: "The right draft, once", file: "Code.gs", start: "function draftFor(r, settings) {", end: "  return null;",
      explain: "A Confirmed row without a confirmation draft gets one, mentioning dietary needs when given. A Waitlisted row with neither draft gets its position on the waiting list. Every other row, and every row that already has its draft, gets nothing.",
      why: "The draft columns are the memory: a second run prepares nothing new.",
      input: "Priya: Waitlisted #1", output: "Waiting list: Spring Product Workshop (Afternoon workshop)",
      methods: ["Utilities.formatDate()"], concepts: ["idempotency", "message choice"],
      risks: "Checking only the status would send Keiko a confirmation on every run.",
      modify: "Add a draft for Full rows." },
  ],
  buildSteps: [
    { title: "Look at the event", action: "Open Registration Settings, Sessions, Participants and the Forms tab.", control: "Data tab", data: "Two sessions, ten responses, four already in Participants.", expected: "How many places are there in total?", explain: "Morning 3 + 2, afternoon 2 + 1: eight.", checkpoint: { label: "Settings, sessions and participants are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Participants", rows: 5 }, { type: "rowCount", sheet: "Sessions", rows: 3 }] } },
    { title: "Read the new responses", action: "Write answers(). Click Check Step (it runs syncRegistrations; seats come next).", control: "Check Step", code: STAGE2, expected: "Ten rows with names, emails and sessions.", explain: "Answers by title.", checkpoint: { label: "New responses become rows", cases: [{ dataset: "sample", run: "syncRegistrations", expect: [{ type: "rowCount", sheet: "Participants", rows: 11 }, P_CELL("C10", "Priya Nair"), P_CELL("E10", "Afternoon workshop"), P_CELL("F6", "No nuts")] }] } },
    { title: "Seats and waiting list", action: "Write allocate(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Confirmed, Cancelled, Duplicate, Waitlisted 1, Full …", explain: "Registration order.", checkpoint: { label: "Statuses are right", cases: [{ dataset: "sample", run: "syncRegistrations", expect: [{ type: "sheetValues", sheet: "Participants", range: "G1:H11", values: STATUS_GH }, { type: "log", equals: SYNC_LOG }] }] } },
    { title: "Prepare the drafts", action: "Write draftFor() and prepareRegistrationDrafts(). Click Check Step: it updates and then prepares.", control: "Check Step", code: "@solution", expected: "Two confirmations and one waiting-list draft.", explain: "Recorded, never sent.", checkpoint: { label: "Drafts are prepared and recorded", cases: [{ dataset: "sample", runs: ["syncRegistrations", "prepareRegistrationDrafts"], expect: [{ type: "draft", to: "keiko@sato.example", subject: "You're registered: Spring Product Workshop (Morning workshop)", includes: KEIKO }, { type: "draft", to: "priya.nair@example.com", includes: PRIYA }, { type: "sheetValues", sheet: "Participants", range: "I1:J11", values: DRAFTS }, { type: "noSend" }] }] } },
    { title: "Run everything again", action: "Click Check Step: it updates and prepares twice.", control: "Check Step", code: "@solution", expected: "Still ten rows and three drafts.", explain: "IDs remember.", checkpoint: { label: "Repeated runs change nothing", cases: [{ dataset: "sample", runs: ["syncRegistrations", "prepareRegistrationDrafts", "syncRegistrations", "prepareRegistrationDrafts"], expect: [{ type: "draftCount", count: 3 }, { type: "rowCount", sheet: "Participants", rows: 11 }, { type: "log", equals: "Prepared 0 draft(s): 0 confirmation, 0 waiting list. Nothing was sent." }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Ben cancels", start: "sample", predict: { question: "Ben cancels his afternoon seat. What happens to Priya, first on the waiting list?", choices: ["She gets Ben's seat", "She stays on the waiting list", "She becomes Full"], answer: "She gets Ben's seat" }, change: "Set Participants!G3 to Cancelled.", ops: [part("G3", "Cancelled")], run: "syncRegistrations", expected: "Priya is Confirmed and Omar moves onto the waiting list.", expect: [P_CELL("G10", "Confirmed"), P_CELL("G11", "Waitlisted"), P_CELL("H11", 1)], explain: "Statuses are recomputed; Cancelled is kept." },
    { id: "e2", title: "A bigger room", start: "sample", predict: { question: "The afternoon room now holds 4. How many people are on its waiting list?", choices: ["0", "1", "2"], answer: "0" }, change: "Set Sessions!B3 to 4.", ops: [{ op: "setCell", sheet: "Sessions", a1: "B3", value: 4 }], run: "syncRegistrations", expected: "Priya and Omar are Confirmed.", expect: [P_CELL("G10", "Confirmed"), P_CELL("G11", "Confirmed")], explain: "Capacity is data." },
    { id: "e3", title: "No waiting list in the morning", start: "sample", predict: { question: "Set the morning waiting list to 0. Is the form still open after the update?", choices: ["No, every place is taken", "Yes"], answer: "No, every place is taken" }, change: "Set Sessions!C2 to 0.", ops: [{ op: "setCell", sheet: "Sessions", a1: "C2", value: 0 }], run: "syncRegistrations", expected: "Both sessions are full; the form closes.", expect: [{ type: "js", expr: OPEN + " === false", label: "The form is closed" }, { type: "log", includes: "the form is now closed" }], explain: "Close When Full checks seats and waiting lists." },
    { id: "e4", title: "Keep the form open", start: "sample", predict: { question: "Close When Full is No and every place is taken. Is the form open?", choices: ["Yes", "No"], answer: "Yes" }, change: "Set the morning waiting list to 0 and Close When Full to No.", ops: [{ op: "setCell", sheet: "Sessions", a1: "C2", value: 0 }, { op: "setCell", sheet: "Registration Settings", a1: "B5", value: "No" }], run: "syncRegistrations", expected: "Every place is taken, but the form stays open and the log says why.", expect: [{ type: "js", expr: OPEN + " === true", label: "The form is open" }, { type: "log", includes: "Close When Full is No" }], explain: "The setting decides." },
    { id: "e5", title: "Fix Luis's address", start: "sample", predict: { question: "Luis's address is corrected in the form response. What is his status?", choices: ["Waitlisted", "Confirmed", "Full"], answer: "Waitlisted" }, change: "Replace Luis's response with a corrected one.", ops: [{ op: "addForm", id: "form-spring-workshop", title: "Spring Product Workshop registration", items: ITEMS, responses: RESPONSES.map(r => r.id === "resp-0006" ? resp("resp-0006", 11, 16, "45", "Luis Ortega", "luis.ortega@example.org", "Afternoon workshop") : r) }], run: "syncRegistrations", expected: "Luis registered before Priya, so he takes the waiting-list place and Priya finds it full.", expect: [P_CELL("G7", "Waitlisted"), P_CELL("G10", "Full")], explain: "Order matters." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the seats", objective: "Follow registrations through allocate().", instructions: "Use the trace, Participants and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Update registrations.", "Look at the morning rows.", "Why does Omar get nothing?"], verify: { answers: [{ q: "Whose seat does Maya get?", accept: ["Farah's", "Farah", "Farah Haddad", "Farah Haddad's"] }, { q: "What status does Ana's second registration get?", accept: ["Duplicate", "duplicate"] }, { q: "Why is Omar Full? (in a few words)", accept: ["the afternoon seats and waiting list are taken", "seats and waiting list full", "waiting list is full", "no places left", "afternoon is full", "waitlist full"] }] }, solution: { text: "Farah's (she cancelled); Duplicate; the afternoon's 2 seats and 1 waiting-list place are taken." }, explanation: "Order, duplicates and limits." },
    { id: "x2", kind: "modify", title: "A different date style", objective: "Change the date format in the configuration.", instructions: "Write the event date as 18 Mar 2026 in confirmations by changing REG_CONFIG only.", starter: { dataset: "sample", code: "solution" }, expected: "Keiko's confirmation says on 18 Mar 2026.", hints: ["Look at the top of Code.gs.", "dateFormat.", "d MMM yyyy."], verify: { cases: [{ dataset: "sample", runs: ["syncRegistrations", "prepareRegistrationDrafts"], expect: [{ type: "draft", to: "keiko@sato.example", includes: "Spring Product Workshop on 18 Mar 2026." }] }] }, solution: { patches: [{ file: "Code.gs", find: "  dateFormat: \"EEEE d MMMM\",", replace: "  dateFormat: \"d MMM yyyy\"," }] }, explanation: "One setting for every message." },
    { id: "x3", kind: "build", title: "Seats left", objective: "Write a report from Participants.", instructions: "Add seatsLeft(). After an update it logs: Seats left: Morning workshop 0, Afternoon workshop 0.", starter: { dataset: "sample", code: "solution" }, expected: "Seats left: Morning workshop 0, Afternoon workshop 0", hints: ["readSessions() gives the capacities.", "Count Confirmed rows per session.", "Join with \", \"."], verify: { cases: [{ dataset: "sample", runs: ["syncRegistrations", "seatsLeft"], expect: [{ type: "log", equals: "Seats left: Morning workshop 0, Afternoon workshop 0" }] }, { dataset: "sample", ops: [{ op: "setCell", sheet: "Sessions", a1: "B2", value: 5 }], runs: ["syncRegistrations", "seatsLeft"], expect: [{ type: "log", equals: "Seats left: Morning workshop 2, Afternoon workshop 0" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function participantsSheet_(ss) {", replace: SEATS_FN + "\n\nfunction participantsSheet_(ss) {" }] }, explanation: "The sheet answers the question people ask most." },
    { id: "x4", kind: "test", title: "Test the waiting-list order", objective: "Protect allocate() with a test.", instructions: "Add a test: with capacity 1 and a waiting list of 2, three registrations give Confirmed, Waitlisted 1, Waitlisted 2. Verify runs your tests on the real code and on a version that numbers the waiting list from 0.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Use your own sessions list: [{ name: \"Morning\", capacity: 1, waitlist: 2 }].", "Map to p.status + (p.position || \"\").", "Expect [\"Confirmed\", \"Waitlisted1\", \"Waitlisted2\"]."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "    if (waits[s.name] < s.waitlist) { waits[s.name]++; return { status: \"Waitlisted\", position: waits[s.name] }; }", replace: "    if (waits[s.name] < s.waitlist) { waits[s.name]++; return { status: \"Waitlisted\", position: waits[s.name] - 1 }; }" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches a waiting list numbered from 0" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a cancellation frees a seat for the next person\"", replace: "    test_(\"the waiting list is numbered from 1\", () => {\n      const out = allocate([reg(\"Ana\"), reg(\"Ben\"), reg(\"Cy\")], [{ name: \"Morning\", capacity: 1, waitlist: 2 }]);\n      assertEqual_(out.map(p => p.status + (p.position || \"\")), [\"Confirmed\", \"Waitlisted1\", \"Waitlisted2\"]);\n    }),\n    test_(\"a cancellation frees a seat for the next person\"" }] }, explanation: "\"Number 0 on the waiting list\" is the kind of bug people notice in their inbox." },
    { id: "x5", kind: "extend", title: "Tell people it is full", objective: "Add a third kind of draft.", instructions: "Add \"Full Draft\" to REG_CONFIG.headers (and one more empty value to each new row), so the sheet has a column after Waitlist Draft. Rows with status Full get one draft, subject Full: Spring Product Workshop (Afternoon workshop); draftFor() returns type \"full\" and the ID goes in column 11.", starter: { dataset: "sample", code: "solution" }, expected: "Omar gets a Full draft; running again adds none.", hints: ["Rows and the header must have the same width: setValues() refuses 11 values in a 10-column range.", "Add a branch in draftFor() for status Full and !r[10].", "Pick the column from the type: 9, 10 or 11."], verify: { cases: [{ dataset: "sample", ops: [part("K1", "Full Draft")], runs: ["syncRegistrations", "prepareRegistrationDrafts", "prepareRegistrationDrafts"], expect: [{ type: "draft", to: "omar@cedar.example", subject: "Full: Spring Product Workshop (Afternoon workshop)" }, { type: "draftCount", count: 4 }, P_CELL("K11", "Draft r-0104")] }] }, solution: { patches: [{ file: "Code.gs", find: "\"Confirmation Draft\", \"Waitlist Draft\"],", replace: "\"Confirmation Draft\", \"Waitlist Draft\", \"Full Draft\"]," }, { file: "Code.gs", find: "a.dietary, \"\", \"\", \"\", \"\"]);", replace: "a.dietary, \"\", \"\", \"\", \"\", \"\"]);" }, { file: "Code.gs", find: "    const col = msg.type === \"confirmation\" ? 9 : 10;", replace: "    const col = msg.type === \"confirmation\" ? 9 : msg.type === \"waitlist\" ? 10 : 11;" }, { file: "Code.gs", find: "  if (status === \"Waitlisted\" && !r[9] && !r[8]) {", replace: "  if (status === \"Full\" && !r[10]) {\n    return { type: \"full\", subject: \"Full: \" + settings.eventName + \" (\" + r[4] + \")\",\n      body: \"Hi \" + first + \",\\n\\nSorry, the \" + r[4] + \" is full and so is its waiting list.\\n\\n\" + settings.organizer };\n  }\n  if (status === \"Waitlisted\" && !r[9] && !r[8]) {" }] }, explanation: "Everyone who registers deserves an answer." },
  ],
  investigations: [
    { id: "d1", title: "Nobody gets a seat", scenario: "Someone renamed the Session question in the form to Which session?, and after the next update every new registration says Unknown session.", start: "sample", ops: [{ op: "addForm", id: "form-spring-workshop", title: "Spring Product Workshop registration", items: ITEMS.map(i => i.title === "Session" ? Object.assign({}, i, { title: "Which session?" }) : i), responses: [] }].concat(RESPONSES.map(r => ({ op: "addResponse", form: "form-spring-workshop", id: r.id, timestamp: r.timestamp, answers: Object.fromEntries(Object.entries(r.answers).map(([k, v]) => [k === "Session" ? "Which session?" : k, v])) }))), expected: SYNC_LOG, actual: "Ran without an error, but the six new rows have an empty Session and the status Unknown session.", symptoms: ["Session is empty in new rows", "Old rows are fine", "The log counts only old seats"], objective: "Find why the session answer is not read.", hints: ["Look at the Forms tab: what is the question called?", "Compare it with REG_CONFIG.questions.session.", "Answers are found by title."], cause: { question: "What is the cause?", options: ["The question was renamed, so no answer has the title Session", "The sessions sheet is wrong", "Farah cancelled", "The form is closed"], answer: 0 }, fix: { solution: false, patches: [{ file: "Code.gs", find: "  questions: { name: \"Full name\", email: \"Email\", session: \"Session\", dietary: \"Dietary needs\" },", replace: "  questions: { name: \"Full name\", email: \"Email\", session: \"Which session?\", dietary: \"Dietary needs\" }," }] }, verify: { cases: [{ useCurrentState: true, run: "syncRegistrations", expect: [P_CELL("G10", "Waitlisted"), P_CELL("G6", "Confirmed")] }] }, explanation: "Titles are the contract between the form and the script. Here the fix is in the configuration, because the new title is the one people now see.", prevention: "Agree on question titles before the form is shared, and keep REG_CONFIG.questions next to them." },
    { id: "d2", title: "Waiting list never moves", scenario: "After a refactor, Ben's cancellation does not give Priya his seat; the afternoon shows one Cancelled, one Confirmed, Priya still Waitlisted.", start: "sample", ops: [part("G3", "Cancelled")], patches: [{ file: "Code.gs", find: "    if (String(r.status).trim().toLowerCase() === \"cancelled\") return { status: \"Cancelled\" };", replace: "    if (String(r.status).trim().toLowerCase() === \"cancelled\") { const c = sessions.find(x => x.name === r.session); if (c) seats[c.name]++; return { status: \"Cancelled\" }; }" }], expected: "Priya: Confirmed", actual: "Ran without an error, but Priya is still Waitlisted although Ben cancelled.", symptoms: ["A cancelled seat stays taken", "Only sessions with a cancellation", "The counts in the log look full"], objective: "Find why a cancellation still uses a seat.", hints: ["What does the new Cancelled branch do?", "Should a cancelled person count against capacity?", "Compare with the original line."], cause: { question: "What is the cause?", options: ["The Cancelled branch now counts a seat, so the freed place is never given out", "Priya registered after Omar", "The capacity is 1", "Cancelled is spelled wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", ops: [part("G3", "Cancelled")], run: "syncRegistrations", expect: [P_CELL("G10", "Confirmed")] }] }, explanation: "A cancellation must free its seat, or the waiting list is pointless.", prevention: "Keep the cancellation test in Tests.gs." },
    { id: "d3", title: "A confirmation every day", scenario: "After a change to prepareRegistrationDrafts(), Keiko has three identical confirmation drafts after three runs.", start: "sample", patches: [{ file: "Code.gs", find: "    sh.getRange(i + 2, col).setValue(\"Draft \" + draft.getId());", replace: "    console.log(\"Draft \" + draft.getId() + \" for \" + r[2]);" }], expected: "3 drafts after repeated runs.", actual: "Ran without an error, but each run prepares the same three drafts again and the draft columns stay empty.", symptoms: ["Duplicates in Gmail Drafts", "Draft columns stay empty", "The log lists the drafts"], objective: "Find why the drafts are not remembered.", hints: ["What does draftFor() check?", "Where is the draft ID written?", "Look at columns I and J after a run."], cause: { question: "What is the cause?", options: ["The draft ID is logged but no longer written into the row, so draftFor() sees an empty column every time", "Gmail duplicates drafts", "allocate() changes the status", "The form is read twice"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["syncRegistrations", "prepareRegistrationDrafts", "prepareRegistrationDrafts"], expect: [{ type: "draftCount", count: 3 }] }] }, explanation: "The row is the memory; logging is not.", prevention: "Keep the repeated-run test in your checks." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are statuses recomputed on every run instead of stored once?", options: ["So a cancellation automatically gives the seat to the next person", "It is faster", "Forms requires it", "To change the draft"], answer: 0, explain: "Allocation from scratch.", misconception: "Cancelled is the one status kept.", codeRef: "h3", concept: "Recomputing state" },
    { id: "q2", category: "concept", type: "mc", q: "Why are rows sorted by Registered At before seats are given?", options: ["Seats go to the people who registered first, whatever order the sheet is in", "Sorting is required by setValues()", "To group sessions", "It looks nicer"], answer: 0, explain: "Fairness.", misconception: "Someone may sort the sheet by name.", codeRef: "h1", concept: "Ordering" },
    { id: "q3", category: "method", type: "mc", q: "Which call returns the answers of one registration?", options: ["response.getItemResponses()", "form.getItems()", "response.getAnswers()", "form.getResponse()"], answer: 0, explain: "One ItemResponse per answered question.", misconception: "getItems() returns the questions, not the answers.", codeRef: "h2", concept: "Form responses" },
    { id: "q4", category: "method", type: "mc", q: "How does the script stop new registrations?", options: ["form.setAcceptingResponses(false)", "form.close()", "form.deleteAllResponses()", "FormApp.lock()"], answer: 0, explain: "The documented switch.", misconception: "Deleting responses would lose data.", codeRef: "h4", concept: "Closing a form" },
    { id: "q5", category: "prediction", type: "predict", q: "Capacity 2, waiting list 1, four valid registrations. What is the fourth person's status?", answer: "Full", accept: ["Full", "full"], explain: "2 seats, 1 waiting, then Full.", misconception: "Not Waitlisted 2.", codeRef: "h3", concept: "Allocation" },
    { id: "q6", category: "prediction", type: "predict", q: "Priya is Waitlisted #1 and has a waiting-list draft. Ben cancels. After the next update and prepare, which draft does Priya get?", answer: "A confirmation", accept: ["confirmation", "a confirmation", "Confirmation"], explain: "Confirmed without a confirmation draft.", misconception: "The waiting-list draft does not count as a confirmation.", codeRef: "h5", concept: "Drafts" },
    { id: "q7", category: "debugging", type: "error", q: "Every new registration says Unknown session. Where do you look first?", options: ["The question titles in REG_CONFIG.questions and in the form", "allocate()", "Gmail", "The trigger"], answer: 0, explain: "Investigation 1.", misconception: "The session names may be fine; the answer is empty.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are updating registrations and preparing drafts two separate functions?", options: ["The organiser can check the seats before any email is prepared", "Gmail and Forms cannot be used together", "Triggers need it", "It is shorter"], answer: 0, explain: "Review, then act.", misconception: "The trigger only updates; drafts stay a deliberate step.", codeRef: "h5", concept: "Separation" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the duplicate key: const key = email.toLowerCase() + \"|\" + ____;", answer: "s.name", accept: ["s.name", "session", "r.session", "s.name;"], explain: "The same person may join two different sessions.", misconception: "Email alone would block a second session.", codeRef: "h3", concept: "Composite keys" },
    { id: "q10", category: "transfer", type: "short", q: "What else could be allocated like this?", answer: "Course places, volunteer shifts, interview slots, sports teams, room bookings, tickets.", rubric: ["Names the limited resource", "Names the order rule", "Says what happens to a cancellation"], explain: "Capacity plus a waiting list.", misconception: "It is not only for events.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "event registration manager", focus: "how seats and the waiting list are allocated in registration order and how each draft is prepared once",
    planVars: { WORK: "a series of workshops" },
    planTask: "I want a Google Apps Script that reads registrations for {{WORK}} from a Google Form, gives seats per session in registration order with a waiting list, closes the form when full and prepares confirmation drafts without sending.",
    modifyVars: { FEATURES: "Priority seats for members; reopening the form after a cancellation; a reminder draft the day before" },
    modifyTask: "Add these features: {{FEATURES}}. Keep recomputing statuses, keep Cancelled and never send email.",
    modifyTitle: "Grow the registration desk", modifyWhen: "When the event grows or repeats.",
    symptom: "A cancellation did not move the waiting list up",
    constraints: "Answers by question title; seats in registration order; Cancelled kept; form closed only when all places are taken; drafts once, never sent",
  }),
  tests: [
    { id: "t1", name: "Statuses follow registration order", kind: "local", dataset: "sample", run: "syncRegistrations", expect: [{ type: "sheetValues", sheet: "Participants", range: "G1:H11", values: STATUS_GH }, { type: "log", equals: SYNC_LOG }, { type: "js", expr: OPEN + " === true", label: "The form stays open" }], explain: "Seats, waiting list, duplicates." },
    { id: "t2", name: "Updating twice adds nothing", kind: "local", dataset: "sample", runs: ["syncRegistrations", "syncRegistrations"], expect: [{ type: "rowCount", sheet: "Participants", rows: 11 }, { type: "log", equals: SYNC_AGAIN }, { type: "formsUnchanged" }], explain: "Response IDs remember; the form is unchanged." },
    { id: "t3", name: "Drafts are prepared once", kind: "local", dataset: "sample", runs: ["syncRegistrations", "prepareRegistrationDrafts", "prepareRegistrationDrafts"], expect: [{ type: "draftCount", count: 3 }, { type: "sheetValues", sheet: "Participants", range: "I1:J11", values: DRAFTS }, { type: "noSend" }], explain: "Draft columns remember." },
    { id: "t4", name: "A wrong Form ID stops the run", kind: "local", dataset: "invalid", run: "syncRegistrations", expect: [{ type: "throws", message: "No item with the given ID could be found" }, { type: "rowCount", sheet: "Participants", rows: 5 }], explain: "Fail fast." },
    { id: "t5", name: "The form closes when every place is taken", kind: "local", dataset: "sample", ops: [{ op: "setCell", sheet: "Sessions", a1: "C2", value: 0 }], run: "syncRegistrations", expect: [{ type: "form", id: "form-spring-workshop", accepting: false }], explain: "Close When Full." },
    { id: "t6", name: "Larger data: spaces, capitals, an unknown session", kind: "local", dataset: "larger", run: "syncRegistrations", expect: [P_CELL("C12", "Dana Kim"), P_CELL("D12", "dana.kim@example.com"), P_CELL("G12", "Waitlisted"), P_CELL("G13", "Unknown session")], explain: "Messy answers still work." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupRegistration", "setupRegistration", "onOpen"], expect: [{ type: "menu", name: "Registration", items: MENU }, { type: "formCount", count: 1 }, { type: "rowCount", sheet: "Sessions", rows: 3 }], explain: "Idempotent setup creates one form." },
    { id: "t9", name: "Real Google Forms and Gmail: register yourself", kind: "manual", manual: "Install the script, run setupRegistration, open the form's link from the log and register twice with your own address for different sessions. Run syncRegistrations and prepareRegistrationDrafts, then open Gmail Drafts. Type Cancelled for one row and update again. Delete the practice form and drafts afterwards.", explain: "Checked with a real form and Gmail." },
  ],
  extension: {
    title: "Reopen after a cancellation",
    brief: "When the form is closed and a cancellation frees a seat or a waiting-list place, reopen the form and log it; close it again when it fills up.",
    requirements: ["Reopen only when Close When Full is Yes.", "Log both closing and reopening.", "Never delete responses."],
    acceptance: ["With every place taken the form closes; after one Cancelled it reopens.", "Running twice changes nothing more.", "All existing tests pass."],
    hints: ["Compute full as now.", "Compare with form.isAcceptingResponses().", "Call setAcceptingResponses(true) only when it is closed and not full."],
  },
  reflection: ["Which events do you run with limited places?", "Who decides that someone is cancelled?", "Should the waiting list move up automatically or after a check?", "What should a waiting-list email promise?", "When would you rather keep the form open?"],
  reliability: {
    runTwice: "Response IDs keep rows unique, statuses are recomputed the same way, and draft IDs in the rows mean a second run prepares nothing new.",
    missingData: "A wrong Form ID, missing settings or sessions, and invalid capacities stop the run; invalid emails, unknown sessions and duplicates get a status instead of a seat.",
    serviceFails: "Participants is written once per update; if Gmail fails part-way, drafts made so far have their IDs in the rows and the next run continues.",
    permissions: "The current spreadsheet, Google Forms (to read responses and close the form) and Gmail to create drafts; script.scriptapp only for the optional trigger.",
    resources: "Writes Participants; may close the form. Never deletes responses, never sends email.",
    recovery: "Type the right Status (only Cancelled is kept) or clear a draft cell to prepare that draft again; reopen the form in Google Forms if needed.",
  },
  install: workInstall({
    forms: true, gmail: true, triggers: true,
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "Triggers.gs (optional)"],
    data: "Run setupRegistration() once: it creates Registration Settings and Sessions and a practice registration form, and writes the form's ID. Or create your own form with the questions Full name, Email, Session and Dietary needs and paste its ID.",
    run: "syncRegistrations, then prepareRegistrationDrafts (or use the Registration menu after reloading). Run installRegistrationTrigger once to update after every submission.",
    verify: "Participants lists every registration with a status; Gmail Drafts has the confirmations; the form closes when everything is taken.",
    troubleshoot: [
      { problem: "No item with the given ID could be found", fix: "The Form ID in Registration Settings is wrong, or the form belongs to someone who has not shared it with you." },
      { problem: "Every new row says Unknown session", fix: "A question title or session name in the form differs from REG_CONFIG.questions or the Sessions sheet." },
    ],
    reset: "Delete the practice drafts, clear the Participants rows below the header, and reopen the form in Google Forms.",
  }),
  recording: {
    hook: "In this lesson we'll build a registration desk with Google Forms and Apps Script: seats in registration order, a waiting list that moves up, a form that closes itself, and draft emails prepared once.",
    objectives: ["Read form responses", "Allocate seats and a waiting list", "Close the form when full", "Prepare drafts once"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Overbooked sessions.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The form and sessions", show: "Forms tab.", click: "Run tab → Forms", type: "", highlight: "", explain: "Ten registrations.", expected: "The simulated form.", action: { tab: "run", sheet: "@forms" } },
      { title: "Only new responses", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Response IDs.", expected: "The known set highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Seats and waiting list", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Registration order.", expected: "allocate highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Update", show: "Run tab.", click: "Function menu → Update registrations → Run", type: "", highlight: "h3", explain: "Statuses for everyone.", expected: "Participants.", action: { tab: "run", run: "syncRegistrations", sheet: "Participants" } },
      { title: "Prepare drafts", show: "Run tab.", click: "Function menu → Prepare confirmation drafts → Run", type: "", highlight: "h5", explain: "Three drafts.", expected: "The Gmail tab.", action: { tab: "run", run: "prepareRegistrationDrafts", sheet: "@gmail" } },
      { title: "Ben cancels", show: "Experiment 1.", click: "Experiments → Ben cancels", type: "", highlight: "h3", explain: "The waiting list moves.", expected: "Priya confirmed.", action: { tab: "experiments" } },
      { title: "Close when full", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "setAcceptingResponses(false).", expected: "The closing check highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Waiting list never moves", type: "", highlight: "h3", explain: "Free the seat.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the registration desk", type: "", highlight: "", explain: "Priority seats.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a registration desk. Next, we'll analyse survey responses and calculate statistics per category.",
    optional: "Show the larger dataset: a name with extra spaces and a session that does not exist.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs, Tests.gs and Triggers.gs.", "Run setupRegistration and complete the authorization.", "Open the form link and register yourself twice.", "Run syncRegistrations and prepareRegistrationDrafts.", "Type Cancelled for one row and update again.", "Delete the practice form and drafts."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Event Registration with Capacity and a Waiting List",
    alt: "Manage Google Forms Event Registrations with Apps Script",
    thumbnail: "A registration form beside a sheet of seats with Confirmed, Waitlisted and Full tags, text \"Fair seats, automatically\".",
    chapters: ["Overbooked sessions", "Reading the form", "Answers by title", "Seats in order", "The waiting list", "Closing the form", "Drafts once", "Debug the stuck waiting list", "Extend with AI"],
  },
  officialReferences: [
    { label: "Form.getResponses()", url: "https://developers.google.com/apps-script/reference/forms/form#getResponses()" },
    { label: "Form.setAcceptingResponses()", url: "https://developers.google.com/apps-script/reference/forms/form#setAcceptingResponses(Boolean)" },
    { label: "FormResponse class", url: "https://developers.google.com/apps-script/reference/forms/form-response" },
    { label: "GmailApp.createDraft()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
  ],
  glossary: [
    ["Capacity", "How many seats a session has."],
    ["Waiting list", "People who registered after the seats ran out, in order."],
    ["Response ID", "The unique identifier Google Forms gives each submission."],
    ["Allocation", "Deciding who gets a limited place."],
    ["Duplicate registration", "The same email registering twice for the same session."],
    ["Accepting responses", "Whether a form can still be submitted."],
  ],
};
