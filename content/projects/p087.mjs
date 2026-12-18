// Project 87 — Support Ticket Management Application. Authored lesson content.
// Source code lives in collections/09-business-workflows/project-087-support-ticket-management/.
import fs from "node:fs";
import { webInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/09-business-workflows/project-087-support-ticket-management/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s87.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { assign_: S.assign_, resolveTicket: S.resolveTicket });
const STAGE3 = stubFunctions(SRC, { resolveTicket: S.resolveTicket });

const D = (iso) => ({ __date: iso });
const T_HEAD = ["ID", "Thread ID", "Received", "From", "Subject", "Category", "Priority", "Agent", "Status", "Due", "Resolved", "Resolution", "Note"];
const TIX = [
  ["T-1001", "th-1001", D("2026-03-13T14:00:00.000Z"), "Farah Haddad <farah@cedar.example>", "Refund for order 881", "Billing", "Normal", "Maya Chen", "In progress", D("2026-03-14T14:00:00.000Z"), "", "", ""],
  ["T-1002", "th-1002", D("2026-03-15T18:00:00.000Z"), "George Li <george@lilogistics.example>", "App error after update", "Technical", "Normal", "Omar Haddad", "Open", D("2026-03-16T18:00:00.000Z"), "", "", ""],
  ["T-1003", "th-1003", D("2026-03-12T15:00:00.000Z"), "Ivy Chan <ivy@chan.example>", "Password reset link expired", "Account", "Normal", "Omar Haddad", "Resolved", D("2026-03-13T15:00:00.000Z"), D("2026-03-12T17:00:00.000Z"), "Sent a new reset link from the admin page.", ""],
  ["T-1004", "th-1004", D("2026-03-16T07:30:00.000Z"), "Nora Diaz <nora@diaz.example>", "Booking site down for EU customers", "Technical", "High", "Lena Park", "Open", D("2026-03-16T11:30:00.000Z"), "", "", ""],
];
const m = (id, from, subject, date, body) => ({ id, from, to: "support@northwind.example", subject, date, body });
const th = (id, msgs) => ({ id, labels: ["support"], messages: msgs });
const OLD = [
  th("th-1001", [m("msg-1001", "Farah Haddad <farah@cedar.example>", "Refund for order 881", "2026-03-13T14:00:00Z", "Please refund order 881, it arrived damaged.")]),
  th("th-1002", [m("msg-1002", "George Li <george@lilogistics.example>", "App error after update", "2026-03-15T18:00:00Z", "The app shows an error after the update.")]),
  th("th-1003", [m("msg-1003", "Ivy Chan <ivy@chan.example>", "Password reset link expired", "2026-03-12T15:00:00Z", "My reset link expired.")]),
  th("th-1004", [m("msg-1004", "Nora Diaz <nora@diaz.example>", "Booking site down for EU customers", "2026-03-16T07:30:00Z", "Customers in Spain see a blank page.")]),
];
const NEW = [
  th("th-a", [m("msg-a", "Ana Silva <ana@birch.example>", "Invoice 4410 charged twice", "2026-03-16T12:10:00Z", "Hello, our card was charged twice for invoice 4410. Can you check?")]),
  th("th-b", [m("msg-b", "Ben Okafor <ben@lakeside.example>", "URGENT: checkout is down", "2026-03-16T11:45:00Z", "Since 7am every order ends with an error at checkout.")]),
  th("th-c", [m("msg-c", "Keiko Sato <keiko@sato.example>", "Cannot change my password", "2026-03-15T21:00:00Z", "The password page does not accept my new password.")]),
  th("th-d", [m("msg-d", "Luis Ortega <luis@ortega.example>", "Do you ship to Iceland?", "2026-03-14T16:20:00Z", "We would like to order for our office in Reykjavik.")]),
  th("th-e", [m("msg-e", "Cedar Co <noreply@cedar.example>", "Automatic reply: Out of office", "2026-03-16T12:30:00Z", "I am away until Monday.")]),
];
const OLDER = th("th-z", [m("msg-z", "Raj Patel <raj@patel.example>", "Old question about invoices", "2026-02-20T16:00:00Z", "From last month.")]);
const MORE = [
  th("th-f", [m("msg-f", "Dev Patel <dev@patelfoods.example>", "Contract renewal terms", "2026-03-16T10:00:00Z", "Can we change the contract renewal date?")]),
  th("th-g", [m("msg-g", "Mail Delivery Subsystem <mailer-daemon@googlemail.example>", "Delivery Status Notification (Failure)", "2026-03-16T09:00:00Z", "Address not found.")]),
];
const RULES = [["Keyword", "Category"], ["invoice", "Billing"], ["refund", "Billing"], ["charged", "Billing"], ["password", "Account"], ["log in", "Account"], ["error", "Technical"], ["crash", "Technical"]];
const AGENTS = [["Agent", "Email", "Categories"], ["Maya Chen", "maya@northwind.example", "Billing"], ["Omar Haddad", "omar@northwind.example", "Technical, Account"], ["Lena Park", "lena@northwind.example", "Technical, General"]];
const BAD_AGENTS = AGENTS.map(r => r[0] === "Maya Chen" ? ["Maya Chen", "maya@northwind.example", "Biling"] : r);
const ds = (label, threads, rules, agents) => ({ label, sheets: { Tickets: [T_HEAD].concat(TIX), Rules: rules || RULES, Agents: agents || AGENTS }, gmail: { labels: ["support"], threads } });
const SAMPLE_TH = OLD.concat(NEW, [OLDER]);

