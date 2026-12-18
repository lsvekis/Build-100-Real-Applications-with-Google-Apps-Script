import fs from "node:fs";
import { prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/10-professional-capstones/project-097-workspace-add-on-prototype/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s97.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { messageCard_: S.messageCard_, addRequest: S.addRequest });
const STAGE3 = stubFunctions(SRC, { addRequest: S.addRequest });

const D = (iso) => ({ __date: iso });
const SHEET_ID = "virtual-spreadsheet-001";
const R_HEAD = ["ID", "Message ID", "From", "Subject", "Summary", "Priority", "Status", "Added by", "Added"];
const req = (id, msg, from, subject, summary, priority, status, day) => [id, msg, from, subject, summary, priority, status, "desk@riverside.example", D(day)];
const REQUESTS = [R_HEAD,
  req("R-1", "msg-1001", "Omar Haddad <omar.haddad@riverside.example>", "Wi-Fi drops in meeting room A", "Wi-Fi drops in room A", "Normal", "Done", "2026-03-09T14:00:00.000Z"),
  req("R-2", "msg-1002", "Keiko Sato <keiko.sato@riverside.example>", "Laptop will not charge", "Keiko's laptop will not charge", "High", "Open", "2026-03-11T15:00:00.000Z"),
  req("R-3", "msg-1003", "Ben Okafor <ben.okafor@riverside.example>", "Access to the finance folder", "Finance folder access for Ben", "Normal", "Open", "2026-03-12T16:00:00.000Z"),
  req("R-4", "msg-1004", "Maya Chen <maya.chen@riverside.example>", "New monitor cable", "HDMI cable for Maya", "Low", "Open", "2026-03-13T13:00:00.000Z"),
  req("R-5", "msg-1005", "Luis Ortega <luis.ortega@riverside.example>", "Printer jam on floor 2", "Printer jam, floor 2", "Normal", "Done", "2026-03-13T17:00:00.000Z")];
const ME = "desk@riverside.example";
const thread = (id, msg, from, subject, date, body) => ({ id, labels: ["INBOX"], messages: [{ id: msg, from, to: ME, subject, date, body }] });
const GMAIL = { threads: [
  thread("thr-2001", "msg-2001", "Ana Silva <ana.silva@riverside.example>", "Projector in room B is broken", "2026-03-16T12:10:00Z", "Hi, the projector in room B shows no picture since this morning. Can someone look? Ana"),
  thread("thr-2002", "msg-2002", "Dev Patel <dev.patel@riverside.example>", "Hi", "2026-03-16T12:30:00Z", "Quick one: can I get a second keyboard? Dev"),
  thread("thr-1002", "msg-1002", "Keiko Sato <keiko.sato@riverside.example>", "Laptop will not charge", "2026-03-11T14:55:00Z", "My laptop stopped charging yesterday."),
  thread("thr-1001", "msg-1001", "Omar Haddad <omar.haddad@riverside.example>", "Wi-Fi drops in meeting room A", "2026-03-09T13:50:00Z", "The Wi-Fi keeps dropping in room A."),
] };
const PROPS = { TRACKER_SHEET_ID: SHEET_ID };
const ds = (label, sheets, props) => ({ label, sheets: Object.assign({ Requests: REQUESTS }, sheets || {}), gmail: GMAIL, props: { script: props || PROPS } });
const CEO = { hostApp: "GMAIL", platform: "WEB" };
const EV_HOME = { commonEventObject: CEO };
const EV_MSG = (id) => ({ commonEventObject: CEO, gmail: { messageId: id, threadId: "thr-" + id.slice(4), accessToken: "virtual-access-token" } });
const input = (v) => ({ stringInputs: { value: [v] } });
const EV_ADD = (id, summary, priority, extra) => ({ commonEventObject: Object.assign({}, CEO, { formInputs: Object.assign({ summary: input(summary), priority: input(priority) }, extra || {}) }), gmail: EV_MSG(id).gmail });
const EV_DONE = (id, reqId) => ({ commonEventObject: Object.assign({}, CEO, { parameters: { requestId: reqId } }), gmail: EV_MSG(id).gmail });

const RUN = (fn, ev, extra) => Object.assign({ run: fn, args: [ev] }, extra || {});
const RUNS = (names, ev, extra) => Object.assign({ runs: names, args: [ev] }, extra || {});
const ADD_OK = EV_ADD("msg-2001", "Projector in room B shows no picture", "High");
const NOTE_WIDGET = `    section.addWidget(CardService.newTextInput().setFieldName("notes").setTitle("Notes").setMultiline(true));
    section.addWidget(CardService.newButtonSet().addButton(CardService.newTextButton().setText("Add to tracker")`;
const OPEN_FN = `/** Logs how many requests are open, and how many of them are high priority. */
function openCount() {
  const open = readRequests_(trackerSheet_()).filter(r => r.status === "Open");
  const text = "Open: " + open.length + " (" + open.filter(r => r.priority === "High").length + " high)";
  console.log(text);
  return open.length;
}`;
const REQUESTS_L = REQUESTS.concat([
  req("R-6", "msg-2001", "Ana Silva <ana.silva@riverside.example>", "Projector in room B is broken", "Room B projector", "High", "Open", "2026-03-16T12:20:00.000Z"),
  req("R-7", "msg-1007", "Sam Lee <sam.lee@riverside.example>", "Badge does not open door 3", "Badge for door 3", "Normal", "Open", "2026-03-14T09:00:00.000Z"),
  req("R-8", "msg-1008", "Priya Nair <priya.nair@riverside.example>", "Second screen request", "Second screen for Priya", "Low", "Done", "2026-03-10T10:00:00.000Z")]);
const NO_ID = "Add TRACKER_SHEET_ID in Script Properties: the ID of the tracker spreadsheet.";
const TRACE = JSON.stringify([
  ["Homepage trigger", "onHomepage(e)", "3 open requests, 1 high"],
  ["Contextual trigger", "Projector in room B is broken opened", "onGmailMessage(e)"],
  ["currentMessage_", "e.gmail.accessToken", "subject and sender only"],
  ["messageCard_", "msg-2001 not tracked", "summary, priority, Add to tracker"],
  ["addRequest", "inputs checked on the server", "R-6 added under a lock"],
  ["ActionResponse", "notification + updateCard", "Already tracked: R-6 · Open"],
]);

