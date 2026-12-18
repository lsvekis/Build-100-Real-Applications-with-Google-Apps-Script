import fs from "node:fs";
import { prompts, stubFunctions, webInstall } from "../kit/common.mjs";
import { CAPSTONE_SECTIONS } from "../capstone.mjs";

const DIR = "../../collections/10-professional-capstones/project-100-build-your-own-application/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s100.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { submitClaim: S.submitClaim, decide: S.decide });
const STAGE3 = stubFunctions(SRC, { decide: S.decide });

const D = (iso) => ({ __date: iso });
const C_HEAD = ["ID", "Submitted", "Employee", "Spent on", "Category", "Amount", "Description", "Receipt", "Status", "Reviewer", "Note", "Key"];
const ME = "learner@example.com";
const FIN = "finance@riverside.example";
const ANA = "ana.silva@riverside.example";
const BEN = "ben.okafor@riverside.example";
const MAYA = "maya.chen@riverside.example";
const c = (id, sub, who, spent, cat, amt, desc, rcpt, status, rev, note, key) => [id, D(sub), who, D(spent), cat, amt, desc, rcpt, status, rev || "", note || "", key];
const CLAIMS = [C_HEAD,
  c("C-1", "2026-03-13T15:10:00.000Z", ANA, "2026-03-11T12:00:00.000Z", "Travel", 240, "Train to Ottawa for the client visit", "https://drive.example/receipts/c1.pdf", "Submitted", "", "", "k1mq8x2a9qa"),
  c("C-2", "2026-03-13T16:40:00.000Z", BEN, "2026-03-10T12:00:00.000Z", "Meals", 42, "Lunch with the Lakeview client", "https://drive.example/receipts/c2.pdf", "Submitted", "", "", "k1mq9b7c3wd"),
  c("C-3", "2026-03-05T14:00:00.000Z", MAYA, "2026-03-02T12:00:00.000Z", "Supplies", 85, "Whiteboard markers and flip chart paper", "https://drive.example/receipts/c3.pdf", "Approved", FIN, "", "k1mp2v6d8ze"),
  c("C-4", "2026-03-14T13:20:00.000Z", ME, "2026-03-09T12:00:00.000Z", "Training", 300, "Online Apps Script course", "https://drive.example/receipts/c4.pdf", "Submitted", "", "", "k1mr4n1e5xf"),
  c("C-5", "2026-02-23T18:00:00.000Z", ME, "2026-02-20T12:00:00.000Z", "Meals", 22, "Team breakfast", "", "Rejected", FIN, "Team meals come from the events budget.", "k1mn7h3f2yg")];
const POLICY = [["Category", "Limit", "Receipt over"], ["Travel", 500, 75], ["Meals", 60, 25], ["Supplies", 200, 50], ["Training", 1000, 0]];
const APPROVERS = [["Email", "Name"], [ME, "You (the lesson's user)"], [FIN, "Finance"]];
const AUDIT = [["Time", "User", "Action", "Claim", "Result"],
  [D("2026-02-23T18:00:00.000Z"), ME, "Submit", "C-5", "Submitted"],
  [D("2026-02-24T14:00:00.000Z"), FIN, "Decide", "C-5", "Rejected"],
  [D("2026-03-05T14:00:00.000Z"), MAYA, "Submit", "C-3", "Submitted"],
  [D("2026-03-06T15:30:00.000Z"), FIN, "Decide", "C-3", "Approved"],
  [D("2026-03-13T15:10:00.000Z"), ANA, "Submit", "C-1", "Submitted"],
  [D("2026-03-13T16:40:00.000Z"), BEN, "Submit", "C-2", "Submitted"],
  [D("2026-03-14T13:20:00.000Z"), ME, "Submit", "C-4", "Submitted"]];
const SHEETS = { Claims: CLAIMS, Policy: POLICY, Approvers: APPROVERS, "Audit Log": AUDIT };
const ds = (label, sheets) => ({ label, sheets: Object.assign({}, SHEETS, sheets || {}), gmail: { labels: [], threads: [] } });
const CLAIMS_L = CLAIMS.concat([
  c("C-6", "2026-03-15T10:00:00.000Z", MAYA, "2026-03-13T12:00:00.000Z", "Travel", 64.5, "Taxi to the airport", "", "Submitted", "", "", "k1ms1p4g6vh"),
  c("C-7", "2026-03-15T11:30:00.000Z", BEN, "2026-03-12T12:00:00.000Z", "Supplies", 140, "Headset for client calls", "https://drive.example/receipts/c7.pdf", "Submitted", "", "", "k1ms2q5h7ui"),
  c("C-8", "2026-03-10T09:00:00.000Z", ANA, "2026-03-06T12:00:00.000Z", "Meals", 18.75, "Coffee with a new hire", "", "Approved", ME, "", "k1mq0r6i8tj"),
  c("C-9", "2026-03-16T08:30:00.000Z", ME, "2026-03-15T12:00:00.000Z", "Travel", 120, "Parking for the Hamilton workshop", "https://drive.example/receipts/c9.pdf", "Submitted", "", "", "k1mt3s7j9sk")]);
const POLICY_BAD = [["Category", "Limit", "Receipt over"], ["Travel", 500, 75], ["Meals", "sixty", 25], ["Supplies", 200, 50], ["Training", 1000, 0]];

const CALL = (fn, args, extra) => Object.assign({ run: fn, args: args, client: true }, extra || {});
const FORM = (o) => Object.assign({ key: "k-lesson-0001", spentOn: "2026-03-12", category: "Meals", amount: "18.50", description: "Lunch at the Hamilton workshop", receipt: "" }, o || {});
const OWN = "You cannot decide your own claim. Another approver must review it.";
const NOT_APPR = "Only approvers can decide claims. Ask an owner to add you to the Approvers sheet.";
const NOTE_MSG = "Explain a rejection in the note (at least 5 characters).";
const NEW_NOTE_MSG = "Add a note so the employee knows why (at least 5 characters).";
const LIMIT = "Not submitted: Meals claims are limited to 60.00.";
const POLICY_ERR = "Policy row 3 (Meals) needs numbers in Limit and Receipt over.";
const LASTAUDIT = (action, id, result) => ({ type: "js", expr: "(function(v){ var l = v[v.length - 1]; return l[1] === 'learner@example.com' && l[2] === " + JSON.stringify(action) + " && l[3] === " + JSON.stringify(id) + " && l[4] === " + JSON.stringify(result) + "; })(vals('Audit Log'))", label: "Audit Log: " + action + " " + id, expected: "learner@example.com | " + action + " | " + id + " | " + result });
const HTML = { type: "html", kind: "webapp", title: "Expense claims", includes: ["<h1>Expense claims</h1>", "google.script.run", ".submitClaim(", ".decide(", "nothing is sent automatically"] };
const TOTALS_FN = `/** Logs how many claims, and how much money, each status holds. */
function claimTotals() {
  const by = {};
  claimRows_().forEach(r => {
    const s = String(r[CL.status]);
    by[s] = by[s] || { n: 0, sum: 0 };
    by[s].n++;
    by[s].sum += Number(r[CL.amount]);
  });
  const text = ["Submitted", "Approved", "Rejected"].map(s => s + " " + (by[s] ? by[s].n : 0) + " (" + (by[s] ? by[s].sum : 0).toFixed(2) + ")").join(", ");
  console.log(text);
  return text;
}`;
const DUP = `    if (same) return { id: String(same[CL.id]), status: String(same[CL.status]), repeated: true };
    const copy = rows.find(r => String(r[CL.employee]).toLowerCase() === me_() && dayKey_(r[CL.spentOn]) === claim.spentOn && r[CL.category] === claim.category && Number(r[CL.amount]) === claim.amount && r[CL.status] !== "Rejected");
    if (copy) throw new Error("This looks like a copy of " + copy[CL.id] + ". Change the claim or contact finance.");`;