const C = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const NEW_ROWS = [
  ["T-1005", "th-a", D("2026-03-16T12:10:00.000Z"), "Ana Silva <ana@birch.example>", "Invoice 4410 charged twice", "Billing", "Normal", "Maya Chen", "Open", D("2026-03-17T12:10:00.000Z"), "", "", ""],
  ["T-1006", "th-b", D("2026-03-16T11:45:00.000Z"), "Ben Okafor <ben@lakeside.example>", "URGENT: checkout is down", "Technical", "High", "Omar Haddad", "Open", D("2026-03-16T15:45:00.000Z"), "", "", ""],
  ["T-1007", "th-c", D("2026-03-15T21:00:00.000Z"), "Keiko Sato <keiko@sato.example>", "Cannot change my password", "Account", "Normal", "Omar Haddad", "Open", D("2026-03-16T21:00:00.000Z"), "", "", ""],
  ["T-1008", "th-d", D("2026-03-14T16:20:00.000Z"), "Luis Ortega <luis@ortega.example>", "Do you ship to Iceland?", "General", "Low", "Lena Park", "Open", D("2026-03-17T16:20:00.000Z"), "", "", ""],
];
const T_AFTER = [T_HEAD].concat(TIX, NEW_ROWS);
const LOG_I = "Imported 4 ticket(s) with 4 acknowledgement draft(s); ignored 1 automatic message(s). Nothing was sent.";
const LOG_I2 = "Imported 0 ticket(s) with 0 acknowledgement draft(s); ignored 1 automatic message(s). Nothing was sent.";
const LOG_IL = "Imported 5 ticket(s) with 5 acknowledgement draft(s); ignored 2 automatic message(s). Nothing was sent.";
const LOG_SLA = "SLA check: 3 open ticket(s), 2 overdue.";
const ACK = { type: "draft", to: "Ben Okafor <ben@lakeside.example>", subject: "Re: URGENT: checkout is down", includes: ["ticket T-1006 (Technical, High priority)", "We will reply by Mon 16 Mar 11:45"] };
const FIX_TEXT = "Restarted the EU booking server; pages load again.";
const RESOLVED = "T-1004 is resolved. A reply draft is ready in Gmail; nothing was sent.";
const DESK_HTML = { type: "html", kind: "sidebar", title: "Support desk", includes: ["<h2>Support desk</h2>", "li.overdue .due", "google.script.run", "resolveTicket"] };
const QUEUE = { items: [
  { id: "T-1004", subject: "Booking site down for EU customers", from: "Nora Diaz <nora@diaz.example>", category: "Technical", priority: "High", agent: "Lena Park", status: "Open", due: "Mon 16 Mar 07:30", overdue: true },
  { id: "T-1001", subject: "Refund for order 881", from: "Farah Haddad <farah@cedar.example>", category: "Billing", priority: "Normal", agent: "Maya Chen", status: "In progress", due: "Sat 14 Mar 10:00", overdue: true },
  { id: "T-1002", subject: "App error after update", from: "George Li <george@lilogistics.example>", category: "Technical", priority: "Normal", agent: "Omar Haddad", status: "Open", due: "Mon 16 Mar 14:00", overdue: false },
], agents: ["Lena Park", "Maya Chen", "Omar Haddad"], count: 3 };
const MENU = ["Import new tickets→importTickets", "Check SLAs→checkSla", "Open the desk→showDesk"];
const ASAP = { op: "addThread", id: "th-x", labels: ["support"], messages: [{ id: "msg-x", from: "Ivy Chan <ivy@chan.example>", to: "support@northwind.example", subject: "Please call me asap", date: "2026-03-16T12:00:00Z", body: "About my order." }] };
const LOAD = "Open tickets: Maya Chen 2, Omar Haddad 3, Lena Park 2";
const LOAD_FN = `/** Logs how many open tickets each agent has, in Agents order. */
function agentLoad() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ticketRows_().map(x => x.r);
  const text = "Open tickets: " + readAgents_(ss).map(a => a.name + " " + rows.filter(r => r[TC.agent] === a.name && DESK.open.indexOf(r[TC.status]) >= 0).length).join(", ");
  console.log(text);
  return text;
}`;
const REOPEN_FN = `/** Called from the sidebar or the editor: Resolved → Open again, with a note. */
function reopenTicket(id) {
  return withTicket_(id, (sh, row, r) => {
    if (r[TC.status] !== "Resolved") throw new Error(id + " is " + r[TC.status] + ", not Resolved.");
    sh.getRange(row, TC.status + 1).setValue("Open");
    sh.getRange(row, TC.resolved + 1, 1, 3).setValues([["", "", "Reopened"]]);
    return id + " is open again.";
  });
}`;
const TRACE = JSON.stringify([
  ["importTickets", "script lock; label:support newer_than:7d", "8 threads, 4 already known"],
  ["th-a Ana", "\"invoice\" rule", "Billing, Normal, Maya Chen"],
  ["th-b Ben", "\"error\" rule and \"down\"", "Technical, High, Omar (tie with Lena)"],
  ["th-e Cedar Co", "noreply sender", "ignored"],
  ["acknowledgements", "createDraftReply on each new thread", "4 drafts, nothing sent"],
  ["checkSla", "due before now", "T-1001 47 h, T-1004 1 h"],
  ["resolveTicket T-1004", "resolution 52 characters", "Resolved, reply draft to Nora"],
]);