export default {
  number: 97,
  difficulty: "Advanced",
  learningMinutes: 100,
  quickVideoMinutes: 12,
  completeVideoMinutes: 32,
  description: "A Google Workspace add-on prototype for Gmail, built with Card Service and documented end to end. Request Tracker shows open requests on its homepage card. When an email is open, it offers to add the email to a tracker spreadsheet with a summary and priority, or shows its status with a Mark done button if it is already tracked. Actions read the open message again with the event's access token, check inputs on the server, run under a lock and record each email once. ADDON.md explains the architecture, testing with a test deployment, every scope, and what publication would need.",
  problem: "Requests arrive by email and get lost: nobody knows which emails are being handled, and copying them into a spreadsheet by hand is slow. An add-on can do it from inside Gmail, but add-ons have their own triggers, cards, authorization and publishing rules that are easy to get wrong.",
  audience: "IT, facilities and operations teams who track requests that arrive by email, and developers preparing their first Workspace add-on.",
  value: "One click to track an email, a clear status for every request, and a documented add-on that asks for the narrowest Gmail access.",
  preview: "With the sample data the homepage card shows 3 open requests (1 high priority), newest first. Opening the email Projector in room B is broken shows a summary field filled with the subject, a priority list with Normal selected and an Add to tracker button. Adding it creates R-6 and the card changes to Already tracked. The Laptop will not charge email is already R-2, so its card shows the status and Mark done. A two-character summary is refused with a notification. In the lesson the cards are built as data and shown as JSON; nothing is shown in Gmail.",
  prerequisites: ["Projects 51–60 (interfaces and server-side checks).", "Project 89 (idempotent steps and LockService)."],
  services: ["CardService", "GmailApp", "SpreadsheetApp", "PropertiesService", "LockService"],
  learningObjectives: [
    "Describe a Workspace add-on's parts: manifest, triggers, cards and actions.",
    "Build homepage and contextual cards with Card Service.",
    "Read the open email with the event's temporary access token and the narrowest scope.",
    "Handle card actions: read form inputs, check them on the server and return an ActionResponse.",
    "Record each email once under a lock, even from a stale card.",
    "Explain how to test, authorize and publish an add-on without claiming it is published.",
  ],
  concepts: {
    js: [
      { name: "Builder chains", text: "Card Service builders return themselves, so calls chain." },
      { name: "Optional chaining by hand", text: "inputValue_ checks each level of the event object." },
      { name: "Array.find()", text: "Finds the request for a message ID." },
      { name: "Array.reduce()", text: "nextId_ finds the highest request number." },
      { name: "try … finally", text: "The lock is always released." },
    ],
    services: [
      { name: "Homepage trigger", text: "addOns.common.homepageTrigger runs onHomepage(e)." },
      { name: "Gmail contextual trigger", text: "Runs onGmailMessage(e) for every opened email (unconditional)." },
      { name: "Event object", text: "e.gmail.messageId, e.gmail.accessToken, e.commonEventObject.formInputs and parameters." },
      { name: "ActionResponse", text: "A notification and navigation (updateCard) after an action." },
    ],
    classes: [
      { name: "Card", text: "Header and sections of widgets; built with CardService.newCardBuilder()." },
      { name: "Widgets", text: "DecoratedText, TextParagraph, TextInput, SelectionInput, ButtonSet, TextButton." },
      { name: "Requests row", text: "ID | Message ID | From | Subject | Summary | Priority | Status | Added by | Added." },
    ],
    methods: [
      { name: "CardService.newCardBuilder()", returns: "CardBuilder", params: "", text: "Starts a card.", context: "Card", doc: "https://developers.google.com/apps-script/reference/card-service/card-service#newCardBuilder()" },
      { name: "CardService.newTextInput()", returns: "TextInput", params: "", text: "The summary field.", context: "Card", doc: "https://developers.google.com/apps-script/reference/card-service/card-service#newTextInput()" },
      { name: "CardService.newSelectionInput()", returns: "SelectionInput", params: "", text: "The priority list.", context: "Card", doc: "https://developers.google.com/apps-script/reference/card-service/card-service#newSelectionInput()" },
      { name: "CardService.newActionResponseBuilder()", returns: "ActionResponseBuilder", params: "", text: "The answer to a button press.", context: "Card", doc: "https://developers.google.com/apps-script/reference/card-service/card-service#newActionResponseBuilder()" },
      { name: "GmailApp.setCurrentMessageAccessToken(accessToken)", returns: "void", params: "String", text: "Temporary access to the open email.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#setCurrentMessageAccessToken(String)" },
      { name: "SpreadsheetApp.openById(id)", returns: "Spreadsheet", params: "String", text: "Opens the tracker.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet-app#openById(String)" },
    ],
    mistakes: [
      "Trusting card parameters for data the script can read itself.",
      "Asking for gmail.readonly when the open message's metadata is enough.",
      "Checking inputs only in the card, not on the server.",
      "Adding the same email twice from two open cards.",
      "Telling people an add-on is on the Marketplace when only a test deployment exists.",
    ],
    limitations: [
      "The lesson builds cards as data (JSON) and does not render them; test the look in Gmail with a test deployment.",
      "The simulator accepts any access token; real Gmail rejects a missing or expired one.",
      "Only the subject and sender are read; the email body is not available with the metadata scope.",
      "This prototype has not been published or verified by Google.",
    ],
  },
  requirements: [
    "Manifest: addOns.common (name, logoUrl, homepageTrigger onHomepage) and addOns.gmail.contextualTriggers (unconditional, onGmailMessage); scopes gmail.addons.execute, gmail.addons.current.message.metadata, spreadsheets, userinfo.email.",
    "Homepage card: number of open requests and high priority ones, then the newest three open requests; a message when there are none.",
    "Message card: tracked → status and Mark done while Open; not tracked → summary (subject), priority (Normal) and Add to tracker.",
    "addRequest: summary 3–120 characters and a listed priority, checked on the server; the message re-read with the access token; one row per message ID under a lock; notification and updated card.",
    "markDone changes Open to Done once. Nothing is sent and no email is changed. ADDON.md documents architecture, testing, authorization and publication.",
  ],
  entry: "onHomepage",
  functions: [
    { name: "onHomepage", label: "Homepage card (homepage trigger)", file: "Code.gs" },
    { name: "onGmailMessage", label: "Message card (contextual trigger)", file: "Code.gs" },
    { name: "addRequest", label: "Add to tracker (card action)", file: "Code.gs" },
    { name: "markDone", label: "Mark done (card action)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupTracker", label: "Create the Requests sheet", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Triggers, cards, actions and the tracker" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no Gmail, no cards)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Requests sheet in the tracker" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: add-on triggers and scopes", runnable: false },
    { name: "ADDON.md", path: "solution/ADDON.md", role: "Architecture, testing, authorization and publication", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Requests",
  outputSheet: "Requests",
  datasets: {
    sample: ds("Sample (five requests, three open; two untracked emails)"),
    larger: ds("Larger (a colleague added the projector email a minute ago)", { Requests: REQUESTS_L }),
    invalid: ds("Invalid (TRACKER_SHEET_ID is not set)", null, {}),
    empty: { label: "New tracker spreadsheet with no Requests sheet", hidden: true, sheets: { Sheet1: [] }, props: { script: PROPS } },
  },
  expectedOutputs: [
    { label: "The homepage card (simulated card, shown as data)", dataset: "sample", run: "onHomepage", text: "Request Tracker: Open 3 (1 high priority); R-4 · Low HDMI cable for Maya; R-3 · Normal Finance folder access for Ben; R-2 · High Keiko's laptop will not charge.", expect: [{ type: "returnIncludes", text: ["\"title\":\"Request Tracker\"", "\"text\":\"3\"", "1 high priority", "R-4 · Low"] }] },
  ],
  config: {
    sheets: ["Requests in the tracker spreadsheet (ID | Message ID | From | Subject | Summary | Priority | Status | Added by | Added)"],
    values: [{ key: "minSummary / maxSummary", value: "3 / 120", note: "TRACKER: summary length" }, { key: "priorities", value: "Low, Normal, High", note: "TRACKER: the dropdown and the server check" }, { key: "recent", value: "3", note: "TRACKER: requests on the homepage" }],
    scriptProperties: [{ key: "TRACKER_SHEET_ID", value: "the tracker spreadsheet ID", note: "Required" }],
    folderIds: [{ key: "TRACKER_SHEET_ID", note: "Script Property: the tracker spreadsheet" }],
    api: "None. Card Service, GmailApp (open message only) and SpreadsheetApp.",
  },
  architecture: {
    stages: [
      { id: "manifest", label: "Manifest", kind: "data", highlight: "h1", input: "appsscript.json", output: "Triggers and scopes", methods: ["addOns.common", "addOns.gmail"], text: "Gmail calls the add-on's functions.", errors: "" },
      { id: "home", label: "Homepage card", kind: "output", highlight: "h1", input: "Tracker rows", output: "Card", methods: ["CardService.newCardBuilder()"], text: "Open requests.", errors: "Add TRACKER_SHEET_ID" },
      { id: "context", label: "Open email", kind: "process", highlight: "h2", input: "e.gmail", output: "Subject and sender", methods: ["GmailApp.setCurrentMessageAccessToken()"], text: "Temporary, narrow access.", errors: "Open an email first" },
      { id: "card", label: "Message card", kind: "output", highlight: "h3", input: "Message, tracker", output: "Form or status", methods: ["CardService.newTextInput()", "CardService.newSelectionInput()"], text: "Tracked or not.", errors: "" },
      { id: "action", label: "Card action", kind: "process", highlight: "h4", input: "formInputs", output: "Row and ActionResponse", methods: ["LockService.getScriptLock()", "Sheet.appendRow()"], text: "Checked, once per email.", errors: "Summary must be" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "The homepage card", file: "Code.gs", start: "function homeCard_() {", end: "  if (!open.length) section.addWidget(CardService.newTextParagraph().setText(\"No open requests. Open an email to add one.\"));",
      explain: "The tracker's open requests are counted, with the high priority ones, and the newest three are listed as DecoratedText widgets.",
      why: "The homepage is what people see when no email is open: a quick view of the queue.",
      input: "Five requests, three open", output: "Open 3, 1 high priority; R-4, R-3, R-2",
      methods: ["CardService.newCardSection()", "CardService.newDecoratedText()"], concepts: ["homepage trigger", "cards"],
      risks: "Listing every request would make a long, slow card.",
      modify: "Show two requests (Experiment 1)." },
    { id: "h2", title: "Read only the open email", file: "Code.gs", start: "function currentMessage_(e) {", end: "  return GmailApp.getMessageById(e.gmail.messageId);",
      explain: "The event carries the open message's ID and a temporary access token. With the token set, the script can read that message's metadata, and nothing else in the mailbox.",
      why: "The narrow metadata scope is enough for subject and sender, and users see a smaller permission request.",
      input: "e.gmail.messageId msg-2001", output: "Projector in room B is broken, from Ana Silva",
      methods: ["GmailApp.setCurrentMessageAccessToken()", "GmailApp.getMessageById()"], concepts: ["least privilege", "temporary access"],
      risks: "Without the token, real Gmail refuses to read the message.",
      modify: "Change the summary length (Experiment 4)." },
    { id: "h3", title: "Form or status", file: "Code.gs", start: "function messageCard_(message) {", end: "      .setTextButtonStyle(CardService.TextButtonStyle.FILLED).setOnClickAction(CardService.newAction().setFunctionName(\"addRequest\"))));",
      explain: "A tracked email shows its request ID, status and summary, with Mark done while it is open. An untracked email gets a summary field filled with the subject, a priority list with Normal selected and an Add to tracker button.",
      why: "People see at once whether someone already took the email.",
      input: "msg-1002 (R-2) and msg-2001", output: "Already tracked: R-2 · Open; the add form",
      methods: ["CardService.newTextInput()", "CardService.newSelectionInput()", "CardService.newAction()"], concepts: ["contextual card", "actions"],
      risks: "Passing the subject in action parameters would let a modified card write anything.",
      modify: "Rename the button (Exercise 2)." },
    { id: "h4", title: "The action: checked, once, locked", file: "Code.gs", start: "function addRequest(e) {", end: "    return respond_(\"Added \" + id + \".\", messageCard_(message));",
      explain: "The summary and priority are read from formInputs and checked on the server. The message is read again with the token. Under a lock, the tracker is read: an email already there gets Already tracked; otherwise one row is added and the card is updated.",
      why: "Two people with the same email open, or one person clicking twice, still make one request.",
      input: "Projector in room B shows no picture, High", output: "Added R-6.",
      methods: ["LockService.getScriptLock()", "Sheet.appendRow()", "ActionResponseBuilder.setNavigation()"], concepts: ["idempotency", "server-side validation"],
      risks: "Skipping the check under the lock adds a second row from a stale card (Investigation 3).",
      modify: "Add a notes field (Exercise 5)." },
    { id: "h5", title: "Inputs are checked on the server", file: "Code.gs", start: "function inputProblem_(summary, priority) {", end: "  if (TRACKER.priorities.indexOf(priority) < 0) return \"Priority must be \" + TRACKER.priorities.join(\", \") + \".\";",
      explain: "The summary must be 3 to 120 characters and the priority one of the listed values. A problem becomes a notification and nothing is written.",
      why: "A card is only a form; the server decides what is stored.",
      input: "ok", output: "Summary must be 3 to 120 characters.",
      methods: ["String.length", "Array.indexOf()"], concepts: ["validation", "notifications"],
      risks: "Using <= for the minimum would refuse a valid three-character summary (Exercise 4).",
      modify: "Try an unknown priority (Experiment 3)." },
  ],
  buildSteps: [
    { title: "Look at the tracker and the mailbox", action: "Open Requests and the Gmail tab, then read ADDON.md.", control: "Data tab", data: "Five requests, four emails.", expected: "Which emails are not tracked yet?", explain: "Projector in room B is broken and Hi.", checkpoint: { label: "The tracker is loaded", noCode: true, expect: [{ type: "cell", sheet: "Requests", a1: "A6", value: "R-5" }] } },
    { title: "The homepage card", action: "Write homeCard_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Open 3, 1 high priority, three requests.", explain: "Count, then the newest three.", checkpoint: { label: "The homepage card is built", cases: [RUN("onHomepage", EV_HOME, { dataset: "sample", expect: [{ type: "returnIncludes", text: ["\"text\":\"3\"", "1 high priority", "R-2 · High"] }] })] } },
    { title: "The message card", action: "Write messageCard_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "The projector email gets the form; the laptop email its status.", explain: "Form or status.", checkpoint: { label: "Message cards are built", cases: [RUN("onGmailMessage", EV_MSG("msg-2001"), { dataset: "sample", expect: [{ type: "returnIncludes", text: ["\"fieldName\":\"summary\"", "\"functionName\":\"addRequest\""] }] }), RUN("onGmailMessage", EV_MSG("msg-1002"), { dataset: "sample", expect: [{ type: "returnIncludes", text: ["Already tracked", "\"requestId\":\"R-2\""] }] })] } },
    { title: "Add to tracker", action: "Write addRequest(). Click Check Step.", control: "Check Step", code: "@solution", expected: "R-6 is added once.", explain: "Checked, locked, once per email.", checkpoint: { label: "Emails are tracked once", cases: [RUNS(["addRequest", "addRequest"], ADD_OK, { dataset: "sample", expect: [{ type: "rowCount", sheet: "Requests", rows: 7 }, { type: "returnIncludes", text: "Already tracked as R-6." }] })] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Two on the homepage", start: "sample", predict: { question: "TRACKER.recent becomes 2. Which open request disappears from the homepage?", choices: ["R-2", "R-4", "R-3"], answer: "R-2" }, change: "Set TRACKER.recent to 2.", patches: [{ file: "Code.gs", find: "  recent: 3,", replace: "  recent: 2," }], run: "onHomepage", args: [EV_HOME], expected: "R-4 and R-3 are listed; the count still says 3.", expect: [{ type: "returnIncludes", text: "R-2 · High", not: true }, { type: "returnIncludes", text: "\"text\":\"3\"" }], explain: "The count covers all; the list shows the newest." },
    { id: "e2", title: "Longer summaries only", start: "sample", predict: { question: "minSummary becomes 5. Someone adds the Hi email with the summary Fan. What happens?", choices: ["A notification; nothing is written", "R-6 is added", "An error"], answer: "A notification; nothing is written" }, change: "Set TRACKER.minSummary to 5.", patches: [{ file: "Code.gs", find: "  minSummary: 3,", replace: "  minSummary: 5," }], run: "addRequest", args: [EV_ADD("msg-2002", "Fan", "Normal")], expected: "Summary must be 5 to 120 characters.", expect: [{ type: "returnIncludes", text: "Summary must be 5 to 120 characters." }, { type: "rowCount", sheet: "Requests", rows: 6 }], explain: "The prefilled subject is only a suggestion; the server checks what is sent, with the limits in TRACKER." },
    { id: "e3", title: "No High priority", start: "sample", predict: { question: "High is removed from TRACKER.priorities, but an old card still sends High. What happens?", choices: ["Refused with the allowed list", "Stored as High", "Stored as Normal"], answer: "Refused with the allowed list" }, change: "Set TRACKER.priorities to Low and Normal.", patches: [{ file: "Code.gs", find: "  priorities: [\"Low\", \"Normal\", \"High\"],", replace: "  priorities: [\"Low\", \"Normal\"]," }], run: "addRequest", args: [ADD_OK], expected: "Priority must be Low, Normal.", expect: [{ type: "returnIncludes", text: "Priority must be Low, Normal." }, { type: "rowCount", sheet: "Requests", rows: 6 }], explain: "Never trust a value only because a dropdown offered it: cards can be old or modified." },
    { id: "e4", title: "Shorter summaries", start: "sample", predict: { question: "maxSummary becomes 20. What is prefilled for Projector in room B is broken?", choices: ["Projector in room B ", "The whole subject", "Nothing"], answer: "Projector in room B " }, change: "Set TRACKER.maxSummary to 20.", patches: [{ file: "Code.gs", find: "  maxSummary: 120,", replace: "  maxSummary: 20," }], run: "onGmailMessage", args: [EV_MSG("msg-2001")], expected: "The first 20 characters, and the hint says 3 to 20.", expect: [{ type: "returnIncludes", text: ["\"value\":\"Projector in room B \"", "3 to 20 characters"] }], explain: "One setting drives the field, the hint and the check." },
    { id: "e5", title: "R-2 is already done", start: "sample", predict: { question: "R-2 was marked Done in the sheet. What does the laptop email's card show?", choices: ["Already tracked, R-2 · Done, no button", "The add form", "Mark done"], answer: "Already tracked, R-2 · Done, no button" }, change: "Set Requests G3 to Done.", ops: [{ op: "setCell", sheet: "Requests", a1: "G3", value: "Done" }], run: "onGmailMessage", args: [EV_MSG("msg-1002")], expected: "The status, without Mark done.", expect: [{ type: "returnIncludes", text: "R-2 · Done" }, { type: "returnIncludes", text: "Mark done", not: true }], explain: "The card always reflects the tracker." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the add-on", objective: "Explain its parts.", instructions: "Run onHomepage and onGmailMessage, read appsscript.json and ADDON.md, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Read the homepage card.", "Open the laptop email's card.", "Read the oauthScopes."], verify: { answers: [{ q: "How many open requests does the homepage show as its count?", accept: ["3", "three"] }, { q: "Which request is the Laptop will not charge email?", accept: ["R-2", "r-2"] }, { q: "Which scope lets the add-on read the open email's subject?", accept: ["gmail.addons.current.message.metadata", "https://www.googleapis.com/auth/gmail.addons.current.message.metadata", "metadata"] }] }, solution: { text: "3; R-2; gmail.addons.current.message.metadata." }, explanation: "Triggers, cards and the narrowest scope." },
    { id: "x2", kind: "modify", title: "Rename the button", objective: "Change a card.", instructions: "Change the Add to tracker button's text to Track this email.", starter: { dataset: "sample", code: "solution" }, expected: "The projector email's card shows Track this email.", hints: ["Find Add to tracker.", "It is a TextButton.", "setText."], verify: { cases: [RUN("onGmailMessage", EV_MSG("msg-2001"), { dataset: "sample", expect: [{ type: "returnIncludes", text: "\"text\":\"Track this email\"" }] })] }, solution: { patches: [{ file: "Code.gs", find: "addButton(CardService.newTextButton().setText(\"Add to tracker\")", replace: "addButton(CardService.newTextButton().setText(\"Track this email\")" }] }, explanation: "Card text is code: change it, save, refresh Gmail." },
    { id: "x3", kind: "build", title: "Count the open requests", objective: "Reuse the tracker reader.", instructions: "Add openCount(): it logs Open: 3 (1 high) on the sample.", starter: { dataset: "sample", code: "solution" }, expected: "Open: 3 (1 high)", hints: ["Use readRequests_(trackerSheet_()).", "Filter Open.", "Count High."], verify: { cases: [{ dataset: "sample", run: "openCount", expect: [{ type: "log", equals: "Open: 3 (1 high)" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function notify_(text) {", replace: OPEN_FN + "\n\nfunction notify_(text) {" }] }, explanation: "The same helpers serve cards and plain functions." },
    { id: "x4", kind: "test", title: "Test the shortest summary", objective: "Protect the boundary.", instructions: "Add a test: a three-character summary such as Fan is fine. Verify runs your tests on the real code and on a version that uses <= for the minimum.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["Copy the first test.", "Use Fan and Normal.", "Expect \"\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (summary.length < TRACKER.minSummary ||", replace: "  if (summary.length <= TRACKER.minSummary ||" }], expect: [{ type: "log", notIncludes: " 0 failed", label: "Your tests catch a wrong minimum" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a summary that is too short is refused\"", replace: "    test_(\"a three-character summary is fine\", () => {\n      assertEqual_(inputProblem_(\"Fan\", \"Normal\"), \"\");\n    }),\n    test_(\"a summary that is too short is refused\"" }] }, explanation: "Test both sides of every limit." },
    { id: "x5", kind: "extend", title: "A notes field", objective: "Add an input end to end.", instructions: "Add a multiline Notes TextInput (field name notes) under the priority, and store its value in column J of the new row.", starter: { dataset: "sample", code: "solution" }, expected: "Notes are stored in Requests J7.", hints: ["Add the widget in messageCard_.", "Read it with inputValue_(e, \"notes\").", "Append it as the tenth value."], verify: { cases: [RUN("addRequest", EV_ADD("msg-2001", "Projector in room B shows no picture", "High", { notes: input("Since Monday morning") }), { dataset: "sample", expect: [{ type: "cell", sheet: "Requests", a1: "J7", value: "Since Monday morning" }] }), RUN("onGmailMessage", EV_MSG("msg-2001"), { dataset: "sample", expect: [{ type: "returnIncludes", text: "\"fieldName\":\"notes\"" }] })] }, solution: { patches: [{ file: "Code.gs", find: "    section.addWidget(CardService.newButtonSet().addButton(CardService.newTextButton().setText(\"Add to tracker\")", replace: NOTE_WIDGET }, { file: "Code.gs", find: "summary, priority, \"Open\", Session.getActiveUser().getEmail(), new Date()]);", replace: "summary, priority, \"Open\", Session.getActiveUser().getEmail(), new Date(), inputValue_(e, \"notes\").slice(0, 500)]);" }] }, explanation: "Card, action and sheet change together." },
  ],
  investigations: [
    { id: "d1", title: "The add-on shows an error", scenario: "After installing the test deployment, the homepage card shows an error instead of the requests.", start: "invalid", run: "onHomepage", args: [EV_HOME], expected: "The homepage card", actual: NO_ID, symptoms: ["Every card fails", "Script Properties is empty", "The tracker spreadsheet exists"], objective: "Find what the add-on is missing.", hints: ["Read the message.", "Open Project Settings → Script Properties.", "Where does the ID come from?"], cause: { question: "What is the cause?", options: ["TRACKER_SHEET_ID is not set, so the add-on does not know which spreadsheet to open", "The manifest is wrong", "Gmail is offline", "The token expired"], answer: 0 }, fix: { solution: false, ops: [{ op: "setProp", key: "TRACKER_SHEET_ID", value: SHEET_ID }] }, verify: { cases: [RUN("onHomepage", EV_HOME, { useCurrentState: true, expect: [{ type: "returnIncludes", text: "Request Tracker" }] })] }, explanation: "Add the tracker's ID (from its URL) as TRACKER_SHEET_ID. Configuration lives in Script Properties, not in the code.", prevention: "Check configuration first and say exactly what to add." },
    { id: "d2", title: "Every summary is refused", scenario: "Since a small refactor, Add to tracker always says Summary must be 3 to 120 characters, even for a long summary.", start: "sample", patches: [{ file: "Code.gs", find: "f.stringInputs.value.length ? String(f.stringInputs.value[0]) : \"\";", replace: "f.stringInputs.value.length ? String(f.stringInputs.value[1] || \"\") : \"\";" }], run: "addRequest", args: [ADD_OK], expected: "Added R-6.", actual: "Summary must be 3 to 120 characters.", symptoms: ["The card shows the summary", "The priority is also ignored (Normal is used)", "No row is added"], objective: "Find why the server sees an empty summary.", hints: ["Log e.commonEventObject.formInputs.", "How many values does stringInputs.value hold?", "Which index is read?"], cause: { question: "What is the cause?", options: ["inputValue_ reads the second value of stringInputs.value, which does not exist for a single input", "The field name changed", "The lock failed", "The summary is too long"], answer: 0 }, fix: { solution: true }, verify: { cases: [RUN("addRequest", ADD_OK, { dataset: "sample", expect: [{ type: "returnIncludes", text: "Added R-6." }] })] }, explanation: "A text input sends a list with one value: index 0.", prevention: "Test inputValue_ with a real-shaped event object." },
    { id: "d3", title: "The projector email is tracked twice", scenario: "Ana's projector email was added by a colleague a minute ago. You still had the old card open and clicked Add to tracker: now it is R-6 and R-9.", start: "larger", patches: [{ file: "Code.gs", find: "    if (found) return respond_(\"Already tracked as \" + found.id + \".\", messageCard_(message));\n", replace: "" }], run: "addRequest", args: [ADD_OK], expected: "Already tracked as R-6.", actual: "Added R-9.", symptoms: ["Your card was opened before R-6 was added", "Two rows have Message ID msg-2001", "The lock was granted"], objective: "Find why a stale card adds a duplicate.", hints: ["What did the card know when it was opened?", "What does the action read under the lock?", "What should it do with an existing row?"], cause: { question: "What is the cause?", options: ["The action no longer checks, under the lock, whether the message is already tracked", "The colleague's row is wrong", "Gmail sent the click twice", "The ID counter is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [RUN("addRequest", ADD_OK, { dataset: "larger", expect: [{ type: "rowCount", sheet: "Requests", rows: 9 }, { type: "returnIncludes", text: "Already tracked as R-6." }] })] }, explanation: "Cards can be out of date. The action must check the current tracker under the lock. Delete the extra row yourself.", prevention: "Key every write by what makes it unique, and check it inside the lock." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "What runs onGmailMessage(e)?", options: ["The Gmail contextual trigger in the manifest, when an email is opened", "A time-driven trigger", "A menu item", "doGet"], answer: 0, explain: "addOns.gmail.contextualTriggers.", misconception: "Add-ons have their own triggers.", codeRef: "h3", concept: "Triggers" },
    { id: "q2", category: "concept", type: "mc", q: "Why does addRequest read the message again instead of using card parameters?", options: ["Parameters come from the card and could be changed; the message read with the token is the truth", "Parameters are slower", "Cards cannot hold parameters", "To save quota"], answer: 0, explain: "Read what you can read.", misconception: "A card is not a trusted source.", codeRef: "h4", concept: "Trust" },
    { id: "q3", category: "method", type: "mc", q: "Which call gives the script temporary access to the open email?", options: ["GmailApp.setCurrentMessageAccessToken(e.gmail.accessToken)", "ScriptApp.getOAuthToken()", "GmailApp.getInboxThreads()", "Session.getActiveUser()"], answer: 0, explain: "The token from the event object.", misconception: "getOAuthToken is not the message token.", codeRef: "h2", concept: "Access tokens" },
    { id: "q4", category: "method", type: "mc", q: "How does an action update the card after a button press?", options: ["Return an ActionResponse with navigation updateCard(card)", "Call card.refresh()", "Return a string", "Open a sidebar"], answer: 0, explain: "With a notification too.", misconception: "Cards are replaced, not edited.", codeRef: "h4", concept: "ActionResponse" },
    { id: "q5", category: "prediction", type: "predict", q: "After adding the projector email on the sample, what is the new request's ID?", answer: "R-6", accept: ["R-6", "r-6"], explain: "The highest is R-5.", misconception: "IDs follow the highest number.", codeRef: "h4", concept: "IDs" },
    { id: "q6", category: "prediction", type: "predict", q: "How many requests does the homepage list (not count) on the sample?", answer: "3", accept: ["3", "three"], explain: "Three are open and recent is 3.", misconception: "Done requests are not listed.", codeRef: "h1", concept: "Homepage" },
    { id: "q7", category: "debugging", type: "mc", q: "An email appears twice in the tracker after two people added it. What do you check first?", options: ["Whether addRequest checks for the message ID inside the lock", "The manifest scopes", "The logo URL", "The homepage card"], answer: 0, explain: "Stale cards need a check at write time.", misconception: "The card's view is not the current state.", codeRef: "h4", concept: "Idempotency" },
    { id: "q8", category: "architecture", type: "mc", q: "Why use gmail.addons.current.message.metadata instead of gmail.readonly?", options: ["It reads only the open email's metadata, which is all the add-on needs", "It is faster", "gmail.readonly does not exist", "Metadata includes the body"], answer: 0, explain: "Least privilege; gmail.readonly is restricted.", misconception: "Broad scopes make publishing harder.", codeRef: "h2", concept: "Authorization" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the deployment menu path for testing in Gmail: Deploy → ____ deployments", answer: "Test", accept: ["Test", "test"], explain: "Then Install for Gmail.", misconception: "A test deployment is for you only.", codeRef: "h1", concept: "Testing" },
    { id: "q10", category: "transfer", type: "short", q: "Describe an add-on for your work: the host app, the contextual information it uses, the narrowest scope it needs, and what publishing it to your organization would require.", answer: "For example a Calendar add-on that shows a customer's open orders for an event's guest: it uses the event's guest email, needs a Calendar add-on scope for the current event and the orders spreadsheet, and would need a standard Cloud project, an OAuth consent screen and the Marketplace SDK set to private for our organization.", rubric: ["Host app", "Context used", "Scope", "Publication steps"], explain: "Triggers, data, scopes, publishing.", misconception: "Publishing is part of the design.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Gmail add-on", focus: "how the manifest, triggers, cards, actions, access token and tracker fit together",
    planVars: { TRACKER: "our IT requests spreadsheet" },
    planTask: "I want a Google Workspace add-on for Gmail, in Apps Script with Card Service, that shows open requests from {{TRACKER}} on its homepage and lets me add the open email as a request with a summary and priority, or mark it done.",
    modifyVars: { FEATURES: "A notes field; assigning a request to a teammate; a link from the card to the request's row" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the metadata scope and access token, inputs checked on the server, one row per message ID checked under the lock, ActionResponse with notification and updateCard, and no sending or changing of email.",
    modifyTitle: "Grow the add-on", modifyWhen: "When the team wants more from the side panel.",
    symptom: "The same email is tracked twice",
    constraints: "addOns manifest with homepage and Gmail contextual triggers; scopes gmail.addons.execute, gmail.addons.current.message.metadata, spreadsheets, userinfo.email; token from e.gmail.accessToken; server-side checks; one row per message ID under a lock; nothing sent",
  }),
  tests: [
    { id: "t1", name: "The homepage card", kind: "local", ...RUN("onHomepage", EV_HOME, { dataset: "sample" }), expect: [{ type: "returnIncludes", text: ["\"name\":\"home\"", "\"text\":\"3\"", "1 high priority", "R-4 · Low", "R-3 · Normal", "R-2 · High"] }, { type: "returnIncludes", text: "R-1 ·", not: true }], explain: "Open requests only, newest first." },
    { id: "t2", name: "An untracked email gets the form", kind: "local", ...RUN("onGmailMessage", EV_MSG("msg-2001"), { dataset: "sample" }), expect: [{ type: "returnIncludes", text: ["\"title\":\"Projector in room B is broken\"", "\"value\":\"Projector in room B is broken\"", "\"inputType\":\"DROPDOWN\"", "{\"text\":\"Normal\",\"value\":\"Normal\",\"selected\":true}", "\"style\":\"FILLED\""] }], explain: "Subject prefilled, Normal selected." },
    { id: "t3", name: "Adding an email", kind: "local", ...RUN("addRequest", ADD_OK, { dataset: "sample" }), expect: [{ type: "returnIncludes", text: ["\"text\":\"Added R-6.\"", "\"op\":\"updateCard\"", "R-6 · Open"] }, { type: "rowCount", sheet: "Requests", rows: 7 }, { type: "cell", sheet: "Requests", a1: "B7", value: "msg-2001" }, { type: "cell", sheet: "Requests", a1: "F7", value: "High" }, { type: "gmailUnchanged" }], explain: "One row; the mailbox is untouched." },
    { id: "t4", name: "A tracked email shows its status", kind: "local", ...RUN("onGmailMessage", EV_MSG("msg-1002"), { dataset: "sample" }), expect: [{ type: "returnIncludes", text: ["Already tracked", "R-2 · Open", "\"functionName\":\"markDone\""] }], explain: "Mark done while open." },
    { id: "t5", name: "Mark done once", kind: "local", ...RUNS(["markDone", "markDone"], EV_DONE("msg-1002", "R-2"), { dataset: "sample" }), expect: [{ type: "cell", sheet: "Requests", a1: "G3", value: "Done" }, { type: "returnIncludes", text: "R-2 was already Done." }], explain: "The second press changes nothing." },
    { id: "t6", name: "Bad inputs are refused", kind: "local", ...RUN("addRequest", EV_ADD("msg-2002", "Hi", "Normal"), { dataset: "sample" }), expect: [{ type: "returnIncludes", text: "Summary must be 3 to 120 characters." }, { type: "rowCount", sheet: "Requests", rows: 6 }], explain: "Checked on the server." },
    { id: "t7", name: "A stale card does not duplicate", kind: "local", ...RUN("addRequest", ADD_OK, { dataset: "larger" }), expect: [{ type: "returnIncludes", text: "Already tracked as R-6." }, { type: "rowCount", sheet: "Requests", rows: 9 }], explain: "Checked under the lock." },
    { id: "t8", name: "Missing configuration is explained", kind: "local", ...RUN("onHomepage", EV_HOME, { dataset: "invalid" }), expect: [{ type: "throws", message: NO_ID }], explain: "Says what to add." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Rules tested without cards." },
    { id: "t10", name: "Setup creates the Requests sheet", kind: "local", dataset: "empty", run: "setupTracker", expect: [{ type: "cell", sheet: "Requests", a1: "A1", value: "ID" }, { type: "cell", sheet: "Requests", a1: "I1", value: "Added" }], explain: "Header row only." },
    { id: "t11", name: "The real add-on", kind: "manual", manual: "Create a standalone Apps Script project, add the files and the manifest, create a tracker spreadsheet and set TRACKER_SHEET_ID, run setupTracker. Choose Deploy → Test deployments, install for Gmail, open Gmail and the add-on, and authorize. Check the homepage, add an email, open it again (Already tracked) and mark it done. Do not publish it.", explain: "Checked in real Gmail with a test deployment." },
  ],
  extension: {
    title: "Assign to a teammate",
    brief: "Add an Assigned to column and a dropdown of teammates (from a Team sheet) on the tracked-email card, with an Assign button that records the choice and the time.",
    requirements: ["Only names from the Team sheet are accepted on the server.", "Assigning twice to the same person changes nothing.", "Existing tests pass."],
    acceptance: ["The card shows the current assignee.", "An unknown name is refused with a notification.", "All tests pass."],
    hints: ["Read Team with openById.", "Use a SelectionInput DROPDOWN.", "Check the name inside the lock."],
  },
  reflection: ["Which email-based work in your team could use an add-on?", "Which scope would you need, and could it be narrower?", "Who would test it before others install it?", "Would you publish it privately or publicly?", "What should the add-on never do on its own?"],
  reliability: {
    runTwice: "Opening an email twice builds the same card. Adding the same email twice, from one card or two, keeps one row (checked under the lock). Marking a request done twice changes it once.",
    missingData: "Missing TRACKER_SHEET_ID or a missing Requests sheet stops with a message that says what to add. A summary outside 3 to 120 characters or an unknown priority is refused with a notification. An action without an open email asks the person to open one.",
    serviceFails: "If the lock is not granted within 10 seconds the person is asked to try again; nothing is half-written. Gmail access uses the event's short-lived token.",
    permissions: "gmail.addons.execute, gmail.addons.current.message.metadata (open email's metadata only), spreadsheets (the tracker), userinfo.email (Added by). See ADDON.md.",
    resources: "Writes rows to the tracker spreadsheet. Reads the open email's subject and sender. Never sends, labels, moves or deletes email, and never shares the tracker.",
    recovery: "Edit or delete rows in the tracker directly. Uninstall the test deployment from Deploy → Test deployments.",
  },
  install: {
    projectType: "Standalone Apps Script project (script.google.com → New project) deployed as a Google Workspace add-on for Gmail. It is not bound to the tracker spreadsheet.",
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\", then replace it with the project's manifest)", "ADDON.md (keep it beside the code as documentation)"],
    data: "Create a Google Sheet for the tracker, copy its ID from the URL, add it as TRACKER_SHEET_ID in Project Settings → Script Properties, and run setupTracker().",
    resourceIds: "TRACKER_SHEET_ID in Script Properties.",
    scriptProperties: "TRACKER_SHEET_ID: the tracker spreadsheet's ID.",
    advancedServices: "None.",
    run: "Deploy → Test deployments → Install (Application: Gmail). Open Gmail, open Request Tracker from the side panel, and authorize.",
    permissions: ["Run as a Gmail add-on (gmail.addons.execute).", "View the open email's metadata, such as subject and sender, while the add-on is in use (gmail.addons.current.message.metadata).", "See, edit, create and delete your spreadsheets (spreadsheets), to open the tracker by ID.", "See your email address (userinfo.email) for the Added by column."],
    authorization: "Gmail shows an Authorize Access button the first time the add-on is opened. Review the scopes, continue with your own account, and allow. A test deployment is only for you; publishing to others needs the steps in ADDON.md.",
    verify: "The homepage lists open requests; an untracked email shows the form; Add to tracker adds one row; opening that email again shows Already tracked; Mark done changes the status once.",
    troubleshoot: [{ problem: "Add TRACKER_SHEET_ID in Script Properties: the ID of the tracker spreadsheet.", fix: "Copy the ID from the tracker's URL (between /d/ and /edit) into Script Properties." }, { problem: "The add-on does not appear in Gmail", fix: "Check Deploy → Test deployments shows it installed for Gmail, then refresh Gmail and look under the side panel's add-ons." }, { problem: "The tracker spreadsheet has no Requests sheet. Run setupTracker().", fix: "Run setupTracker() once from the editor." }],
    reset: "Uninstall the test deployment, delete the tracker spreadsheet if you made it only for this, and remove TRACKER_SHEET_ID.",
  },
  recording: {
    hook: "In this capstone lesson we'll build and document a Gmail add-on: cards, triggers, actions, the narrowest scopes, and what it takes to test and publish one.",
    objectives: ["Manifest and triggers", "Cards and actions", "Narrow, temporary Gmail access", "Testing, authorization and publication"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Requests lost in email.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The tracker", show: "Requests.", click: "Run tab → Requests", type: "", highlight: "", explain: "One row per email.", expected: "The sheet.", action: { tab: "run", sheet: "Requests" } },
      { title: "The homepage card", show: "Run onHomepage.", click: "Run → onHomepage", type: "", highlight: "h1", explain: "Built as data in the lesson.", expected: "The card JSON.", action: { tab: "run", run: "onHomepage" } },
      { title: "Open email access", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Token from the event, metadata scope.", expected: "currentMessage_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "The action", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Checked, locked, once.", expected: "addRequest highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "A bad summary", show: "Experiment 2.", click: "Experiments → Longer summaries only", type: "", highlight: "h5", explain: "Server-side checks.", expected: "The experiment.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → The projector email is tracked twice", type: "", highlight: "h4", explain: "Stale cards.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the add-on", type: "", highlight: "", explain: "Notes and assignment.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "A small add-on with clear parts, narrow access and honest documentation is ready to test, and ready for a publishing decision.",
    optional: "Walk through ADDON.md: testing, every scope, and the publication steps.",
    real: ["Create a standalone Apps Script project.", "Add Code.gs, Setup.gs, Tests.gs and the manifest.", "Create the tracker and set TRACKER_SHEET_ID, run setupTracker.", "Deploy → Test deployments → Install for Gmail.", "Open Gmail, authorize, add and mark a request.", "Read ADDON.md before any publishing decision."],
  },
  publication: {
    title: "Google Apps Script Capstone — Build and Document a Gmail Add-on With Card Service",
    alt: "Cards, Triggers, Narrow Scopes and Test Deployments: A Professional Workspace Add-on Prototype",
    thumbnail: "A Gmail side panel card titled Request Tracker with an Add to tracker button, text \"Your first add-on\".",
    chapters: ["Requests lost in email", "Add-on parts", "The homepage card", "Reading the open email", "Form or status", "Actions that run once", "Testing and authorization", "Publication requirements", "Debug a duplicate", "Extend with AI"],
  },
  officialReferences: [
    { label: "Card Service reference", url: "https://developers.google.com/apps-script/reference/card-service/card-service" },
    { label: "Google Workspace add-on scopes", url: "https://developers.google.com/workspace/add-ons/concepts/workspace-scopes" },
    { label: "Gmail manifest resource", url: "https://developers.google.com/apps-script/manifest/gmail-addons" },
    { label: "Extend the Gmail message UI", url: "https://developers.google.com/workspace/add-ons/gmail/extending-message-ui" },
  ],
  glossary: [
    ["Workspace add-on", "An app that runs in the side panel of Gmail, Calendar, Drive, Docs, Sheets or Slides."],
    ["Card", "The add-on's interface: a header and sections of widgets."],
    ["Contextual trigger", "Runs when something is open, such as an email."],
    ["Action", "A function a button runs; it returns an ActionResponse."],
    ["Access token (add-on)", "A short-lived token in the event that grants access to the open item."],
    ["Test deployment", "An installation of the add-on for yourself only, using the latest saved code."],
  ],
};
