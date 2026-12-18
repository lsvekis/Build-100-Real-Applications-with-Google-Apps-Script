// Project 59 — Project Request Submission and Tracking Portal. Authored lesson content.
// Source code lives in collections/06-web-applications/project-059-request-submission-tracking-portal/.
import fs from "node:fs";
import { webInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/06-web-applications/project-059-request-submission-tracking-portal/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s59.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { toPublic: S.toPublic, submitRequest: S.submitRequest });
const STAGE3 = stubFunctions(SRC, { submitRequest: S.submitRequest });

const H = ["ID", "Submitted", "Requester", "Title", "Category", "Priority", "Details", "Status", "Assignee", "Internal notes", "Updated"];
const ROWS = [H,
  ["Q-1", "2026-03-02", "learner@example.com", "Broken desk chair", "Facilities", "Normal", "The left armrest is loose.", "Done", "ana@example.com", "Replaced on 4 March.", "2026-03-04"],
  ["Q-2", "2026-03-09", "ben@example.com", "VPN access", "IT", "High", "Needed for travel next week.", "In progress", "keiko@example.com", "Waiting for a licence.", "2026-03-10"],
  ["Q-3", "2026-03-11", "learner@example.com", "Second monitor", "IT", "Normal", "For data work.", "In progress", "keiko@example.com", "Ordered; budget code 4410.", "2026-03-12"],
  ["Q-4", "2026-03-13", "LEARNER@example.com ", "Parking permit", "Facilities", "Low", "", "", "", "", "2026-03-13"],
  ["Q-5", "2026-03-13", "dana@example.com", "Payslip question", "HR", "Normal", "February payslip shows the wrong hours.", "New", "", "Check with payroll.", "2026-03-13"]];
const LARGER = ROWS.concat([
  ["", "", "", "", "", "", "", "", "", "", ""],
  ["Q-9", "2026-03-14", "learner@example.com", "Old keyboard", "IT", "Low", "", " cancelled ", "", "", "2026-03-15"],
  ["Q-7", "", "learner@example.com", "Desk lamp", "Facilities", "Low", "", "New", "", "", ""],
  ["Q-8", "2026-03-15", "", "Anonymous note", "HR", "Normal", "", "New", "", "", "2026-03-15"]]);
const ds = (label, sheets) => ({ label, sheets });
const pub = (id, title, category, priority, status, submitted, updated) => ({ id, title, category, priority, status, submitted, updated });
const MINE = { user: "learner@example.com", items: [pub("Q-4", "Parking permit", "Facilities", "Low", "New", "13 Mar 2026", "13 Mar 2026"), pub("Q-3", "Second monitor", "IT", "Normal", "In progress", "11 Mar 2026", "12 Mar 2026"), pub("Q-1", "Broken desk chair", "Facilities", "Normal", "Done", "2 Mar 2026", "4 Mar 2026")], open: 2, done: 1 };
const FORM = { title: "Projector bulb", category: "Facilities", priority: "Normal", details: "Room 2 projector is dim." };
const cell = (a1, value) => ({ type: "cell", sheet: "Requests", a1, value });
const rows = n => ({ type: "rowCount", sheet: "Requests", rows: n });
const PAGE = { type: "html", kind: "webapp", title: "Request portal", includes: ["<h1>Request portal</h1>", "<option>Facilities</option><option>IT</option><option>HR</option>", "<option selected>Normal</option>", "google.script.run"] };
const OPEN_ROW = { op: "appendRow", sheet: "Requests", row: ["Q-6", "2026-03-14", "learner@example.com", "Whiteboard markers", "Facilities", "Low", "", "New", "", "", "2026-03-14"] };
const COUNTS_FN = `/** Called from the page: how many of the visitor's requests have each status. */
function getMyStatusCounts() {
  const email = currentUser_();
  const counts = {};
  rows_().filter(r => isOwner(r, email)).forEach(r => {
    const s = String(r[QC.status]).trim() || "New";
    counts[s] = (counts[s] || 0) + 1;
  });
  return counts;
}`;
const CANCEL_FN = `/** Called from the page: the requester cancels one of their own New requests. */
function cancelRequest(id) {
  const email = currentUser_();
  const sh = sheet_();
  const values = sh.getDataRange().getValues();
  const i = values.findIndex((r, k) => k > 0 && String(r[QC.id]).trim() === String(id || "").trim() && isOwner(r, email));
  if (i < 0) throw new Error("Request " + id + " was not found.");
  if ((String(values[i][QC.status]).trim() || "New").toLowerCase() !== "new") throw new Error("Only new requests can be cancelled.");
  sh.getRange(i + 1, QC.status + 1).setValue("Cancelled");
  sh.getRange(i + 1, QC.updated + 1).setValue(new Date());
  return id + " is cancelled.";
}`;
const TRACE = JSON.stringify([
  ["Browser", "Opens the portal", "doGet() returns Requests.html; the script calls getMyRequests() without any email"],
  ["Server", "currentUser_()", "Session.getActiveUser() → learner@example.com"],
  ["Server", "isOwner() and toPublic()", "Q-4, Q-3, Q-1 (LEARNER@example.com counts); public columns only"],
  ["Browser", "Submits Projector bulb", "submitRequest(form) → 2 open < 3 → Q-6 appended as New with the server's email"],
  ["Browser", "Details for Q-3", "getRequest(\"Q-3\") → details \"For data work.\"; never the assignee or notes"],
  ["Browser", "getRequest(\"Q-2\") from the console", "Request Q-2 was not found. (Ben's request is not revealed)"],
]);

