// Project 33 — Gmail Email Analytics Dashboard. Authored lesson content.
// Source code lives in collections/04-gmail-communication/project-033-gmail-email-analytics-dashboard/.
import fs from "node:fs";
import { gmailInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/04-gmail-communication/project-033-gmail-email-analytics-dashboard/solution/Code.gs", import.meta.url), "utf8");
const S_SEND = "  // Step 3: count threads per sender domain, most first.\n  return [[\"Domain\", \"Threads\"]];";
const S_SUM = "  // Step 4: return the metric rows for the dashboard.\n  return [[\"Metric\", \"Value\"]];";
const STAGE2 = stubFunctions(SRC, { senderCounts: S_SEND, summarize: S_SUM });
const STAGE3 = stubFunctions(SRC, { summarize: S_SUM });

const N = "northwind.example";
const TH = [
  { id: "thread-login", labels: ["Support"], messages: [
    { from: "Ben Okafor <ben@lakeside.example>", to: "support@northwind.example", subject: "Login problem", date: "2026-03-09T14:00:00Z", body: "I cannot sign in since this morning." },
    { from: "Maya Chen <maya@northwind.example>", to: "ben@lakeside.example", subject: "Re: Login problem", date: "2026-03-09T16:30:00Z", body: "Please try the reset link." }] },
  { id: "thread-invoice", labels: ["Support"], messages: [
    { from: "Ana Silva <ana.silva@example.com>", to: "support@northwind.example", subject: "Invoice question", date: "2026-03-10T13:30:00Z", body: "Line 3 looks doubled.", attachments: [{ name: "invoice-0310.pdf", mimeType: "application/pdf", text: "INVOICE" }] },
    { from: "Omar Haddad <omar@northwind.example>", to: "ana.silva@example.com", subject: "Re: Invoice question", date: "2026-03-11T13:30:00Z", body: "You are right; a corrected invoice is attached." }] },
  { id: "thread-export", labels: ["Support"], messages: [
    { from: "Farah Haddad <farah@cedar.example>", to: "support@northwind.example", subject: "Cannot export report", date: "2026-03-12T19:00:00Z", body: "Export button does nothing.", unread: true }] },
  { id: "thread-dark", labels: ["Support", "Ideas"], messages: [
    { from: "george.li@lilogistics.example", to: "support@northwind.example", subject: "Feature request: dark mode", date: "2026-03-12T15:00:00Z", body: "Please add dark mode." },
    { from: "Maya Chen <maya@northwind.example>", to: "george.li@lilogistics.example", subject: "Re: Feature request: dark mode", date: "2026-03-12T18:00:00Z", body: "Thanks, noted." },
    { from: "george.li@lilogistics.example", to: "maya@northwind.example", subject: "Re: Feature request: dark mode", date: "2026-03-12T18:20:00Z", body: "Thank you!" }] },
  { id: "thread-reset", labels: ["Support"], messages: [
    { from: "Ben Okafor <ben@lakeside.example>", to: "support@northwind.example", subject: "Password reset", date: "2026-03-13T12:00:00Z", body: "The reset link expired." },
    { from: "Maya Chen <maya@northwind.example>", to: "ben@lakeside.example", subject: "Re: Password reset", date: "2026-03-13T12:30:00Z", body: "New link sent." }] },
  { id: "thread-damaged", labels: ["Support"], messages: [
    { from: "Emma Wong <emma@harborfoods.example>", to: "support@northwind.example", subject: "Order damaged", date: "2026-03-14T15:00:00Z", body: "The box arrived crushed.", unread: true, attachments: [{ name: "box.jpg", mimeType: "image/jpeg", text: "JPEG" }] }] },
  { id: "thread-login2", labels: ["Support"], messages: [
    { from: "Ben Okafor <ben@lakeside.example>", to: "support@northwind.example", subject: "Login problem again", date: "2026-03-15T20:00:00Z", body: "Same problem again.", unread: true }] },
  { id: "thread-old", labels: ["Support"], messages: [
    { from: "lena@harbor.example", to: "support@northwind.example", subject: "Old question", date: "2026-02-01T15:00:00Z", body: "Do you ship to Canada?" },
    { from: "Omar Haddad <omar@northwind.example>", to: "lena@harbor.example", subject: "Re: Old question", date: "2026-02-02T15:00:00Z", body: "Yes." }] },
  { id: "thread-news", labels: [], messages: [
    { from: "Deals <news@shop.example>", to: "learner@example.com", subject: "Weekly deals", date: "2026-03-15T11:00:00Z", body: "Sale!", unread: true }] },
];
const MORE = [
  { id: "thread-announce", labels: ["Support"], messages: [
    { from: "Maya Chen <maya@northwind.example>", to: "customers@northwind.example", subject: "Maintenance on Saturday", date: "2026-03-04T15:00:00Z", body: "Short downtime." }] },
  { id: "thread-shipping", labels: ["Support"], messages: [
    { from: "Lena Berg <LENA@HARBOR.EXAMPLE>", to: "support@northwind.example", subject: "Shipping delay", date: "2026-03-03T14:00:00Z", body: "Where is my order?" },
    { from: "Omar Haddad <omar@northwind.example>", to: "lena@harbor.example", subject: "Re: Shipping delay", date: "2026-03-03T22:00:00Z", body: "It ships tomorrow." }] },
  { id: "thread-refund", labels: ["Support"], messages: [
    { from: "Ana Silva <ana.silva@example.com>", to: "support@northwind.example", subject: "Refund status", date: "2026-03-05T16:00:00Z", body: "Any news on my refund?" }] },
  { id: "thread-api", labels: ["Support"], messages: [
    { from: "ops@cedar.example", to: "support@northwind.example", subject: "API limits", date: "2026-03-06T15:00:00Z", body: "We hit the limit." },
    { from: "Maya Chen <maya@northwind.example>", to: "ops@cedar.example", subject: "Re: API limits", date: "2026-03-09T15:00:00Z", body: "Raised for you." }] },
];
const SET = [["Setting", "Value"], ["Query", "label:support newer_than:30d"], ["Team Domain", N], ["Max Threads", 100]];
const ds = (label, sheets, threads = TH) => ({ label, sheets, gmail: { threads } });
const D = (iso) => ({ __date: iso });
const DH = ["Thread ID", "Subject", "From", "Domain", "Received", "Weekday", "Messages", "Unread", "Attachments", "First Reply (h)", "Status"];
const DATA = [DH,
  ["thread-login", "Login problem", "ben@lakeside.example", "lakeside.example", D("2026-03-09T14:00:00Z"), "Monday", 2, "No", 0, 2.5, "Answered"],
  ["thread-invoice", "Invoice question", "ana.silva@example.com", "example.com", D("2026-03-10T13:30:00Z"), "Tuesday", 2, "No", 1, 24, "Answered"],
  ["thread-dark", "Feature request: dark mode", "george.li@lilogistics.example", "lilogistics.example", D("2026-03-12T15:00:00Z"), "Thursday", 3, "No", 0, 3, "Answered"],
  ["thread-export", "Cannot export report", "farah@cedar.example", "cedar.example", D("2026-03-12T19:00:00Z"), "Thursday", 1, "Yes", 0, "", "Waiting"],
  ["thread-reset", "Password reset", "ben@lakeside.example", "lakeside.example", D("2026-03-13T12:00:00Z"), "Friday", 2, "No", 0, 0.5, "Answered"],
  ["thread-damaged", "Order damaged", "emma@harborfoods.example", "harborfoods.example", D("2026-03-14T15:00:00Z"), "Saturday", 1, "Yes", 1, "", "Waiting"],
  ["thread-login2", "Login problem again", "ben@lakeside.example", "lakeside.example", D("2026-03-15T20:00:00Z"), "Sunday", 1, "Yes", 0, "", "Waiting"]];
const METRICS = [["Metric", "Value"], ["Threads", 7], ["Messages", 12], ["Unread threads", 3], ["Threads with attachments", 2], ["Answered", 4], ["Waiting for a reply", 3], ["Average first reply (hours)", 7.5], ["Busiest weekday", "Thursday (2)"], ["Top sender domain", "lakeside.example (3)"]];
const SENDERS = [["Domain", "Threads"], ["lakeside.example", 3], ["cedar.example", 1], ["example.com", 1], ["harborfoods.example", 1], ["lilogistics.example", 1]];
const LOG = "Analyzed 7 threads (12 messages) for \"label:support newer_than:30d\". Gmail was not changed.";
const MENU = ["Refresh dashboard→analyzeMailbox"];
const set = (a1, value) => ({ op: "setCell", sheet: "Analytics Settings", a1, value });
const HOURS_FN = `/** Writes threads per hour of day (0–23) in the spreadsheet's time zone to a Hours sheet. */
function hourCounts() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const data = table_(ss, ANALYTICS_CONFIG.dataSheet).slice(1);
  const tz = ss.getSpreadsheetTimeZone();
  const counts = [];
  for (let h = 0; h < 24; h++) counts.push([h, 0]);
  data.forEach(r => { const h = Number(Utilities.formatDate(r[4], tz, "H")); counts[h][1]++; });
  write_(ss, "Hours", [["Hour", "Threads"]].concat(counts));
  return counts.filter(c => c[1] > 0).length;
}`;
const TRACE_TH = JSON.stringify(TH.map(t => [t.id, t.labels.join(","), t.messages.map(m => [m.from, m.date])]));

export default {
  number: 33,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "A read-only dashboard for a shared support mailbox: a Gmail search chosen in a settings sheet selects the threads, and the script records only metadata (who wrote, when, how many messages, attachments and whether the team has replied) to report volume, first reply times, the busiest weekday and the senders who write most. It never reads message text and never changes the mailbox.",
  problem: "The support lead is asked every Monday how many customers wrote last month, how fast the team answered and who is still waiting. The answer takes an hour of scrolling, and it is a guess. Exporting the mailbox to a tool would copy private message text out of Gmail.",
  audience: "Support leads, office managers and anyone responsible for a shared or busy inbox.",
  value: "A refreshable dashboard of the numbers that matter, built from metadata only, so it can be shared without exposing what customers wrote.",
  preview: "With the sample data the search label:support newer_than:30d finds 7 customer threads with 12 messages (an old February thread and a newsletter are left out). Four are answered with an average first reply of 7.5 hours, three are waiting, two include attachments, Thursday is the busiest day and lakeside.example wrote most. The log ends with Gmail was not changed.",
  prerequisites: ["Projects 01–10 (grouping and dashboards).", "Project 31 (GmailApp basics)."],
  services: ["GmailApp", "SpreadsheetApp", "Utilities"],
  learningObjectives: [
    "Select threads with GmailApp.search() and a query kept in a sheet.",
    "Read message metadata (sender, date, attachments) without reading message text.",
    "Measure first reply time from the order of messages in a thread.",
    "Group threads by sender domain and weekday.",
    "Build a dashboard that is safe to refresh and never changes the mailbox.",
    "Explain the privacy difference between metadata and content.",
  ],
  concepts: {
    js: [
      { name: "Array.prototype.find()", text: "The first message from a customer, and the first later reply from the team." },
      { name: "Date arithmetic", text: "reply - received gives milliseconds; divide by 3,600,000 for hours." },
      { name: "Array.prototype.reduce()", text: "Adds message and attachment counts." },
      { name: "Objects as counters", text: "counts[domain]++ and days[weekday]++." },
      { name: "Sorting with tie-breakers", text: "Most threads first, then alphabetical." },
    ],
    services: [
      { name: "GmailApp.search()", text: "Returns the threads that match a Gmail search, newest first, in pages of up to 500." },
      { name: "GmailThread", text: "getMessages(), getFirstMessageSubject(), isUnread(), getId()." },
      { name: "GmailMessage", text: "getFrom(), getDate() and getAttachments(); getPlainBody() is never called." },
    ],
    classes: [
      { name: "GmailThread", text: "A conversation: the messages Gmail groups by subject." },
      { name: "Thread row", text: "The eleven metadata values written to Thread Data." },
    ],
    methods: [
      { name: "GmailApp.search(query, start, max)", returns: "GmailThread[]", params: "String, Integer, Integer", text: "Threads matching a Gmail search; start and max page through results.", context: "Any (needs Gmail authorization)", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer)" },
      { name: "GmailThread.getMessages()", returns: "GmailMessage[]", params: "", text: "The messages of a thread, oldest first.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-thread#getMessages()" },
      { name: "GmailMessage.getFrom()", returns: "String", params: "", text: "The sender, often Name <address>.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-message#getFrom()" },
      { name: "GmailMessage.getDate()", returns: "Date", params: "", text: "When the message was sent.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-message#getDate()" },
      { name: "GmailMessage.getAttachments()", returns: "GmailAttachment[]", params: "", text: "The message's attachments (counted only).", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-message#getAttachments()" },
    ],
    mistakes: [
      "Treating the first message of every thread as a customer request, including announcements the team sent.",
      "Counting a customer's thank-you as the team's reply.",
      "Comparing sender addresses with Name <address> still around them.",
      "Calling getPlainBody() when only counts are needed, copying private text into a sheet.",
      "Forgetting that search() stops at max, so a busy month is silently cut off.",
    ],
    limitations: [
      "First reply time is calendar hours, not business hours.",
      "A reply sent from outside Gmail threads (for example a new thread) is not matched.",
      "GmailApp needs the full Gmail scope even for reading; the Gmail advanced service can use a read-only scope.",
      "At most 500 threads per search call; larger mailboxes need paging.",
    ],
  },
  requirements: [
    "Analytics Settings holds Query (a Gmail search), Team Domain and Max Threads (default 100, at most 500).",
    "For each matching thread record ID, subject, first customer sender and domain, received time and weekday, message count, unread, attachment count, first reply hours and Answered/Waiting.",
    "Threads started by the team are left out.",
    "Email Metrics: threads, messages, unread, with attachments, answered, waiting, average first reply, busiest weekday and top sender domain.",
    "Senders: threads per domain, most first.",
    "Never read message text and never change the mailbox.",
  ],
  entry: "analyzeMailbox",
  functions: [
    { name: "analyzeMailbox", label: "Refresh dashboard (read-only)", file: "Code.gs" },
    { name: "onOpen", label: "Add the Email Analytics menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupAnalytics", label: "Create Analytics Settings if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Search, metadata rows, metrics and senders" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for addresses, grouping, metrics and settings" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Analytics Settings for your own inbox" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the two scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Analytics Settings",
  outputSheet: "Email Metrics",
  datasets: {
    sample: ds("Sample (9 threads: 7 support threads this month, an old one and a newsletter)", { "Analytics Settings": SET }),
    larger: ds("Larger (13 threads: an announcement by the team, capitals in an address, a 3-day reply)", { "Analytics Settings": SET }, TH.concat(MORE)),
    invalid: ds("Invalid settings (Query is empty)", { "Analytics Settings": SET.map(r => r[0] === "Query" ? ["Query", ""] : r) }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Email Metrics", dataset: "sample", run: "analyzeMailbox", table: METRICS, expect: [{ type: "sheetValues", sheet: "Email Metrics", values: METRICS }] },
    { label: "Thread Data", dataset: "sample", run: "analyzeMailbox", table: DATA, expect: [{ type: "sheetValues", sheet: "Thread Data", values: DATA }] },
    { label: "Senders", dataset: "sample", run: "analyzeMailbox", table: SENDERS, expect: [{ type: "sheetValues", sheet: "Senders", values: SENDERS }] },
    { label: "Execution log", dataset: "sample", run: "analyzeMailbox", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Analytics Settings (Query, Team Domain, Max Threads)", "Thread Data, Email Metrics and Senders (rebuilt on every refresh)"],
    values: [{ key: "Query", value: "label:support newer_than:30d", note: "any Gmail search; the same words work in Gmail's search box" }, { key: "Team Domain", value: "northwind.example", note: "messages from this domain count as replies" }, { key: "Max Threads", value: "100", note: "at most 500 per search" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. GmailApp, SpreadsheetApp and Utilities are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "query", label: "Settings and search", kind: "data", highlight: "h1", input: "Analytics Settings", output: "Matching threads", methods: ["GmailApp.search()"], text: "The query is data.", errors: "Analytics Settings: Query is empty …" },
      { id: "row", label: "Metadata per thread", kind: "process", highlight: "h2", input: "Thread", output: "Thread Data row", methods: ["getMessages()", "getFrom()", "getDate()"], text: "Never the text.", errors: "" },
      { id: "reply", label: "First reply", kind: "validate", highlight: "h3", input: "Messages in order", output: "Hours or Waiting", methods: ["find()"], text: "The team's first later message.", errors: "" },
      { id: "group", label: "Group", kind: "process", highlight: "h4", input: "Rows", output: "Senders and weekdays", methods: ["sort()"], text: "Counts with tie-breakers.", errors: "" },
      { id: "dash", label: "Dashboard", kind: "output", highlight: "h5", input: "Rows", output: "Email Metrics", methods: ["setValues()"], text: "Rebuilt on every refresh.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "The search is a setting", file: "Code.gs", start: "  const threads = GmailApp.search(settings.query, 0, settings.maxThreads);", end: "  rows.sort((a, b) => a[4] - b[4]);",
      explain: "GmailApp.search() takes the same words people type in Gmail's search box, plus a start position and a maximum. Each thread becomes a row; threads that return an empty row (started by the team) are dropped, and the rest are sorted oldest first.",
      why: "Changing the period or label is a sheet edit, and the query can be tried in Gmail first.",
      input: "label:support newer_than:30d", output: "7 rows (the February thread and the newsletter are not found)",
      methods: ["GmailApp.search()", "Array.prototype.filter()"], concepts: ["queries as data", "paging"],
      risks: "If exactly Max Threads come back there may be more; the log says stopped at Max Threads.",
      modify: "Read further pages with start = 500, 1000 … until fewer come back." },
    { id: "h2", title: "Metadata, never message text", file: "Code.gs", start: "function threadRow(thread, teamDomain, tz) {", end: "    Utilities.formatDate(received, tz, \"EEEE\"), msgs.length, thread.isUnread() ? \"Yes\" : \"No\", attachments, hours, reply ? \"Answered\" : \"Waiting\"];",
      explain: "The row is built from getFrom(), getDate(), message and attachment counts and isUnread(). The first message from outside the team domain is the request; if there is none, the team started the thread and an empty array leaves it out. getPlainBody() is never called.",
      why: "The dashboard can be shared with people who should see volumes and times but not what customers wrote.",
      input: "thread-invoice (2 messages, 1 attachment)", output: "[\"thread-invoice\", \"Invoice question\", \"ana.silva@example.com\", \"example.com\", 2026-03-10 09:30, \"Tuesday\", 2, \"No\", 1, 24, \"Answered\"]",
      methods: ["GmailThread.getMessages()", "GmailMessage.getFrom()", "GmailMessage.getAttachments()"], concepts: ["metadata", "privacy by design"],
      risks: "Counting the team's own announcements as requests inflates volumes (larger dataset).",
      modify: "Add a Labels column from thread.getLabels()." },
    { id: "h3", title: "The first reply", file: "Code.gs", start: "  const reply = msgs.find(m => domainOf(m.getFrom()) === teamDomain && m.getDate() > received);", end: "  const hours = reply ? Math.round((reply.getDate() - received) / 360000) / 10 : \"\";",
      explain: "The reply is the first message from the team domain that is later than the request. Subtracting two dates gives milliseconds; dividing by 360,000, rounding and dividing by 10 gives hours with one decimal. No reply leaves the cell empty and the status Waiting.",
      why: "First reply time is what customers feel; the customer's own follow-ups must not count.",
      input: "Request 13:30 UTC on 10 March, reply 13:30 UTC on 11 March", output: "24",
      methods: ["Array.prototype.find()", "Math.round()"], concepts: ["date arithmetic", "ordering"],
      risks: "Matching any later message would count George's thank-you as a reply (investigation 2).",
      modify: "Count only business hours." },
    { id: "h4", title: "Grouping with tie-breakers", file: "Code.gs", start: "function senderCounts(rows) {", end: "  const list = Object.keys(counts).map(d => [d, counts[d]]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));",
      explain: "An object counts threads per domain. The list is sorted by count, highest first; when two counts are equal the || falls through to alphabetical order, so the result is the same on every refresh.",
      why: "A dashboard whose order changes on every refresh looks broken even when the numbers are right.",
      input: "lakeside 3, cedar 1, example.com 1 …", output: "lakeside.example 3, then the 1s alphabetically",
      methods: ["Array.prototype.sort()", "Object.keys()"], concepts: ["grouping", "stable output"],
      risks: "Without a tie-breaker, equal counts come out in whatever order they were found.",
      modify: "Show only the top five domains and an Other row." },
    { id: "h5", title: "Metrics from rows", file: "Code.gs", start: "function summarize(rows) {", end: "    [\"Top sender domain\", top ? top[0] + \" (\" + top[1] + \")\" : \"\"]];",
      explain: "Every metric is computed from the Thread Data rows: counts with filter(), sums with reduce(), the average first reply over answered threads only, the weekday with the most threads, and the first row of senderCounts().",
      why: "Deriving every number from the same rows means the dashboard and the detail sheet always agree.",
      input: "7 rows", output: "Threads 7 · Messages 12 · Answered 4 · Average 7.5 · Thursday (2) · lakeside.example (3)",
      methods: ["Array.prototype.reduce()", "Array.prototype.filter()"], concepts: ["aggregation", "consistency"],
      risks: "Averaging over all threads with empty replies as 0 makes the team look faster than it is (investigation 3).",
      modify: "Add the longest wait among Waiting threads." },
  ],
  buildSteps: [
    { title: "Look at the mailbox", action: "Open the Gmail tab on the Run tab and Analytics Settings in the Data tab.", control: "Run tab → Gmail", data: "9 threads, a query, a team domain.", expected: "Which thread will the search leave out because of its date?", explain: "Old question, from 1 February.", checkpoint: { label: "Settings and mailbox are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Analytics Settings", rows: 4 }, { type: "js", expr: "state.gmail.threads.length === 9", expected: "9 threads" }] } },
    { title: "One row per thread", action: "Write threadRow(): the first customer message, the first team reply, and the metadata. Click Check Step.", control: "Check Step", code: STAGE2, expected: "Thread Data with 7 rows; nothing changed in Gmail.", explain: "Metadata only.", checkpoint: { label: "Thread Data is written", cases: [{ dataset: "sample", run: "analyzeMailbox", expect: [{ type: "sheetValues", sheet: "Thread Data", values: DATA }, { type: "gmailUnchanged" }] }] } },
    { title: "Count senders", action: "Write senderCounts(): threads per domain, most first, ties alphabetical. Click Check Step.", control: "Check Step", code: STAGE3, expected: "lakeside.example first with 3.", explain: "Stable order.", checkpoint: { label: "Senders is written", cases: [{ dataset: "sample", run: "analyzeMailbox", expect: [{ type: "sheetValues", sheet: "Senders", values: SENDERS }] }] } },
    { title: "Build the metrics", action: "Write summarize(). Click Check Step.", control: "Check Step", code: "@solution", expected: "Average first reply 7.5 hours; Thursday is busiest.", explain: "Every number from the same rows.", checkpoint: { label: "Email Metrics is written", cases: [{ dataset: "sample", run: "analyzeMailbox", expect: [{ type: "sheetValues", sheet: "Email Metrics", values: METRICS }, { type: "log", equals: LOG }] }] } },
    { title: "Safe to refresh", action: "Click Check Step: it refreshes twice, checks the mailbox is unchanged and tries a small Max Threads.", control: "Check Step", code: "@solution", expected: "Same numbers twice; Max Threads 3 stops early and says so.", explain: "A dashboard you can press any time.", checkpoint: { label: "Refreshing is safe", cases: [{ dataset: "sample", runs: ["analyzeMailbox", "analyzeMailbox"], expect: [{ type: "sheetValues", sheet: "Email Metrics", values: METRICS }, { type: "gmailUnchanged" }] }, { dataset: "sample", ops: [set("B4", 3)], run: "analyzeMailbox", expect: [{ type: "log", includes: "stopped at Max Threads" }, { type: "rowCount", sheet: "Thread Data", rows: 4 }] }] } },
  ],
  trace: `function trace(sheets) {
  const threads = ${TRACE_TH};
  const team = "northwind.example";
  const dom = f => { const m = /<([^>]+)>/.exec(f); return (m ? m[1] : f).toLowerCase().split("@").pop(); };
  const cutoff = Date.parse("2026-02-14T13:00:00Z");
  const steps = [];
  let answered = 0;
  threads.forEach(t => {
    const [id, labels, msgs] = t;
    if (labels.toLowerCase().split(",").indexOf("support") < 0) { steps.push({ label: id, detail: "no Support label → not found by the search", state: answered + " answered" }); return; }
    if (Date.parse(msgs[msgs.length - 1][1]) < cutoff) { steps.push({ label: id, detail: "older than 30 days → not found", state: answered + " answered" }); return; }
    const first = msgs.find(m => dom(m[0]) !== team);
    const reply = msgs.find(m => dom(m[0]) === team && Date.parse(m[1]) > Date.parse(first[1]));
    if (reply) answered++;
    steps.push({ label: id, detail: dom(first[0]) + " · " + msgs.length + " message(s) · " + (reply ? "reply after " + Math.round((Date.parse(reply[1]) - Date.parse(first[1])) / 360000) / 10 + " h" : "waiting"), state: answered + " answered" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Only unread threads", start: "sample", predict: { question: "Change the Query to label:support is:unread. How many threads?", choices: ["3", "7", "4"], answer: "3" }, change: "Set Analytics Settings!B2.", ops: [set("B2", "label:support is:unread")], run: "analyzeMailbox", expected: "3 threads, all Waiting.", expect: [{ type: "cell", sheet: "Email Metrics", a1: "B2", value: 3 }], explain: "The query is a setting; Gmail does the filtering." },
    { id: "e2", title: "A longer period", start: "sample", predict: { question: "Change newer_than:30d to newer_than:60d. How many threads now?", choices: ["7", "8", "9"], answer: "8" }, change: "Set the Query.", ops: [set("B2", "label:support newer_than:60d")], run: "analyzeMailbox", expected: "The February thread is included.", expect: [{ type: "cell", sheet: "Email Metrics", a1: "B2", value: 8 }, { type: "cell", sheet: "Senders", a1: "A3", value: "cedar.example" }], explain: "Old question from harbor.example joins the list." },
    { id: "e3", title: "A faster reply", start: "sample", predict: { question: "Someone replied to Farah after one hour. What is the average first reply?", choices: ["6.2", "7.5", "5"], answer: "6.2" }, change: "Add a reply to thread-export.", ops: [{ op: "addMessage", thread: "thread-export", from: "Maya Chen <maya@northwind.example>", to: "farah@cedar.example", subject: "Re: Cannot export report", date: "2026-03-12T20:00:00Z", body: "Fixed now." }], run: "analyzeMailbox", expected: "5 answered; (2.5 + 24 + 3 + 1 + 0.5) / 5 = 6.2.", expect: [{ type: "cell", sheet: "Email Metrics", a1: "B8", value: 6.2 }, { type: "cell", sheet: "Email Metrics", a1: "B6", value: 5 }], explain: "Every metric moves together because all come from the rows." },
    { id: "e4", title: "Another team domain", start: "sample", predict: { question: "Set Team Domain to lakeside.example. How many threads are counted?", choices: ["6", "7", "4"], answer: "6" }, change: "Set Analytics Settings!B3.", ops: [set("B3", "lakeside.example")], run: "analyzeMailbox", expected: "Ben's last thread looks as if the team started it; his other two now start at Maya's reply.", expect: [{ type: "cell", sheet: "Email Metrics", a1: "B2", value: 6 }], explain: "The team domain defines who the customer is; one wrong setting changes every number." },
    { id: "e5", title: "A thread from a colleague", start: "sample", predict: { question: "Add a Support thread started by maya@northwind.example. Is it counted?", choices: ["No", "Yes, as Waiting", "Yes, as Answered"], answer: "No" }, change: "Add a thread.", ops: [{ op: "addThread", id: "thread-note", labels: ["Support"], messages: [{ from: "maya@northwind.example", to: "support@northwind.example", subject: "Note for the team", date: "2026-03-15T14:00:00Z", body: "Remember the release." }] }], run: "analyzeMailbox", expected: "Still 7 threads; the log still says 7.", expect: [{ type: "log", equals: LOG }, { type: "js", expr: "state.gmail.threads.length === 10", expected: "the new thread exists in Gmail" }], explain: "threadRow() returns an empty row when no customer wrote." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the dashboard", objective: "Connect the numbers to the threads.", instructions: "Use the trace, Thread Data and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Refresh dashboard.", "Which thread has three messages?", "Which method gives the sender?"], verify: { answers: [{ q: "How many threads are waiting for a reply?", accept: ["3", "three"] }, { q: "Why does the dark mode thread have 3 messages but only one reply time?", accept: ["the third message is from the customer", "george thanked them", "the last message is the customer's thank-you", "only the first team message counts", "it is a thank-you from the customer"] }, { q: "Which GmailMessage method gives the sender?", accept: ["getFrom", "getFrom()", "GmailMessage.getFrom()"] }] }, solution: { text: "3; the third message is George's thank-you, and only the first later team message counts as the reply; getFrom()." }, explanation: "Order and sender decide what a reply is." },
    { id: "x2", kind: "modify", title: "Short weekday names", objective: "Change a display format.", instructions: "Write weekdays as Mon, Tue, … instead of Monday, Tuesday, ….", starter: { dataset: "sample", code: "solution" }, expected: "Busiest weekday is Thu (2).", hints: ["Look for \"EEEE\".", "EEE is the short form.", "The metric uses the same column."], verify: { cases: [{ dataset: "sample", run: "analyzeMailbox", expect: [{ type: "cell", sheet: "Email Metrics", a1: "B9", value: "Thu (2)" }] }] }, solution: { patches: [{ file: "Code.gs", find: "Utilities.formatDate(received, tz, \"EEEE\")", replace: "Utilities.formatDate(received, tz, \"EEE\")" }] }, explanation: "Patterns follow Java's SimpleDateFormat letters." },
    { id: "x3", kind: "build", title: "The longest wait", objective: "Add a metric.", instructions: "Add Longest wait (hours): for Waiting threads, the hours from Received to now (new Date()), rounded to one decimal; empty when nothing waits.", starter: { dataset: "sample", code: "solution" }, expected: "Longest wait (hours) is 90 (Farah, since Thursday 15:00).", hints: ["Filter Waiting rows.", "new Date() - r[4] is milliseconds.", "Add the row after Waiting for a reply."], verify: { cases: [{ dataset: "sample", run: "analyzeMailbox", expect: [{ type: "cell", sheet: "Email Metrics", a1: "A8", value: "Longest wait (hours)" }, { type: "cell", sheet: "Email Metrics", a1: "B8", value: 90 }] }] }, solution: { patches: [{ file: "Code.gs", find: "    [\"Waiting for a reply\", rows.length - answered.length],", replace: "    [\"Waiting for a reply\", rows.length - answered.length],\n    [\"Longest wait (hours)\", rows.filter(r => r[10] === \"Waiting\").reduce((m, r) => Math.max(m, Math.round((new Date() - r[4]) / 360000) / 10), 0) || \"\"]," }] }, explanation: "The oldest waiting customer is often the most important number on the dashboard." },
    { id: "x4", kind: "test", title: "Test the thank-you case", objective: "Protect the reply rule with a test.", instructions: "Add a test for summarize(): with rows where only Waiting rows have no hours, Answered is counted from Status, not from the hours cell. Verify runs your tests on the real code and on a version that counts rows with any hours value.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Use the rows in runAllTests.", "summarize(rows)[5] is the Answered row.", "Expect [\"Answered\", 2]."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  const answered = rows.filter(r => r[10] === \"Answered\");", replace: "  const answered = rows.filter(r => r[9] !== undefined);" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the wrong rule" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"the average first reply uses answered threads only\"", replace: "    test_(\"answered threads are counted from Status\", () => {\n      assertEqual_(summarize(rows)[5], [\"Answered\", 2]);\n    }),\n    test_(\"the average first reply uses answered threads only\"" }] }, explanation: "Status is the single place that says whether the team replied." },
    { id: "x5", kind: "extend", title: "Threads by hour", objective: "Add a second breakdown.", instructions: "Add hourCounts(): read Thread Data and write Hours (Hour, Threads) for hours 0–23 in the spreadsheet's time zone.", starter: { dataset: "sample", code: "solution" }, expected: "After a refresh, hour 10 has 1 thread and hour 11 has 2.", hints: ["Utilities.formatDate(date, tz, \"H\") gives the hour.", "Start with 24 rows of zeros.", "Write 25 rows including the header."], verify: { cases: [{ dataset: "sample", runs: ["analyzeMailbox", "hourCounts"], expect: [{ type: "rowCount", sheet: "Hours", rows: 25 }, { type: "cell", sheet: "Hours", a1: "B12", value: 1 }, { type: "cell", sheet: "Hours", a1: "B13", value: 2 }] }] }, solution: { patches: [{ file: "Code.gs", append: HOURS_FN }] }, explanation: "Hours show when to staff the inbox." },
  ],
  investigations: [
    { id: "d1", title: "The dashboard will not refresh", scenario: "After someone tidied Analytics Settings, Refresh dashboard stops at once.", start: "invalid", expected: "The dashboard for 7 threads.", actual: "Error: Analytics Settings: Query is empty. Use a Gmail search such as label:support newer_than:30d.", symptoms: ["Nothing is written", "The error names the setting", "The mailbox is fine"], objective: "Find the missing setting.", hints: ["Read the error.", "Look at Analytics Settings!B2.", "Try the query in Gmail first."], cause: { question: "What is the cause?", options: ["The Query cell is empty, and searching everything is never the intent", "Gmail is empty", "The team domain is wrong", "Max Threads is 0"], answer: 0 }, fix: { ops: [set("B2", "label:support newer_than:30d")] }, verify: { cases: [{ useCurrentState: true, run: "analyzeMailbox", expect: [{ type: "log", equals: LOG }] }] }, explanation: "An empty query would silently analyze the whole mailbox.", prevention: "Protect the settings range." },
    { id: "d2", title: "Replies that are not replies", scenario: "After a change to threadRow(), the dark mode thread shows a first reply of 3.3 hours, but the team answered after 3.", start: "sample", patches: [{ file: "Code.gs", find: "  const reply = msgs.find(m => domainOf(m.getFrom()) === teamDomain && m.getDate() > received);", replace: "  const reply = msgs.slice().reverse().find(m => m.getDate() > received);" }], expected: "First Reply 3 for the dark mode thread.", actual: "Ran without an error, but thread-dark shows 3.3 hours and the average first reply is 7.6.", symptoms: ["Only threads with a customer follow-up", "Numbers a little too high", "No error"], objective: "Find which message is taken as the reply.", hints: ["Look at the messages of thread-dark in the Gmail tab.", "Who wrote the last message?", "Read the line that finds reply."], cause: { question: "What is the cause?", options: ["The reply is now the last later message from anyone, which is George's thank-you", "The time zone", "Rounding", "The search"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "analyzeMailbox", expect: [{ type: "sheetValues", sheet: "Thread Data", range: "J1:J8", values: [["First Reply (h)"], [2.5], [24], [3], [""], [0.5], [""], [""]] }] }] }, explanation: "A reply is the team's first later message; both conditions matter.", prevention: "Keep a thread with a customer follow-up in the test data." },
    { id: "d3", title: "The team looks too fast", scenario: "After a change to summarize(), the average first reply dropped to 4.3 hours although nothing changed in Gmail.", start: "sample", patches: [{ file: "Code.gs", find: "  const avg = answered.length ? Math.round(answered.reduce((s, r) => s + r[9], 0) / answered.length * 10) / 10 : \"\";", replace: "  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + Number(r[9]), 0) / rows.length * 10) / 10 : \"\";" }], expected: "Average first reply 7.5.", actual: "Ran without an error, but Average first reply (hours) is 4.3.", symptoms: ["Only the average is wrong", "Answered and Waiting are right", "Lower than the replies listed"], objective: "Find what the average divides by.", hints: ["Add the four reply hours yourself.", "How many rows are averaged?", "What does Number(\"\") give?"], cause: { question: "What is the cause?", options: ["Waiting threads are averaged as 0 hours, because the average uses all rows instead of answered ones", "A reply is missing", "Dates are wrong", "Gmail changed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "analyzeMailbox", expect: [{ type: "cell", sheet: "Email Metrics", a1: "B8", value: 7.5 }] }] }, explanation: "Waiting is not a reply time of zero; it is no reply time at all.", prevention: "Keep the average-uses-answered-only unit test." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the dashboard read only metadata and never getPlainBody()?", options: ["The numbers need only senders and times, and leaving out text keeps customers' words out of the sheet", "Bodies cannot be read", "It is faster", "Gmail forbids it"], answer: 0, explain: "Collect only what is needed.", misconception: "The script could read bodies; privacy is a choice in the code.", codeRef: "h2", concept: "Data minimization" },
    { id: "q2", category: "concept", type: "mc", q: "Why are threads started by the team left out?", options: ["They are not customer requests, so they would distort volume and reply times", "They have no subject", "They are read", "Gmail hides them"], answer: 0, explain: "Measure what customers experience.", misconception: "Every thread is not a request.", codeRef: "h2", concept: "Definitions" },
    { id: "q3", category: "method", type: "mc", q: "What do the second and third arguments of GmailApp.search(query, 0, 100) mean?", options: ["Start at the first result and return at most 100 threads", "Page 0 of 100 pages", "Messages, not threads", "Days back"], answer: 0, explain: "start and max page through results.", misconception: "One call returns at most 500 threads.", codeRef: "h1", concept: "Paging" },
    { id: "q4", category: "method", type: "mc", q: "In what order does getMessages() return the messages of a thread?", options: ["Oldest first", "Newest first", "Random", "Unread first"], answer: 0, explain: "So find() returns the earliest match.", misconception: "search() returns threads newest first; messages inside are oldest first.", codeRef: "h3", concept: "Ordering" },
    { id: "q5", category: "prediction", type: "predict", q: "A request arrives at 08:00 and the team replies at 10:15 the same day. What is First Reply (h)?", answer: "2.3", accept: ["2.3"], explain: "2.25 hours rounded to one decimal is 2.3.", misconception: "Rounding is to one decimal.", codeRef: "h3", concept: "Date arithmetic" },
    { id: "q6", category: "prediction", type: "predict", q: "How many threads does the sample search find?", answer: "7", accept: ["7", "seven"], explain: "The newsletter has no label and the February thread is too old.", misconception: "The mailbox has 9 threads.", codeRef: "h1", concept: "Search" },
    { id: "q7", category: "debugging", type: "error", q: "Max Threads is 100 and the log says stopped at Max Threads. What does that mean?", options: ["There may be more matching threads than were analyzed", "Gmail has exactly 100 threads", "The script failed", "Nothing"], answer: 0, explain: "The search may have been cut off.", misconception: "Results are not an error, but they may be incomplete.", codeRef: "h1", concept: "Completeness" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is every metric computed from the Thread Data rows?", options: ["So the dashboard and the detail sheet always agree", "Gmail is slow", "To save memory", "Sheets require it"], answer: 0, explain: "One set of facts.", misconception: "Counting again from Gmail could disagree if mail arrived in between.", codeRef: "h5", concept: "Consistency" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the query so only threads with attachments from the last 7 days are analyzed: label:support ____ newer_than:7d", answer: "has:attachment", accept: ["has:attachment"], explain: "A Gmail search operator.", misconception: "Filtering in code would read more threads than needed.", codeRef: "h1", concept: "Gmail search" },
    { id: "q10", category: "transfer", type: "short", q: "Which other metadata-only dashboard would help your team?", answer: "Calendar meeting hours per person, Drive files per owner, form responses per day, ticket counts per category, sales inquiries per region.", rubric: ["Names the data source", "Names a metadata field", "Says what is deliberately not collected"], explain: "Metadata answers many questions without content.", misconception: "Content is rarely needed for volume questions.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "email analytics dashboard", focus: "how a thread becomes a metadata row, how the first reply is found and how the metrics are derived",
    planVars: { MAILBOX: "our shared sales inbox, labelled Leads" },
    planTask: "I want a Google Apps Script that analyzes {{MAILBOX}} with a Gmail search from a sheet and builds a dashboard of volumes and reply times from metadata only, without reading message text or changing the mailbox.",
    modifyVars: { FEATURES: "Business-hours reply times; a Labels column; paging beyond 500 threads" },
    modifyTask: "Add these features: {{FEATURES}}. Keep it read-only and keep message text out of the sheet.",
    modifyTitle: "Grow the analytics", modifyWhen: "When the dashboard becomes part of a weekly review.",
    symptom: "The average first reply time is lower than every individual reply time listed",
    constraints: "Read-only; metadata only (never getPlainBody or getBody); query and team domain from the settings sheet; every metric derived from Thread Data rows; stable sort order",
  }),
  tests: [
    { id: "t1", name: "Thread Data has one metadata row per customer thread", kind: "local", dataset: "sample", run: "analyzeMailbox", expect: [{ type: "sheetValues", sheet: "Thread Data", values: DATA }], explain: "Search, rows and order." },
    { id: "t2", name: "Metrics and senders are correct", kind: "local", dataset: "sample", run: "analyzeMailbox", expect: [{ type: "sheetValues", sheet: "Email Metrics", values: METRICS }, { type: "sheetValues", sheet: "Senders", values: SENDERS }, { type: "log", equals: LOG }], explain: "The dashboard." },
    { id: "t3", name: "The mailbox is never changed", kind: "local", dataset: "sample", runs: ["analyzeMailbox", "analyzeMailbox"], expect: [{ type: "gmailUnchanged" }, { type: "noSend" }], explain: "Read-only." },
    { id: "t4", name: "An empty query stops the run", kind: "local", dataset: "invalid", run: "analyzeMailbox", expect: [{ type: "throws", message: "Analytics Settings: Query is empty." }], explain: "Fail fast." },
    { id: "t5", name: "Max Threads limits the search and says so", kind: "local", dataset: "sample", ops: [set("B4", 3)], run: "analyzeMailbox", expect: [{ type: "rowCount", sheet: "Thread Data", rows: 4 }, { type: "log", includes: "stopped at Max Threads" }], explain: "Visible limits." },
    { id: "t6", name: "Larger data: team announcements and capitals", kind: "local", dataset: "larger", run: "analyzeMailbox", expect: [{ type: "cell", sheet: "Email Metrics", a1: "B2", value: 10 }, { type: "js", expr: "!vals('Thread Data').some(r => r[0] === 'thread-announce')", expected: "announcement left out" }, { type: "js", expr: "vals('Thread Data').some(r => r[0] === 'thread-shipping' && r[2] === 'lena@harbor.example' && r[9] === 8)", expected: "capitals cleaned, 8 h reply" }, { type: "js", expr: "vals('Thread Data').some(r => r[0] === 'thread-api' && r[9] === 72)", expected: "72 h reply" }], explain: "Real mailboxes are messy." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupAnalytics", "setupAnalytics", "onOpen"], expect: [{ type: "menu", name: "Email Analytics", items: MENU }, { type: "rowCount", sheet: "Analytics Settings", rows: 4 }, { type: "cell", sheet: "Analytics Settings", a1: "B3", value: "example.com" }], explain: "Idempotent setup." },
    { id: "t9", name: "Real Gmail: numbers match a search in Gmail", kind: "manual", manual: "Install the script, run setupAnalytics, set the Query to a search you use, run analyzeMailbox, then type the same query into Gmail's search box and compare the thread count with Email Metrics. Check that no labels or read states changed.", explain: "Only real Gmail can confirm the search." },
  ],
  extension: {
    title: "A weekly trend",
    brief: "Keep a Trend sheet with one row per week (threads, answered, average first reply), added by a weekly trigger, so the team sees whether it is getting faster.",
    requirements: ["A setup function creates one time-driven trigger.", "A row is added only once per week.", "The query for each run covers the previous Monday–Sunday.", "Read-only as before."],
    acceptance: ["Running twice in a week adds one row.", "The week's numbers match a manual refresh with the same dates.", "All existing tests pass."],
    hints: ["after:YYYY/MM/DD before:YYYY/MM/DD.", "Check the last row's week first.", "ScriptApp.newTrigger(…).timeBased().onWeekDay(…)."],
  },
  reflection: ["Which three numbers would you want every Monday?", "Who may see this dashboard, and why is metadata enough for them?", "What would you count as a reply in your team?", "Which search query describes your team's work?", "What might the numbers miss?"],
  reliability: {
    runTwice: "Every refresh rebuilds the three sheets from a new search; running twice gives the same result if no mail arrived and never changes Gmail.",
    missingData: "A missing settings sheet, Query or Team Domain stops the run with a message; threads without customer messages are left out.",
    serviceFails: "If Gmail fails mid-search the run stops before writing, so the old dashboard stays.",
    permissions: "The current spreadsheet and Gmail (https://mail.google.com/), the only scope GmailApp offers. The script only reads.",
    resources: "Writes Thread Data, Email Metrics and Senders. Never labels, marks, moves, deletes or sends.",
    recovery: "Nothing in Gmail changes; delete the three sheets to start again.",
  },
  install: gmailInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupAnalytics() once: it creates Analytics Settings with the query in:inbox newer_than:30d and your own domain as Team Domain. Change the Query to the label your team uses.",
    run: "analyzeMailbox (or reload the spreadsheet and use Email Analytics → Refresh dashboard)",
    verify: "Email Metrics shows a thread count that matches the same search typed into Gmail.",
    troubleshoot: [
      { problem: "Every thread is Waiting", fix: "Team Domain does not match the address your team replies from. Use the part after @ of that address." },
      { problem: "The log says stopped at Max Threads", fix: "Narrow the Query (fewer days, a label) or raise Max Threads up to 500." },
    ],
    reset: "Delete the Thread Data, Email Metrics and Senders sheets. Gmail is never changed.",
  }),
  recording: {
    hook: "In this lesson we'll build a Gmail analytics dashboard in Google Apps Script that answers how many customers wrote and how fast we replied, using metadata only and without changing a single email.",
    objectives: ["Search Gmail from a setting", "Read metadata, not message text", "Measure first reply times", "Build a refreshable dashboard"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "An hour of scrolling every Monday.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The mailbox", show: "Gmail tab.", click: "Run tab → Gmail", type: "", highlight: "", explain: "Nine fictional threads.", expected: "The thread list.", action: { tab: "run", sheet: "@gmail" } },
      { title: "The search", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "A Gmail search from a sheet.", expected: "search() highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Metadata", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "Never the text.", expected: "threadRow highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h3", explain: "Ask: which threads are waiting?", expected: "One step per thread.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Refresh", show: "Run tab.", click: "Function menu → Refresh dashboard → Run", type: "", highlight: "h5", explain: "7 threads, 7.5 hours.", expected: "Email Metrics.", action: { tab: "run", run: "analyzeMailbox", sheet: "Email Metrics" } },
      { title: "The details", show: "Thread Data.", click: "Thread Data tab", type: "", highlight: "h3", explain: "One row per thread.", expected: "Thread Data.", action: { tab: "run", sheet: "Thread Data" } },
      { title: "Change the period", show: "Experiment 2.", click: "Experiments → A longer period", type: "", highlight: "h1", explain: "One setting.", expected: "8 threads.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Replies that are not replies", type: "", highlight: "h3", explain: "A thank-you is not a reply.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the analytics", type: "", highlight: "", explain: "Business hours and paging.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a read-only Gmail dashboard. Next, we'll track follow-ups so no customer waits too long.",
    optional: "Show the larger dataset: an announcement by the team that is left out.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupAnalytics and complete the authorization.", "Change the Query to a label you use.", "Run analyzeMailbox and show Email Metrics.", "Type the same query into Gmail and compare the count.", "Show that nothing in Gmail changed."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Gmail Analytics Dashboard in Google Sheets",
    alt: "Measure Email Volume and Reply Times with Apps Script (Read-Only)",
    thumbnail: "A dashboard with Threads 7, Answered 4, Avg reply 7.5 h, text \"How fast do we reply?\".",
    chapters: ["Why metadata only", "The search setting", "One row per thread", "Finding the first reply", "Counting senders", "Building the metrics", "Refreshing safely", "Debug a reply that isn't", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailApp.search()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer)" },
    { label: "GmailThread", url: "https://developers.google.com/apps-script/reference/gmail/gmail-thread" },
    { label: "GmailMessage", url: "https://developers.google.com/apps-script/reference/gmail/gmail-message" },
    { label: "Gmail search operators", url: "https://support.google.com/mail/answer/7190" },
  ],
  glossary: [
    ["Thread", "A conversation: messages Gmail groups together."],
    ["Metadata", "Facts about a message (sender, date, size) rather than its content."],
    ["First reply time", "Hours from a customer's request to the team's first answer."],
    ["Search operator", "A word like label: or newer_than: that narrows a Gmail search."],
    ["Domain", "The part of an address after @."],
    ["Dashboard", "A small summary of the numbers that matter."],
    ["Data minimization", "Collecting only the data a task needs."],
  ],
};
