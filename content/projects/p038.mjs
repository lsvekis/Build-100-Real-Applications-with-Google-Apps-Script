// Project 38 — Email Classification and Labeling Assistant. Authored lesson content.
// Source code lives in collections/04-gmail-communication/project-038-email-classification-labeling/.
import fs from "node:fs";
import { gmailInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/04-gmail-communication/project-038-email-classification-labeling/solution/Code.gs", import.meta.url), "utf8");
const S_MATCH = "  // Step 3: the first rule whose filled-in conditions all match, ignoring case.\n  return null;";
const S_APPLY = "  // Step 4: label (and, if set, archive) the Proposed rows marked Yes, and log each change.";
const STAGE2 = stubFunctions(SRC, { matchRule: S_MATCH, applyApprovedLabels: S_APPLY });
const STAGE3 = stubFunctions(SRC, { applyApprovedLabels: S_APPLY });

const ME = "learner@example.com";
const m = (from, subject, date, body, extra) => Object.assign({ from, to: ME, subject, date, body }, extra || {});
const TH = [
  { id: "th-build", labels: [], messages: [m("GitHub <noreply@github.example>", "[shop-site] Build failed on main", "2026-03-12T08:00:00Z", "The build for commit 4f2a failed.", { unread: true })] },
  { id: "th-invoice", labels: [], messages: [m("Northwind Billing <billing@northwind.example>", "Invoice INV-3302", "2026-03-12T15:00:00Z", "Your invoice is attached. To unsubscribe from billing emails, contact us.")] },
  { id: "th-deals", labels: [], messages: [m("Shop Deals <news@shop.example>", "Weekly deals", "2026-03-13T11:00:00Z", "Tents 20% off. Click here to unsubscribe.", { unread: true })] },
  { id: "th-lunch", labels: [], messages: [m("Ana Silva <ana.silva@example.com>", "Lunch Thursday?", "2026-03-13T16:00:00Z", "Are you free for lunch on Thursday?")] },
  { id: "th-benefits", labels: [], messages: [m("People Team <hr@northwind.example>", "Benefits enrolment closes Friday", "2026-03-14T13:00:00Z", "Please choose your plan by Friday.")] },
  { id: "th-lk", labels: ["Finance"], messages: [m("billing@lakeside.example", "Invoice LK-77", "2026-03-14T15:00:00Z", "Invoice attached.")] },
  { id: "th-contract", labels: [], messages: [m("Ben Okafor <ben@lakeside.example>", "Re: Contract signature", "2026-03-15T10:00:00Z", "Signed copy attached.")] },
  { id: "th-signin", labels: [], messages: [m("Bank Alerts <alerts@bank.example>", "Unusual sign-in to your account", "2026-03-15T19:00:00Z", "We noticed a new sign-in.", { unread: true })] },
  { id: "th-statement", labels: [], messages: [m("Bank <statements@bank.example>", "Your March statement", "2026-03-16T06:00:00Z", "Your statement is ready. Sign-in to view it.")] },
  { id: "th-old", labels: ["Newsletters"], archived: true, messages: [m("news@travel.example", "Winter offers", "2026-02-10T09:00:00Z", "Unsubscribe here.")] },
];
const S = [["Setting", "Value"], ["Search", "in:inbox"], ["Max Threads", 100]];
const R = [["Label", "From Contains", "Subject Contains", "Body Contains", "Archive?"],
  ["Dev/Alerts", "github", "", "", "Yes"],
  ["Finance", "", "invoice", "", "No"],
  ["Newsletters", "", "", "unsubscribe", "Yes"],
  ["HR", "hr@", "", "", "No"],
  ["Security", "bank.example", "sign-in", "", "No"]];
const LOG = [["Time", "Thread ID", "Subject", "Label", "Action"]];
const PLAN = [["Apply?", "Thread ID", "Date", "From", "Subject", "Rule", "Label", "Archive", "Status"],
  ["Yes", "th-build", "2026-03-12", "noreply@github.example", "[shop-site] Build failed on main", 2, "Dev/Alerts", "Yes", "Proposed"],
  ["Yes", "th-invoice", "2026-03-12", "billing@northwind.example", "Invoice INV-3302", 3, "Finance", "No", "Proposed"],
  ["Yes", "th-deals", "2026-03-13", "news@shop.example", "Weekly deals", 4, "Newsletters", "Yes", "Proposed"],
  ["", "th-lunch", "2026-03-13", "ana.silva@example.com", "Lunch Thursday?", "", "", "", "No rule"],
  ["", "th-benefits", "2026-03-14", "hr@northwind.example", "Benefits enrolment closes Friday", 5, "HR", "No", "Proposed"],
  ["", "th-lk", "2026-03-14", "billing@lakeside.example", "Invoice LK-77", 3, "Finance", "No", "No change"],
  ["", "th-contract", "2026-03-15", "ben@lakeside.example", "Re: Contract signature", "", "", "", "No rule"],
  ["", "th-signin", "2026-03-15", "alerts@bank.example", "Unusual sign-in to your account", 6, "Security", "No", "Proposed"],
  ["", "th-statement", "2026-03-16", "statements@bank.example", "Your March statement", "", "", "", "No rule"]];
const MORE_TH = TH.concat([
  { id: "th-caps", labels: [], messages: [m("GITHUB <NoReply@GitHub.example>", "[SHOP-SITE] DEPLOY FINISHED", "2026-03-15T07:00:00Z", "Deployed.")] },
  { id: "th-reply", labels: [], messages: [m("billing@northwind.example", "Invoice INV-3290", "2026-03-05T15:00:00Z", "Invoice attached."), m(ME, "Re: Invoice INV-3290", "2026-03-06T15:00:00Z", "Paid, thanks.")] },
  { id: "th-archived-label", labels: ["Newsletters"], messages: [m("news@shop.example", "Flash sale", "2026-03-14T08:00:00Z", "Unsubscribe any time.")] },
]);
const ds = (label, sheets, threads = TH) => ({ label, sheets, gmail: { labels: ["Finance", "Newsletters", "HR"], threads } });
const BASE = { "Label Settings": S, "Label Rules": R, "Label Log": LOG, "Label Plan": PLAN };
const PREVIEW_LOG = "Proposed 5 label change(s) for 9 threads (3 without a rule, 1 already done). Nothing was changed in Gmail.";
const APPLY_LOG = "Applied 3 change(s): 3 labelled, 2 archived, 1 new label(s); 2 waiting for approval. Nothing was deleted or sent.";
const WHO = [["From", "Subject"]].concat(PLAN.slice(1).map(r => [r[3], r[4]]));
const DECIDE = [["Rule", "Label", "Archive", "Status"]].concat(PLAN.slice(1).map(r => r.slice(5, 9)));
const MENU = ["Preview labels→previewLabels", "Apply approved labels→applyApprovedLabels"];
const set = (a1, value) => ({ op: "setCell", sheet: "Label Settings", a1, value });
const rule = (a1, value) => ({ op: "setCell", sheet: "Label Rules", a1, value });
const plan = (a1, value) => ({ op: "setCell", sheet: "Label Plan", a1, value });
const pv = (id, col) => `vals('Label Plan').find(r => r[1] === '${id}')[${col}]`;
const COUNTS_FN = `/** Logs how many threads each label was applied to, from Label Log. */
function labelCounts() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LABEL_CONFIG.logSheet).getDataRange().getValues().slice(1);
  const counts = {};
  rows.forEach(r => { counts[r[3]] = (counts[r[3]] || 0) + 1; });
  const parts = Object.keys(counts).sort().map(k => k + " " + counts[k]);
  console.log("Labels applied: " + (parts.join(", ") || "none"));
  return counts;
}`;
const TRACE_P = JSON.stringify(PLAN.slice(1).map(r => [r[1], r[3], r[4], r[5], r[6], r[7], r[8]]));

export default {
  number: 38,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "An inbox sorting assistant with a safety step: rules in a sheet (sender, subject and body words) propose a label and whether to archive for each thread. The proposals are written to a plan you can read and approve row by row; only approved rows change Gmail, and every change is logged. Nothing is ever deleted, sent or marked as spam.",
  problem: "Gmail filters act silently on every new message, so a badly written filter can hide important email for weeks. Sorting by hand takes time every day.",
  audience: "Anyone with a busy inbox, especially shared or team mailboxes where mistakes are costly.",
  value: "Inbox rules anyone can read in a sheet, a preview of exactly what would change, and a log of what did change.",
  preview: "With the sample data the preview reads nine inbox threads. A GitHub build alert would be labelled Dev/Alerts and archived, the Northwind invoice labelled Finance and kept in the inbox, a deals newsletter labelled Newsletters and archived, the benefits email labelled HR, and a bank sign-in alert labelled Security. Lunch with Ana, Ben's contract and the bank statement match no rule, and the Lakeside invoice is already labelled. Yesterday you approved three rows, so applying labels those three, archives two and creates the Dev/Alerts label.",
  prerequisites: ["Project 33 (reading threads).", "Project 35 (keyword rules)."],
  services: ["GmailApp", "SpreadsheetApp"],
  learningObjectives: [
    "Describe classification rules as data: label, conditions and an archive choice.",
    "Match a rule only when all of its filled-in conditions match.",
    "Detect when a thread already has the result, so nothing changes.",
    "Preview proposed changes and keep earlier approvals by Thread ID.",
    "Apply approved labels with GmailThread.addLabel() and moveToArchive().",
    "Log every change so it can be reviewed and undone.",
  ],
  concepts: {
    js: [
      { name: "Array.prototype.every()", text: "All filled-in conditions must match." },
      { name: "Array.prototype.filter()", text: "Empty conditions are ignored." },
      { name: "Array.prototype.find()", text: "The first rule that matches." },
      { name: "Lookup objects", text: "Approvals are kept by Thread ID between previews." },
      { name: "String.prototype.toLowerCase()", text: "Matching ignores capital letters." },
    ],
    services: [
      { name: "GmailApp.search()", text: "The threads to classify, for example in:inbox." },
      { name: "GmailThread.getLabels()", text: "Checks whether the label is already there." },
      { name: "GmailThread.addLabel(label)", text: "Applies an approved label." },
      { name: "GmailThread.moveToArchive()", text: "Removes the thread from the inbox; it stays in All Mail." },
    ],
    classes: [
      { name: "Rule", text: "Label, From Contains, Subject Contains, Body Contains, Archive?." },
      { name: "GmailLabel", text: "A user label, found with getUserLabelByName() or made with createLabel()." },
    ],
    methods: [
      { name: "GmailThread.addLabel(label)", returns: "GmailThread", params: "GmailLabel", text: "Adds the label to the thread.", context: "Any (needs Gmail authorization)", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-thread#addLabel(GmailLabel)" },
      { name: "GmailThread.moveToArchive()", returns: "GmailThread", params: "", text: "Archives the thread.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-thread#moveToArchive()" },
      { name: "GmailApp.getUserLabelByName(name)", returns: "GmailLabel", params: "String", text: "The label, or null when it does not exist.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#getUserLabelByName(String)" },
      { name: "GmailApp.createLabel(name)", returns: "GmailLabel", params: "String", text: "Creates a label; a slash makes a nested label.", context: "Any", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createLabel(String)" },
    ],
    mistakes: [
      "Matching any condition instead of all of them, so broad words catch too much.",
      "Putting a general rule above a specific one.",
      "Archiving threads that should stay in the inbox.",
      "Applying rules directly without a preview.",
      "Re-applying labels that are already there and filling the log with noise.",
    ],
    limitations: [
      "Rules read the first message of a thread only.",
      "Matching is by plain text contains, not by meaning.",
      "Archiving is reversible (Move to inbox); the script never deletes or marks spam.",
      "Very large inboxes are processed Max Threads at a time.",
    ],
  },
  requirements: [
    "Label Settings: Search and Max Threads (1–500).",
    "Label Rules: Label, From Contains, Subject Contains, Body Contains (at least one), Archive?; the first rule whose filled-in conditions all match wins.",
    "previewLabels(): one plan row per thread with the rule, label, archive choice and status (Proposed, No rule, No change); earlier approvals are kept.",
    "applyApprovedLabels(): only Proposed rows marked Yes; create the label if needed, add it, archive when set, log each change.",
    "Never delete, send, mark as spam or remove labels.",
  ],
  entry: "previewLabels",
  functions: [
    { name: "previewLabels", label: "Preview labels (changes nothing)", file: "Code.gs" },
    { name: "applyApprovedLabels", label: "Apply the approved rows", file: "Code.gs" },
    { name: "onOpen", label: "Add the Labels menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupLabels", label: "Create the sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Rules, preview and applying approved labels" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for rule matching and settings" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the three sheets with example rules" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the two scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Label Plan",
  outputSheet: "Label Plan",
  datasets: {
    sample: ds("Sample (9 inbox threads, 5 rules, yesterday's plan with 3 approvals)", BASE),
    larger: ds("Larger (capital letters, a thread you replied to, a labelled newsletter still in the inbox)", BASE, MORE_TH),
    invalid: ds("Invalid rules (a rule with no condition)", Object.assign({}, BASE, { "Label Rules": R.concat([["Misc", "", "", "", "No"]]) })),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Label Plan after previewLabels (columns F–I)", dataset: "sample", run: "previewLabels", table: DECIDE, expect: [{ type: "sheetValues", sheet: "Label Plan", range: "F1:I10", values: DECIDE }] },
    { label: "Execution log of applyApprovedLabels", dataset: "sample", run: "applyApprovedLabels", text: APPLY_LOG, expect: [{ type: "log", equals: APPLY_LOG }] },
  ],
  config: {
    sheets: ["Label Plan (rewritten by each preview; type Yes in Apply?)", "Label Rules (Label, From Contains, Subject Contains, Body Contains, Archive?)", "Label Settings (Search, Max Threads)", "Label Log (one row per applied change)"],
    values: [{ key: "Search", value: "in:inbox", note: "for example in:inbox newer_than:14d" }, { key: "Max Threads", value: "100", note: "1 to 500 per preview" }, { key: "LABEL_CONFIG.prefix", value: "(empty)", note: "for example Auto/ to keep script labels together" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. GmailApp and SpreadsheetApp are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Read threads", kind: "data", highlight: "h1", input: "Search", output: "Sender, subject, body", methods: ["GmailApp.search()", "getMessages()"], text: "The first message describes the thread.", errors: "Label Settings: Search is empty." },
      { id: "match", label: "Match a rule", kind: "process", highlight: "h2", input: "Fields, rules", output: "The first rule whose conditions all match", methods: ["every()", "find()"], text: "All filled-in conditions.", errors: "Label Rules row N: give at least one …" },
      { id: "status", label: "Already done?", kind: "validate", highlight: "h3", input: "Current labels, inbox", output: "Proposed / No change / No rule", methods: ["getLabels()", "isInInbox()"], text: "Only real changes are proposed.", errors: "" },
      { id: "approve", label: "Approval", kind: "validate", highlight: "h4", input: "Apply? = Yes", output: "Rows to apply", methods: [], text: "Kept across previews.", errors: "Run Preview labels first." },
      { id: "apply", label: "Label, archive, log", kind: "output", highlight: "h5", input: "Approved rows", output: "Gmail labels and Label Log", methods: ["addLabel()", "moveToArchive()"], text: "Reversible changes only.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "What a rule can see", file: "Code.gs", start: "function threadFields(thread) {", end: "  return { from: emailOf(first.getFrom()), subject: thread.getFirstMessageSubject(), body: first.getPlainBody(), date: first.getDate() };",
      explain: "The thread is described by its first message: the sender's address (without the display name), the subject and the plain-text body, plus the date used to sort the plan.",
      why: "The first message says what the conversation is about; replies often only say thanks.",
      input: "th-build", output: "{ from: \"noreply@github.example\", subject: \"[shop-site] Build failed on main\", … }",
      methods: ["GmailThread.getMessages()", "GmailMessage.getPlainBody()"], concepts: ["features for rules"],
      risks: "Using the display name makes rules depend on how senders write their names.",
      modify: "Also read the To address for team aliases." },
    { id: "h2", title: "All filled-in conditions", file: "Code.gs", start: "function matchRule(fields, rules) {", end: "    .every(c => f[c[0]].indexOf(c[1]) >= 0)) || null;",
      explain: "Each rule's three conditions are listed, empty ones are dropped, and the rule matches only when every remaining condition appears in its field. Everything is lower-cased first. The first matching rule in sheet order wins.",
      why: "Two conditions together (bank.example AND sign-in) are precise; either one alone would label every bank email as Security.",
      input: "statements@bank.example, \"Your March statement\"", output: "No rule (from matches, subject does not)",
      methods: ["Array.prototype.filter()", "Array.prototype.every()", "Array.prototype.find()"], concepts: ["AND logic", "first match"],
      risks: "some() instead of every() turns AND into OR (investigation 2).",
      modify: "Add a Not Contains column." },
    { id: "h3", title: "Only real changes", file: "Code.gs", start: "      const has = thread.getLabels().some(l => l.getName() === label);", end: "      status = has && (!rule.archive || !thread.isInInbox()) ? \"No change\" : \"Proposed\";",
      explain: "If the thread already has the label, and either the rule does not archive or the thread is already out of the inbox, there is nothing to do: the status is No change. Otherwise the change is Proposed.",
      why: "The plan should list decisions, not repeat what is already true.",
      input: "Lakeside invoice, already labelled Finance", output: "No change",
      methods: ["GmailThread.getLabels()", "GmailThread.isInInbox()"], concepts: ["idempotency", "diffs"],
      risks: "Proposing done work trains people to approve without reading.",
      modify: "Propose removing a label that no rule gives any more (carefully)." },
    { id: "h4", title: "Approved and proposed only", file: "Code.gs", start: "    if (r[8] !== \"Proposed\") return [r[8]];", end: "    if (!thread) return [\"Thread not found\"];",
      explain: "Rows that are not Proposed are left alone, Proposed rows without Yes are counted as waiting, and the thread is looked up again by ID in case it was deleted since the preview.",
      why: "The plan is a proposal; Gmail changes only for rows a person approved.",
      input: "3 rows Yes, 2 Proposed without Yes", output: "3 to apply, 2 waiting",
      methods: ["GmailApp.getThreadById()"], concepts: ["approval gate", "re-validation"],
      risks: "Treating blank as approved would change threads nobody checked.",
      modify: "Accept Y as well as Yes." },
    { id: "h5", title: "Label, archive, log", file: "Code.gs", start: "    let label = GmailApp.getUserLabelByName(String(r[6]));", end: "    log.appendRow([new Date(), r[1], r[4], r[6], r[7] === \"Yes\" ? \"Archived\" : \"Kept in inbox\"]);",
      explain: "The label is looked up and created only if it does not exist yet (Dev/Alerts becomes a nested label under Dev). It is added to the thread, the thread is archived only when the rule says so and it is still in the inbox, and the change is logged.",
      why: "Labels and archiving are both reversible, and the log says exactly what to undo.",
      input: "th-build, Dev/Alerts, archive Yes", output: "Label created and added, thread archived, log row",
      methods: ["GmailApp.getUserLabelByName()", "GmailApp.createLabel()", "GmailThread.addLabel()", "GmailThread.moveToArchive()"], concepts: ["reversible changes", "audit log"],
      risks: "Archiving without checking the rule's choice hides email that should stay visible (investigation 3).",
      modify: "Mark archived threads as read (exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the inbox and the rules", action: "Open the Gmail tab and Label Rules.", control: "Data tab", data: "9 inbox threads, 1 archived; 5 rules.", expected: "Which rule needs two conditions?", explain: "Security: bank.example and sign-in.", checkpoint: { label: "Inbox and rules are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Label Rules", rows: 6 }, { type: "js", expr: "state.gmail.threads.filter(t => t.inbox).length === 9", expected: "9 inbox threads" }] } },
    { title: "What a rule can see", action: "Write threadFields(). Click Check Step (it runs previewLabels).", control: "Check Step", code: STAGE2, expected: "Every thread with its sender and subject.", explain: "The first message describes the thread.", checkpoint: { label: "Senders and subjects are read", cases: [{ dataset: "sample", run: "previewLabels", expect: [{ type: "sheetValues", sheet: "Label Plan", range: "D1:E10", values: WHO }, { type: "gmailUnchanged" }] }] } },
    { title: "Match the rules", action: "Write matchRule(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "5 proposed, 3 without a rule, 1 already done.", explain: "All filled-in conditions, first rule wins.", checkpoint: { label: "Labels are proposed", cases: [{ dataset: "sample", run: "previewLabels", expect: [{ type: "sheetValues", sheet: "Label Plan", range: "F1:I10", values: DECIDE }, { type: "log", equals: PREVIEW_LOG }, { type: "gmailUnchanged" }] }] } },
    { title: "Apply the approved rows", action: "Write applyApprovedLabels(). Click Check Step.", control: "Check Step", code: "@solution", expected: "3 labelled, 2 archived, Dev/Alerts created.", explain: "Only Yes rows change Gmail.", checkpoint: { label: "Approved labels are applied", cases: [{ dataset: "sample", run: "applyApprovedLabels", expect: [{ type: "threadLabels", thread: "th-build", labels: ["Dev/Alerts"] }, { type: "threadState", thread: "th-build", inbox: false }, { type: "threadState", thread: "th-invoice", inbox: true }, { type: "threadLabels", thread: "th-benefits", labels: [] }, { type: "rowCount", sheet: "Label Log", rows: 4 }, { type: "log", equals: APPLY_LOG }, { type: "noSend" }] }] } },
    { title: "Run it again", action: "Click Check Step: it applies twice, then previews again.", control: "Check Step", code: "@solution", expected: "Nothing changes twice; the new preview proposes only HR and Security.", explain: "No change means no change.", checkpoint: { label: "Repeated runs change nothing twice", cases: [{ dataset: "sample", runs: ["applyApprovedLabels", "applyApprovedLabels", "previewLabels"], expect: [{ type: "rowCount", sheet: "Label Log", rows: 4 }, { type: "log", equals: "Proposed 2 label change(s) for 7 threads (3 without a rule, 2 already done). Nothing was changed in Gmail." }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE_P};
  return rows.map(r => ({
    label: r[2],
    detail: "from " + r[1] + (r[3] ? " → rule in row " + r[3] + ": " + r[4] + (r[5] === "Yes" ? ", archive" : ", keep in inbox") : " → no rule matches all its conditions"),
    state: r[6],
  }));
}`,
  experiments: [
    { id: "e1", title: "A rule for a person", start: "sample", predict: { question: "Add the rule Personal for From Contains ana.silva@. What does the plan propose for Lunch Thursday?", choices: ["Personal, Proposed", "No rule", "Finance"], answer: "Personal, Proposed" }, change: "Append Personal, ana.silva@, -, -, No to Label Rules.", ops: [{ op: "appendRow", sheet: "Label Rules", row: ["Personal", "ana.silva@", "", "", "No"] }], run: "previewLabels", expected: "Lunch Thursday? → Personal, kept in inbox.", expect: [{ type: "cell", sheet: "Label Plan", a1: "G5", value: "Personal" }, { type: "cell", sheet: "Label Plan", a1: "I5", value: "Proposed" }, { type: "gmailUnchanged" }], explain: "Rules are rows: add one, preview, decide." },
    { id: "e2", title: "Keep newsletters visible", start: "sample", predict: { question: "Set Archive? to No for Newsletters. What does the plan show for Weekly deals?", choices: ["Archive No", "Archive Yes", "No rule"], answer: "Archive No" }, change: "Set Label Rules!E4 to No.", ops: [rule("E4", "No")], run: "previewLabels", expected: "Weekly deals is labelled but stays in the inbox.", expect: [{ type: "cell", sheet: "Label Plan", a1: "H4", value: "No" }], explain: "Archiving is a separate choice per rule." },
    { id: "e3", title: "Approve HR", start: "sample", predict: { question: "Type Yes for the benefits email and apply. How many threads are labelled?", choices: ["4", "3", "5"], answer: "4" }, change: "Set Label Plan!A6 to Yes.", ops: [plan("A6", "Yes")], run: "applyApprovedLabels", expected: "4 labelled; HR stays in the inbox.", expect: [{ type: "threadLabels", thread: "th-benefits", has: "HR" }, { type: "threadState", thread: "th-benefits", inbox: true }, { type: "log", includes: "Applied 4 change(s)" }], explain: "Your Yes is the only switch." },
    { id: "e4", title: "Rule order", start: "sample", predict: { question: "Move the Newsletters rule above Finance. The Northwind invoice mentions unsubscribe. Which label is proposed?", choices: ["Newsletters", "Finance", "Both"], answer: "Newsletters" }, change: "Swap rows 3 and 4 of Label Rules.", ops: [rule("A3", "Newsletters"), rule("C3", ""), rule("D3", "unsubscribe"), rule("E3", "Yes"), rule("A4", "Finance"), rule("C4", "invoice"), rule("D4", ""), rule("E4", "No")], run: "previewLabels", expected: "The invoice would be labelled Newsletters and archived.", expect: [{ type: "cell", sheet: "Label Plan", a1: "G3", value: "Newsletters" }, { type: "cell", sheet: "Label Plan", a1: "H3", value: "Yes" }], explain: "This is why the preview exists: a broad rule placed too high would have hidden an invoice." },
    { id: "e5", title: "Only unread", start: "sample", predict: { question: "Change Search to in:inbox is:unread. How many threads are in the plan?", choices: ["3", "9", "5"], answer: "3" }, change: "Set Label Settings!B2.", ops: [set("B2", "in:inbox is:unread")], run: "previewLabels", expected: "The build alert, the deals and the sign-in alert.", expect: [{ type: "log", equals: "Proposed 3 label change(s) for 3 threads (0 without a rule, 0 already done). Nothing was changed in Gmail." }], explain: "Any Gmail search can choose the threads." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the plan", objective: "Follow the sample threads through the rules.", instructions: "Use the trace, the plan and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Preview labels.", "Look at the Security rule.", "Which method archives?"], verify: { answers: [{ q: "Why does the bank statement have no rule?", accept: ["the subject has no sign-in", "subject does not contain sign-in", "only one condition matches", "both conditions must match", "sign-in is only in the body", "not all conditions match"] }, { q: "What status does the Lakeside invoice get?", accept: ["No change", "no change"] }, { q: "Which GmailThread method removes a thread from the inbox?", accept: ["moveToArchive()", "moveToArchive", "GmailThread.moveToArchive()", "thread.moveToArchive()"] }] }, solution: { text: "The Security rule needs bank.example AND sign-in in the subject, and the subject has no sign-in; No change; moveToArchive()." }, explanation: "All conditions, then only real changes." },
    { id: "x2", kind: "modify", title: "A label prefix", objective: "Change a setting in the configuration.", instructions: "Put every script label under Auto/ (Auto/Finance, Auto/HR, …) by changing LABEL_CONFIG only.", starter: { dataset: "sample", code: "solution" }, expected: "The invoice gets Auto/Finance; the Lakeside invoice is Proposed again.", hints: ["Look at the top of Code.gs.", "prefix is added in previewLabels().", "Include the slash."], verify: { cases: [{ dataset: "sample", run: "previewLabels", expect: [{ type: "cell", sheet: "Label Plan", a1: "G3", value: "Auto/Finance" }, { type: "cell", sheet: "Label Plan", a1: "I7", value: "Proposed" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  prefix: \"\"", replace: "  prefix: \"Auto/\"" }] }, explanation: "A prefix keeps everything the script did in one place in Gmail's label list." },
    { id: "x3", kind: "build", title: "Labels applied", objective: "Write a report from the log.", instructions: "Add labelCounts(). It reads Label Log and logs each label with its count, alphabetically: Labels applied: Dev/Alerts 1, Finance 1, Newsletters 1. With an empty log it logs Labels applied: none.", starter: { dataset: "sample", code: "solution" }, expected: "Labels applied: Dev/Alerts 1, Finance 1, Newsletters 1", hints: ["Label is column D, index 3.", "Count with an object.", "Object.keys(counts).sort()."], verify: { cases: [{ dataset: "sample", runs: ["applyApprovedLabels", "labelCounts"], expect: [{ type: "log", equals: "Labels applied: Dev/Alerts 1, Finance 1, Newsletters 1" }] }, { dataset: "sample", run: "labelCounts", expect: [{ type: "log", equals: "Labels applied: none" }] }] }, solution: { patches: [{ file: "Code.gs", append: COUNTS_FN }] }, explanation: "The log answers \"what did the script do?\" without searching Gmail." },
    { id: "x4", kind: "test", title: "Test capital letters", objective: "Protect matchRule() with a test.", instructions: "Add a test: a subject in capitals (INVOICE 7) matches the invoice rule. Verify runs your tests on the real code and on a version that does not lower-case the subject.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the first test.", "Use mail(\"a@x.example\", \"INVOICE 7\", \"\").", "Expect Finance."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "subject: String(fields.subject).toLowerCase(),", replace: "subject: String(fields.subject)," }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches case-sensitive subjects" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a rule with two conditions needs both\"", replace: "    test_(\"capital letters in the subject still match\", () => {\n      assertEqual_(matchRule(mail(\"a@x.example\", \"INVOICE 7\", \"\"), rules).label, \"Finance\");\n    }),\n    test_(\"a rule with two conditions needs both\"" }] }, explanation: "Automated senders love capital letters." },
    { id: "x5", kind: "extend", title: "Archived means read", objective: "Add a second approved change.", instructions: "When an approved thread is archived, also mark it as read. Threads that stay in the inbox keep their read state.", starter: { dataset: "sample", code: "solution" }, expected: "The build alert and the deals are read; the sign-in alert is still unread.", hints: ["thread.markRead().", "Put it next to moveToArchive().", "Only inside the archive branch."], verify: { cases: [{ dataset: "sample", run: "applyApprovedLabels", expect: [{ type: "threadState", thread: "th-build", inbox: false, unread: false }, { type: "threadState", thread: "th-deals", unread: false }, { type: "threadState", thread: "th-signin", unread: true }, { type: "noSend" }] }] }, solution: { patches: [{ file: "Code.gs", find: "      thread.moveToArchive();", replace: "      thread.moveToArchive();\n      thread.markRead();" }] }, explanation: "Archived mail that stays unread clutters the unread count." },
  ],
  investigations: [
    { id: "d1", title: "The preview will not start", scenario: "Someone added a catch-all rule and now Preview labels stops with an error.", start: "invalid", expected: PREVIEW_LOG, actual: "Error: Label Rules row 7: give at least one of From Contains, Subject Contains or Body Contains.", symptoms: ["No plan", "The error names row 7", "Gmail is fine"], objective: "Find the rule that is refused.", hints: ["Read the error.", "Look at Label Rules row 7.", "What would a rule with no condition match?"], cause: { question: "What is the cause?", options: ["Row 7 has a label but no condition, so it would match every thread", "The search is empty", "The label Misc does not exist", "There are too many rules"], answer: 0 }, fix: { ops: [{ op: "deleteRow", sheet: "Label Rules", row: 7 }] }, verify: { cases: [{ useCurrentState: true, run: "previewLabels", expect: [{ type: "log", equals: PREVIEW_LOG }] }] }, explanation: "A rule that matches everything could archive the whole inbox; the script refuses it.", prevention: "Keep the rules sheet protected and review new rules in the preview." },
    { id: "d2", title: "Every bank email is Security", scenario: "After a change to matchRule(), the monthly bank statement is proposed as Security.", start: "sample", patches: [{ file: "Code.gs", find: "    .every(c => f[c[0]].indexOf(c[1]) >= 0)) || null;", replace: "    .some(c => f[c[0]].indexOf(c[1]) >= 0)) || null;" }], expected: "The statement has no rule.", actual: "Ran without an error, but the log says Proposed 6 label change(s) for 9 threads (2 without a rule, 1 already done) and the statement is labelled Security.", symptoms: ["Two-condition rules catch too much", "More proposals than expected", "Single-condition rules look fine"], objective: "Find why one matching condition is enough.", hints: ["Which rule has two conditions?", "Does the statement's subject contain sign-in?", "Compare every() and some()."], cause: { question: "What is the cause?", options: ["matchRule() uses some(), so a rule matches when any one condition matches", "The subject contains sign-in", "The bank changed its address", "The rules are sorted"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "previewLabels", expect: [{ type: "log", equals: PREVIEW_LOG }, { type: "cell", sheet: "Label Plan", a1: "I10", value: "No rule" }] }] }, explanation: "AND and OR are one word apart in code and very far apart in results.", prevention: "Keep a test with a near miss, like the statement in Tests.gs." },
    { id: "d3", title: "The invoice disappeared", scenario: "After a refactor, the Northwind invoice was labelled Finance and also vanished from the inbox.", start: "sample", patches: [{ file: "Code.gs", find: "    if (r[7] === \"Yes\" && thread.isInInbox()) {", replace: "    if (thread.isInInbox()) {" }], expected: APPLY_LOG, actual: "Ran without an error, but the log says 3 archived and the invoice is no longer in the inbox.", symptoms: ["Threads with Archive No are archived", "Archived count too high", "Labels are right"], objective: "Find why every applied thread is archived.", hints: ["Which column holds Archive?", "What does the condition test now?", "Compare with the rule."], cause: { question: "What is the cause?", options: ["The archive condition no longer checks the Archive column, so every approved thread is archived", "Finance archives by default", "The invoice was read", "Gmail archives labelled threads"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "applyApprovedLabels", expect: [{ type: "log", equals: APPLY_LOG }, { type: "threadState", thread: "th-invoice", inbox: true }] }] }, explanation: "Archiving is reversible, but email you never see is still a missed email.", prevention: "Test a rule with Archive No, as the Finance rule does." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why preview labels instead of using Gmail filters directly?", options: ["You can see exactly which threads would change before anything happens", "Filters cannot label", "Apps Script is faster", "Gmail requires a preview"], answer: 0, explain: "Preview, approve, apply.", misconception: "Filters act silently on every new message.", codeRef: "h4", concept: "Preview then apply" },
    { id: "q2", category: "concept", type: "mc", q: "Why must all filled-in conditions of a rule match?", options: ["Combining conditions makes rules precise and avoids catching unrelated email", "Gmail requires it", "It is faster", "Empty conditions count as a match"], answer: 0, explain: "AND logic.", misconception: "Empty conditions are ignored, not matched.", codeRef: "h2", concept: "AND logic" },
    { id: "q3", category: "method", type: "mc", q: "What does GmailApp.getUserLabelByName(\"Dev/Alerts\") return when the label does not exist?", options: ["null", "A new label", "An error always", "The Dev label"], answer: 0, explain: "The script then creates it.", misconception: "createLabel() is a separate, explicit call.", codeRef: "h5", concept: "Labels" },
    { id: "q4", category: "method", type: "mc", q: "Where does an archived thread go?", options: ["It leaves the inbox but stays in All Mail and its labels", "To the trash", "It is deleted", "To spam"], answer: 0, explain: "moveToInbox() brings it back.", misconception: "Archiving is not deleting.", codeRef: "h5", concept: "Archiving" },
    { id: "q5", category: "prediction", type: "predict", q: "A thread from alerts@bank.example with the subject \"New device sign-in\". Which label is proposed?", answer: "Security", accept: ["Security", "security"], explain: "Both conditions match.", misconception: "Finance needs invoice.", codeRef: "h2", concept: "Matching" },
    { id: "q6", category: "prediction", type: "predict", q: "A thread already labelled Newsletters is still in the inbox, and the Newsletters rule archives. What is its status?", answer: "Proposed", accept: ["Proposed", "proposed"], explain: "The archive part has not happened yet.", misconception: "Having the label is not enough when archiving is set.", codeRef: "h3", concept: "No change" },
    { id: "q7", category: "debugging", type: "error", q: "Threads whose rule says Archive No are archived. Where do you look?", options: ["The archive condition in applyApprovedLabels()", "matchRule()", "The search", "threadFields()"], answer: 0, explain: "Investigation 3.", misconception: "The rules sheet is fine.", codeRef: "h5", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are approvals kept by Thread ID when the plan is rewritten?", options: ["New threads can change the row order, but your decision belongs to the thread", "Row numbers are faster", "Gmail requires IDs", "To delete old rows"], answer: 0, explain: "Stable keys.", misconception: "Row 3 today may be a different thread tomorrow.", codeRef: "h4", concept: "Stable keys" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line so empty conditions are ignored: .filter(c => ____)", answer: "c[1]", accept: ["c[1]", "c[1] !== \"\"", "c[1] != \"\""], explain: "An empty string is falsy.", misconception: "An empty condition would always match with indexOf.", codeRef: "h2", concept: "Filtering" },
    { id: "q10", category: "transfer", type: "short", q: "What else could be sorted with \"rules propose, a person approves, the script applies and logs\"?", answer: "Drive files into folders, tasks into lists, calendar events by colour, form responses by team, support tickets by queue.", rubric: ["Names the items", "Names the rule conditions", "Names the reversible action"], explain: "The pattern is general.", misconception: "It is not only for email.", codeRef: "h5", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "inbox labeling assistant", focus: "how a rule matches, when a change is proposed, and what applying does",
    planVars: { WORK: "our shared support inbox" },
    planTask: "I want a Google Apps Script that previews labels and archive decisions for {{WORK}} from rules in a sheet, and applies only the rows I approve, logging every change. Never delete, send or mark spam.",
    modifyVars: { FEATURES: "A Not Contains column; a Stop rule that leaves a thread alone; a weekly summary of labels applied" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the preview and approval steps.",
    modifyTitle: "Grow the labeling assistant", modifyWhen: "When the rules sheet gets longer.",
    symptom: "Threads that should stay in the inbox are archived",
    constraints: "All conditions must match; first rule wins; preview before applying; explicit Yes; reversible changes only; log every change",
  }),
  tests: [
    { id: "t1", name: "The preview proposes the right labels", kind: "local", dataset: "sample", run: "previewLabels", expect: [{ type: "sheetValues", sheet: "Label Plan", range: "F1:I10", values: DECIDE }, { type: "log", equals: PREVIEW_LOG }], explain: "Rules and statuses." },
    { id: "t2", name: "Previewing keeps approvals and changes nothing", kind: "local", dataset: "sample", runs: ["previewLabels", "previewLabels"], expect: [{ type: "cell", sheet: "Label Plan", a1: "A2", value: "Yes" }, { type: "cell", sheet: "Label Plan", a1: "A6", value: "" }, { type: "gmailUnchanged" }], explain: "Read-only preview." },
    { id: "t3", name: "Only approved rows change Gmail, once", kind: "local", dataset: "sample", runs: ["applyApprovedLabels", "applyApprovedLabels"], expect: [{ type: "threadLabels", thread: "th-deals", labels: ["Newsletters"] }, { type: "threadState", thread: "th-deals", inbox: false }, { type: "threadLabels", thread: "th-signin", labels: [] }, { type: "rowCount", sheet: "Label Log", rows: 4 }, { type: "noSend" }], explain: "Approval and idempotency." },
    { id: "t4", name: "Applying without a plan explains what to do", kind: "local", dataset: "sample", ops: [{ op: "deleteSheet", sheet: "Label Plan" }], run: "applyApprovedLabels", expect: [{ type: "throws", message: "Run Preview labels first." }], explain: "Clear order of steps." },
    { id: "t5", name: "A rule with no condition stops the preview", kind: "local", dataset: "invalid", run: "previewLabels", expect: [{ type: "throws", message: "Label Rules row 7: give at least one" }], explain: "Fail fast." },
    { id: "t6", name: "Larger data: capitals, replies, labelled but not archived", kind: "local", dataset: "larger", run: "previewLabels", expect: [{ type: "js", expr: `${pv("th-caps", 6)} === 'Dev/Alerts'`, expected: "capital letters still match" }, { type: "js", expr: `${pv("th-reply", 6)} === 'Finance' && ${pv("th-reply", 3)} === 'billing@northwind.example'`, expected: "the first message decides" }, { type: "js", expr: `${pv("th-archived-label", 8)} === 'Proposed'`, expected: "labelled but still in the inbox → archive proposed" }], explain: "Real inboxes are messy." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupLabels", "setupLabels", "onOpen"], expect: [{ type: "menu", name: "Labels", items: MENU }, { type: "rowCount", sheet: "Label Rules", rows: 3 }, { type: "sheetExists", sheet: "Label Log" }], explain: "Idempotent setup." },
    { id: "t9", name: "Real Gmail: an approved label is applied", kind: "manual", manual: "Install the script, run setupLabels, set Search to a narrow query such as in:inbox newer_than:2d, run previewLabels, type Yes on one row, run applyApprovedLabels and check the label in Gmail. Remove the label by hand afterwards if you like.", explain: "Labels and archiving are checked in real Gmail." },
  ],
  extension: {
    title: "Undo from the log",
    brief: "Add undoLabels(): for log rows you mark Undo = Yes, remove the label from the thread and move it back to the inbox if it was archived, then mark the log row Undone.",
    requirements: ["Only rows marked Undo = Yes.", "Removes only the label the log names.", "Moves back to the inbox only if the log says Archived.", "Never deletes labels or threads."],
    acceptance: ["Undoing th-build removes Dev/Alerts and returns it to the inbox.", "Running undo twice changes nothing more.", "All existing tests pass."],
    hints: ["thread.removeLabel(label).", "thread.moveToInbox().", "Write Undone in a new column."],
  },
  reflection: ["Which emails would you label first?", "Which rules need two conditions in your inbox?", "What should never be archived automatically?", "Who should approve changes in a shared mailbox?", "How often would you run the preview?"],
  reliability: {
    runTwice: "Approved rows become Applied; a second apply skips them, and a new preview shows No change for them.",
    missingData: "Missing sheets, an empty Search, a bad Max Threads, a rule without a label or without any condition stop the run with a message; a deleted thread becomes Thread not found.",
    serviceFails: "Each approved row is applied and logged before the next one, so a failure part-way leaves a correct log; previewing again shows what is left.",
    permissions: "The current spreadsheet and Gmail (https://mail.google.com/). The script adds labels, creates labels it needs and archives approved threads.",
    resources: "Writes Label Plan and Label Log; adds labels, creates missing labels and archives threads only for approved rows. Never deletes, sends or marks spam.",
    recovery: "Use Label Log: remove the label in Gmail and use Move to inbox for archived threads (or build the undo extension).",
  },
  install: gmailInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupLabels() once: it creates the three sheets with two example rules. Adjust Search to a small part of your inbox first, for example in:inbox newer_than:2d.",
    run: "previewLabels, type Yes on the rows to apply, then applyApprovedLabels (or use the Labels menu after reloading)",
    verify: "Label Plan lists your threads with proposed labels; after applying, the labels appear in Gmail and the changes are in Label Log.",
    troubleshoot: [
      { problem: "Every row says No rule", fix: "Rules match lower-case text contained in the sender address, subject or body. Try a shorter word." },
      { problem: "A nested label appears", fix: "A slash in a label name, such as Dev/Alerts, creates Alerts inside Dev. Use a dash if you want a flat label." },
    ],
    reset: "Remove the practice labels in Gmail (Settings → Labels) and move archived threads back with Move to inbox; clear Label Log and delete Label Plan.",
  }),
  recording: {
    hook: "In this lesson we'll build an inbox labeling assistant with Google Apps Script: rules in a sheet propose labels, you approve them, and only then does Gmail change.",
    objectives: ["Write rules as data", "Match all conditions", "Propose only real changes", "Apply and log approved labels"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Silent filters.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The inbox", show: "Gmail tab.", click: "Run tab → Gmail", type: "", highlight: "", explain: "Nine threads.", expected: "The inbox.", action: { tab: "run", sheet: "@gmail" } },
      { title: "The rules", show: "Label Rules.", click: "Run tab → Label Rules", type: "", highlight: "h2", explain: "Five rows.", expected: "Rules.", action: { tab: "run", sheet: "Label Rules" } },
      { title: "All conditions", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "every(), not some().", expected: "matchRule highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h2", explain: "Ask: which ones have no rule?", expected: "One step per thread.", action: { tab: "code", highlight: "h2", trace: true } },
      { title: "Preview", show: "Run tab.", click: "Function menu → Preview labels → Run", type: "", highlight: "h3", explain: "5 proposed.", expected: "Label Plan.", action: { tab: "run", run: "previewLabels", sheet: "Label Plan" } },
      { title: "Apply", show: "Run tab.", click: "Function menu → Apply the approved rows → Run", type: "", highlight: "h5", explain: "3 labelled, 2 archived.", expected: "The Gmail tab.", action: { tab: "run", run: "applyApprovedLabels", sheet: "@gmail" } },
      { title: "Rule order", show: "Experiment 4.", click: "Experiments → Rule order", type: "", highlight: "h2", explain: "The preview catches it.", expected: "Invoice → Newsletters.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Every bank email is Security", type: "", highlight: "h2", explain: "some() versus every().", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the labeling assistant", type: "", highlight: "", explain: "Not Contains and undo.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a labeling assistant. Next, we'll prepare invitation, confirmation and reminder drafts for an event.",
    optional: "Show the larger dataset: capital letters and a labelled newsletter still in the inbox.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Run setupLabels and complete the authorization.", "Set Search to in:inbox newer_than:2d.", "Run previewLabels and read the plan.", "Type Yes on one row and run applyApprovedLabels.", "Show the label in Gmail and the Label Log row."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Preview and Apply Gmail Labels from a Sheet",
    alt: "Safer Than Filters: Label Your Gmail Inbox with Rules You Approve",
    thumbnail: "A sheet with Proposed rows and a Gmail thread with a new label chip, text \"Preview, then label\".",
    chapters: ["Silent filters", "Rules as rows", "What a rule sees", "All conditions", "Only real changes", "Approve and apply", "The log", "Debug AND and OR", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailThread.addLabel()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-thread#addLabel(GmailLabel)" },
    { label: "GmailThread.moveToArchive()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-thread#moveToArchive()" },
    { label: "GmailApp.createLabel()", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createLabel(String)" },
  ],
  glossary: [
    ["Label", "A Gmail tag; a thread can have many."],
    ["Archive", "Remove from the inbox without deleting."],
    ["Rule", "Conditions and the label they give."],
    ["Condition", "Text that must appear in the sender, subject or body."],
    ["Plan", "Proposed changes that wait for approval."],
    ["Nested label", "A label inside another, written with a slash."],
  ],
};