export default {
  number: 59,
  difficulty: "Advanced",
  learningMinutes: 80,
  quickVideoMinutes: 12,
  completeVideoMinutes: 30,
  description: "A request portal where people submit requests and follow only their own. The server identifies each visitor with Session.getActiveUser(), stores that email with the request, and returns only public columns of the visitor's own requests: the assignee and internal notes stay in the sheet for the team. Asking for someone else's request answers \"not found\", a limit stops one person from filling the queue, and High priority needs an explanation.",
  problem: "Requests arrive by email and chat, people ask \"what is the status?\" again and again, and a shared tracking sheet would show everyone's requests and the team's internal notes.",
  audience: "Facilities, IT, HR and any team that receives requests from colleagues.",
  value: "A self-service portal: submit once, see your own status any time, and never see anybody else's requests or internal notes.",
  preview: "With the sample data the Requests sheet has five requests from four people. learner@example.com sees three of them (Q-4, Q-3, Q-1) with \"2 open · 1 done\"; Q-4 was stored as LEARNER@example.com and still counts. Submitting \"Projector bulb\" adds Q-6 as New with the visitor's email. Opening Q-3's details shows \"For data work.\" but never \"Ordered; budget code 4410.\" Asking for Q-2 answers \"Request Q-2 was not found.\"",
  prerequisites: ["Project 58 (identity and access on the server).", "Project 55 (forms, locks and IDs)."],
  services: ["HtmlService", "SpreadsheetApp", "Session", "LockService", "Utilities", "google.script.run (browser side)"],
  learningObjectives: [
    "Identify the visitor on the server and store their identity with their data.",
    "Return only the visitor's own records and only public columns.",
    "Answer requests for other people's records without revealing that they exist.",
    "Enforce per-person limits and dependent rules on the server.",
    "Explain why the page never sends an email address or a user ID.",
    "Choose deployment settings (Execute as me, organization access) that make identity available.",
  ],
  concepts: {
    js: [
      { name: "Projection", text: "toPublic() copies only the allowed fields." },
      { name: "Array.prototype.find() with two conditions", text: "The ID and the owner must both match." },
      { name: "Sorting by time", text: "getTime() of the Submitted dates, newest first." },
      { name: "Default values", text: "An empty priority becomes Normal; an empty status is New." },
      { name: "createTextNode (browser side)", text: "Details are shown as text, never HTML." },
    ],
    services: [
      { name: "Session.getActiveUser().getEmail()", text: "The only source of identity." },
      { name: "LockService.getScriptLock()", text: "IDs and the open-request limit are checked under one lock." },
      { name: "Sheet.appendRow()", text: "Stores the new request." },
      { name: "Utilities.formatDate()", text: "Dates as text for the page." },
    ],
    classes: [
      { name: "Request row", text: "ID, Submitted, Requester, Title, Category, Priority, Details, Status, Assignee, Internal notes, Updated." },
      { name: "Public request", text: "id, title, category, priority, status, submitted, updated (and details for the owner's detail view)." },
    ],
    methods: [
      { name: "Session.getActiveUser()", returns: "User", params: "", text: "The person using the app, when available.", context: "Any", doc: "https://developers.google.com/apps-script/reference/base/session#getActiveUser()" },
      { name: "User.getEmail()", returns: "String", params: "", text: "Their email address, or \"\".", context: "Any", doc: "https://developers.google.com/apps-script/reference/base/user#getEmail()" },
      { name: "LockService.getScriptLock()", returns: "Lock", params: "", text: "One submission at a time.", context: "Any", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
      { name: "Sheet.appendRow(rowContents)", returns: "Sheet", params: "Object[]", text: "Adds the request.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "Dates as text.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    ],
    mistakes: [
      "Letting the page send the requester's email: anyone could claim to be someone else.",
      "Returning whole rows and hiding columns in the browser.",
      "Answering \"that request belongs to someone else\", which reveals that it exists.",
      "Comparing emails without lower-casing both sides.",
      "Treating an empty email as a valid requester.",
    ],
    limitations: [
      "Session.getActiveUser() gives an email only for people in your Google Workspace organization when the app runs as you; the portal refuses everyone else.",
      "The team works in the sheet itself (assignee, notes, status); this portal is the requester's view.",
      "In the simulator the visitor is learner@example.com unless a test sets another user.",
    ],
  },
  requirements: [
    "Requests sheet with internal columns Assignee and Internal notes.",
    "getMyRequests(): the visitor's own requests, newest first, public columns only, with open and done counts.",
    "getRequest(id): the visitor's own request with details; others are \"not found\".",
    "submitRequest(form): validate, at most maxOpen open requests per person, append as New with the server's email.",
    "validateRequest(form): title, category and priority from lists, details length, details required for High.",
    "Requests.html: a form, the visitor's list with Details buttons and a detail panel.",
  ],
  entry: "doGet",
  webQuery: "",
  functions: [
    { name: "doGet", label: "Open the portal", file: "Code.gs" },
    { name: "getMyRequests", label: "Called by the page: my requests", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupRequests", label: "Create the Requests sheet", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Server side: identity, ownership, public view, limits" },
    { name: "Requests.html", path: "solution/Requests.html", role: "The page: form, my requests and details" },
    { name: "RequestsJs.html", path: "solution/RequestsJs.html", role: "Browser side: submitting and showing my requests" },
    { name: "RequestsCss.html", path: "solution/RequestsCss.html", role: "Browser side: styles" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for validation, ownership and the public view" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Requests sheet" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and web app settings", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Requests",
  outputSheet: "Requests",
  datasets: {
    sample: ds("Sample (5 requests from 4 people)", { Requests: ROWS }),
    larger: ds("Larger (an empty row, a cancelled request, a missing date, a request without a requester)", { Requests: LARGER }),
    invalid: ds("Invalid (the sheet is called Tickets)", { Tickets: ROWS }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "The portal (simulated web app)", dataset: "sample", run: "doGet", text: "Request portal with the New request form and My requests.", expect: [PAGE] },
    { label: "What learner@example.com's page receives", dataset: "sample", run: "getMyRequests", text: JSON.stringify(MINE), expect: [{ type: "return", value: MINE }] },
  ],
  uiJourneys: [
    { name: "my requests load, newest first", run: "doGet", steps: [{ expect: ["#who", "Signed in as learner@example.com"] }, { expect: ["#summary", "2 open · 1 done"] }, { expectCount: ["#mine li", 3] }, { expect: ["#mine li:first-child", "Q-4 Parking permit"] }] },
    { name: "submitting a request", run: "doGet", steps: [{ expectCount: ["#mine li", 3] }, { fill: ["#title", "Projector bulb"] }, { select: ["#category", "Facilities"] }, { fill: ["#details", "Room 2 projector is dim."] }, { click: "#submit-btn" }, { expect: ["#msg.ok", "Submitted Q-6: Projector bulb"] }, { expectCell: ["Requests", "C7", "learner@example.com"] }, { expectCell: ["Requests", "H7", "New"] }, { expectCount: ["#mine li", 4] }] },
    { name: "High priority needs details", run: "doGet", steps: [{ expectCount: ["#mine li", 3] }, { fill: ["#title", "VPN broken"] }, { select: ["#category", "IT"] }, { select: ["#priority", "High"] }, { click: "#submit-btn" }, { expect: ["#msg.error", "Explain why the request is urgent."] }, { expectCell: ["Requests", "A7", ""] }] },
    { name: "details show my text, not internal notes", run: "doGet", steps: [{ expectCount: ["#mine li", 3] }, { click: "#mine button[data-id='Q-3']" }, { expect: ["#detail", "For data work."] }, { expect: ["#detail", "In progress"] }] },
    { name: "a missing sheet is reported", run: "doGet", dataset: "invalid", steps: [{ expect: ["#summary.error", "Missing sheet Requests. Run setupRequests() first."] }] },
  ],
  config: {
    sheets: ["Requests (ID, Submitted, Requester, Title, Category, Priority, Details, Status, Assignee, Internal notes, Updated)"],
    values: [{ key: "categories", value: "Facilities, IT, HR", note: "RQ: allowed categories" }, { key: "maxOpen", value: "3", note: "RQ: open requests per person" }, { key: "doneStatuses", value: "done, cancelled", note: "RQ: statuses that do not count as open" }, { key: "webapp", value: "USER_DEPLOYING, DOMAIN", note: "appsscript.json: run as you, for your organization so emails are known" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. HtmlService, SpreadsheetApp, Session, LockService and Utilities are built-in services.",
  },
  architecture: {
    stages: [
      { id: "who", label: "Identify the visitor", kind: "input", highlight: "h1", input: "Session.getActiveUser()", output: "A lower-case email or a refusal", methods: ["Session.getActiveUser()"], text: "Never from the page.", errors: "Please sign in…" },
      { id: "mine", label: "Only my requests", kind: "process", highlight: "h2", input: "All rows", output: "Rows I submitted", methods: ["Array.prototype.filter()"], text: "Owner match on the server.", errors: "" },
      { id: "public", label: "Only public columns", kind: "data", highlight: "h3", input: "My rows", output: "Public items", methods: ["Utilities.formatDate()"], text: "Assignee and notes stay behind.", errors: "" },
      { id: "submit", label: "Submit with limits", kind: "process", highlight: "h4", input: "The form", output: "A New request", methods: ["LockService.getScriptLock()", "Sheet.appendRow()"], text: "At most 3 open.", errors: "You already have 3 open requests…" },
      { id: "detail", label: "Details without leaks", kind: "output", highlight: "h5", input: "An ID", output: "My request or \"not found\"", methods: ["Array.prototype.find()"], text: "Other people's requests are not revealed.", errors: "Request … was not found." },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Identity only from the server", file: "Code.gs", start: "function currentUser_() {", end: "  return email;",
      explain: "Every server function starts by asking Session.getActiveUser() who is calling. The email is trimmed and lower-cased; without one the portal stops with a clear message instead of guessing. The page never sends an email, so nobody can pretend to be someone else. The function ends in _ so the browser cannot call it.",
      why: "Ownership is only as reliable as the identity behind it.",
      input: "Session → learner@example.com", output: "\"learner@example.com\"",
      methods: ["Session.getActiveUser()", "User.getEmail()"], concepts: ["identity", "authentication"],
      risks: "Deploying for Anyone makes most emails empty, so the portal refuses them.",
      modify: "Show a friendlier page in doGet() when there is no email." },
    { id: "h2", title: "Only my requests", file: "Code.gs", start: "function isOwner(r, email) {", end: "  return !!owner && owner === String(email || \"\").trim().toLowerCase();",
      explain: "A row belongs to the visitor when its Requester, trimmed and lower-cased, equals their email. A blank Requester belongs to nobody. getMyRequests() keeps only these rows, so other people's requests never leave the server.",
      why: "The sheet holds everyone's requests; each person must see only theirs.",
      input: "\"LEARNER@example.com \"", output: "true for learner@example.com",
      methods: ["String.prototype.toLowerCase()"], concepts: ["authorization", "row-level access"],
      risks: "Forgetting to normalize hides Q-4 from its owner (investigation 3).",
      modify: "Let a requester also see requests where they are in a CC column." },
    { id: "h3", title: "Public columns only", file: "Code.gs", start: "function toPublic(r, tz) {", end: "    updated: date(r[QC.updated]),",
      explain: "toPublic() builds a new object with exactly seven fields. The assignee, the internal notes and even the requester's email are simply never copied, so they cannot appear in the page, in the network response or in the browser console.",
      why: "Copy what is allowed instead of removing what is not.",
      input: "An 11-column row", output: "{ id, title, category, priority, status, submitted, updated }",
      methods: ["Utilities.formatDate()"], concepts: ["projection", "data minimization"],
      risks: "Adding one field \"for convenience\" leaks internal notes (investigation 2).",
      modify: "Add a public Response column the team fills for requesters." },
    { id: "h4", title: "Submit with a per-person limit", file: "Code.gs", start: "function submitRequest(form) {", end: "    return { id: id, message: \"Submitted \" + id + \": \" + v.title };",
      explain: "The form is validated first. Then, under the script lock, the visitor's open requests are counted and a new one is refused at the limit. The request is stored with the email from the server, status New and empty internal columns.",
      why: "The queue stays fair, and the requester is always the real visitor.",
      input: "A valid form, 2 open", output: "Q-6 appended",
      methods: ["LockService.getScriptLock()", "Sheet.appendRow()"], concepts: ["limits", "concurrency"],
      risks: "Counting before the lock lets two quick submissions pass the limit.",
      modify: "Allow a higher limit for some people from a settings sheet." },
    { id: "h5", title: "\"Not found\" for other people's requests", file: "Code.gs", start: "function getRequest(id) {", end: "  return item;",
      explain: "getRequest() looks for a row with that ID and the visitor as owner. If the ID belongs to someone else, the answer is the same as for an ID that does not exist, so nobody can learn which requests exist by trying IDs. The owner gets the public fields plus their own details.",
      why: "Error messages can leak information too.",
      input: "\"Q-2\" (Ben's)", output: "Request Q-2 was not found.",
      methods: ["Array.prototype.find()"], concepts: ["information disclosure"],
      risks: "\"Q-2 belongs to ben@example.com\" would reveal a person and a request.",
      modify: "Log failed lookups for the team to review." },
  ],
  buildSteps: [
    { title: "Look at the requests", action: "Open the Data tab and the Requests sheet. Notice the internal columns I and J.", control: "Data tab", data: "Five requests from four people.", expected: "Which requests belong to learner@example.com?", explain: "Q-1, Q-3 and Q-4 (written in capitals).", checkpoint: { label: "The requests are loaded", noCode: true, expect: [rows(6)] } },
    { title: "Only my requests", action: "Write isOwner(). Click Check Step: it loads the list as learner@example.com.", control: "Check Step", code: STAGE2, expected: "Q-4, Q-3 and Q-1; never Q-2 or Q-5.", explain: "Owner match on the server.", checkpoint: { label: "Each person sees only their requests", cases: [{ dataset: "sample", run: "getMyRequests", client: true, expect: [{ type: "returnIncludes", text: "\"id\":\"Q-4\"" }, { type: "returnIncludes", text: ["\"id\":\"Q-2\"", "\"id\":\"Q-5\""], not: true }] }, { dataset: "sample", run: "getMyRequests", user: "ben@example.com", client: true, expect: [{ type: "returnIncludes", text: "\"id\":\"Q-2\"" }, { type: "returnIncludes", text: "\"id\":\"Q-1\"", not: true }] }] } },
    { title: "Only public columns", action: "Write toPublic(). Click Check Step: it checks the exact values the page receives.", control: "Check Step", code: STAGE3, expected: "Seven fields per request; no notes.", explain: "Copy what is allowed.", checkpoint: { label: "No internal data reaches the page", cases: [{ dataset: "sample", run: "getMyRequests", client: true, expect: [{ type: "return", value: MINE }] }] } },
    { title: "Submit requests", action: "Write submitRequest(). Click Check Step, then Run Application and submit a request in the simulated portal.", control: "Check Step", code: "@solution", expected: "Q-6 is stored with the server's email; a High request without details is refused.", explain: "Validate, lock, limit, append.", checkpoint: { label: "Requests are stored safely", cases: [{ dataset: "sample", run: "submitRequest", args: [FORM], client: true, expect: [cell("A7", "Q-6"), cell("C7", "learner@example.com"), cell("H7", "New"), { type: "return", value: { id: "Q-6", message: "Submitted Q-6: Projector bulb" } }] }, { dataset: "sample", run: "submitRequest", args: [{ title: "VPN broken", category: "IT", priority: "High" }], client: true, expect: [{ type: "throws", message: "Explain why the request is urgent." }, rows(6)] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "The monitor arrives", start: "sample", predict: { question: "Q-3's Status becomes Done. What does the summary say?", choices: ["1 open · 2 done", "2 open · 1 done"], answer: "1 open · 2 done" }, change: "Set Requests!H4 to Done.", ops: [{ op: "setCell", sheet: "Requests", a1: "H4", value: "Done" }], run: "getMyRequests", expected: "\"open\":1,\"done\":2", expect: [{ type: "returnIncludes", text: "\"open\":1,\"done\":2" }], explain: "The team updates the sheet; the portal reflects it." },
    { id: "e2", title: "A request changes hands", start: "sample", predict: { question: "Q-4's Requester becomes ana@example.com. Does learner still see it?", choices: ["No", "Yes"], answer: "No" }, change: "Set Requests!C5 to ana@example.com.", ops: [{ op: "setCell", sheet: "Requests", a1: "C5", value: "ana@example.com" }], run: "getMyRequests", expected: "Parking permit disappears.", expect: [{ type: "returnIncludes", text: "Parking permit", not: true }], explain: "Ownership is the Requester cell." },
    { id: "e3", title: "A Finance category", start: "sample", predict: { question: "\"Finance\" is added to RQ.categories. Where does it appear?", choices: ["In the Category list", "Nowhere"], answer: "In the Category list" }, change: "Add \"Finance\" to RQ.categories.", patches: [{ file: "Code.gs", find: "  categories: [\"Facilities\", \"IT\", \"HR\"],", replace: "  categories: [\"Facilities\", \"IT\", \"HR\", \"Finance\"]," }], run: "doGet", expected: "<option>Finance</option>", expect: [{ type: "html", kind: "webapp", includes: "<option>Finance</option>" }], explain: "The template and the validation use the same list." },
    { id: "e4", title: "Another title", start: "sample", predict: { question: "RQ.title becomes \"Help desk\". What is the heading?", choices: ["Help desk", "Request portal"], answer: "Help desk" }, change: "Set RQ.title to \"Help desk\".", patches: [{ file: "Code.gs", find: "  title: \"Request portal\",", replace: "  title: \"Help desk\"," }], run: "doGet", expected: "Help desk.", expect: [{ type: "html", kind: "webapp", title: "Help desk", includes: "<h1>Help desk</h1>" }], explain: "Template values." },
    { id: "e5", title: "ISO dates", start: "sample", predict: { question: "RQ.dateFormat becomes \"yyyy-MM-dd\". How does Q-4's Submitted read?", choices: ["2026-03-13", "13 Mar 2026"], answer: "2026-03-13" }, change: "Set RQ.dateFormat to \"yyyy-MM-dd\".", patches: [{ file: "Code.gs", find: "  dateFormat: \"d MMM yyyy\",", replace: "  dateFormat: \"yyyy-MM-dd\"," }], run: "getMyRequests", expected: "\"submitted\":\"2026-03-13\"", expect: [{ type: "returnIncludes", text: "\"submitted\":\"2026-03-13\"" }], explain: "Formatting on the server." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Who is asking?", objective: "Explain identity and ownership.", instructions: "Read Code.gs and RequestsJs.html, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Does the page send an email?", "Which function decides ownership?", "What does getRequest() say for other people's IDs?"], verify: { answers: [{ q: "Does the browser send the requester's email to the server? (yes or no)", accept: ["no", "No"] }, { q: "Which function decides whether a row belongs to the visitor?", accept: ["isOwner", "isOwner()"] }, { q: "What does getRequest(\"Q-2\") answer for learner? (the message)", accept: ["Request Q-2 was not found.", "Request Q-2 was not found", "not found"] }] }, solution: { text: "No; isOwner; Request Q-2 was not found." }, explanation: "Identity and ownership are decided on the server only." },
    { id: "x2", kind: "modify", title: "Two open requests", objective: "Change a limit through configuration.", instructions: "Allow at most 2 open requests per person by changing RQ only.", starter: { dataset: "sample", code: "solution" }, expected: "learner's next request is refused.", hints: ["Look at the top of Code.gs.", "maxOpen.", "2."], verify: { cases: [{ dataset: "sample", run: "submitRequest", args: [FORM], client: true, expect: [{ type: "throws", message: "You already have 2 open requests. Please wait until one is done." }] }] }, solution: { patches: [{ file: "Code.gs", find: "  maxOpen: 3,", replace: "  maxOpen: 2," }] }, explanation: "Limits belong in configuration." },
    { id: "x3", kind: "build", title: "My status counts", objective: "Write an owner-aware server function.", instructions: "Add getMyStatusCounts(): an object with the number of the visitor's requests per status (an empty status counts as New). learner gets { Done: 1, \"In progress\": 1, New: 1 }.", starter: { dataset: "sample", code: "solution" }, expected: "Three statuses with 1 each.", hints: ["Start with currentUser_().", "Filter with isOwner().", "counts[s] = (counts[s] || 0) + 1."], verify: { cases: [{ dataset: "sample", run: "getMyStatusCounts", client: true, expect: [{ type: "returnIncludes", text: ["\"Done\":1", "\"In progress\":1", "\"New\":1"] }] }, { dataset: "sample", run: "getMyStatusCounts", user: "ben@example.com", client: true, expect: [{ type: "returnIncludes", text: "{\"In progress\":1}" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Called from the page: one of the visitor's requests with its details. Other people's look \"not found\". */", replace: COUNTS_FN + "\n\n/** Called from the page: one of the visitor's requests with its details. Other people's look \"not found\". */" }] }, explanation: "Every function that reads requests starts with the visitor and isOwner()." },
    { id: "x4", kind: "test", title: "Test the details limit", objective: "Protect a rule with a test.", instructions: "Add a test: details longer than RQ.maxDetails give \"Details must be at most 1000 characters.\" Verify runs your tests on the real code and on a version without that check.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["new Array(RQ.maxDetails + 2).join(\"x\").", "Give a title and a category so only one error remains.", "Put it inside the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (details.length > RQ.maxDetails) errors.push(", replace: "  if (false) errors.push(" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches a missing length check" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"High priority needs details\"", replace: "    test_(\"long details are refused\", () => {\n      assertEqual_(validateRequest({ title: \"x\", category: \"IT\", details: new Array(RQ.maxDetails + 2).join(\"x\") }).errors, [\"Details must be at most \" + RQ.maxDetails + \" characters.\"]);\n    }),\n    test_(\"High priority needs details\"" }] }, explanation: "Limits on free text protect the sheet." },
    { id: "x5", kind: "extend", title: "Cancel my request", objective: "Add an owner-only action.", instructions: "Add cancelRequest(id): the owner may cancel their own New request (Status Cancelled, Updated now). Other people's IDs are \"not found\"; requests already being worked on give \"Only new requests can be cancelled.\"", starter: { dataset: "sample", code: "solution" }, expected: "Q-4 becomes Cancelled; Q-2 and Q-3 are refused.", hints: ["Copy the owner lookup from getRequest().", "An empty status counts as New.", "Write Status and Updated."], verify: { cases: [
      { dataset: "sample", run: "cancelRequest", args: ["Q-4"], client: true, expect: [cell("H5", "Cancelled"), { type: "return", value: "Q-4 is cancelled." }] },
      { dataset: "sample", run: "cancelRequest", args: ["Q-2"], client: true, expect: [{ type: "throws", message: "Request Q-2 was not found." }, cell("H3", "In progress")] },
      { dataset: "sample", run: "cancelRequest", args: ["Q-3"], client: true, expect: [{ type: "throws", message: "Only new requests can be cancelled." }] },
    ] }, solution: { patches: [{ file: "Code.gs", find: "/** Checks the form. Returns { errors: [], value: { title, category, priority, details } }. */", replace: CANCEL_FN + "\n\n/** Checks the form. Returns { errors: [], value: { title, category, priority, details } }. */" }] }, explanation: "Every action checks ownership again on the server." },
  ],
  investigations: [
    { id: "d1", title: "Everyone's requests", scenario: "After a \"simplification\" of getMyRequests(), learner@example.com sees Ben's VPN request and Dana's payslip question.", start: "sample", patches: [{ file: "Code.gs", find: "  const mine = rows_().filter(r => isOwner(r, email)).sort(bySubmitted)", replace: "  const mine = rows_().sort(bySubmitted)" }], run: "getMyRequests", expected: "Only Q-4, Q-3 and Q-1", actual: "All five requests, including VPN access and Payslip question.", symptoms: ["Other people's requests appear", "Internal notes are still hidden", "No error"], objective: "Find where ownership stopped being checked.", hints: ["Which function decides ownership?", "Is it still called in getMyRequests()?", "Compare with the solution."], cause: { question: "What is the cause?", options: ["The isOwner() filter was removed, so every row is returned", "Session returns the wrong email", "The page filters badly", "The sheet is sorted"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "getMyRequests", client: true, expect: [{ type: "returnIncludes", text: ["VPN access", "Payslip question"], not: true }] }] }, explanation: "Row-level access must be applied in every function that reads data.", prevention: "Keep a test that loads the list as two different users." },
    { id: "d2", title: "Internal notes on the page", scenario: "A developer added the notes to the public view \"to help requesters\". Now learner can read \"Ordered; budget code 4410.\" in the browser console.", start: "sample", patches: [{ file: "Code.gs", find: "    status: String(r[QC.status]).trim() || \"New\",\n", replace: "    status: String(r[QC.status]).trim() || \"New\",\n    notes: String(r[QC.notes]).trim(),\n" }], run: "getMyRequests", expected: "No internal notes", actual: "Each item has notes, such as \"Ordered; budget code 4410.\"", symptoms: ["The page looks the same", "The network response contains notes", "Only since the change to toPublic()"], objective: "Find what reaches the browser.", hints: ["Look at the returned value, not the page.", "Which fields does toPublic() copy?", "Is notes meant for requesters?"], cause: { question: "What is the cause?", options: ["toPublic() now copies the internal notes column, so it is sent to the browser even if the page does not show it", "The sheet is shared", "The CSS shows notes", "The lock failed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "getMyRequests", client: true, expect: [{ type: "returnIncludes", text: ["budget code 4410", "\"notes\""], not: true }] }] }, explanation: "What the page does not show can still be read in the response. Send only public fields.", prevention: "Keep the test that checks the exact keys of the public view." },
    { id: "d3", title: "My parking permit is missing", scenario: "Q-4 was stored as \"LEARNER@example.com \" by an old form. Since a change to isOwner(), learner no longer sees it.", start: "sample", patches: [{ file: "Code.gs", find: "  const owner = String(r[QC.requester]).trim().toLowerCase();", replace: "  const owner = String(r[QC.requester]).trim();" }], run: "getMyRequests", expected: "Q-4 Parking permit in the list", actual: "Only Q-3 and Q-1.", symptoms: ["Only rows with capitals in the email", "Other rows are fine", "No error"], objective: "Find why the comparison fails.", hints: ["How is the visitor's email prepared?", "How is the Requester cell prepared now?", "LEARNER vs learner."], cause: { question: "What is the cause?", options: ["The Requester cell is no longer lower-cased, so LEARNER@example.com never equals learner@example.com", "Q-4 is not New", "The date is missing", "Session is empty"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "getMyRequests", client: true, expect: [{ type: "returnIncludes", text: "Parking permit" }] }] }, explanation: "Normalize both sides of identity comparisons.", prevention: "Keep the ownership test with a capitalized email." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why doesn't the page send the requester's email with the form?", options: ["Anyone could change it; the server gets the email from Session instead", "Emails are too long", "Forms cannot contain emails", "It is sent automatically"], answer: 0, explain: "Identity from the server only.", misconception: "A hidden field can be edited.", codeRef: "h1", concept: "Identity" },
    { id: "q2", category: "concept", type: "mc", q: "Why does getRequest() say \"not found\" for another person's request?", options: ["Saying it belongs to someone else would reveal that it exists", "It really does not exist", "Errors must be short", "Apps Script requires it"], answer: 0, explain: "No information disclosure.", misconception: "Error messages can leak data.", codeRef: "h5", concept: "Security" },
    { id: "q3", category: "method", type: "mc", q: "Which deployment settings let Session.getActiveUser() return the visitor's email here?", options: ["Execute as me, access Anyone within your organization", "Execute as me, access Anyone", "Any settings", "Only test deployments"], answer: 0, explain: "Same-organization visitors.", misconception: "Anyone (anonymous) gives no email.", codeRef: "h1", concept: "Deployment" },
    { id: "q4", category: "method", type: "mc", q: "How does toPublic() keep internal notes out of the page?", options: ["It copies only the allowed fields into a new object", "It deletes the notes from the sheet", "It hides them with CSS", "It encrypts them"], answer: 0, explain: "Projection.", misconception: "Deleting fields from a copy is easier to get wrong.", codeRef: "h3", concept: "Data minimization" },
    { id: "q5", category: "prediction", type: "predict", q: "learner has 2 open requests and the limit is 3. They submit two more. What happens to the second?", answer: "It is refused", accept: ["It is refused", "refused", "error"], explain: "The first makes 3 open.", misconception: "The limit counts open requests at the moment of submitting.", codeRef: "h4", concept: "Limits" },
    { id: "q6", category: "prediction", type: "predict", q: "A form has priority \"\". Which priority is stored?", answer: "Normal", accept: ["Normal"], explain: "The default.", misconception: "Not empty.", codeRef: "h4", concept: "Defaults" },
    { id: "q7", category: "debugging", type: "mc", q: "A requester sees other people's requests. What do you check first?", options: ["Whether every function that reads requests still filters with isOwner()", "The CSS", "The categories", "The lock"], answer: 0, explain: "Row-level access.", misconception: "The page cannot add rows the server did not send.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are Assignee and Internal notes kept in the same sheet but never sent?", options: ["The team works in the sheet; the portal is the requester's limited view of it", "Sheets cannot be split", "To save space", "Apps Script requires it"], answer: 0, explain: "One source, two views.", misconception: "Separation is in the code, not in the sheet.", codeRef: "h3", concept: "Design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the check: return !!owner && owner === String(email || \"\").trim().____();", answer: "toLowerCase", accept: ["toLowerCase"], explain: "Both sides lower case.", misconception: "Not toUpperCase on one side only.", codeRef: "h2", concept: "Normalization" },
    { id: "q10", category: "transfer", type: "short", q: "Which process in your work would benefit from a \"my requests\" portal, and which columns must stay internal?", answer: "Leave requests (manager comments internal), purchase requests (supplier quotes internal), IT tickets (technician notes internal).", rubric: ["Names the public columns", "Names the internal columns", "Names a per-person limit or rule"], explain: "Any request process.", misconception: "Not only IT.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "request tracking portal", focus: "how the server identifies the visitor, filters to their own requests, sends only public columns and avoids revealing other people's requests",
    planVars: { WHAT: "leave requests" },
    planTask: "I want a Google Apps Script web app portal for {{WHAT}}: people submit requests and see only their own, identity from Session.getActiveUser() on the server, only public columns returned, \"not found\" for other people's IDs, a per-person open limit under LockService, and deployment advice for my organization.",
    modifyVars: { FEATURES: "Status counts; cancelling my own New requests; a public Response column" },
    modifyTask: "Add these features: {{FEATURES}}. Start every server function with the visitor's identity, check ownership again for every action, and copy only public fields.",
    modifyTitle: "Grow the request portal", modifyWhen: "When requesters ask for more self-service.",
    symptom: "Requesters can see internal notes in the browser console",
    constraints: "Identity only from Session on the server; isOwner() in every read and action; toPublic() projection; not-found for other people's IDs; LockService for IDs and limits; deploy as me for my organization",
  }),
  tests: [
    { id: "t1", name: "The portal opens", kind: "local", dataset: "sample", run: "doGet", expect: [PAGE], explain: "doGet and the template." },
    { id: "t2", name: "learner receives only their public requests", kind: "local", dataset: "sample", run: "getMyRequests", client: true, expect: [{ type: "return", value: MINE }], explain: "Owner and projection." },
    { id: "t3", name: "Ben receives only his", kind: "local", dataset: "sample", run: "getMyRequests", user: "ben@example.com", client: true, expect: [{ type: "returnIncludes", text: ["\"user\":\"ben@example.com\"", "VPN access", "\"open\":1,\"done\":0"] }, { type: "returnIncludes", text: ["Second monitor", "licence"], not: true }], explain: "Another visitor." },
    { id: "t4", name: "Details for my request, not found for others", kind: "local", dataset: "sample", runs: ["getRequest"], args: ["Q-3"], client: true, expect: [{ type: "returnIncludes", text: "\"details\":\"For data work.\"" }, { type: "returnIncludes", text: ["4410", "keiko@example.com"], not: true }], explain: "Own details only." },
    { id: "t5", name: "Another person's request is not found", kind: "local", dataset: "sample", run: "getRequest", args: ["Q-2"], client: true, expect: [{ type: "throws", message: "Request Q-2 was not found." }], explain: "No disclosure." },
    { id: "t6", name: "A new request is stored with the server's email", kind: "local", dataset: "sample", run: "submitRequest", args: [Object.assign({ requester: "ana@example.com" }, FORM)], client: true, expect: [cell("A7", "Q-6"), cell("C7", "learner@example.com"), cell("D7", "Projector bulb"), cell("H7", "New"), cell("J7", "")], explain: "A forged requester field is ignored." },
    { id: "t7", name: "The open-request limit", kind: "local", dataset: "sample", run: "submitRequest", args: [FORM], ops: [OPEN_ROW], client: true, expect: [{ type: "throws", message: "You already have 3 open requests. Please wait until one is done." }, rows(7)], explain: "At most 3 open." },
    { id: "t8", name: "Larger data: cancelled, missing dates, no requester", kind: "local", dataset: "larger", run: "getMyRequests", client: true, expect: [{ type: "returnIncludes", text: ["\"open\":3,\"done\":2", "\"id\":\"Q-7\",\"title\":\"Desk lamp\",\"category\":\"Facilities\",\"priority\":\"Low\",\"status\":\"New\",\"submitted\":\"\""] }, { type: "returnIncludes", text: "Anonymous note", not: true }], explain: "Tidy and safe." },
    { id: "t9", name: "A missing sheet gives a clear error", kind: "local", dataset: "invalid", run: "getMyRequests", client: true, expect: [{ type: "throws", message: "Missing sheet Requests. Run setupRequests() first." }], explain: "The page shows it." },
    { id: "t10", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t11", name: "Setup creates the sheet once", kind: "local", dataset: "empty", runs: ["setupRequests", "setupRequests"], expect: [rows(1)], explain: "Idempotent setup." },
    { id: "t12", name: "Real deployment: two people", kind: "manual", manual: "Install the files, run setupRequests, deploy as me for Anyone within your organization. Submit a request yourself and ask a colleague to submit one. Each of you sees only your own; fill Assignee and Internal notes in the sheet and confirm they never appear in the page or the network panel.", explain: "Checked with a real deployment." },
  ],
  extension: {
    title: "A public response",
    brief: "Add a Response column that the team writes for the requester. Show it in the detail panel; keep Internal notes private.",
    requirements: ["Add the column to QC and toPublic().", "Show it with textContent.", "Keep the projection test up to date."],
    acceptance: ["A response for Q-3 appears in its details.", "Internal notes still never appear.", "All existing tests pass."],
    hints: ["Insert the column after Internal notes or at the end.", "Update the key list in the projection test.", "Empty responses show nothing."],
  },
  reflection: ["Which requests reach you by email today?", "What should a requester see, and what only the team?", "How will you know who is asking?", "What limits keep the queue fair?", "What should an error message never reveal?"],
  reliability: {
    runTwice: "Submitting the same form twice creates two requests (within the open limit); reading is safe to repeat.",
    missingData: "Missing titles, unknown categories or priorities, long details and High without details are refused; rows without an ID or requester are ignored; a missing email stops the portal with a clear message.",
    serviceFails: "If the lock cannot be taken nothing is written and the page shows the error.",
    permissions: "The current spreadsheet and your email address (userinfo.email, for Session.getActiveUser()). The web app runs as you; requesters never get access to the sheet.",
    resources: "Appends rows to Requests. Never changes or deletes existing requests.",
    recovery: "The team edits Status, Assignee and notes directly in the sheet.",
  },
  install: webInstall({
    files: ["Code.gs", "Requests.html", "RequestsJs.html", "RequestsCss.html", "Setup.gs", "Tests.gs (optional)", "appsscript.json (optional)"],
    data: "Run setupRequests() once: it creates an empty Requests sheet with the header row.",
    run: "Deploy → New deployment → Web app, Execute as Me, Who has access: Anyone within your organization. Open the /exec URL (or /dev while testing).",
    verify: "Your submitted requests appear under My requests; a colleague sees only theirs.",
    troubleshoot: [
      { problem: "Please sign in with your organization account to use this portal.", fix: "The visitor's email is not available: deploy for Anyone within your organization and open it with an organization account." },
      { problem: "You already have 3 open requests", fix: "That is the limit working; the team can mark one Done, or raise RQ.maxOpen." },
    ],
    reset: "Archive the deployment, then delete the Requests sheet if it only holds practice data.",
    webApp: { executeAs: "me", access: "Anyone within your organization. With Anyone (anonymous) Session.getActiveUser() is empty and the portal refuses visitors.", notes: "Each server function checks the visitor and ownership itself; currentUser_() and the helpers end in _ so the page cannot call them." },
    ui: false,
    email: true,
  }),
  recording: {
    hook: "In this lesson we'll build a request portal where everyone sees only their own requests.",
    objectives: ["Identify the visitor on the server", "Return only my rows", "Send only public columns", "Avoid revealing other records"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "\"What's the status?\"", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The requests", show: "Data tab.", click: "Data tab → Requests", type: "", highlight: "", explain: "Internal columns I and J.", expected: "The sheet.", action: { tab: "data" } },
      { title: "Open the portal", show: "Run tab.", click: "Run Application", type: "", highlight: "h2", explain: "Three of five requests.", expected: "2 open · 1 done.", action: { tab: "run", run: "doGet", sheet: "Requests" } },
      { title: "Identity", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Session on the server.", expected: "currentUser_ highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Ownership", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Only my rows.", expected: "isOwner highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Public columns", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Copy what is allowed.", expected: "toPublic highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Submit", show: "Card 4, then the Run tab.", click: "Submit Projector bulb", type: "Projector bulb", highlight: "h4", explain: "The server's email is stored.", expected: "Q-6.", action: { tab: "run", run: "doGet", sheet: "Requests" } },
      { title: "Not found", show: "Card 5.", click: "Code tab → card 5", type: "", highlight: "h5", explain: "No disclosure.", expected: "getRequest highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Internal notes on the page", type: "", highlight: "h3", explain: "Invisible but sent.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the request portal", type: "", highlight: "", explain: "Cancel my request.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a private request portal. Next, we'll combine everything into a complete business management application.",
    optional: "Show the test with ben@example.com: only his VPN request.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs; add Requests, RequestsJs and RequestsCss as HTML files.", "Run setupRequests.", "Deploy as me for Anyone within your organization.", "Submit a request.", "Ask a colleague to submit one.", "Add internal notes and check they never appear."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Private Request Tracking Portal Web App",
    alt: "Show Each User Only Their Own Sheet Rows with Apps Script",
    thumbnail: "A request form and a My requests list with \"Signed in as …\", text \"Only yours\".",
    chapters: ["Requests everywhere", "Who is asking?", "Only my rows", "Public columns only", "Submitting with limits", "Not found means not yours", "Deployment and identity", "Debug the leaking notes", "Extend with AI"],
  },
  officialReferences: [
    { label: "Class Session", url: "https://developers.google.com/apps-script/reference/base/session" },
    { label: "Web Apps: permissions", url: "https://developers.google.com/apps-script/guides/web#permissions" },
    { label: "Lock Service", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
    { label: "HTML Service: communicate with server functions (security considerations)", url: "https://developers.google.com/apps-script/guides/html/communication" },
  ],
  glossary: [
    ["Authentication", "Knowing who someone is; here, Session.getActiveUser() on the server."],
    ["Authorization", "Deciding what that person may see or do."],
    ["Row-level access", "Each person may see only certain rows, such as their own."],
    ["Projection", "Copying only selected fields into a new object."],
    ["Data minimization", "Sending and storing no more data than needed."],
    ["Information disclosure", "Revealing something by accident, for example in an error message."],
  ],
};