export default {
  number: 87,
  difficulty: "Advanced",
  learningMinutes: 85,
  quickVideoMinutes: 10,
  completeVideoMinutes: 30,
  description: "A help desk inside Google Sheets. Emails under the Gmail label support become tickets, once per thread. Each ticket gets a category from keyword rules, a priority (urgent words make it High), the least busy agent who covers that category, and a due time from the service-level hours. An acknowledgement reply is prepared as a draft. Agents work from a sidebar: the queue shows High tickets first and overdue ones in red, Start moves a ticket to In progress, and Resolve records a resolution and prepares the reply to the customer. An SLA check notes overdue tickets. Nothing is sent, labelled or deleted.",
  problem: "Support requests arrive in a shared inbox. Nobody knows who is handling what, urgent problems wait behind simple questions, and customers hear nothing until someone finds their email.",
  audience: "Small support, IT help desk and customer service teams that work from Gmail.",
  value: "Every request becomes a ticket with an owner and a due time, the most urgent work is at the top, and every reply is prepared for a person to check and send.",
  preview: "With the sample data, importing creates four tickets: Ana's double charge goes to Maya (Billing), Ben's urgent checkout outage to Omar with a 4-hour SLA, Keiko's password problem to Omar and Luis's shipping question to Lena as Low priority. The out-of-office reply is ignored and the four known threads are skipped. Four acknowledgement drafts are ready. The SLA check finds two overdue tickets, and the desk shows the EU outage first.",
  prerequisites: ["Project 35 or 84 (Gmail search per thread).", "Project 52 (sidebars and google.script.run).", "Project 82 (locks and approvals)."],
  services: ["SpreadsheetApp", "GmailApp (read and drafts)", "HtmlService", "LockService"],
  learningObjectives: [
    "Turn Gmail threads into tickets exactly once, keyed by thread ID.",
    "Categorize and prioritize with rules kept in a sheet.",
    "Assign work to the least busy qualified agent.",
    "Compute service-level due times and flag overdue tickets.",
    "Build an agent sidebar whose server functions check every request under a lock.",
    "Prepare acknowledgement and resolution replies as drafts.",
  ],
  concepts: {
    js: [
      { name: "find() for the first rule", text: "rules.find(r => text.indexOf(r.keyword) >= 0): order in the sheet is priority." },
      { name: "reduce() for the minimum", text: "able.reduce((best, a) => load(a) < load(best) ? a : best) keeps the first on ties." },
      { name: "Sorting by two keys", text: "order[a.priority] - order[b.priority] || a.due - b.due." },
      { name: "Callbacks for shared checks", text: "withTicket_(id, fn) finds the row and holds the lock; fn only does the change." },
      { name: "Millisecond arithmetic", text: "received.getTime() + hours * 3600000." },
    ],
    services: [
      { name: "GmailApp.search()", text: "label:support newer_than:7d." },
      { name: "GmailThread.createDraftReply()", text: "A reply on the customer's thread, saved as a draft." },
      { name: "HtmlService templates", text: "<?= title ?> in Desk.html." },
      { name: "google.script.run", text: "The sidebar calls getQueue, startTicket and resolveTicket." },
    ],
    classes: [
      { name: "Tickets row", text: "ID | Thread ID | Received | From | Subject | Category | Priority | Agent | Status | Due | Resolved | Resolution | Note." },
      { name: "Rules row", text: "Keyword | Category, first match wins." },
      { name: "Agents row", text: "Agent | Email | Categories (comma-separated)." },
    ],
    methods: [
      { name: "GmailApp.search(query)", returns: "GmailThread[]", params: "String", text: "Finds support threads.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String)" },
      { name: "GmailThread.createDraftReply(body)", returns: "GmailDraft", params: "String", text: "A draft reply on the thread.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-thread#createDraftReply(String)" },
      { name: "GmailApp.getThreadById(id)", returns: "GmailThread", params: "String", text: "Finds the customer's thread when resolving.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#getThreadById(String)" },
      { name: "Ui.showSidebar(userInterface)", returns: "void", params: "HtmlOutput", text: "Shows the desk.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/base/ui#showSidebar(Object)" },
      { name: "LockService.getScriptLock()", returns: "Lock", params: "", text: "Two agents cannot change a ticket at once.", context: "Lock", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
    ],
    mistakes: [
      "Importing every thread on every run instead of skipping known thread IDs.",
      "Counting resolved tickets when choosing the least busy agent.",
      "Sorting the queue by due time only, so a fresh outage sits below old questions.",
      "Trusting the sidebar: the server must check status and resolution text again.",
      "Sending acknowledgements automatically to auto-replies and bounces.",
    ],
    limitations: [
      "Only the account that runs the script searches its Gmail; a shared inbox needs delegated access or a group.",
      "Keyword rules are simple; ambiguous emails may need a person to change the category.",
      "SLA hours are calendar hours, not business hours.",
      "In the lesson Gmail, the sidebar and the lock are simulated; the mailbox is fictional.",
    ],
  },
  requirements: [
    "importTickets(): under a script lock, each new support thread from the last 7 days becomes one ticket (keyed by thread ID); automatic senders are ignored; an acknowledgement draft reply is prepared.",
    "Category from the first matching keyword rule (else General); High when an urgent word appears, Low for General, otherwise Normal; due = received + 4, 24 or 72 hours.",
    "The agent is the one covering the category with the fewest Open or In progress tickets; ties go to the earlier row; nobody → a Check note.",
    "checkSla(): notes \"Overdue by N h\" on open tickets past due.",
    "The sidebar lists open tickets High first then by due time; startTicket and resolveTicket check the status under a lock; a resolution needs 10 characters and prepares a reply draft. Nothing is sent.",
  ],
  entry: "importTickets",
  functions: [
    { name: "importTickets", label: "Import new tickets", file: "Code.gs" },
    { name: "checkSla", label: "Check SLAs", file: "Code.gs" },
    { name: "showDesk", label: "Open the desk (sidebar)", file: "Code.gs" },
    { name: "onOpen", label: "Add the Support menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupSupport", label: "Create the practice sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Import, rules, assignment, SLA and the desk's server functions" },
    { name: "Desk.html", path: "solution/Desk.html", role: "The sidebar: queue, Start and Resolve" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no Gmail search, no drafts)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: Tickets, Rules and Agents sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: Gmail and the sidebar", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Tickets",
  outputSheet: "Tickets",
  datasets: {
    sample: ds("Sample (four tickets, five new support emails and an old one)", SAMPLE_TH),
    larger: ds("Larger (adds a contract question nobody covers and a bounce message)", SAMPLE_TH.concat(MORE), RULES.concat([["contract", "Legal"]])),
    invalid: ds("Invalid (an agent's category is misspelled in Agents)", SAMPLE_TH, RULES, BAD_AGENTS),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Tickets after importTickets", dataset: "sample", run: "importTickets", table: T_AFTER, expect: [{ type: "sheetValues", sheet: "Tickets", values: T_AFTER }] },
    { label: "Execution log of importTickets", dataset: "sample", run: "importTickets", text: LOG_I, expect: [{ type: "log", equals: LOG_I }] },
    { label: "The desk (simulated sidebar)", dataset: "sample", run: "showDesk", text: "A sidebar titled Support desk with the agent filter and the open tickets, High first.", expect: [DESK_HTML] },
  ],
  uiJourneys: [
    { name: "the queue loads with the outage first", run: "showDesk", steps: [{ expect: ["#queue li", "T-1004 Booking site down for EU customers"] }, { expectCount: ["#queue li", 3] }, { expect: ["#queue li.overdue", "T-1004"] }] },
    { name: "filtering by agent", run: "showDesk", steps: [{ expectCount: ["#queue li", 3] }, { select: ["#agent", "Omar Haddad"] }, { expectCount: ["#queue li", 1] }, { expect: ["#queue li", "T-1002 App error after update"] }] },
    { name: "Start moves a ticket to In progress", run: "showDesk", steps: [{ expectCount: ["#queue li", 3] }, { click: "#queue button.start[data-id='T-1002']" }, { expect: ["#msg", "T-1002 is in progress."] }, { expectCell: ["Tickets", "I3", "In progress"] }] },
    { name: "the server refuses a short resolution", run: "showDesk", steps: [{ expectCount: ["#queue li", 3] }, { fill: ["#note-T-1004", "Done"] }, { click: "#queue button.resolve[data-id='T-1004']" }, { expect: ["#msg.error", "Write a resolution of at least 10 characters."] }, { expectCell: ["Tickets", "I5", "Open"] }] },
    { name: "Resolve records the fix and prepares the reply", run: "showDesk", steps: [{ expectCount: ["#queue li", 3] }, { fill: ["#note-T-1004", FIX_TEXT] }, { click: "#queue button.resolve[data-id='T-1004']" }, { expect: ["#msg", "T-1004 is resolved."] }, { expectCell: ["Tickets", "I5", "Resolved"] }, { expectCount: ["#queue li", 2] }] },
  ],
  config: {
    sheets: ["Tickets (ID | Thread ID | Received | From | Subject | Category | Priority | Agent | Status | Due | Resolved | Resolution | Note)", "Rules (Keyword | Category)", "Agents (Agent | Email | Categories)"],
    values: [{ key: "query", value: "label:support newer_than:7d", note: "DESK: which threads become tickets" }, { key: "slaHours", value: "High 4 · Normal 24 · Low 72", note: "DESK: hours until a ticket is due" }, { key: "urgent", value: "urgent, outage, down, cannot log in", note: "DESK: words that make a ticket High" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. GmailApp (search and draft replies), HtmlService and LockService.",
  },
  architecture: {
    stages: [
      { id: "import", label: "New threads become tickets", kind: "data", highlight: "h1", input: "label:support", output: "Ticket rows", methods: ["GmailApp.search()"], text: "Once per thread ID.", errors: "" },
      { id: "classify", label: "Category and priority", kind: "process", highlight: "h2", input: "Subject and body", output: "Category, priority", methods: ["Array.find()"], text: "Rules sheet, urgent words.", errors: "" },
      { id: "assign", label: "Least busy agent", kind: "process", highlight: "h3", input: "Category, open tickets", output: "Agent", methods: ["Array.reduce()"], text: "Ties to the earlier row.", errors: "Check: no agent" },
      { id: "desk", label: "Agent desk", kind: "ui", highlight: "h4", input: "Open tickets", output: "Sidebar queue", methods: ["HtmlService", "google.script.run"], text: "High first, overdue in red.", errors: "" },
      { id: "resolve", label: "Resolve under a lock", kind: "output", highlight: "h5", input: "Resolution", output: "Resolved row, reply draft", methods: ["LockService.getScriptLock()", "GmailThread.createDraftReply()"], text: "Checked on the server.", errors: "already Resolved" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "One ticket per thread", file: "Code.gs", start: "    GmailApp.search(DESK.query).forEach(thread => {", end: "      thread.createDraftReply(\"Hello,\\n\\nThank you for contacting support.",
      explain: "Threads already in Tickets are skipped by thread ID, automatic senders are ignored, and each new thread becomes one row with its category, priority, agent and due time. The new row is also added to rows so the next assignment sees the new load. An acknowledgement is prepared as a draft reply on the thread.",
      why: "Imports run often; the thread ID makes them repeatable, and drafts let a person check every message.",
      input: "8 support threads, 4 known", output: LOG_I,
      methods: ["GmailApp.search()", "GmailThread.getId()", "GmailThread.createDraftReply()"], concepts: ["idempotency", "drafts only"],
      risks: "Without the known check every import duplicates old tickets (Investigation 2).",
      modify: "Search 30 days (Experiment 4)." },
    { id: "h2", title: "Rules and urgent words", file: "Code.gs", start: "function classify_(text, rules) {", end: "  return { category: category, priority: urgent ? \"High\" : category === \"General\" ? \"Low\" : \"Normal\" };",
      explain: "The first rule whose keyword appears in the subject or body sets the category, so rule order in the sheet is priority. Any urgent word makes the ticket High; General questions are Low; the rest Normal.",
      why: "Rules in a sheet can be tuned by the support lead without touching code.",
      input: "URGENT: checkout is down … error", output: "Technical, High",
      methods: ["Array.find()", "Array.some()"], concepts: ["rules as data", "first match wins"],
      risks: "Keywords that are too short (\"in\") match everything.",
      modify: "Add a Shipping rule (Experiment 1)." },
    { id: "h3", title: "The least busy agent", file: "Code.gs", start: "function assign_(category, agents, tickets) {", end: "  return able.reduce((best, a) => load(a.name) < load(best.name) ? a : best).name;",
      explain: "Only agents who cover the category are considered. Each one's load is the number of Open or In progress tickets; reduce keeps the smallest and, because of the strict <, the earlier agent on a tie.",
      why: "Fair, explainable assignment beats round-robin when tickets take different amounts of time.",
      input: "Technical: Omar 1, Lena 1", output: "Omar Haddad (earlier row)",
      methods: ["Array.filter()", "Array.reduce()"], concepts: ["load balancing", "tie-breaking"],
      risks: "Counting resolved tickets punishes the agents who close the most (Exercise 4).",
      modify: "Let Maya cover Account too (Experiment 3)." },
    { id: "h4", title: "The queue for the desk", file: "Code.gs", start: "function getQueue(agent) {", end: "    .sort((a, b) => order[a[TC.priority]] - order[b[TC.priority]] || a[TC.due] - b[TC.due])",
      explain: "The sidebar asks the server for open tickets, optionally one agent's. They are sorted High, Normal, Low and then by due time, and dates are turned into text before they cross to the browser.",
      why: "An agent should never have to scan for the outage.",
      input: "3 open tickets", output: "T-1004 (High, overdue) first",
      methods: ["Array.sort()", "Utilities.formatDate()"], concepts: ["two-key sort", "server data for the browser"],
      risks: "Sorting by due only buries new urgent tickets (Investigation 3).",
      modify: "Show each agent's load (Exercise 3)." },
    { id: "h5", title: "Resolve on the server, under a lock", file: "Code.gs", start: "function resolveTicket(id, resolution) {", end: "    return id + \" is resolved. A reply draft is ready in Gmail; nothing was sent.\";",
      explain: "The resolution is checked first. Inside withTicket_ (which holds the script lock and finds the row) the status is checked again, the row is updated in one setValues, and a reply draft is prepared on the customer's thread.",
      why: "Two agents may click Resolve on the same ticket; the browser can be stale or edited. The server decides.",
      input: "T-1004 with a 52-character resolution", output: RESOLVED,
      methods: ["LockService.getScriptLock()", "GmailApp.getThreadById()", "GmailThread.createDraftReply()"], concepts: ["server-side validation", "concurrency"],
      risks: "Checking only in the browser lets a closed ticket be resolved twice.",
      modify: "Reopen a ticket (Exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the desk data", action: "Open Tickets, Rules, Agents and the Gmail tab.", control: "Data tab", data: "Four tickets, nine support threads.", expected: "Who covers Billing?", explain: "Maya Chen.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [C("Agents", "C2", "Billing")] } },
    { title: "Categorize and prioritize", action: "Write classify_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Ben's ticket is Technical and High.", explain: "Rules from the sheet.", checkpoint: { label: "Tickets get a category and priority", cases: [{ dataset: "sample", run: "importTickets", expect: [C("Tickets", "F7", "Technical"), C("Tickets", "G7", "High"), C("Tickets", "G9", "Low"), { type: "log", equals: LOG_I }] }] } },
    { title: "Assign agents", action: "Write assign_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Maya, Omar, Omar, Lena.", explain: "Least busy first.", checkpoint: { label: "Each ticket has the right agent", cases: [{ dataset: "sample", run: "importTickets", expect: [{ type: "sheetValues", sheet: "Tickets", values: T_AFTER }, ACK] }] } },
    { title: "Resolve from the desk", action: "Write resolveTicket(). Click Check Step, then Run Application and resolve T-1004 in the simulated sidebar.", control: "Check Step", code: "@solution", expected: RESOLVED, explain: "Checked on the server.", checkpoint: { label: "Tickets are resolved safely", cases: [{ dataset: "sample", run: "resolveTicket", args: ["T-1004", FIX_TEXT], client: true, expect: [{ type: "return", value: RESOLVED }, C("Tickets", "I5", "Resolved"), { type: "draft", to: "Nora Diaz <nora@diaz.example>", includes: FIX_TEXT }] }, { dataset: "sample", run: "resolveTicket", args: ["T-1003", FIX_TEXT], client: true, expect: [{ type: "throws", message: "T-1003 is already Resolved." }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A shipping rule", start: "sample", predict: { question: "A rule ship → Shipping is added, but no agent covers Shipping. What happens to Luis's question?", choices: ["Shipping, no agent, a Check note", "General, Lena", "It is not imported"], answer: "Shipping, no agent, a Check note" }, change: "Append ship | Shipping to Rules.", ops: [{ op: "appendRow", sheet: "Rules", row: ["ship", "Shipping"] }], run: "importTickets", expected: "T-1008 Shipping, unassigned.", expect: [C("Tickets", "F9", "Shipping"), C("Tickets", "M9", "Check: no agent for Shipping")], explain: "New rules need an owner too." },
    { id: "e2", title: "A tighter SLA", start: "sample", predict: { question: "High tickets are due in 2 hours. When is Ben's ticket due (Toronto time)?", choices: ["09:45", "11:45", "13:45"], answer: "09:45" }, change: "Set slaHours.High to 2.", patches: [{ file: "Code.gs", find: "  slaHours: { High: 4, Normal: 24, Low: 72 },", replace: "  slaHours: { High: 2, Normal: 24, Low: 72 }," }], run: "importTickets", expected: "T-1006 due 16 March 09:45.", expect: [C("Tickets", "J7", D("2026-03-16T13:45:00.000Z"))], explain: "07:45 + 2 hours." },
    { id: "e3", title: "Maya helps with accounts", start: "sample", predict: { question: "Maya also covers Account. Who gets Keiko's password ticket?", choices: ["Maya Chen", "Omar Haddad"], answer: "Maya Chen" }, change: "Set Agents C2 to Billing, Account.", ops: [{ op: "setCell", sheet: "Agents", a1: "C2", value: "Billing, Account" }], run: "importTickets", expected: "T-1007 goes to Maya: both have 2 open tickets and she is listed first.", expect: [C("Tickets", "H8", "Maya Chen")], explain: "Ties go to the earlier row." },
    { id: "e4", title: "Search a month", start: "sample", predict: { question: "The query uses newer_than:30d. How many tickets are imported?", choices: ["5", "4", "6"], answer: "5" }, change: "Change the query to 30 days.", patches: [{ file: "Code.gs", find: "  query: \"label:support newer_than:7d\",", replace: "  query: \"label:support newer_than:30d\"," }], run: "importTickets", expected: "Raj's February question becomes a ticket too.", expect: [{ type: "log", includes: "Imported 5 ticket(s)" }], explain: "The window decides what counts as new." },
    { id: "e5", title: "A resolved ticket", start: "sample", predict: { question: "T-1002 is marked Resolved. What does the SLA check report?", choices: ["2 open, 1 overdue", "3 open, 2 overdue", "2 open, 2 overdue"], answer: "2 open, 2 overdue" }, change: "Set Tickets I3 to Resolved.", ops: [{ op: "setCell", sheet: "Tickets", a1: "I3", value: "Resolved" }], run: "checkSla", expected: "SLA check: 2 open ticket(s), 2 overdue.", expect: [{ type: "log", equals: "SLA check: 2 open ticket(s), 2 overdue." }], explain: "Only open tickets have an SLA; T-1002 was not overdue." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the import", objective: "Explain one run.", instructions: "Run Import new tickets, read Tickets and the Gmail tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the new rows.", "Look at T-1006's Agent.", "Who sent the ignored message?"], verify: { answers: [{ q: "How many tickets were imported?", accept: ["4", "four"] }, { q: "Who got the urgent checkout ticket?", accept: ["Omar", "Omar Haddad"] }, { q: "Why was one email ignored?", accept: ["noreply", "automatic", "out of office", "auto-reply", "automatic reply"] }] }, solution: { text: "4; Omar Haddad; it came from a noreply address (an automatic out-of-office reply)." }, explanation: "Each rule leaves a visible trace." },
    { id: "x2", kind: "modify", title: "ASAP is urgent", objective: "Tune the priority rule.", instructions: "Customers write asap when it matters. Add asap to the urgent words.", starter: { dataset: "sample", code: "solution" }, expected: "Ivy's \"Please call me asap\" is High.", hints: ["DESK.urgent.", "Lower case: the text is lower-cased.", "Only one word to add."], verify: { cases: [{ dataset: "sample", ops: [ASAP], run: "importTickets", expect: [C("Tickets", "E7", "Please call me asap"), C("Tickets", "G7", "High")] }] }, solution: { patches: [{ file: "Code.gs", find: "  urgent: [\"urgent\", \"outage\", \"down\", \"cannot log in\"],", replace: "  urgent: [\"urgent\", \"outage\", \"down\", \"cannot log in\", \"asap\"]," }] }, explanation: "Configuration, not new code." },
    { id: "x3", kind: "build", title: "Who is busy?", objective: "See the load.", instructions: "Add agentLoad(): it logs each agent's open tickets in Agents order. After an import it logs: " + LOAD, starter: { dataset: "sample", code: "solution" }, expected: LOAD, hints: ["readAgents_(ss).", "ticketRows_().map(x => x.r).", "DESK.open.indexOf(status) >= 0."], verify: { cases: [{ dataset: "sample", runs: ["importTickets", "agentLoad"], expect: [{ type: "log", equals: LOAD }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Menu: notes open tickets that are past their due time. */", replace: LOAD_FN + "\n\n/** Menu: notes open tickets that are past their due time. */" }] }, explanation: "The same load the assignment uses, made visible." },
    { id: "x4", kind: "test", title: "Closed work does not count", objective: "Protect fair assignment.", instructions: "Add a test: resolved tickets do not count towards an agent's load. Verify runs your tests on the real code and on a version that counts every ticket.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["Give Omar two Resolved tickets and Lena one Open.", "Expect Omar.", "ticket(\"Omar\", \"Resolved\")."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "r[TC.agent] === name && DESK.open.indexOf(r[TC.status]) >= 0).length;", replace: "r[TC.agent] === name).length;" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch counting closed tickets" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a tie goes to the earlier agent\"", replace: "    test_(\"resolved tickets do not count\", () => {\n      assertEqual_(assign_(\"Technical\", agents, [ticket(\"Omar\", \"Resolved\"), ticket(\"Omar\", \"Resolved\"), ticket(\"Lena\", \"Open\")]), \"Omar\");\n    }),\n    test_(\"a tie goes to the earlier agent\"" }] }, explanation: "Fairness rules deserve tests." },
    { id: "x5", kind: "extend", title: "Reopen a ticket", objective: "Handle a customer who writes back.", instructions: "Add reopenTicket(id): under withTicket_, only a Resolved ticket can be reopened; Status becomes Open, Resolved and Resolution are cleared and the Note says Reopened. Return \"<id> is open again.\"", starter: { dataset: "sample", code: "solution" }, expected: "T-1003 is open again; T-1002 is refused.", hints: ["Copy startTicket().", "sh.getRange(row, TC.resolved + 1, 1, 3).", "Throw for any other status."], verify: { cases: [{ dataset: "sample", run: "reopenTicket", args: ["T-1003"], client: true, expect: [{ type: "return", value: "T-1003 is open again." }, C("Tickets", "I4", "Open"), C("Tickets", "L4", ""), C("Tickets", "M4", "Reopened")] }, { dataset: "sample", run: "reopenTicket", args: ["T-1002"], client: true, expect: [{ type: "throws", message: "T-1002 is Open, not Resolved." }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Runs fn on one ticket under the script lock", replace: REOPEN_FN + "\n\n/** Runs fn on one ticket under the script lock" }] }, explanation: "Every transition goes through the same locked helper." },
  ],
  investigations: [
    { id: "d1", title: "Billing tickets have no owner", scenario: "Since Friday every billing email becomes a ticket with no agent and a Check note.", start: "invalid", expected: "T-1005 assigned to Maya Chen", actual: "T-1005 Check: no agent for Billing", symptoms: ["Other categories are assigned", "Maya is still in Agents", "Someone edited Agents on Friday"], objective: "Find the cause.", hints: ["Read Agents.", "How is Categories compared?", "Spell it out."], cause: { question: "What is the cause?", options: ["Maya's category is spelled Biling, so nobody covers Billing", "Maya has too many tickets", "The invoice rule is missing", "Gmail is not connected"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Agents", a1: "C2", value: "Billing" }] }, verify: { cases: [{ useCurrentState: true, run: "importTickets", expect: [C("Tickets", "H6", "Maya Chen")] }] }, explanation: "Exact matching makes typos visible as Check notes instead of wrong owners.", prevention: "Use data validation on Agents Categories." },
    { id: "d2", title: "Old tickets keep coming back", scenario: "Every import adds T-1001 to T-1004 again with new numbers, and the customers get more acknowledgement drafts.", start: "sample", patches: [{ file: "Code.gs", find: "      if (known[thread.getId()]) return;\n", replace: "" }], expected: LOG_I2 + " (second run)", actual: "Imported 8 ticket(s) on every run", symptoms: ["Duplicates have the same Thread ID", "The emails are not new", "Draft count grows each run"], objective: "Find why known threads are imported again.", hints: ["Run Import twice.", "What is known for?", "Which line skips a thread?"], cause: { question: "What is the cause?", options: ["The check on known thread IDs was removed, so every thread found is imported again", "Gmail returns duplicates", "The search window is too long", "The lock failed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["importTickets", "importTickets"], expect: [{ type: "log", equals: LOG_I2 }, { type: "rowCount", sheet: "Tickets", rows: 9 }, { type: "draftCount", count: 4 }] }] }, explanation: "The thread ID is the key; check it before every append.", prevention: "Test two imports in a row." },
    { id: "d3", title: "The outage is not at the top", scenario: "Lena says the EU outage was below an old refund in the desk, so she saw it late.", start: "sample", patches: [{ file: "Code.gs", find: "    .sort((a, b) => order[a[TC.priority]] - order[b[TC.priority]] || a[TC.due] - b[TC.due])", replace: "    .sort((a, b) => a[TC.due] - b[TC.due])" }], expected: "T-1004 first", actual: "T-1001 first", symptoms: ["The order follows due time only", "High tickets are mixed in", "The data is right"], objective: "Find why priority is ignored.", hints: ["Open the desk.", "Read getQueue()'s sort.", "Which key comes first?"], cause: { question: "What is the cause?", options: ["The queue is sorted by due time only, so priority is ignored", "T-1004 is not High", "The sidebar sorts again", "The lock reordered rows"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "getQueue", args: [""], client: true, expect: [{ type: "return", value: QUEUE }] }] }, explanation: "Sort by what matters most first.", prevention: "Test the queue order with mixed priorities." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is each ticket keyed by its Gmail thread ID?", options: ["So importing again never creates the same ticket twice", "Gmail requires it", "To sort tickets", "To find attachments"], answer: 0, explain: "Idempotent import.", misconception: "Subjects repeat.", codeRef: "h1", concept: "Keys" },
    { id: "q2", category: "concept", type: "mc", q: "Why does resolveTicket() check the status again on the server?", options: ["The sidebar can be stale or edited; the server decides", "Sidebars cannot read sheets", "To save quota", "Gmail needs it"], answer: 0, explain: "Never trust the browser.", misconception: "Two agents can click at once.", codeRef: "h5", concept: "Security" },
    { id: "q3", category: "method", type: "mc", q: "Which call prepares a reply on the customer's thread without sending it?", options: ["thread.createDraftReply(body)", "thread.reply(body)", "GmailApp.sendEmail(…)", "thread.forward(body)"], answer: 0, explain: "A draft reply.", misconception: "reply() sends at once.", codeRef: "h1", concept: "Gmail" },
    { id: "q4", category: "method", type: "mc", q: "How does the sidebar call resolveTicket on the server?", options: ["google.script.run.withSuccessHandler(…).resolveTicket(id, text)", "fetch(\"/resolveTicket\")", "SpreadsheetApp.run(\"resolveTicket\")", "HtmlService.call(\"resolveTicket\")"], answer: 0, explain: "google.script.run.", misconception: "There is no URL to fetch.", codeRef: "h4", concept: "HtmlService" },
    { id: "q5", category: "prediction", type: "predict", q: "importTickets runs on the sample. How many acknowledgement drafts are prepared?", answer: "4", accept: ["4", "four"], explain: "One per new ticket.", misconception: "Not 5: the auto-reply is ignored.", codeRef: "h1", concept: "Drafts" },
    { id: "q6", category: "prediction", type: "predict", q: "Who gets Ben's urgent Technical ticket, Omar (1 open) or Lena (1 open)?", answer: "Omar", accept: ["Omar", "Omar Haddad"], explain: "A tie goes to the earlier row.", misconception: "Not random.", codeRef: "h3", concept: "Tie-breaking" },
    { id: "q7", category: "debugging", type: "mc", q: "Every import duplicates old tickets. What is the likely cause?", options: ["Known thread IDs are not skipped", "The query is wrong", "Agents are missing", "The SLA is too short"], answer: 0, explain: "Check the key.", misconception: "Gmail does not duplicate.", codeRef: "h1", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are categories and agents kept in sheets instead of code?", options: ["The support lead can change them without editing the script", "Sheets are faster", "Gmail reads them", "To save quota"], answer: 0, explain: "Rules as data.", misconception: "Code is not the only configuration.", codeRef: "h2", concept: "Configuration" },
    { id: "q9", category: "modification", type: "complete", q: "Complete so Normal tickets are due in 8 hours: slaHours: { High: 4, Normal: __, Low: 72 }", answer: "8", accept: ["8"], explain: "One setting.", misconception: "dueDate_ reads it.", codeRef: "h2", concept: "Configuration" },
    { id: "q10", category: "transfer", type: "short", q: "Describe another queue in your work that could use rules, least-busy assignment and a due time.", answer: "For example IT equipment requests: a form or email per request, a category rule, the technician with the fewest open jobs, and a due date by priority.", rubric: ["Keyed import", "Rules as data", "Fair assignment", "Due times and checks"], explain: "The same desk pattern.", misconception: "Queues need owners.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "support ticket desk", focus: "how the import, rules, assignment, SLA and sidebar fit together",
    planVars: { REQUESTS: "customer support emails" },
    planTask: "I want a Google Apps Script help desk for {{REQUESTS}}: one ticket per Gmail thread, keyword rules for category, urgent words for priority, least-busy assignment, SLA due times, a sidebar for agents and reply drafts only.",
    modifyVars: { FEATURES: "Reopen a ticket; agent load; business-hours SLAs" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the thread-ID key, rules in sheets, server-side checks under the lock and drafts only.",
    modifyTitle: "Grow the support desk", modifyWhen: "When the team uses the desk every day.",
    symptom: "Old tickets are imported again",
    constraints: "Keyed by thread ID; rules and agents in sheets; least busy agent; SLA hours; server checks under LockService; drafts only; nothing sent or labelled",
  }),
  tests: [
    { id: "t1", name: "New threads become tickets", kind: "local", dataset: "sample", run: "importTickets", expect: [{ type: "sheetValues", sheet: "Tickets", values: T_AFTER }, { type: "log", equals: LOG_I }], explain: "Four tickets, one ignored." },
    { id: "t2", name: "Acknowledgements are drafts", kind: "local", dataset: "sample", run: "importTickets", expect: [ACK, { type: "draftCount", count: 4 }, { type: "noSend" }], explain: "Never sent." },
    { id: "t3", name: "A second import adds nothing", kind: "local", dataset: "sample", runs: ["importTickets", "importTickets"], expect: [{ type: "log", equals: LOG_I2 }, { type: "rowCount", sheet: "Tickets", rows: 9 }, { type: "draftCount", count: 4 }], explain: "Keyed by thread." },
    { id: "t4", name: "SLA check", kind: "local", dataset: "sample", run: "checkSla", expect: [{ type: "log", equals: LOG_SLA }, C("Tickets", "M2", "Overdue by 47 h"), C("Tickets", "M5", "Overdue by 1 h"), C("Tickets", "M3", "")], explain: "Two overdue." },
    { id: "t5", name: "The desk and its queue", kind: "local", dataset: "sample", run: "getQueue", args: [""], client: true, expect: [{ type: "return", value: QUEUE }], explain: "High first, then due." },
    { id: "t6", name: "Resolve and refuse", kind: "local", dataset: "sample", run: "resolveTicket", args: ["T-1004", FIX_TEXT], client: true, expect: [{ type: "return", value: RESOLVED }, C("Tickets", "I5", "Resolved"), C("Tickets", "L5", FIX_TEXT), { type: "draft", to: "Nora Diaz <nora@diaz.example>", includes: FIX_TEXT }, { type: "noSend" }], explain: "A reply draft." },
    { id: "t7", name: "Larger and invalid data", kind: "local", dataset: "larger", run: "importTickets", expect: [{ type: "log", equals: LOG_IL }, { type: "cell", sheet: "Tickets", a1: "M8", value: "Check: no agent for Legal" }], explain: "Gaps are reported." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without Gmail." },
    { id: "t9", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupSupport", "onOpen"], expect: [{ type: "menu", name: "Support", items: MENU }, C("Rules", "A2", "invoice"), { type: "sheetExists", sheet: "Agents" }], explain: "Ready for a test email." },
    { id: "t10", name: "The real desk", kind: "manual", manual: "In a test spreadsheet run setupSupport. In Gmail create a label support and put a test email with the word invoice under it. Import new tickets: one Billing ticket assigned to you and an acknowledgement draft on the thread; import again: nothing new. Open the desk, click Start, then Resolve with a sentence: a reply draft appears; Sent stays empty.", explain: "Checked with real Gmail and a real sidebar." },
  ],
  extension: {
    title: "Business-hours SLAs",
    brief: "Count only working hours (Monday to Friday, 9:00–17:00) when computing due times and overdue hours.",
    requirements: ["A ticket received Friday 16:00 with 4 hours is due Monday 12:00.", "Holidays come from a Holidays sheet.", "Existing due times are not changed."],
    acceptance: ["Unit tests for Friday evening and weekend tickets.", "The SLA check reports working hours.", "All existing tests pass."],
    hints: ["Step through the hours one by one.", "Keep dueDate_() as the only place.", "Use day keys for holidays."],
  },
  reflection: ["Which requests reach your team by email today?", "What makes a request urgent?", "How do you decide who takes a ticket?", "Which replies must a person always read?", "What would you report each week?"],
  reliability: {
    runTwice: "importTickets skips known thread IDs; checkSla only rewrites changed notes; startTicket and resolveTicket refuse tickets in the wrong status.",
    missingData: "No matching rule means General; nobody covering a category gives a Check note; automatic senders are ignored; empty rows are skipped.",
    serviceFails: "A Gmail error stops the import; tickets added so far stay and are skipped next time. Sidebar errors are shown to the agent and nothing changes. Nothing is retried automatically.",
    permissions: "The current spreadsheet, Gmail (https://mail.google.com/, needed for draft replies; the script never sends) and the sidebar (https://www.googleapis.com/auth/script.container.ui).",
    resources: "Appends and updates Tickets and creates Gmail draft replies. It never sends, labels, archives or deletes email.",
    recovery: "Fix Rules or Agents and change the row by hand, or delete a wrong ticket row (its thread is imported again next time). Delete unwanted drafts in Gmail.",
  },
  install: webInstall({
    files: ["Code.gs", "Desk.html", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupSupport(): it creates the Tickets, Rules and Agents sheets with you as the only agent. In Gmail, create a label called support and apply it to a test email.",
    run: "importTickets, then reload the spreadsheet and choose Support → Open the desk (or run showDesk).",
    verify: "Your test email becomes a ticket with an acknowledgement draft; the desk lists it; Resolve prepares a reply draft; Sent stays empty.",
    troubleshoot: [{ problem: "Imported 0 ticket(s)", fix: "Check that the test email has the support label and arrived in the last 7 days." }, { problem: "Exception: No HTML file named Desk was found", fix: "Create the file with + → HTML and name it Desk (without .html)." }],
    reset: "Delete the drafts, the support label if it was only for practice, and the Tickets, Rules and Agents sheets.",
    extraPermissions: ["Gmail (https://mail.google.com/): read support threads and create draft replies. The script never sends."],
  }),
  recording: {
    hook: "In this lesson we'll build a help desk in Google Sheets: support emails become tickets, the right agent gets each one, and a sidebar shows what is urgent.",
    objectives: ["One ticket per thread", "Rules and priority", "Least busy agent", "A locked desk"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "A shared inbox.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The data", show: "Agents.", click: "Run tab → Agents", type: "", highlight: "h3", explain: "Who covers what.", expected: "The sheet.", action: { tab: "run", sheet: "Agents" } },
      { title: "Import", show: "Run tab.", click: "Function menu → Import new tickets → Run", type: "", highlight: "h1", explain: "Four tickets.", expected: "Tickets.", action: { tab: "run", run: "importTickets", sheet: "Tickets" } },
      { title: "Rules", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "First match wins.", expected: "classify_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Assignment", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Least busy.", expected: "assign_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "The desk", show: "Run tab.", click: "Function menu → Open the desk → Run", type: "", highlight: "h4", explain: "High first.", expected: "The sidebar.", action: { tab: "run", run: "showDesk", sheet: "Tickets" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Old tickets keep coming back", type: "", highlight: "h1", explain: "The thread key.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the support desk", type: "", highlight: "", explain: "Reopen and load.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Every request has an owner, a due time and a reply waiting for a person.",
    optional: "Show the larger dataset: a contract question nobody covers and a bounce message.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Desk.html, Setup.gs and Tests.gs and paste the manifest.", "Run setupSupport and label a test email support.", "Import, then open the desk."],
  },
  publication: {
    title: "Google Apps Script Help Desk — Gmail Tickets, Keyword Rules, Fair Assignment, SLAs and an Agent Sidebar",
    alt: "Build a Support Ticket System in Google Sheets With Apps Script",
    thumbnail: "A sidebar queue with a red overdue ticket next to a Tickets sheet; text \"Every email, one ticket\".",
    chapters: ["The shared inbox", "One ticket per thread", "Rules and priority", "Least busy agent", "SLA due times", "The agent desk", "Resolve on the server", "Debug duplicate tickets", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailThread.createDraftReply", url: "https://developers.google.com/apps-script/reference/gmail/gmail-thread#createDraftReply(String)" },
    { label: "HTML Service: communicate with server functions", url: "https://developers.google.com/apps-script/guides/html/communication" },
    { label: "Custom sidebars", url: "https://developers.google.com/apps-script/guides/dialogs#custom_sidebars" },
    { label: "LockService", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
  ],
  glossary: [
    ["Ticket", "One support request with an owner, a status and a due time."],
    ["SLA", "Service-level agreement: how soon a request must be answered."],
    ["Triage", "Sorting requests by category and urgency."],
    ["Least busy assignment", "Giving new work to the qualified person with the fewest open items."],
    ["Acknowledgement", "A first reply that tells the customer their request was received."],
    ["Thread ID", "Gmail's stable identifier for a conversation."],
  ],
};