const RCPT_OK = String.raw`!/^https:\/\/\S+$/.test(c.receipt)`;
const RCPT_BAD = String.raw`!/^https?:\/\/\S+$/.test(c.receipt)`;
const TRACE = JSON.stringify([
  ["doGet", "Claims.html", "the form, my claims and the queue"],
  ["myView", "learner@example.com, an approver", "2 claims of mine, 2 to decide"],
  ["submitClaim (Meals 18.50)", "claimProblems_ against Policy", "no problems"],
  ["submitClaim", "key k-lesson-0001 is new", "C-6 Submitted, audit row"],
  ["submitClaim again", "same key", "C-6 returned, no new row"],
  ["decide(C-1, Approved)", "approver, not Ana, status Submitted", "Approved, draft to Ana"],
  ["decide(C-4, Approved)", "C-4 is my own claim", "refused"],
]);
const SECTION_LIST = CAPSTONE_SECTIONS.map((s, i) => (i + 1) + ". " + s.title).join("; ");

export default {
  number: 100,
  difficulty: "Advanced",
  learningMinutes: 150,
  quickVideoMinutes: 14,
  completeVideoMinutes: 45,
  description: "The final project has two parts. First, a fully implemented reference capstone: Expense Claims, a web app over a Google Sheet where employees submit claims, the Policy sheet's limits and receipt rules are checked on the server, each submission is recorded once by its key, approvers decide claims but never their own, each decision prepares a Gmail draft, and every action is audited. CAPSTONE.md documents it in thirteen parts. Second, the capstone builder: a page where you plan, document and export your own application in the same thirteen parts, saved in your browser.",
  problem: "A working script is not yet a professional application. Employers and clients look for the parts around the code: a defined problem, testable requirements, a data model, the fewest services and scopes, tests, a security review, documentation, a deployment plan and a clear demonstration.",
  audience: "Everyone finishing the academy, and developers preparing a portfolio piece or a first application for their team.",
  value: "A reference you can read end to end, and your own documented, tested application ready to show.",
  preview: "With the sample data you are an approver with two claims of your own (C-4 Submitted, C-5 Rejected) and two colleagues' claims to decide (C-1 and C-2). Submitting Meals 18.50 creates C-6; sending the same form again returns C-6 without a second row. Meals 75.00 is refused with the 60.00 limit. Approving C-1 records you as the reviewer and prepares a draft to Ana. Approving C-4, your own claim, is refused. The capstone builder then walks you through the same thirteen parts for your own idea.",
  prerequisites: ["Projects 51–60 (web apps and google.script.run).", "Projects 81–90 (idempotency, locks, approvals and audit logs).", "Project 99 (a complete application with reviewers)."],
  services: ["HtmlService", "SpreadsheetApp", "GmailApp", "LockService", "Session", "Utilities"],
  builder: {
    title: "Build your own application",
    text: "The capstone builder takes you through the thirteen parts of a professional application: " + SECTION_LIST + ". Each part explains why it matters, has questions to answer and a checklist, and can show the Expense Claims reference text as an example. Your plan is saved in this browser only; export it as a Markdown portfolio document, or copy an AI planning prompt built from it. Build the code in the Laboratory or the AI Studio, then in a real test copy of Google Sheets.",
    sections: CAPSTONE_SECTIONS.map(s => s.title),
  },
  learningObjectives: [
    "Read a complete application through its thirteen professional parts, from problem to portfolio.",
    "Keep business rules in a configuration sheet and enforce them on the server.",
    "Make submissions idempotent with a client key and a script lock.",
    "Separate duties: approvers decide, but never their own claims.",
    "Choose the deployment (execute as, access) that matches the security review.",
    "Plan, document, test and export your own application with the capstone builder.",
  ],
  concepts: {
    js: [
      { name: "A key per form", text: "The page makes a random key; the server returns the existing claim for a key it has seen." },
      { name: "Date keys (yyyy-MM-dd)", text: "Dates are compared as text keys and counted with Date.UTC, so time zones cannot shift a day." },
      { name: "Array.find() and findIndex()", text: "Find a claim by key or ID." },
      { name: "try … finally", text: "The lock is always released." },
      { name: "textContent in the page", text: "Descriptions and notes are shown as text, never as HTML." },
    ],
    services: [
      { name: "doGet() and HtmlTemplate", text: "The claims page." },
      { name: "Session.getActiveUser()", text: "Who is signed in; empty means not in the organization." },
      { name: "LockService", text: "One submission or decision at a time." },
      { name: "GmailApp.createDraft()", text: "Decision emails as drafts; nothing is sent." },
    ],
    classes: [
      { name: "Claims row", text: "ID | Submitted | Employee | Spent on | Category | Amount | Description | Receipt | Status | Reviewer | Note | Key." },
      { name: "Policy row", text: "Category | Limit | Receipt over." },
      { name: "Audit Log row", text: "Time | User | Action | Claim | Result." },
    ],
    methods: [
      { name: "HtmlService.createTemplateFromFile(filename)", returns: "HtmlTemplate", params: "String", text: "The claims page.", context: "HTML", doc: "https://developers.google.com/apps-script/reference/html/html-service#createTemplateFromFile(String)" },
      { name: "Session.getActiveUser()", returns: "User", params: "", text: "The signed-in person.", context: "Base", doc: "https://developers.google.com/apps-script/reference/base/session#getActiveUser()" },
      { name: "LockService.getScriptLock()", returns: "Lock", params: "", text: "Serialises submissions and decisions.", context: "Lock", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "The decision email, as a draft.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "Date keys.", context: "Utilities", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
      { name: "Sheet.appendRow(rowContents)", returns: "Sheet", params: "Object[]", text: "New claims and audit rows.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
    ],
    mistakes: [
      "Checking limits only in the page, where anyone can change them.",
      "Letting a double click or a retry create a second claim.",
      "Letting people approve their own requests.",
      "Deploying as the user accessing the app, so every employee needs edit access to the sheet.",
      "Writing a capstone with no problem statement, tests or security review.",
    ],
    limitations: [
      "Receipts are links; the application does not read or store them.",
      "Session.getActiveUser() returns an email only for people in the same Google Workspace organization as the owner; anyone else is refused.",
      "Drafts are created in the owner's mailbox; finance reviews and sends them.",
      "In the lesson the page runs in a simulated preview with fictional people; the builder keeps your plan in this browser only.",
    ],
  },
  requirements: [
    "doGet() serves Claims.html; myView() returns the person's own claims and, for approvers, the claims of others waiting for a decision.",
    "submitClaim(form): a signed-in person and a key of 8 to 64 characters; claimProblems_ checks category, amount, limit, receipt, date and description against the Policy sheet; under a lock a known key returns its claim, otherwise a Submitted row and an audit row are added.",
    "decide(id, decision, note): approvers only; Approved or Rejected; a rejection needs a note; under a lock, the same decision again is returned, other decided claims are refused, and nobody decides their own claim; the decision, reviewer and note are written, a Gmail draft is prepared and an audit row added.",
    "The page shows everything as text and says that nothing is sent automatically.",
    "Tests.gs covers the rules; CAPSTONE.md documents all thirteen parts; the builder page exports your own plan.",
  ],
  entry: "doGet",
  functions: [
    { name: "doGet", label: "Open the claims page (web app)", file: "Code.gs" },
    { name: "myView", label: "My claims and queue (called by the page)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupClaims", label: "Create the four sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Web app, policy checks, idempotent submissions, decisions, drafts and audit" },
    { name: "Claims.html", path: "solution/Claims.html", role: "The web page" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no sheets, no email)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Claims, Policy, Approvers and Audit Log" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and web app settings", runnable: false },
    { name: "CAPSTONE.md", path: "solution/CAPSTONE.md", role: "The reference capstone documented in thirteen parts", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Claims",
  outputSheet: "Audit Log",
  datasets: {
    sample: ds("Sample (five claims: three waiting, one approved, one rejected)"),
    larger: ds("Larger (nine claims, including one approved by you and one taxi without a receipt)", { Claims: CLAIMS_L }),
    invalid: ds("Invalid (the Policy sheet's Meals limit is typed as the word sixty)", { Policy: POLICY_BAD }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "The claims page (simulated web app)", dataset: "sample", run: "doGet", text: "A page titled Expense claims with the claim form, My claims and, for approvers, Claims to decide with Approve and Reject.", expect: [HTML] },
    { label: "Execution log of runAllTests", dataset: "sample", run: "runAllTests", text: "10 passed, 0 failed", expect: [{ type: "log", includes: "10 passed, 0 failed" }] },
  ],
  uiJourneys: [
    { name: "submit a claim", run: "doGet", steps: [{ fill: ["#spentOn", "2026-03-12"] }, { select: ["#category", "Meals"] }, { fill: ["#amount", "18.50"] }, { fill: ["#description", "Lunch at the Hamilton workshop"] }, { click: "#submit" }, { expect: ["#status", "C-6 Submitted"] }, { expectCell: ["Claims", "A7", "C-6"] }, { expectCell: ["Claims", "I7", "Submitted"] }] },
    { name: "approve a colleague's claim", run: "doGet", steps: [{ select: ["#claim", "C-1"] }, { click: "#approve" }, { expect: ["#status", "C-1 Approved. An email draft is ready"] }, { expectCell: ["Claims", "I2", "Approved"] }, { expectCell: ["Claims", "J2", ME] }] },
    { name: "a rejection needs a note", run: "doGet", steps: [{ select: ["#claim", "C-2"] }, { click: "#reject" }, { expect: ["#status.error", NOTE_MSG] }, { fill: ["#note", "Client lunches come from the sales budget."] }, { click: "#reject" }, { expect: ["#status", "C-2 Rejected"] }, { expectCell: ["Claims", "I3", "Rejected"] }] },
  ],
  config: {
    sheets: ["Claims (ID | Submitted | Employee | Spent on | Category | Amount | Description | Receipt | Status | Reviewer | Note | Key)", "Policy (Category | Limit | Receipt over)", "Approvers (Email | Name)", "Audit Log (Time | User | Action | Claim | Result)"],
    values: [{ key: "maxAgeDays", value: "60", note: "CLAIMS: how old a claim may be" }, { key: "minDescription / maxDescription", value: "5 / 200", note: "CLAIMS: description length" }, { key: "minNote", value: "5", note: "CLAIMS: a rejection's note" }, { key: "Web app", value: "Execute as me; access within your organization", note: "Employees never need the spreadsheet" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. No external service is called.",
  },
  architecture: {
    stages: [
      { id: "page", label: "Web page", kind: "data", highlight: "h6", input: "doGet, myView", output: "Form, my claims, queue", methods: ["HtmlService.createTemplateFromFile()", "google.script.run"], text: "Text only; a key per form.", errors: "" },
      { id: "who", label: "Who is signed in", kind: "process", highlight: "h4", input: "Session", output: "An email in the organization", methods: ["Session.getActiveUser()"], text: "Empty means refused.", errors: "Sign in" },
      { id: "rules", label: "Policy rules", kind: "process", highlight: "h2", input: "Claim and Policy sheet", output: "A list of problems", methods: ["Utilities.formatDate()"], text: "Limits, receipts, dates.", errors: "Not submitted" },
      { id: "submit", label: "Record once", kind: "process", highlight: "h1", input: "Claim with a key", output: "Submitted row, audit", methods: ["LockService.getScriptLock()", "Sheet.appendRow()"], text: "A known key returns its claim.", errors: "busy" },
      { id: "decide", label: "Decide", kind: "output", highlight: "h3", input: "Claim, decision, note", output: "Decision, draft, audit", methods: ["GmailApp.createDraft()"], text: "Approvers only, never their own.", errors: "You cannot decide your own claim" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Each submission is recorded once", file: "Code.gs", start: "function submitClaim(form) {", end: "    if (same) return { id: String(same[CL.id]), status: String(same[CL.status]), repeated: true };",
      explain: "The form's key is checked, then the claim is checked against the policy. Under the lock, a key that is already in the Claims sheet returns that claim instead of adding a row.",
      why: "A double click, a slow network or a retry sends the same form again; the person must still get one claim.",
      input: "The same form twice (key k-lesson-0001)", output: "C-6 once; the second call returns C-6 with repeated: true",
      methods: ["LockService.getScriptLock()", "Array.find()"], concepts: ["idempotency", "client keys"],
      risks: "Without the key check every retry adds a claim, and finance pays twice (Investigation 3).",
      modify: "Refuse an exact copy of an earlier claim (Exercise 5)." },
    { id: "h2", title: "The rules live in the Policy sheet", file: "Code.gs", start: "function claimProblems_(c, policy, today) {", end: "  if (c.description.length < CLAIMS.minDescription || c.description.length > CLAIMS.maxDescription) out.push(\"the description must be \" + CLAIMS.minDescription + \" to \" + CLAIMS.maxDescription + \" characters\");",
      explain: "Every rule a claim breaks is collected: category, amount, the category's limit, a receipt over the receipt amount, the date format, future dates, age and description length. Dates are compared as yyyy-MM-dd keys.",
      why: "Finance changes limits as rows; the code applies them the same way for everyone, and tells people every problem at once.",
      input: "Meals 75.00 with an http:// receipt", output: "Meals claims are limited to 60.00; a receipt link (https://…) is needed over 25.00",
      methods: ["RegExp.test()", "Date.UTC()"], concepts: ["configuration as data", "validation"],
      risks: "A receipt pattern that accepts http:// lets unencrypted links through (Exercise 4).",
      modify: "Raise the Meals limit (Experiment 1)." },
    { id: "h3", title: "Approvers decide, never their own", file: "Code.gs", start: "function decide(id, decision, note) {", end: "    if (String(r[CL.employee]).toLowerCase() === me) throw new Error(\"You cannot decide your own claim. Another approver must review it.\");",
      explain: "Only emails in Approvers may decide. A rejection needs a note. Under the lock, the same decision again changes nothing, a claim decided differently is refused with who decided it, and the employee can never be the approver.",
      why: "Separation of duties is a basic financial control: the person who benefits never approves.",
      input: "Approve C-4 (your own claim)", output: OWN,
      methods: ["Session.getActiveUser()", "LockService.getScriptLock()"], concepts: ["authorization", "separation of duties"],
      risks: "Without the own-claim check an approver can approve their own expenses (Investigation 2).",
      modify: "Change the rejection message (Exercise 2)." },
    { id: "h4", title: "Who is signed in", file: "Code.gs", start: "function me_() {", end: "  if (!email) throw new Error(\"Sign in with your organization account to use Expense claims.\");",
      explain: "The web app executes as its owner, so Session.getActiveUser() returns the visitor's email only when they are in the same Google Workspace organization. An empty email is refused.",
      why: "Executing as the owner means employees never need edit access to the sheet, so nobody can bypass the rules by editing cells.",
      input: "learner@example.com", output: "learner@example.com",
      methods: ["Session.getActiveUser()"], concepts: ["identity", "deployment"],
      risks: "Treating an empty email as a valid user would let unknown visitors submit and decide.",
      modify: "Remove yourself from Approvers (Experiment 2)." },
    { id: "h5", title: "A broken policy row stops everything", file: "Code.gs", start: "function readPolicy_() {", end: "    if (!(isFinite(limit) && limit > 0 && isFinite(receiptOver) && receiptOver >= 0)) throw new Error(\"Policy row \" + (i + 2) + \" (\" + name + \") needs numbers in Limit and Receipt over.\");",
      explain: "Each Policy row becomes { limit, receiptOver }. A limit that is not a positive number, or a receipt amount that is not a number, stops with the row and category named.",
      why: "A limit typed as text would silently allow any amount; failing loudly is safer than guessing.",
      input: "Meals limit typed as sixty", output: POLICY_ERR,
      methods: ["Range.getValues()"], concepts: ["configuration checks", "fail safe"],
      risks: "Number(\"sixty\") is NaN, and every comparison with NaN is false, so no limit would apply (Investigation 1).",
      modify: "Require a receipt for every Travel claim (Experiment 3)." },
    { id: "h6", title: "The page keeps its key until a claim is recorded", file: "Claims.html", start: "      el(\"submit\").onclick = function () {", end: "          key = newKey();",
      explain: "The buttons are disabled while a request runs. The form is sent with the current key; only after the server confirms a claim does the page make a new key. A failure keeps the key, so trying again is safe.",
      why: "The key ties every retry of one form to one claim.",
      input: "Submit, then the server confirms C-6", output: "C-6 Submitted; a new key for the next claim",
      methods: ["google.script.run", "textContent"], concepts: ["safe retries", "web interface"],
      risks: "Making a new key on every click would turn each retry into a new claim.",
      modify: "Show the claim's amount in the status line." },
  ],
  buildSteps: [
    { title: "Read the capstone and the data", action: "Open Claims, Policy, Approvers and Audit Log, then read CAPSTONE.md on the Code tab.", control: "Data tab", data: "Five claims, four categories, two approvers.", expected: "Which of the waiting claims is your own?", explain: "C-4.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [{ type: "cell", sheet: "Claims", a1: "C5", value: ME }] } },
    { title: "Check the rules", action: "Write claimProblems_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Tests.gs passes: 10 passed, 0 failed.", explain: "Every rule, from the Policy sheet.", checkpoint: { label: "The rules are checked", cases: [{ dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 10 }] }] } },
    { title: "Record each claim once", action: "Write submitClaim(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "The same form twice gives one row, C-6.", explain: "The key and the lock.", checkpoint: { label: "Claims are recorded once", cases: [{ runs: ["submitClaim", "submitClaim"], args: [FORM()], client: true, dataset: "sample", expect: [{ type: "rowCount", sheet: "Claims", rows: 7 }, { type: "cell", sheet: "Claims", a1: "A7", value: "C-6" }, { type: "returnIncludes", text: "\"repeated\":true" }] }, CALL("submitClaim", [FORM({ amount: "75" })], { dataset: "sample", expect: [{ type: "throws", message: "Not submitted: Meals claims are limited to 60.00; a receipt link (https://…) is needed over 25.00." }] })] } },
    { title: "Decide claims", action: "Write decide(). Click Check Step, then Run Application and approve C-1.", control: "Check Step", code: "@solution", expected: "C-1 approved by you with a draft to Ana; your own C-4 refused.", explain: "Approvers only, never their own.", checkpoint: { label: "Decisions are controlled", cases: [CALL("decide", ["C-1", "Approved", ""], { dataset: "sample", expect: [{ type: "cell", sheet: "Claims", a1: "I2", value: "Approved" }, { type: "draftCount", count: 1 }, LASTAUDIT("Decide", "C-1", "Approved")] }), CALL("decide", ["C-4", "Approved", ""], { dataset: "sample", expect: [{ type: "throws", message: OWN }] })] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Raise the Meals limit", start: "sample", predict: { question: "Finance raises the Meals limit to 100. What happens to a Meals claim of 75.00 with a receipt?", choices: ["Submitted", "Refused: over the limit", "Waiting for finance"], answer: "Submitted" }, change: "Set Policy B3 to 100.", ops: [{ op: "setCell", sheet: "Policy", a1: "B3", value: 100 }], ...CALL("submitClaim", [FORM({ amount: "75", receipt: "https://drive.example/receipts/new.pdf" })]), expected: "The same claim is now within the rules.", expect: [{ type: "returnIncludes", text: "\"status\":\"Submitted\"" }, { type: "cell", sheet: "Claims", a1: "F7", value: 75 }], explain: "Limits are data: finance changes them without a developer." },
    { id: "e2", title: "Not an approver", start: "sample", predict: { question: "You are removed from Approvers. What happens when you approve C-1?", choices: ["Refused: only approvers can decide", "Approved", "A draft only"], answer: "Refused: only approvers can decide" }, change: "Clear Approvers A2.", ops: [{ op: "setCell", sheet: "Approvers", a1: "A2", value: "" }], ...CALL("decide", ["C-1", "Approved", ""]), expected: "The server refuses; nothing is written.", expect: [{ type: "throws", message: NOT_APPR }], explain: "Who may decide is checked on the server, every time." },
    { id: "e3", title: "A receipt for every Travel claim", start: "sample", predict: { question: "Travel's Receipt over becomes 0. Can you claim a 40.00 taxi without a receipt?", choices: ["No: a receipt link is needed over 0.00", "Yes: it is under 75", "Only with a note"], answer: "No: a receipt link is needed over 0.00" }, change: "Set Policy C2 to 0.", ops: [{ op: "setCell", sheet: "Policy", a1: "C2", value: 0 }], ...CALL("submitClaim", [FORM({ category: "Travel", amount: "40", description: "Taxi to the client office" })]), expected: "Refused until a receipt link is added.", expect: [{ type: "throws", message: "Not submitted: a receipt link (https://…) is needed over 0.00." }], explain: "The same rule, a different threshold, no code change." },
    { id: "e4", title: "Claims within a week", start: "sample", predict: { question: "maxAgeDays becomes 7. Can you claim something from 2 March (14 days ago)?", choices: ["No: claims must be made within 7 days", "Yes", "Only Travel"], answer: "No: claims must be made within 7 days" }, change: "Set CLAIMS.maxAgeDays to 7.", patches: [{ file: "Code.gs", find: "  maxAgeDays: 60,", replace: "  maxAgeDays: 7," }], ...CALL("submitClaim", [FORM({ spentOn: "2026-03-02" })]), expected: "Refused with the new limit in the message.", expect: [{ type: "throws", message: "Not submitted: claims must be made within 7 days." }], explain: "Settings that rarely change can live in the CLAIMS object; the message uses the same value." },
    { id: "e5", title: "Someone else's claim", start: "sample", predict: { question: "C-4's Employee is changed to sam@riverside.example. Can you approve C-4 now?", choices: ["Yes: it is no longer your own", "No: it is still refused", "Only finance can"], answer: "Yes: it is no longer your own" }, change: "Set Claims C5 to sam@riverside.example.", ops: [{ op: "setCell", sheet: "Claims", a1: "C5", value: "sam@riverside.example" }], ...CALL("decide", ["C-4", "Approved", ""]), expected: "Approved; the draft goes to Sam.", expect: [{ type: "cell", sheet: "Claims", a1: "I5", value: "Approved" }, { type: "draftCount", count: 1 }], explain: "The rule compares the claim's employee with the approver. That is why employees must never be able to edit the sheet: the app executes as its owner." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the capstone", objective: "Explain its main decisions.", instructions: "Run the application, read CAPSTONE.md and the highlights, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at Claims to decide.", "Read the Security review in CAPSTONE.md.", "Read submitClaim()."], verify: { answers: [{ q: "How many claims can you decide on the sample?", accept: ["2", "two"] }, { q: "Which sheet holds the limits?", accept: ["Policy", "policy", "the Policy sheet"] }, { q: "What does the page send with every form so a retry makes no second claim?", accept: ["a key", "key", "the key", "a submission key", "submission key"] }] }, solution: { text: "2 (C-1 and C-2); Policy; a key." }, explanation: "Configuration, idempotency and separation of duties." },
    { id: "x2", kind: "modify", title: "A kinder rejection message", objective: "Change a server message.", instructions: "Make the message for a rejection without a note say: " + NEW_NOTE_MSG, starter: { dataset: "sample", code: "solution" }, expected: "Rejecting without a note shows the new message.", hints: ["Find Explain a rejection.", "It is in decide().", "Keep CLAIMS.minNote in the message."], verify: { cases: [CALL("decide", ["C-1", "Rejected", ""], { dataset: "sample", expect: [{ type: "throws", message: NEW_NOTE_MSG }] })] }, solution: { patches: [{ file: "Code.gs", find: "\"Explain a rejection in the note (at least \"", replace: "\"Add a note so the employee knows why (at least \"" }] }, explanation: "Server messages are shown in the page as they are." },
    { id: "x3", kind: "build", title: "Totals by status", objective: "Report from the data.", instructions: "Add claimTotals(): on the sample it logs Submitted 3 (582.00), Approved 1 (85.00), Rejected 1 (22.00)", starter: { dataset: "sample", code: "solution" }, expected: "Submitted 3 (582.00), Approved 1 (85.00), Rejected 1 (22.00)", hints: ["Use claimRows_().", "Count and add Amount by Status.", "toFixed(2) for money."], verify: { cases: [{ dataset: "sample", run: "claimTotals", expect: [{ type: "log", equals: "Submitted 3 (582.00), Approved 1 (85.00), Rejected 1 (22.00)" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function isApprover_(email, approvers) {", replace: TOTALS_FN + "\n\nfunction isApprover_(email, approvers) {" }] }, explanation: "A small report tells finance what is waiting." },
    { id: "x4", kind: "test", title: "Test the receipt link", objective: "Protect a security rule.", instructions: "Add a test: a Meals claim of 30 with the receipt http://example.com/r.pdf is refused. Verify runs your tests on the real code and on a version that accepts http:// links.", starter: { dataset: "sample", code: "solution" }, expected: "11 passed, 0 failed; the broken version fails.", hints: ["Copy the receipt test.", "Use an http:// link.", "Expect the same problem."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 11 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: RCPT_OK, replace: RCPT_BAD }], expect: [{ type: "log", notIncludes: " 0 failed", label: "Your tests catch http:// receipt links" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"a zero amount is refused\"", replace: "    test_(\"an http receipt link is refused\", () => {\n      assertEqual_(claimProblems_(claim({ amount: 30, receipt: \"http://example.com/r.pdf\" }), policy, today), [\"a receipt link (https://…) is needed over 25.00\"]);\n    }),\n    test_(\"a zero amount is refused\"" }] }, explanation: "Each security rule needs a test that fails when the rule is weakened." },
    { id: "x5", kind: "extend", title: "Refuse copies", objective: "Add a server-side rule.", instructions: "In submitClaim, after the key check, refuse a claim with the same employee, date, category and amount as one that is not Rejected: This looks like a copy of C-4. Change the claim or contact finance.", starter: { dataset: "sample", code: "solution" }, expected: "Your Training 300.00 on 2026-03-09 is refused as a copy of C-4; 250.00 is submitted.", hints: ["Use rows inside the lock.", "Compare dayKey_(r[CL.spentOn]) with claim.spentOn.", "Skip Rejected claims."], verify: { cases: [CALL("submitClaim", [FORM({ key: "k-lesson-0009", spentOn: "2026-03-09", category: "Training", amount: "300", description: "Online Apps Script course", receipt: "https://drive.example/receipts/c4.pdf" })], { dataset: "sample", expect: [{ type: "throws", message: "This looks like a copy of C-4. Change the claim or contact finance." }] }), CALL("submitClaim", [FORM({ key: "k-lesson-0010", spentOn: "2026-03-09", category: "Training", amount: "250", description: "Workshop seat", receipt: "https://drive.example/receipts/x.pdf" })], { dataset: "sample", expect: [{ type: "returnIncludes", text: "\"id\":\"C-6\"" }] })] }, solution: { patches: [{ file: "Code.gs", find: "    if (same) return { id: String(same[CL.id]), status: String(same[CL.status]), repeated: true };", replace: DUP }] }, explanation: "The key stops retries of one form; this rule stops the same expense being entered twice in two forms." },
  ],
  investigations: [
    { id: "d1", title: "The claims page will not open", scenario: "After finance edited the Policy sheet, the page shows an error instead of the claims.", start: "invalid", run: "myView", expected: "My claims and the queue", actual: POLICY_ERR, symptoms: ["Every user sees the same message", "The message names row 3", "Nothing was written"], objective: "Find the configuration problem and fix it.", hints: ["Open the Policy sheet.", "Read row 3.", "What does Number(\"sixty\") give?"], cause: { question: "What is the cause?", options: ["The Meals limit is the word sixty, not a number, so readPolicy_ stops", "The Approvers sheet is empty", "The page lost its key", "The lock is busy"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Policy", a1: "B3", value: 60 }] }, verify: { cases: [CALL("myView", [], { useCurrentState: true, expect: [{ type: "returnIncludes", text: "\"Meals\"" }] })] }, explanation: "Type 60 in Policy B3. Stopping with the row named is better than silently allowing any Meals amount.", prevention: "Use data validation (number greater than 0) on the Limit column." },
    { id: "d2", title: "An approver approved their own claim", scenario: "The audit shows C-4 approved by learner@example.com, who also submitted it.", start: "sample", patches: [{ file: "Code.gs", find: "    if (String(r[CL.employee]).toLowerCase() === me) throw new Error(\"You cannot decide your own claim. Another approver must review it.\");\n", replace: "" }], run: "doGet", expected: "Deciding your own claim is refused", actual: "C-4 is Approved by its own author", symptoms: ["Employee and Reviewer are the same email", "The Audit Log has Submit and Decide by the same person", "No error was shown"], objective: "Find why separation of duties did not hold.", hints: ["Approve C-4.", "Which checks does decide() run?", "Which one is missing?"], cause: { question: "What is the cause?", options: ["decide() no longer compares the claim's employee with the approver", "The Approvers sheet is wrong", "The key was reused", "Gmail approved it"], answer: 0 }, fix: { solution: true }, verify: { cases: [CALL("decide", ["C-4", "Approved", ""], { dataset: "sample", expect: [{ type: "throws", message: OWN }] })] }, explanation: "Restore the check, set C-4 back to Submitted and ask another approver to review it.", prevention: "Keep a test that approving your own claim is refused." },
    { id: "d3", title: "One claim, two rows", scenario: "Ana's train ticket appears twice after her connection dropped and she clicked Submit again.", start: "sample", patches: [{ file: "Code.gs", find: "    if (same) return { id: String(same[CL.id]), status: String(same[CL.status]), repeated: true };\n", replace: "" }], run: "doGet", expected: "The same form gives one claim", actual: "Two claims with the same Key", symptoms: ["Both rows have the same Key", "Two Submit rows in the Audit Log", "Finance nearly paid twice"], objective: "Find why the retry made a second claim.", hints: ["Submit the same form twice.", "What should happen to a known key?", "Is that line still there?"], cause: { question: "What is the cause?", options: ["submitClaim no longer returns the existing claim for a known key", "The page made a new key", "The lock failed", "The Policy changed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ runs: ["submitClaim", "submitClaim"], args: [FORM()], client: true, dataset: "sample", expect: [{ type: "rowCount", sheet: "Claims", rows: 7 }] }] }, explanation: "The key is the record that this form was already received. Restore the check and reject the duplicate row.", prevention: "Keep a test that submits the same form twice." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the page send a key with every form?", options: ["So a retry of the same form returns the same claim instead of adding a row", "To encrypt the claim", "Google requires it", "To sort the claims"], answer: 0, explain: "Idempotency.", misconception: "Disabling the button is not enough: networks retry.", codeRef: "h1", concept: "Idempotency" },
    { id: "q2", category: "concept", type: "mc", q: "Why must an approver never decide their own claim?", options: ["Separation of duties: the person who benefits never approves", "It is slower", "Gmail cannot draft to yourself", "The lock forbids it"], answer: 0, explain: "A basic financial control.", misconception: "Trusting people is not a control.", codeRef: "h3", concept: "Separation of duties" },
    { id: "q3", category: "method", type: "mc", q: "Which call prepares the decision email without sending it?", options: ["GmailApp.createDraft(recipient, subject, body)", "GmailApp.sendEmail(recipient, subject, body)", "MailApp.sendEmail(message)", "GmailApp.getDrafts()"], answer: 0, explain: "Drafts only.", misconception: "Sending automatically removes the human check.", codeRef: "h3", concept: "Drafts" },
    { id: "q4", category: "method", type: "mc", q: "The web app executes as its owner. When does Session.getActiveUser().getEmail() return the visitor's email?", options: ["When the visitor is in the same Google Workspace organization as the owner", "Always", "Never", "Only for Gmail users"], answer: 0, explain: "Otherwise it is empty, and me_() refuses.", misconception: "Identity depends on the deployment.", codeRef: "h4", concept: "Identity" },
    { id: "q5", category: "prediction", type: "predict", q: "You submit the same form twice on the sample. How many data rows does Claims have?", answer: "6", accept: ["6", "six"], explain: "Five plus C-6, once.", misconception: "The second call returns C-6.", codeRef: "h1", concept: "Idempotency" },
    { id: "q6", category: "prediction", type: "predict", q: "A Supplies claim of 60.00 without a receipt. What is the last number in the refusal?", answer: "50.00", accept: ["50.00", "50"], explain: "Supplies needs a receipt over 50.00.", misconception: "The receipt rule differs by category.", codeRef: "h2", concept: "Policy" },
    { id: "q7", category: "debugging", type: "mc", q: "Every user sees \"Policy row 4 (Supplies) needs numbers in Limit and Receipt over.\" What do you check first?", options: ["Row 4 of the Policy sheet", "The Approvers sheet", "The web app URL", "Gmail drafts"], answer: 0, explain: "The message names the row.", misconception: "Good messages point to the fix.", codeRef: "h5", concept: "Configuration" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does the app execute as its owner instead of as the user accessing it?", options: ["So employees never need edit access to the sheet and cannot bypass the rules", "It is faster", "Users cannot authorize web apps", "To hide the page"], answer: 0, explain: "Rules hold only if the sheet cannot be edited around them.", misconception: "Executing as the user means every user can edit the data.", codeRef: "h4", concept: "Deployment" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the setting that limits how old a claim may be: CLAIMS._________", answer: "maxAgeDays", accept: ["maxAgeDays", "CLAIMS.maxAgeDays"], explain: "60 by default.", misconception: "Rarely changed settings live in one object.", codeRef: "h2", concept: "Configuration" },
    { id: "q10", category: "transfer", type: "short", q: "Describe your own capstone in the thirteen parts' terms: the problem, two must-have requirements, the sheets, the services and scopes, one test, one security control and how you would deploy it.", answer: "For example an equipment loan desk: equipment is lost because loans are on paper; must record each loan once and refuse loans of equipment already out; sheets Equipment, Loans, Staff and Audit Log; HtmlService, SpreadsheetApp, LockService and Session with spreadsheets.currentonly and userinfo.email; a test that a second loan of the same item is refused; only staff in the sheet can return items; execute as me, access within the organization, a test deployment first.", rubric: ["Problem", "Requirements", "Data model", "Services and scopes", "Test", "Security control", "Deployment"], explain: "The capstone builder walks through each part.", misconception: "A capstone is more than its code.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "expense claims web app (reference capstone)", focus: "how the key, the policy checks, separation of duties, drafts and the audit log fit together, and how CAPSTONE.md documents them",
    planVars: { DATA: "our team's expense claims" },
    planTask: "I want a Google Apps Script web app over {{DATA}}: employees submit claims; limits and receipt rules come from a Policy sheet and are checked on the server; each form carries a key so retries never create a second claim; approvers decide but never their own claims; decisions create Gmail drafts, never send; every action is audited. Plan it in thirteen parts: problem, requirements, architecture, data model, services, implementation, testing, security review, documentation, deployment, AI-assisted development, demonstration and portfolio.",
    modifyVars: { FEATURES: "A monthly total per employee with a limit; a Reports sheet of approved claims by category; a Pending reminder draft for claims waiting more than 3 days" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the Policy sheet as the source of rules, server-side checks, the submission key and lock, approvers only and never their own claims, drafts only, the Audit Log and execute-as-owner deployment.",
    modifyTitle: "Grow the capstone", modifyWhen: "When finance asks for more.",
    symptom: "One claim appears twice in the Claims sheet",
    constraints: "doGet page with textContent only; claimProblems_ from the Policy sheet; one claim per form key under a lock; approvers only and never their own claims; rejection needs a note; Gmail drafts only; Audit Log for every action; execute as owner, access within the organization",
  }),
  tests: [
    { id: "t1", name: "Submitting a claim", kind: "local", ...CALL("submitClaim", [FORM()], { dataset: "sample" }), expect: [{ type: "returnIncludes", text: ["\"id\":\"C-6\"", "\"status\":\"Submitted\""] }, { type: "cell", sheet: "Claims", a1: "C7", value: ME }, { type: "cell", sheet: "Claims", a1: "L7", value: "k-lesson-0001" }, LASTAUDIT("Submit", "C-6", "Submitted")], explain: "One row, one audit entry." },
    { id: "t2", name: "The same form twice gives one claim", kind: "local", runs: ["submitClaim", "submitClaim"], args: [FORM()], client: true, dataset: "sample", expect: [{ type: "rowCount", sheet: "Claims", rows: 7 }, { type: "rowCount", sheet: "Audit Log", rows: 9 }, { type: "returnIncludes", text: "\"repeated\":true" }], explain: "The key makes submissions idempotent." },
    { id: "t3", name: "Over the limit is refused", kind: "local", ...CALL("submitClaim", [FORM({ amount: "75", receipt: "https://drive.example/receipts/new.pdf" })], { dataset: "sample" }), expect: [{ type: "throws", message: LIMIT }, { type: "rowCount", sheet: "Claims", rows: 6 }], explain: "Limits from the Policy sheet." },
    { id: "t4", name: "A receipt is needed over the receipt amount", kind: "local", ...CALL("submitClaim", [FORM({ amount: "30" })], { dataset: "sample" }), expect: [{ type: "throws", message: "Not submitted: a receipt link (https://…) is needed over 25.00." }], explain: "Receipt rule per category." },
    { id: "t5", name: "Approving a colleague's claim", kind: "local", ...CALL("decide", ["C-1", "Approved", ""], { dataset: "sample" }), expect: [{ type: "cell", sheet: "Claims", a1: "I2", value: "Approved" }, { type: "cell", sheet: "Claims", a1: "J2", value: ME }, { type: "draftCount", count: 1 }, { type: "noSend" }, LASTAUDIT("Decide", "C-1", "Approved")], explain: "Decision, reviewer, draft and audit." },
    { id: "t6", name: "Your own claim is refused", kind: "local", ...CALL("decide", ["C-4", "Approved", ""], { dataset: "sample" }), expect: [{ type: "throws", message: OWN }, { type: "draftCount", count: 0 }], explain: "Separation of duties." },
    { id: "t7", name: "A rejection needs a note", kind: "local", ...CALL("decide", ["C-2", "Rejected", ""], { dataset: "sample" }), expect: [{ type: "throws", message: NOTE_MSG }], explain: "The employee learns why." },
    { id: "t8", name: "Only approvers decide", kind: "local", ...CALL("decide", ["C-1", "Approved", ""], { dataset: "sample", ops: [{ op: "setCell", sheet: "Approvers", a1: "A2", value: "" }] }), expect: [{ type: "throws", message: NOT_APPR }], explain: "Checked on the server." },
    { id: "t9", name: "A decided claim is not changed", kind: "local", ...CALL("decide", ["C-3", "Rejected", "Wrong budget code"], { dataset: "sample" }), expect: [{ type: "throws", message: "C-3 was already Approved by finance@riverside.example." }, { type: "cell", sheet: "Claims", a1: "I4", value: "Approved" }], explain: "Decisions are final; the message names who decided." },
    { id: "t10", name: "My view", kind: "local", ...CALL("myView", [], { dataset: "sample" }), expect: [{ type: "returnIncludes", text: ["\"approver\":true", "\"id\":\"C-4\"", "\"id\":\"C-5\"", "\"id\":\"C-1\"", "\"id\":\"C-2\""] }, { type: "js", expr: "!/\"queue\":\\[[^\\]]*\"C-4\"/.test(JSON.stringify(result.returnValue))", label: "C-4 is not in my queue", expected: "Only colleagues' claims to decide" }], explain: "Own claims are never in the queue." },
    { id: "t11", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 10 }], explain: "Rules tested without sheets or email." },
    { id: "t12", name: "Setup works on a new spreadsheet", kind: "local", dataset: "empty", run: "setupClaims", expect: [{ type: "cell", sheet: "Policy", a1: "A3", value: "Meals" }, { type: "cell", sheet: "Approvers", a1: "A2", value: ME }, { type: "sheetExists", sheet: "Audit Log" }], explain: "You are the first approver." },
    { id: "t13", name: "The real application", kind: "manual", manual: "In a test copy of a Google Sheet with fictional data, run setupClaims, deploy the web app (execute as me, access within your organization) and open the /exec URL. Submit a claim, click Submit again after a failure, ask a colleague in your organization to approve it, read the draft in your Drafts folder and check the Audit Log. Try to approve your own claim. Archive the deployment when you finish." },
  ],
  extension: {
    title: "Your own application",
    brief: "Open the capstone builder and plan your own application in the thirteen parts. Build it in the Laboratory or the AI Studio, test it in a real test copy, and export your plan as a portfolio document.",
    requirements: ["All thirteen parts written, with their checklists reviewed.", "At least five tests, including one that runs an action twice.", "A security review that maps each threat to a control in the code."],
    acceptance: ["The application runs in a test copy with fictional data.", "Every rule that matters is checked on the server.", "The exported plan describes only what you have actually built and tested."],
    hints: ["Start from a problem you have seen at work or school.", "Reuse patterns from the academy: keys, locks, config sheets, audit logs, drafts.", "Load the reference text in the builder to see the level of detail."],
  },
  reflection: ["Which problem will your own capstone solve, and for whom?", "Which rules belong in a configuration sheet rather than in code?", "What could go wrong if your application ran twice?", "Who should never be able to approve what?", "What will you show in a five-minute demonstration?"],
  reliability: {
    runTwice: "The same form submitted twice returns the first claim; the same decision twice returns the claim unchanged; a different decision on a decided claim is refused.",
    missingData: "A missing key, an unknown category, a zero or too-large amount, a missing receipt, a bad, future or old date, a short description, an unknown claim ID and a rejection without a note are refused with a message. A Policy row without numbers stops with the row named.",
    serviceFails: "A busy lock asks the person to try again; the page keeps the key, so the retry is safe. Nothing outside Google Workspace is called.",
    permissions: "The current spreadsheet, Gmail (the one broad scope GmailApp needs; only drafts are created) and your email address. The web app executes as its owner for people in the organization.",
    resources: "Writes Claims and Audit Log and creates Gmail drafts in the owner's mailbox. Nothing is sent and nothing is deleted.",
    recovery: "Every change is in the Audit Log. To undo a decision, set the claim's Status back to Submitted and clear Reviewer and Note, then delete the draft if it was not sent.",
  },
  install: webInstall({
    files: ["Code.gs", "Claims.html", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")", "CAPSTONE.md (keep it with the code as documentation)"],
    data: "Run setupClaims() for Claims, Policy (four categories), Approvers (you) and Audit Log.",
    run: "Deploy the web app and open its /exec URL; submit a claim, then ask a colleague in your organization to approve it.",
    verify: "Your claim appears as Submitted; a second click after a failure does not add a row; a colleague's approval adds a draft to you in the owner's Drafts and an Audit Log row; approving your own claim is refused.",
    troubleshoot: [{ problem: "Sign in with your organization account to use Expense claims.", fix: "The visitor is not in the same Google Workspace organization as the owner, so their email is not available. Use accounts in the organization." }, { problem: "Only approvers can decide claims. Ask an owner to add you to the Approvers sheet.", fix: "Add the approver's email to Approvers." }, { problem: "Policy row 3 (Meals) needs numbers in Limit and Receipt over.", fix: "Type numbers in that Policy row." }],
    reset: "Archive the web app deployment, delete the four sheets and any test drafts when done.",
    email: true,
    webApp: { executeAs: "me", access: "Anyone within your organization.", notes: "Executing as the owner keeps the spreadsheet private: employees only reach the rules in submitClaim and decide." },
    extraPermissions: ["Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). GmailApp needs this one broad scope; the application only creates drafts and never sends or deletes email."],
  }),
  recording: {
    hook: "In the final project we'll read a complete professional application in thirteen parts, then use the capstone builder to plan your own.",
    objectives: ["The thirteen parts", "Rules from a sheet", "One claim per form", "Separation of duties", "Your own capstone"],
    quick: [
      { title: "Introduce the capstone", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "A reference capstone and your own.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The data", show: "Claims.", click: "Run tab → Claims", type: "", highlight: "", explain: "Claims, Policy, Approvers, audit.", expected: "The sheet.", action: { tab: "run", sheet: "Claims" } },
      { title: "The page", show: "Run Application.", click: "Run Application → submit a claim", type: "", highlight: "h6", explain: "C-6 Submitted.", expected: "The page.", action: { tab: "run", run: "doGet" } },
      { title: "One claim per form", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "The key and the lock.", expected: "submitClaim highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Rules from the sheet", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Limits and receipts.", expected: "claimProblems_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Never your own", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Separation of duties.", expected: "decide highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → An approver approved their own claim", type: "", highlight: "h3", explain: "Restore the check.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Your own capstone", show: "AI Prompts tab, prompt 1.", click: "AI Prompts → plan", type: "", highlight: "", explain: "Then the capstone builder.", expected: "The prompt.", action: { tab: "prompts", prompt: "plan" } },
    ],
    closing: "Rules in data, checks on the server, one record per action, people decide, and the audit remembers. Now build yours.",
    optional: "Walk through CAPSTONE.md and load the reference text in the capstone builder.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Claims.html, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupClaims.", "Deploy the web app (execute as me, within your organization) and submit a claim."],
  },
  publication: {
    title: "Google Apps Script Capstone — Build a Professional Web App With Policy Rules, Approvals and an Audit Log, Then Plan Your Own",
    alt: "The Final Apps Script Project: An Expense Claims Web App on Google Sheets in Thirteen Professional Parts",
    thumbnail: "A claims page with a refusal message and a checklist of thirteen parts, text \"Your capstone, done properly\".",
    chapters: ["A script is not yet an application", "The thirteen parts", "The data", "Rules from a sheet", "One claim per form", "Approvers and separation of duties", "Drafts and the audit log", "Tests", "Security review and deployment", "Plan your own with the builder"],
  },
  officialReferences: [
    { label: "Web apps", url: "https://developers.google.com/apps-script/guides/web" },
    { label: "Session.getActiveUser()", url: "https://developers.google.com/apps-script/reference/base/session#getActiveUser()" },
    { label: "Lock service", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
    { label: "GmailApp.createDraft", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
    { label: "Authorization scopes", url: "https://developers.google.com/apps-script/concepts/scopes" },
  ],
  glossary: [
    ["Capstone", "A final project that combines everything learned into one complete, documented application."],
    ["Idempotent", "Doing the same request twice has the same effect as doing it once."],
    ["Submission key", "A random value a form sends so the server can recognise a retry."],
    ["Separation of duties", "The person who benefits from a request never approves it."],
    ["Configuration sheet", "A sheet of rules that owners change without changing code."],
    ["Execute as me", "A web app deployment that runs with the owner's permissions for every visitor."],
  ],
};
