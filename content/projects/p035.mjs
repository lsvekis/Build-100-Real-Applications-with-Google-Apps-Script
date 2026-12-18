// Project 35 — Customer Inquiry Management Application. Authored lesson content.
// Source code lives in collections/04-gmail-communication/project-035-customer-inquiry-management/.
import fs from "node:fs";
import { gmailInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/04-gmail-communication/project-035-customer-inquiry-management/solution/Code.gs", import.meta.url), "utf8");
const S_CLASSIFY = "  // Step 3: the first matching rule decides; an urgent word raises the priority.\n  return { category: \"Other\", priority: \"Normal\" };";
const S_ORDER = "  // Step 3: find an order number such as ORD-20417.\n  return \"\";";
const S_FIRST = "  // Step 3: the first sentence, shortened to max characters.\n  return String(text);";
const S_ADD = "  // Step 4: add the preview rows marked Yes to Inquiries, then mark them Added.";
const STAGE2 = stubFunctions(SRC, { classify: S_CLASSIFY, orderNumber: S_ORDER, firstSentence: S_FIRST, addSelectedInquiries: S_ADD });
const STAGE3 = stubFunctions(SRC, { addSelectedInquiries: S_ADD });

const ME = "learner@example.com";
const TH = [
  { id: "inq-0998", labels: ["Inquiries"], messages: [{ from: "Marta Kowalski <marta@kowalski.example>", to: ME, subject: "Exchange a jacket", date: "2026-03-10T15:30:00Z", body: "Can I exchange my jacket for a larger size?" }] },
  { id: "inq-1001", labels: ["Inquiries"], messages: [{ from: "Priya Nair <priya.nair@example.com>", to: ME, subject: "Where is my order ORD-20417?", date: "2026-03-13T14:20:00Z", body: "Hi, I ordered a tent on 2 March and it has not arrived. Can you check the delivery status?" }] },
  { id: "inq-1002", labels: ["Inquiries"], messages: [{ from: "Tom Becker <tom.becker@example.net>", to: ME, subject: "Refund for damaged stove", date: "2026-03-14T09:05:00Z", body: "The camping stove in order ord-20388 arrived damaged. I would like a refund please." }, { from: "Sam Rivera <" + ME + ">", to: "tom.becker@example.net", subject: "Re: Refund for damaged stove", date: "2026-03-14T11:00:00Z", body: "Sorry to hear that. Could you send a photo?" }, { from: "Tom Becker <tom.becker@example.net>", to: ME, subject: "Re: Refund for damaged stove", date: "2026-03-14T12:10:00Z", body: "Photo attached.", attachments: [{ name: "stove.jpg", mimeType: "image/jpeg", text: "(photo)" }] }] },
  { id: "inq-1003", labels: ["Inquiries"], messages: [{ from: "Keiko Sato <keiko@sato.example>", to: ME, subject: "Question about sizes", date: "2026-03-14T18:40:00Z", body: "Do the hiking boots run small? I usually wear a 39." }] },
  { id: "inq-1004", labels: ["Inquiries"], messages: [{ from: "accounts@brightpath.example", to: ME, subject: "Bulk order quote", date: "2026-03-15T13:00:00Z", body: "We would like a quote for 40 backpacks for a school trip in May." }] },
  { id: "inq-1005", labels: ["Inquiries"], messages: [{ from: "Luis Ortega <luis.ortega@example.org>", to: ME, subject: "Charged twice", date: "2026-03-15T22:10:00Z", body: "My card was charged twice for order ORD-20455. Please fix this urgently." }] },
  { id: "inq-1006", labels: ["Inquiries"], messages: [{ from: "promo@deals.example", to: ME, subject: "You have won a prize", date: "2026-03-16T07:00:00Z", body: "Click here to claim your prize." }] },
  { id: "news-1", labels: [], messages: [{ from: "news@shop.example", to: ME, subject: "Weekly deals", date: "2026-03-15T11:00:00Z", body: "Sale on tents. Refund policy inside." }] },
];
const H = ["Received", "Customer", "Email", "Subject", "Category", "Priority", "Order #", "Summary", "Status", "Owner", "Thread ID"];
const I = [H, ["2026-03-10", "Marta Kowalski", "marta@kowalski.example", "Exchange a jacket", "Returns & refunds", "Normal", "", "Can I exchange my jacket for a larger size?", "In progress", "Dana", "inq-0998"]];
const S = [["Setting", "Value"], ["Search", "label:Inquiries"], ["Urgent Words", "urgent, asap, immediately"], ["Max Threads", 50]];
const R = [["Keyword", "Category", "Priority"], ["refund", "Returns & refunds", "High"], ["exchange", "Returns & refunds", "Normal"], ["damaged", "Returns & refunds", "High"], ["charged", "Billing", "High"], ["invoice", "Billing", "Normal"], ["arrived", "Shipping", "Normal"], ["delivery", "Shipping", "Normal"], ["quote", "Sales", "High"], ["bulk", "Sales", "High"], ["size", "Product question", "Normal"]];
const MORE_TH = TH.concat([
  { id: "inq-1010", labels: ["Inquiries"], messages: [{ from: ME, to: "Owen Price <owen@price.example>", subject: "Your quote", date: "2026-03-12T14:00:00Z", body: "Here is the quote you asked for." }, { from: "Owen Price <owen@price.example>", to: ME, subject: "Re: Your quote", date: "2026-03-13T13:00:00Z", body: "Thanks. Could you add delivery to Halifax?" }] },
  { id: "inq-1011", labels: ["Inquiries"], messages: [{ from: ME, to: "team@example.com", subject: "Checking in", date: "2026-03-12T15:00:00Z", body: "Internal note, no customer here." }] },
  { id: "inq-1012", labels: ["Inquiries"], messages: [{ from: "\"Adler, Ruth\" <ruth@adler.example>", to: ME, subject: "REFUND", date: "2026-03-15T16:00:00Z", body: "I sent the sleeping bag back on Monday with the return form and the tracking number from the post office but nobody has confirmed anything" }] },
]);
const ds = (label, sheets, threads = TH) => ({ label, sheets, gmail: { labels: ["Inquiries"], threads } });
const ORDER = ["inq-1001", "inq-1002", "inq-1003", "inq-1004", "inq-1005", "inq-1006"];
const PREVIEW_LOG = "Previewed 6 new inquiries (1 already tracked). Change Add? to Yes or No, then run Add selected. Gmail was not changed.";
const ADD_LOG = "Added 5 inquiries to Inquiries; 1 not selected. Gmail was not changed.";
const WHO = [["Customer", "Email", "Subject"], ["Priya Nair", "priya.nair@example.com", "Where is my order ORD-20417?"], ["Tom Becker", "tom.becker@example.net", "Refund for damaged stove"], ["Keiko Sato", "keiko@sato.example", "Question about sizes"], ["accounts@brightpath.example", "accounts@brightpath.example", "Bulk order quote"], ["Luis Ortega", "luis.ortega@example.org", "Charged twice"], ["promo@deals.example", "promo@deals.example", "You have won a prize"]];
const KIND = [["Category", "Priority", "Order #", "Summary"],
  ["Shipping", "Normal", "ORD-20417", "Hi, I ordered a tent on 2 March and it has not arrived."],
  ["Returns & refunds", "High", "ORD-20388", "The camping stove in order ord-20388 arrived damaged."],
  ["Product question", "Normal", "", "Do the hiking boots run small?"],
  ["Sales", "High", "", "We would like a quote for 40 backpacks for a school trip in May."],
  ["Billing", "Urgent", "ORD-20455", "My card was charged twice for order ORD-20455."],
  ["Other", "Normal", "", "Click here to claim your prize."]];
const ADDS = [["Add?"], ["Yes"], ["Yes"], ["Yes"], ["Yes"], ["Yes"], ["Review"]];
const MENU = ["Preview new inquiries→previewInquiries", "Add selected to tracker→addSelectedInquiries"];
const set = (a1, value) => ({ op: "setCell", sheet: "Inquiry Settings", a1, value });
const rule = (a1, value) => ({ op: "setCell", sheet: "Inquiry Rules", a1, value });
const BOTH = ["previewInquiries", "addSelectedInquiries"];
const pv = (id, col) => `vals('Inquiry Preview').find(r => r[9] === '${id}')[${col}]`;
const COUNTS_FN = `/** Logs how many open inquiries there are in each category, most first. */
function categoryCounts() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(INQUIRY_CONFIG.sheet).getDataRange().getValues().slice(1);
  const counts = {};
  rows.filter(r => r[8] !== "Closed").forEach(r => { counts[r[4]] = (counts[r[4]] || 0) + 1; });
  const parts = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || (a < b ? -1 : 1)).map(k => k + " " + counts[k]);
  console.log("Open inquiries by category: " + (parts.join(", ") || "none"));
  return counts;
}`;
const TRACE_K = JSON.stringify(KIND.slice(1).map((k, i) => [WHO[i + 1][0], k[0], k[1], k[2]]));

export default {
  number: 35,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "A two-step inquiry desk: customer emails with an Inquiries label are previewed in a sheet with a category, priority, order number and one-line summary worked out from simple keyword rules. You choose which rows to keep, and only those are added to the Inquiries tracker with Status New. Gmail is only read.",
  problem: "Customer questions arrive in one shared inbox. Refunds, shipping questions, sales leads and spam sit side by side, nobody knows which ones are being handled, and urgent billing problems wait behind newsletters.",
  audience: "Small shops, support desks, office managers and anyone who answers customer email for a team.",
  value: "Every real inquiry becomes a row with a category and priority the team can sort, filter and assign, and nothing enters the tracker without a person approving it.",
  preview: "With the sample data the preview lists six new inquiries (Marta's exchange is already tracked): Priya's missing tent is Shipping with order ORD-20417, Tom's damaged stove is Returns & refunds with order ORD-20388, Keiko asks about sizes, Brightpath wants a quote for 40 backpacks, Luis was charged twice and is Urgent, and a prize email matches no rule and waits for Review. Adding the selected rows puts five inquiries into the tracker.",
  prerequisites: ["Project 33 (reading threads and messages).", "Project 34 (labels and thread IDs)."],
  services: ["GmailApp", "SpreadsheetApp", "Session"],
  learningObjectives: [
    "Find customer emails with a Gmail search query from a settings sheet.",
    "Pick the customer's first message in a thread that also has your replies.",
    "Classify text with an ordered list of keyword rules and an urgent-word override.",
    "Extract an order number and a one-line summary with regular expressions.",
    "Separate a read-only preview from the step that changes the tracker.",
    "Prevent duplicates with the Thread ID as the key.",
  ],
  concepts: {
    js: [
      { name: "Array.prototype.find()", text: "The first rule that matches, and the first message from the customer." },
      { name: "Regular expressions", text: "/\\bORD-\\d{5}\\b/i finds order numbers in any letter case." },
      { name: "Lookup objects", text: "tracked[threadId] says whether a thread is already in the sheet." },
      { name: "String.prototype.indexOf()", text: "A simple keyword test on lower-case text." },
      { name: "Sorting by date", text: "rows.sort((a, b) => a[1] - b[1]) lists the oldest inquiry first." },
    ],
    services: [
      { name: "GmailApp.search(query, start, max)", text: "The threads to preview, at most Max Threads." },
      { name: "GmailMessage.getPlainBody()", text: "The text that rules and summaries are made from." },
      { name: "GmailApp.getThreadById()", text: "Checks that a thread still exists before it is added." },
      { name: "Sheet.appendRow()", text: "Adds one approved inquiry to the tracker." },
    ],
    classes: [
      { name: "Inquiry row", text: "Received, Customer, Email, Subject, Category, Priority, Order #, Summary, Status, Owner, Thread ID." },
      { name: "Rule", text: "Keyword, Category, Priority, read from Inquiry Rules in order." },
    ],
    methods: [
      { name: "GmailApp.search(query, start, max)", returns: "GmailThread[]", params: "String, Integer, Integer", text: "Threads that match the query, newest first.", context: "Any (needs Gmail authorization)", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer)" },
      { name: "GmailMessage.getPlainBody()", returns: "String", params: "", text: "The message body without HTML.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-message#getPlainBody()" },
      { name: "GmailApp.getThreadById(id)", returns: "GmailThread", params: "String", text: "A thread by ID, or null.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#getThreadById(String)" },
      { name: "Sheet.appendRow(rowContents)", returns: "Sheet", params: "Object[]", text: "Adds a row after the last row with content.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
    ],
    mistakes: [
      "Using the first message of the thread as the customer's, when you wrote first.",
      "Letting a broad keyword such as order match before a specific one such as refund.",
      "Adding every search result straight into the tracker without a review step.",
      "Checking for duplicates by subject instead of Thread ID.",
      "Forgetting that a thread can be deleted between preview and add.",
    ],
    limitations: [
      "Keyword rules are simple; they do not understand meaning. Review rows marked Review.",
      "Only the customer's first message is classified, not later replies.",
      "The order number pattern is ORD- plus five digits; change orderPattern for your format.",
      "The preview sheet is rewritten on each preview; decisions not yet added are lost.",
    ],
  },
  requirements: [
    "Inquiry Settings: Search (a Gmail query), Urgent Words (comma separated) and Max Threads (1–500).",
    "Inquiry Rules: Keyword, Category, Priority (Low, Normal, High, Urgent); the first matching rule wins.",
    "previewInquiries(): list threads that are not in Inquiries yet, oldest first, with Add? = Yes, or Review when no rule matched.",
    "addSelectedInquiries(): add only rows with Add? = Yes, with Status New; mark them Added; skip threads that no longer exist.",
    "Never send email and never change labels or read states.",
  ],
  entry: "previewInquiries",
  functions: [
    { name: "previewInquiries", label: "Preview new inquiries (read-only)", file: "Code.gs" },
    { name: "addSelectedInquiries", label: "Add the rows marked Yes", file: "Code.gs" },
    { name: "onOpen", label: "Add the Inquiries menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupInquiries", label: "Create the label and sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Preview, classification and adding approved rows" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for rules, order numbers and summaries" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Inquiries label and the three sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the two scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Inquiries",
  outputSheet: "Inquiry Preview",
  datasets: {
    sample: ds("Sample (7 labelled customer emails, 1 already tracked)", { "Inquiries": I, "Inquiry Settings": S, "Inquiry Rules": R }),
    larger: ds("Larger (you wrote first in one thread, a thread with no customer message, a long summary, a name with a comma)", { "Inquiries": I, "Inquiry Settings": S, "Inquiry Rules": R }, MORE_TH),
    invalid: ds("Invalid rules (a priority of Very high)", { "Inquiries": I, "Inquiry Settings": S, "Inquiry Rules": R.map((r, i) => i === 2 ? [r[0], r[1], "Very high"] : r) }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Inquiry Preview after previewInquiries (columns F–I)", dataset: "sample", run: "previewInquiries", table: KIND, expect: [{ type: "sheetValues", sheet: "Inquiry Preview", range: "F1:I7", values: KIND }] },
    { label: "Execution log of previewInquiries", dataset: "sample", run: "previewInquiries", text: PREVIEW_LOG, expect: [{ type: "log", equals: PREVIEW_LOG }] },
  ],
  config: {
    sheets: ["Inquiries (the tracker; Status and Owner are yours to edit)", "Inquiry Preview (rewritten by each preview; change Add? here)", "Inquiry Settings (Search, Urgent Words, Max Threads)", "Inquiry Rules (Keyword, Category, Priority, first match wins)"],
    values: [{ key: "Search", value: "label:Inquiries", note: "any Gmail search, for example to:support@yourshop.example newer_than:7d" }, { key: "Urgent Words", value: "urgent, asap, immediately", note: "any of these makes the priority Urgent" }, { key: "Max Threads", value: "50", note: "1 to 500 threads per preview" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. GmailApp, SpreadsheetApp and Session are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "search", label: "Find new threads", kind: "data", highlight: "h1", input: "Search, Inquiries", output: "Threads not tracked yet", methods: ["GmailApp.search()"], text: "The Thread ID decides what is new.", errors: "Inquiry Settings: Search is empty." },
      { id: "customer", label: "Customer's message", kind: "process", highlight: "h2", input: "Thread", output: "First message not from you", methods: ["getMessages()", "Session.getEffectiveUser()"], text: "Skips your own messages.", errors: "" },
      { id: "classify", label: "Category and priority", kind: "process", highlight: "h3", input: "Subject and body, rules", output: "Category, Priority", methods: ["indexOf()"], text: "First rule wins; urgent words raise.", errors: "Priority must be Low, Normal, High, Urgent." },
      { id: "details", label: "Order # and summary", kind: "process", highlight: "h4", input: "Text", output: "ORD-20417, one sentence", methods: ["RegExp.exec()"], text: "Facts the team needs at a glance.", errors: "" },
      { id: "add", label: "Approved rows", kind: "output", highlight: "h5", input: "Add? = Yes", output: "New rows in Inquiries", methods: ["GmailApp.getThreadById()", "appendRow()"], text: "Only what a person approved.", errors: "Run Preview new inquiries first." },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Only threads that are new", file: "Code.gs", start: "  GmailApp.search(settings.search, 0, settings.maxThreads).forEach(thread => {", end: "    rows.push(row);",
      explain: "The search from Inquiry Settings returns at most Max Threads threads. Each thread whose ID is already in the Inquiries sheet is counted as already tracked and skipped; the others become preview rows.",
      why: "The preview should only show decisions you still have to make.",
      input: "7 labelled threads, inq-0998 already in Inquiries", output: "6 preview rows, 1 already tracked",
      methods: ["GmailApp.search()", "GmailThread.getId()"], concepts: ["deduplication", "settings-driven search"],
      risks: "Reading the Thread ID from the wrong column previews tracked threads again (investigation 3).",
      modify: "Search to:support@… newer_than:7d instead of a label." },
    { id: "h2", title: "The customer's message", file: "Code.gs", start: "function customerMessage(msgs, me) {", end: "  return msgs.find(m => emailOf(m.getFrom()) !== me) || null;",
      explain: "A thread can contain your replies. The first message whose sender is not you is the customer's inquiry. If there is none, the thread is skipped and counted as without a customer message.",
      why: "The customer, the received time and the text to classify all come from the customer's own words.",
      input: "Tom's thread: Tom, you, Tom", output: "Tom's first message at 14 March 05:05",
      methods: ["Array.prototype.find()", "Session.getEffectiveUser()"], concepts: ["identity", "skipping your own mail"],
      risks: "Comparing with === instead of !== picks your reply as the inquiry (investigation 2).",
      modify: "Treat colleagues at your domain as you too." },
    { id: "h3", title: "Rules in order, urgent words on top", file: "Code.gs", start: "function classify(text, rules, urgentWords) {", end: "  return result;",
      explain: "The subject and body are lower-cased once. The first rule whose keyword appears gives the category and priority; no match gives Other and Normal. Any urgent word then raises the priority to Urgent, whatever the rule said.",
      why: "Ordered keyword rules are easy for anyone to read and edit in a sheet, and the order is how you express which words matter more.",
      input: "\"Charged twice … fix this urgently.\"", output: "{ category: \"Billing\", priority: \"Urgent\" }",
      methods: ["String.prototype.toLowerCase()", "String.prototype.indexOf()"], concepts: ["rule tables", "overrides"],
      risks: "A broad keyword near the top hides more specific ones (experiment 3).",
      modify: "Match whole words only with a RegExp and \\b." },
    { id: "h4", title: "Order numbers and summaries", file: "Code.gs", start: "function orderNumber(text) {", end: "  return first.length > max ? first.slice(0, max - 1).trim() + \"…\" : first;",
      explain: "orderNumber() looks for ORD- followed by five digits in any letter case and returns it in capitals. firstSentence() collapses whitespace, takes the text up to the first . ? or ! followed by a space or the end, and shortens it to max characters with an ellipsis.",
      why: "The order number lets the team open the order straight away; the summary means nobody has to open the email to know what it is about.",
      input: "\"…order ord-20388 arrived damaged. I would like…\"", output: "ORD-20388 and \"The camping stove in order ord-20388 arrived damaged.\"",
      methods: ["RegExp.prototype.exec()", "String.prototype.replace()"], concepts: ["regular expressions", "text extraction"],
      risks: "Without the i flag, lower-case order numbers are missed (exercise 4).",
      modify: "Accept #20417 as well as ORD-20417." },
    { id: "h5", title: "Only approved rows are added", file: "Code.gs", start: "    if (choice !== \"yes\") { notSelected++; return [r[0]]; }", end: "    return [\"Added\"];",
      explain: "Rows marked anything other than Yes are left as they are and counted as not selected. For a Yes row the thread is looked up again, in case it was deleted since the preview, then the row is appended with Status New and the preview row is marked Added.",
      why: "The preview is a proposal; the tracker only changes after a person has looked at it.",
      input: "5 rows Yes, 1 Review", output: "5 rows added; the preview shows Added, Added, Added, Added, Added, Review",
      methods: ["GmailApp.getThreadById()", "Sheet.appendRow()"], concepts: ["preview then apply", "idempotency"],
      risks: "Without the tracked check, a second click could add the same inquiry twice.",
      modify: "Label added threads Tracked in Gmail (exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the inbox and the tracker", action: "Open Inquiries, Inquiry Rules and the Gmail tab.", control: "Data tab", data: "1 tracked inquiry, 7 labelled threads.", expected: "Which labelled thread is already tracked?", explain: "Marta's exchange (inq-0998).", checkpoint: { label: "Tracker and mailbox are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Inquiries", rows: 2 }, { type: "js", expr: "state.gmail.threads.filter(t => t.labels.indexOf('Inquiries') >= 0).length === 7", expected: "7 labelled threads" }] } },
    { title: "The customer's message", action: "Write customerMessage(). Click Check Step (it runs previewInquiries).", control: "Check Step", code: STAGE2, expected: "Six preview rows with the right customers.", explain: "Your replies are skipped.", checkpoint: { label: "Preview rows have the right customers", cases: [{ dataset: "sample", run: "previewInquiries", expect: [{ type: "sheetValues", sheet: "Inquiry Preview", range: "C1:E7", values: WHO }, { type: "log", equals: PREVIEW_LOG }, { type: "gmailUnchanged" }] }] } },
    { title: "Category, priority and details", action: "Write classify(), orderNumber() and firstSentence(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "Shipping, Returns & refunds, Product question, Sales, Billing (Urgent), Other.", explain: "Rules in order, then the urgent words.", checkpoint: { label: "Categories, priorities, order numbers and summaries", cases: [{ dataset: "sample", run: "previewInquiries", expect: [{ type: "sheetValues", sheet: "Inquiry Preview", range: "F1:I7", values: KIND }, { type: "sheetValues", sheet: "Inquiry Preview", range: "A1:A7", values: ADDS }] }] } },
    { title: "Add the approved rows", action: "Write addSelectedInquiries(). Click Check Step (it previews, then adds).", control: "Check Step", code: "@solution", expected: "Five new rows with Status New; the prize email stays in Review.", explain: "Only Yes rows are added.", checkpoint: { label: "Selected rows are added", cases: [{ dataset: "sample", runs: BOTH, expect: [{ type: "rowCount", sheet: "Inquiries", rows: 7 }, { type: "cell", sheet: "Inquiries", a1: "I3", value: "New" }, { type: "cell", sheet: "Inquiry Preview", a1: "A7", value: "Review" }, { type: "log", equals: ADD_LOG }, { type: "noSend" }] }] } },
    { title: "Run it every morning", action: "Click Check Step: preview and add, twice.", control: "Check Step", code: "@solution", expected: "Still 6 inquiries; the second run adds nothing.", explain: "Thread IDs keep it safe to repeat.", checkpoint: { label: "Repeated runs add nothing", cases: [{ dataset: "sample", runs: ["previewInquiries", "addSelectedInquiries", "previewInquiries", "addSelectedInquiries"], expect: [{ type: "rowCount", sheet: "Inquiries", rows: 7 }, { type: "log", equals: "Added 0 inquiries to Inquiries; 1 not selected. Gmail was not changed." }, { type: "gmailUnchanged" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE_K};
  return [{ label: "Search", detail: "label:Inquiries → 7 threads; inq-0998 is already in Inquiries", state: "1 skipped" }].concat(rows.map(r => ({
    label: r[0],
    detail: "first rule that matches → " + r[1] + (r[3] ? " · order " + r[3] : "") + (r[1] === "Other" ? " · no rule matched, so Add? = Review" : " · Add? = Yes"),
    state: r[2],
  })));
}`,
  experiments: [
    { id: "e1", title: "A rule for spam", start: "sample", predict: { question: "Add the rule prize → Spam → Low at the end of Inquiry Rules. What category does the prize email get?", choices: ["Spam", "Other", "Sales"], answer: "Spam" }, change: "Append prize, Spam, Low to Inquiry Rules.", ops: [{ op: "appendRow", sheet: "Inquiry Rules", row: ["prize", "Spam", "Low"] }], run: "previewInquiries", expected: "The prize email is Spam, Low, and Add? is Yes because a rule matched.", expect: [{ type: "js", expr: `${pv("inq-1006", 5)} === 'Spam' && ${pv("inq-1006", 6)} === 'Low'`, expected: "Spam, Low" }], explain: "Rules are data: anyone can add one in the sheet. Set Add? to No for spam you do not want to track." },
    { id: "e2", title: "Fewer urgent words", start: "sample", predict: { question: "Remove urgent from Urgent Words. What is Luis's priority?", choices: ["High", "Urgent", "Normal"], answer: "High" }, change: "Set Inquiry Settings!B3 to asap, immediately.", ops: [set("B3", "asap, immediately")], run: "previewInquiries", expected: "Luis is High, from the charged rule.", expect: [{ type: "cell", sheet: "Inquiry Preview", a1: "G6", value: "High" }], explain: "Without an urgent word the rule's priority stands." },
    { id: "e3", title: "A broad rule first", start: "sample", predict: { question: "Replace the first rule with order → Orders → Normal. What category does Tom's refund email get?", choices: ["Orders", "Returns & refunds", "Other"], answer: "Orders" }, change: "Set Inquiry Rules!A2:C2 to order, Orders, Normal.", ops: [rule("A2", "order"), rule("B2", "Orders"), rule("C2", "Normal")], run: "previewInquiries", expected: "Tom, Priya, Brightpath and Luis all become Orders.", expect: [{ type: "cell", sheet: "Inquiry Preview", a1: "F3", value: "Orders" }, { type: "cell", sheet: "Inquiry Preview", a1: "F5", value: "Orders" }], explain: "The first match wins, so broad words belong at the bottom." },
    { id: "e4", title: "Already tracked", start: "sample", predict: { question: "Priya's inquiry is added to Inquiries by hand first. How many new inquiries does the preview show?", choices: ["5", "6", "7"], answer: "5" }, change: "Append a row with Thread ID inq-1001 to Inquiries.", ops: [{ op: "appendRow", sheet: "Inquiries", row: ["2026-03-13", "Priya Nair", "priya.nair@example.com", "Where is my order ORD-20417?", "Shipping", "Normal", "ORD-20417", "", "In progress", "Dana", "inq-1001"] }], run: "previewInquiries", expected: "5 new, 2 already tracked.", expect: [{ type: "log", includes: "Previewed 5 new inquiries (2 already tracked)" }], explain: "Rows added by hand count too, as long as they carry the Thread ID." },
    { id: "e5", title: "A smaller batch", start: "sample", predict: { question: "Set Max Threads to 3. How many inquiries are previewed?", choices: ["3", "2", "6"], answer: "3" }, change: "Set Inquiry Settings!B4 to 3.", ops: [set("B4", 3)], run: "previewInquiries", expected: "The 3 newest threads: Brightpath, Luis and the prize email.", expect: [{ type: "log", includes: "Previewed 3 new inquiries (0 already tracked)" }], explain: "search() returns newest first; Max Threads caps the batch. Marta's thread is older, so it is not even read." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the preview", objective: "Follow the sample data through the rules.", instructions: "Use the trace, the preview and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Preview new inquiries.", "Which rule matches first for Tom?", "Look at addSelectedInquiries()."], verify: { answers: [{ q: "Which category does Tom Becker's email get?", accept: ["Returns & refunds", "returns and refunds", "returns & refunds", "returns"] }, { q: "Why does the prize email say Review?", accept: ["no rule matched", "it matched no rule", "category is other", "it is other", "no keyword matched", "because no rule matched"] }, { q: "Which method checks that a thread still exists before it is added?", accept: ["GmailApp.getThreadById()", "getThreadById", "GmailApp.getThreadById", "getThreadById()"] }] }, solution: { text: "Returns & refunds (refund is the first rule); no rule matched so the category is Other; GmailApp.getThreadById()." }, explanation: "First match, then a person decides." },
    { id: "x2", kind: "modify", title: "Shorter summaries", objective: "Change a limit in the configuration.", instructions: "Make summaries at most 40 characters by changing INQUIRY_CONFIG, not firstSentence().", starter: { dataset: "sample", code: "solution" }, expected: "Priya's summary is \"Hi, I ordered a tent on 2 March and it…\".", hints: ["Look at the top of Code.gs.", "summaryMax is passed to firstSentence().", "40 characters includes the ellipsis."], verify: { cases: [{ dataset: "sample", run: "previewInquiries", expect: [{ type: "cell", sheet: "Inquiry Preview", a1: "I2", value: "Hi, I ordered a tent on 2 March and it…" }, { type: "cell", sheet: "Inquiry Preview", a1: "I4", value: "Do the hiking boots run small?" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  summaryMax: 80,", replace: "  summaryMax: 40," }] }, explanation: "Limits live in one configuration object so they are easy to find." },
    { id: "x3", kind: "build", title: "Open inquiries by category", objective: "Write a small report from the tracker.", instructions: "Add categoryCounts(). It reads Inquiries, ignores rows with Status Closed, and logs the categories with their counts, most first and alphabetically on a tie: Open inquiries by category: Returns & refunds 2, Billing 1, …", starter: { dataset: "sample", code: "solution" }, expected: "After preview and add: Returns & refunds 2, Billing 1, Product question 1, Sales 1, Shipping 1.", hints: ["Count with an object: counts[category] = (counts[category] || 0) + 1.", "Sort the keys by count, then by name.", "Category is column E, index 4; Status is index 8."], verify: { cases: [{ dataset: "sample", runs: ["previewInquiries", "addSelectedInquiries", "categoryCounts"], expect: [{ type: "log", equals: "Open inquiries by category: Returns & refunds 2, Billing 1, Product question 1, Sales 1, Shipping 1" }] }, { dataset: "sample", ops: [{ op: "setCell", sheet: "Inquiries", a1: "I2", value: "Closed" }], run: "categoryCounts", expect: [{ type: "log", equals: "Open inquiries by category: none" }] }] }, solution: { patches: [{ file: "Code.gs", append: COUNTS_FN }] }, explanation: "A tracker becomes useful when it can answer \"what is waiting?\" in one line." },
    { id: "x4", kind: "test", title: "Test lower-case order numbers", objective: "Protect orderNumber() with a test.", instructions: "Add a test: orderNumber(\"order ord-20388\") returns \"ORD-20388\". Verify runs your tests on the real code and on a version whose pattern has no i flag.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the order number test.", "Use lower-case letters in the input.", "Expect capitals in the result."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  orderPattern: /\\bORD-\\d{5}\\b/i,", replace: "  orderPattern: /\\bORD-\\d{5}\\b/," }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the missing i flag" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"the summary is the first sentence\"", replace: "    test_(\"lower-case order numbers are found and capitalised\", () => {\n      assertEqual_(orderNumber(\"order ord-20388\"), \"ORD-20388\");\n    }),\n    test_(\"the summary is the first sentence\"" }] }, explanation: "Customers type order numbers however they like." },
    { id: "x5", kind: "extend", title: "Label what you track", objective: "Make an approved change in Gmail.", instructions: "When addSelectedInquiries() adds a row, also add the Gmail label Tracked to that thread (create the label if it is missing). Threads that are not added keep their labels.", starter: { dataset: "sample", code: "solution" }, expected: "inq-1001 has the label Tracked; the prize email does not; nothing is sent.", hints: ["Keep the thread from getThreadById() in a variable.", "GmailApp.getUserLabelByName(\"Tracked\") || GmailApp.createLabel(\"Tracked\").", "thread.addLabel(label)."], verify: { cases: [{ dataset: "sample", runs: BOTH, expect: [{ type: "threadLabels", thread: "inq-1001", has: "Tracked" }, { type: "threadLabels", thread: "inq-1006", not: "Tracked" }, { type: "noSend" }] }] }, solution: { patches: [{ file: "Code.gs", find: "    if (!GmailApp.getThreadById(id)) { gone++; return [\"Thread not found\"]; }", replace: "    const thread = GmailApp.getThreadById(id);\n    if (!thread) { gone++; return [\"Thread not found\"]; }\n    thread.addLabel(GmailApp.getUserLabelByName(\"Tracked\") || GmailApp.createLabel(\"Tracked\"));" }] }, explanation: "The label change happens only for rows a person approved, which is the same rule as for the sheet." },
  ],
  investigations: [
    { id: "d1", title: "The preview will not start", scenario: "Someone edited Inquiry Rules and now Preview new inquiries stops with an error.", start: "invalid", expected: PREVIEW_LOG, actual: "Error: Inquiry Rules row 3: Priority must be Low, Normal, High, Urgent.", symptoms: ["Nothing is previewed", "The error names a row", "Gmail is fine"], objective: "Find the rule that is not accepted.", hints: ["Read the error: which row?", "Look at Inquiry Rules!C3.", "Which priorities are allowed?"], cause: { question: "What is the cause?", options: ["Row 3 of Inquiry Rules has the priority Very high, which is not one of Low, Normal, High, Urgent", "The search is empty", "A thread was deleted", "Marta is already tracked"], answer: 0 }, fix: { ops: [rule("C3", "Normal")] }, verify: { cases: [{ useCurrentState: true, run: "previewInquiries", expect: [{ type: "log", equals: PREVIEW_LOG }] }] }, explanation: "A fixed list of priorities keeps sorting and filtering reliable.", prevention: "Use data validation with a dropdown on the Priority column." },
    { id: "d2", title: "The customer is me", scenario: "After a change to customerMessage(), the preview shows only one inquiry, from Sam Rivera, and five threads are skipped.", start: "sample", patches: [{ file: "Code.gs", find: "  return msgs.find(m => emailOf(m.getFrom()) !== me) || null;", replace: "  return msgs.find(m => emailOf(m.getFrom()) === me) || null;" }], expected: "Six inquiries from six customers.", actual: "Ran without an error, but the log says Previewed 1 new inquiries (1 already tracked, 5 without a customer message) and the only row is from Sam Rivera.", symptoms: ["Only threads you replied to appear", "The customer is you", "Most threads are skipped"], objective: "Find why your own message is picked.", hints: ["Look at the Customer column.", "Which sender does find() look for?", "Compare === and !==."], cause: { question: "What is the cause?", options: ["customerMessage() looks for a message that IS from you (===) instead of one that is NOT (!==)", "The label is wrong", "Session returns another user", "The rules are in the wrong order"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "previewInquiries", expect: [{ type: "log", equals: PREVIEW_LOG }, { type: "cell", sheet: "Inquiry Preview", a1: "C3", value: "Tom Becker" }] }] }, explanation: "One character decides whose words are classified.", prevention: "Keep a thread with your reply in the test data, as Tom's is." },
    { id: "d3", title: "Marta again", scenario: "After a refactor, the preview lists Marta's exchange although she is already in the tracker, and adding creates a second row for her.", start: "sample", patches: [{ file: "Code.gs", find: "  values.slice(1).forEach(r => { if (r[10]) ids[String(r[10])] = true; });", replace: "  values.slice(1).forEach(r => { if (r[9]) ids[String(r[9])] = true; });" }], expected: "1 already tracked; 6 inquiries in the tracker after adding.", actual: "Ran without an error, but the log says Previewed 7 new inquiries (0 already tracked) and adding gives Marta two rows.", symptoms: ["Tracked threads appear in the preview", "Duplicate rows", "0 already tracked"], objective: "Find why tracked threads are not recognised.", hints: ["Which column holds the Thread ID in Inquiries?", "Count from column A = 0.", "What does column J hold?"], cause: { question: "What is the cause?", options: ["trackedIds_() reads column J (Owner) instead of column K (Thread ID)", "Gmail changed the IDs", "The search returns duplicates", "Marta wrote twice"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: BOTH, expect: [{ type: "log", equals: ADD_LOG }, { type: "rowCount", sheet: "Inquiries", rows: 7 }] }] }, explanation: "Deduplication needs the right key in the right column.", prevention: "Find columns by header name instead of a fixed index." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is there a preview step before anything is added?", options: ["So a person can confirm or reject each proposed row before the tracker changes", "Gmail requires it", "It is faster", "Sheets cannot append"], answer: 0, explain: "Preview, then apply.", misconception: "Keyword rules can be wrong; the person catches it.", codeRef: "h5", concept: "Preview then apply" },
    { id: "q2", category: "concept", type: "mc", q: "Why does the order of rows in Inquiry Rules matter?", options: ["The first rule whose keyword appears decides the category", "Rules are sorted alphabetically first", "Only the last rule is used", "It does not matter"], answer: 0, explain: "First match wins.", misconception: "Put specific words above broad ones.", codeRef: "h3", concept: "Rule order" },
    { id: "q3", category: "method", type: "mc", q: "What does GmailApp.search(query, 0, 3) return?", options: ["At most 3 matching threads, newest first", "The 3 oldest threads", "3 messages", "All threads, then filters"], answer: 0, explain: "start and max page through results.", misconception: "It returns threads, not messages.", codeRef: "h1", concept: "Paging" },
    { id: "q4", category: "method", type: "mc", q: "Which method gives the message text without HTML?", options: ["getPlainBody()", "getBody()", "getRawContent()", "getText()"], answer: 0, explain: "getBody() returns HTML.", misconception: "getText() does not exist on GmailMessage.", codeRef: "h2", concept: "Message text" },
    { id: "q5", category: "prediction", type: "predict", q: "With the sample rules, what category does \"Please send an invoice for the bulk order\" get?", answer: "Billing", accept: ["Billing", "billing"], explain: "invoice (row 6) comes before bulk (row 10).", misconception: "Order in the sheet, not in the sentence, decides.", codeRef: "h3", concept: "First match" },
    { id: "q6", category: "prediction", type: "predict", q: "What does orderNumber(\"see ORD-2041 and ORD-20417\") return?", answer: "ORD-20417", accept: ["ORD-20417"], explain: "ORD-2041 has only four digits, so it does not match.", misconception: "\\b stops partial matches.", codeRef: "h4", concept: "Regular expressions" },
    { id: "q7", category: "debugging", type: "error", q: "A customer's inquiry shows your own name in the Customer column. What is the most likely cause?", options: ["customerMessage() picks a message from you instead of the first one not from you", "The rules", "Max Threads", "The time zone"], answer: 0, explain: "Investigation 2.", misconception: "Look at the sender comparison.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are rules, urgent words and the search kept in sheets instead of in the code?", options: ["The team can change them without editing the script", "Sheets are faster than code", "Apps Script cannot hold arrays", "Gmail requires it"], answer: 0, explain: "Configuration as data.", misconception: "Validation still lives in the code.", codeRef: "h3", concept: "Configuration" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line so only rows marked Yes are added: if (choice ____ \"yes\") { notSelected++; return [r[0]]; }", answer: "!==", accept: ["!==", "!="], explain: "Anything that is not yes is left alone.", misconception: "=== would skip the approved rows.", codeRef: "h5", concept: "Selection" },
    { id: "q10", category: "transfer", type: "short", q: "Where else could \"preview proposed rows, then add the approved ones\" help?", answer: "Importing job applications, supplier invoices, event sign-ups, bug reports, expense receipts or leads from a web form.", rubric: ["Names the source", "Names what is proposed", "Names who approves"], explain: "The pattern is general.", misconception: "It is not specific to email.", codeRef: "h5", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "customer inquiry tracker", focus: "how keyword rules choose the category and priority, and why rows are previewed before they are added",
    planVars: { WORK: "support emails for our online shop" },
    planTask: "I want a Google Apps Script that previews {{WORK}} from Gmail in a sheet with a category, priority, order number and summary, and adds only the rows I approve to a tracker. Gmail must stay read-only.",
    modifyVars: { FEATURES: "Assign an owner by category; whole-word matching; a Closed status that hides rows from reports" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the preview step and keep Gmail read-only.",
    modifyTitle: "Grow the inquiry tracker", modifyWhen: "When the team starts to assign and close inquiries.",
    symptom: "The same inquiry appears twice in the tracker",
    constraints: "Preview before adding; first matching rule wins; Thread ID as the key; never send, label or delete in Gmail",
  }),
  tests: [
    { id: "t1", name: "The preview classifies every new inquiry", kind: "local", dataset: "sample", run: "previewInquiries", expect: [{ type: "sheetValues", sheet: "Inquiry Preview", range: "F1:I7", values: KIND }, { type: "sheetValues", sheet: "Inquiry Preview", range: "C1:E7", values: WHO }, { type: "log", equals: PREVIEW_LOG }], explain: "Rules, order numbers and summaries." },
    { id: "t2", name: "Previewing never changes Gmail or the tracker", kind: "local", dataset: "sample", runs: ["previewInquiries", "previewInquiries"], expect: [{ type: "gmailUnchanged" }, { type: "rowCount", sheet: "Inquiries", rows: 2 }], explain: "Read-only." },
    { id: "t3", name: "Only Yes rows are added, once", kind: "local", dataset: "sample", runs: ["previewInquiries", "addSelectedInquiries", "addSelectedInquiries"], expect: [{ type: "rowCount", sheet: "Inquiries", rows: 7 }, { type: "js", expr: "!vals('Inquiries').some(r => r[10] === 'inq-1006')", expected: "the Review row is not added" }, { type: "noSend" }], explain: "Approval and idempotency." },
    { id: "t4", name: "Adding without a preview explains what to do", kind: "local", dataset: "sample", run: "addSelectedInquiries", expect: [{ type: "throws", message: "Run Preview new inquiries first." }], explain: "Clear order of steps." },
    { id: "t5", name: "A bad priority stops the run", kind: "local", dataset: "invalid", run: "previewInquiries", expect: [{ type: "throws", message: "Inquiry Rules row 3: Priority must be" }], explain: "Fail fast." },
    { id: "t6", name: "Larger data: you wrote first, no customer, long text, a comma in a name", kind: "local", dataset: "larger", run: "previewInquiries", expect: [{ type: "log", includes: "Previewed 8 new inquiries (1 already tracked, 1 without a customer message)" }, { type: "js", expr: `${pv("inq-1010", 2)} === 'Owen Price'`, expected: "Owen is the customer although you wrote first" }, { type: "js", expr: `${pv("inq-1012", 2)} === 'Adler, Ruth' && ${pv("inq-1012", 5)} === 'Returns & refunds' && ${pv("inq-1012", 8)}.length === 80`, expected: "\"Adler, Ruth\", REFUND matched, summary shortened to 80" }], explain: "Real inboxes are messy." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupInquiries", "setupInquiries", "onOpen"], expect: [{ type: "menu", name: "Inquiries", items: MENU }, { type: "js", expr: "state.gmail.labels.indexOf('Inquiries') >= 0", expected: "label created" }, { type: "rowCount", sheet: "Inquiry Rules", rows: 8 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real Gmail: labelled emails are previewed and added", kind: "manual", manual: "Install the script, run setupInquiries, add the Inquiries label to two or three real customer emails, run previewInquiries, set one row to No, run addSelectedInquiries and check that only the Yes rows reach Inquiries.", explain: "Search and message text are checked in real Gmail." },
  ],
  extension: {
    title: "Assign owners and track response time",
    brief: "An Owners sheet maps each category to a person. Adding an inquiry fills Owner from it, and a nightly function fills a First Reply column with the date of your first reply in the thread.",
    requirements: ["Owners sheet: Category, Owner.", "Owner is filled only when it is empty.", "First Reply = the date of your first message after the customer's.", "Gmail stays read-only."],
    acceptance: ["Tom's row gets the Returns & refunds owner.", "Rows you never answered have an empty First Reply.", "All existing tests pass."],
    hints: ["Read Owners into an object.", "Reuse customerMessage() and look at later messages.", "Write First Reply with setValues on one column."],
  },
  reflection: ["Which categories would your inbox need?", "Which words should always make an email urgent for you?", "What would you check in the preview before adding?", "Who should own each category?", "What should never be added to the tracker?"],
  reliability: {
    runTwice: "A second preview shows only threads that are still untracked; a second add skips rows already marked Added and Thread IDs already in the tracker.",
    missingData: "Missing sheets, wrong headers, an empty Search, a bad Max Threads or a bad priority stop the run with a message; threads without a customer message are counted and skipped.",
    serviceFails: "If Gmail fails during a preview, nothing is written; the old preview stays. A failure during add leaves the rows added so far, and running again continues without duplicates.",
    permissions: "The current spreadsheet and Gmail (https://mail.google.com/). The script only reads mail.",
    resources: "Writes Inquiry Preview and appends rows to Inquiries. Never sends, labels or deletes mail.",
    recovery: "Delete a wrong row from Inquiries; the thread appears in the next preview again.",
  },
  install: gmailInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupInquiries() once: it creates the Gmail label Inquiries and the sheets. In Gmail, add the label to a few customer emails, or change Search to a query such as to:support@yourshop.example newer_than:7d.",
    run: "previewInquiries, change Add? where needed, then addSelectedInquiries (or use the Inquiries menu after reloading)",
    verify: "Inquiry Preview lists the emails with a category and priority; after adding, the Yes rows are in Inquiries with Status New.",
    troubleshoot: [
      { problem: "Every customer is you", fix: "The script runs as another account than the mailbox. Run it as the account that receives the inquiries." },
      { problem: "Nothing is previewed", fix: "Test the Search value in the Gmail search box first; it must find the emails there." },
    ],
    reset: "Clear the rows of Inquiries below the header and delete the Inquiry Preview sheet. Gmail was never changed.",
  }),
  recording: {
    hook: "In this lesson we'll build a customer inquiry tracker with Google Apps Script: customer emails are previewed with a category, priority, order number and summary, and only the ones you approve enter the tracker.",
    objectives: ["Search Gmail from a settings sheet", "Classify with ordered keyword rules", "Extract order numbers and summaries", "Add only approved rows"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "A shared inbox with no overview.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The inbox", show: "Gmail tab.", click: "Run tab → Gmail", type: "", highlight: "", explain: "Seven labelled emails.", expected: "Threads with [Inquiries].", action: { tab: "run", sheet: "@gmail" } },
      { title: "The rules", show: "Inquiry Rules.", click: "Run tab → Inquiry Rules", type: "", highlight: "h3", explain: "First match wins.", expected: "Keyword, Category, Priority.", action: { tab: "run", sheet: "Inquiry Rules" } },
      { title: "The customer's message", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Skip your replies.", expected: "customerMessage highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h3", explain: "Ask: which category for Tom?", expected: "One step per inquiry.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Preview", show: "Run tab.", click: "Function menu → Preview new inquiries → Run", type: "", highlight: "h1", explain: "Six proposals.", expected: "Inquiry Preview filled.", action: { tab: "run", run: "previewInquiries", sheet: "Inquiry Preview" } },
      { title: "Add", show: "Run tab.", click: "Function menu → Add the rows marked Yes → Run", type: "", highlight: "h5", explain: "Five added, prize stays in Review.", expected: "Inquiries has six rows.", action: { tab: "run", run: "addSelectedInquiries", sheet: "Inquiries" } },
      { title: "Rule order", show: "Experiment 3.", click: "Experiments → A broad rule first", type: "", highlight: "h3", explain: "Broad words hide specific ones.", expected: "Tom becomes Orders.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → The customer is me", type: "", highlight: "h2", explain: "=== versus !==.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the inquiry tracker", type: "", highlight: "", explain: "Owners and closing.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an inquiry tracker. Next, we'll save approved email attachments into Drive folders.",
    optional: "Show the larger dataset: a thread you started and a summary shortened to 80 characters.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupInquiries and complete the authorization.", "Label three customer emails Inquiries in Gmail.", "Run previewInquiries and show the preview.", "Set one row to No and run addSelectedInquiries.", "Show that Gmail is unchanged."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Customer Inquiry Tracker from Gmail",
    alt: "Turn Customer Emails into a Tracking Sheet with Apps Script",
    thumbnail: "A Gmail inbox on the left, a sheet with Category and Priority columns on the right, text \"Every inquiry tracked\".",
    chapters: ["A shared inbox", "Search from a sheet", "The customer's message", "Keyword rules", "Order numbers and summaries", "Preview, then add", "Running it daily", "Debug the customer", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailApp.search(query, start, max)", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#search(String,Integer,Integer)" },
    { label: "GmailMessage.getPlainBody()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-message#getPlainBody()" },
    { label: "Sheet.appendRow()", url: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
  ],
  glossary: [
    ["Inquiry", "A question or request from a customer."],
    ["Category", "The kind of inquiry, such as Shipping or Billing."],
    ["Priority", "How soon it needs an answer: Low, Normal, High or Urgent."],
    ["Rule", "A keyword with the category and priority it gives."],
    ["Preview", "Proposed rows that change nothing until approved."],
    ["Thread ID", "Gmail's identifier for a conversation, used to avoid duplicates."],
  ],
};
