// Project 82 — Purchase Request Approval Workflow. Authored lesson content.
// Source code lives in collections/09-business-workflows/project-082-purchase-request-approval-workflow/.
import fs from "node:fs";
import { prompts, stubFunctions, boundInstall } from "../kit/common.mjs";

const DIR = "../../collections/09-business-workflows/project-082-purchase-request-approval-workflow/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s82.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { decide_: S.decide_, remindApprovers: S.remindApprovers });
const STAGE3 = stubFunctions(SRC, { remindApprovers: S.remindApprovers });

const D = (iso) => ({ __date: iso });
const NOW = D("2026-03-16T13:00:00.000Z");
const DAY = (d) => D("2026-03-" + d + "T13:00:00.000Z");
const R_HEAD = ["ID", "Submitted", "Requester", "Item", "Supplier", "Amount", "Cost Center", "Status", "Approver", "Decision", "Approver Draft", "Requester Draft"];
const AW = "Awaiting approval";
const REQ = {
  p1: ["PR-1001", DAY("16"), "ana.silva@example.com", "Standing desk", "Deskworks", 420, "OPS", "", "", "", "", ""],
  p2: ["PR-1002", DAY("16"), "ben.okafor@example.com", "Conference booth", "Expo Partners", 2400, "MKT", "", "", "", "", ""],
  p3: ["PR-1003", DAY("15"), "keiko.sato@example.com", "Laptop", "TechSource", "1,250", "IT", "", "", "", "", ""],
  p4: ["PR-1004", DAY("10"), "luis.ortega@example.com", "Annual software licences", "CloudSoft", 6000, "IT", AW, "director@example.com", "Approved", "r-0040", ""],
  p5: ["PR-1005", DAY("11"), "maya.chen@example.com", "Trade show travel", "Skyways", 1500, "MKT", AW, "finance@example.com", "Approved", "r-0041", ""],
  p6: ["PR-1006", DAY("12"), "dev.patel@example.com", "Printer toner", "Inkline", 180, "OPS", AW, "lead@example.com", "Rejected", "r-0042", ""],
  p7: ["PR-1007", DAY("09"), "lena.fischer@example.com", "Team offsite venue", "Lakeside Lodge", 3200, "OPS", AW, "finance@example.com", "", "r-0043", ""],
  p8: ["PR-1008", DAY("14"), "tom.reid@example.com", "Projector", "AV Hub", 900, "OPS", AW, "finance@example.com", "", "r-0044", ""],
  p9: ["PR-1009", DAY("16"), "nora.diaz@example.com", "Recruiting ads", "JobBoard", 750, "HR", "", "", "", "", ""],
  p10: ["PR-1010", DAY("16"), "omar.haddad@example.com", "Cables", "AV Hub", 0, "IT", "", "", "", "", ""],
  p11: ["PR-1011", DAY("13"), "ivy.chan@example.com", "Webcams", "TechSource", 260, "IT", AW, "lead@example.com", " approved ", "r-0045", ""],
  p12: ["PR-1012", DAY("13"), "sam.ortiz@example.com", "Plants", "GreenCo", 140, "OPS", AW, "lead@example.com", "Maybe", "r-0046", ""],
};
const RULES = [["Up to", "Approver"], [500, "lead@example.com"], [5000, "finance@example.com"], ["", "director@example.com"]];
const BUDGET = [["Cost Center", "Budget", "Committed"], ["MKT", 10000, 8200], ["OPS", 20000, 4500], ["IT", 15000, 14000]];
const A_HEAD = ["Time", "Request ID", "Event", "Detail"];
const ds = (label, requests, rules) => ({ label, sheets: { Requests: [R_HEAD].concat(requests), Rules: rules || RULES, Budget: BUDGET, "Audit Log": [A_HEAD] }, gmail: { drafts: [] } });
const SAMPLE = ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8"].map(k => REQ[k]);
const LARGER = SAMPLE.concat(["p9", "p10", "p11", "p12"].map(k => REQ[k]));
const INVALID = SAMPLE.map(r => r[0] === "PR-1002" ? r.map((v, j) => j === 5 ? 7200 : v) : r);
const BAD_RULES = RULES.slice(0, 3);

const C = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const set = (k, cols) => REQ[k].map((v, j) => (j in cols ? cols[j] : v));
const R_REVIEWED = [R_HEAD, set("p1", { 7: AW, 8: "lead@example.com", 10: "r-0101" }), set("p2", { 7: AW, 8: "finance@example.com", 10: "r-0102" }), set("p3", { 7: "Fix: amount is not a number" })].concat(["p4", "p5", "p6", "p7", "p8"].map(k => REQ[k]));
const HOLD = "On hold: over budget ($1,000.00 left in IT)";
const R_DECIDED = [R_HEAD, REQ.p1, REQ.p2, REQ.p3, set("p4", { 7: HOLD }), set("p5", { 7: "Approved", 11: "r-0101" }), set("p6", { 7: "Rejected", 11: "r-0102" }), REQ.p7, REQ.p8];
const B_DECIDED = [BUDGET[0], ["MKT", 10000, 9700], BUDGET[2], BUDGET[3]];
const A_REVIEWED = [A_HEAD, [NOW, "PR-1001", "Sent for approval", "approver lead@example.com (draft, not sent)"], [NOW, "PR-1002", "Sent for approval", "approver finance@example.com (draft, not sent)"]];
const A_DECIDED = [A_HEAD, [NOW, "PR-1005", "Approved", "$1,500.00 committed to MKT"], [NOW, "PR-1006", "Rejected", "by lead@example.com"]];
const LOG_R = "Reviewed 3 new request(s): 2 awaiting approval, 1 to fix. Approval requests are drafts; nothing was sent.";
const LOG_D = "Decisions: 1 approved, 1 rejected, 1 on hold, 0 unclear. Nothing was ordered or sent.";
const LOG_D2 = "Decisions: 0 approved, 0 rejected, 1 on hold, 0 unclear. Nothing was ordered or sent.";
const LOG_M = "Reminders: 1 draft(s) for 1 approver(s) with requests older than 3 days. Nothing was sent.";
const LOG_M2 = "Reminders: 0 draft(s) for 1 approver(s) with requests older than 3 days. Nothing was sent.";
const NO_RULE = "Fix: no approver rule covers $7,200.00";
const R_CHECK = { type: "sheetValues", sheet: "Requests", values: R_REVIEWED };
const D_CHECK = { type: "sheetValues", sheet: "Requests", values: R_DECIDED };
const B_CHECK = { type: "sheetValues", sheet: "Budget", values: B_DECIDED };
const MENU = ["Review new requests→reviewNew", "Process decisions→processDecisions", "Prepare reminders→remindApprovers", "Install daily reminders→installReminderTrigger"];
const REPORT_FN = `/** Logs what each cost center has left. */
function budgetReport() {
  const b = readBudget_(SpreadsheetApp.getActiveSpreadsheet());
  const text = b.centers.map(c => c + " " + money_(b.total[c] - b.committed[c]) + " left").join(" · ");
  console.log(text);
  return text;
}`;
const DUP_FIX = "    const dup = rows.find((x, j) => j > 0 && j !== i && x[PC.requester] === r[PC.requester] && x[PC.item] === r[PC.item] && x[PC.amount] === r[PC.amount] && x[PC.status] !== \"Rejected\");\n    if (dup) {\n      sh.getRange(i + 1, PC.status + 1).setValue(\"Fix: possible duplicate of \" + dup[PC.id]);\n      n.fix++;\n      continue;\n    }\n";
const TRACE = JSON.stringify([
  ["PR-1001", "$420.00, OPS", "lead@example.com (up to $500)"],
  ["PR-1002", "$2,400.00, MKT", "finance@example.com (up to $5,000)"],
  ["PR-1003", "amount \"1,250\" is text", "Fix: amount is not a number"],
  ["PR-1004 Approved", "$6,000.00 > $1,000.00 left in IT", "On hold"],
  ["PR-1005 Approved", "$1,500.00 ≤ $1,800.00 left in MKT", "Approved; MKT committed 9,700"],
  ["PR-1006 Rejected", "", "Rejected; draft to the requester"],
  ["PR-1007", "waiting 7 days", "one reminder draft to finance@example.com"],
]);

export default {
  number: 82,
  difficulty: "Advanced",
  learningMinutes: 80,
  quickVideoMinutes: 10,
  completeVideoMinutes: 28,
  description: "A complete purchase approval workflow in Google Sheets. New requests are checked and routed to an approver by amount using a Rules sheet; the approver's decision is the only thing that moves a request forward. Approved requests are checked against the cost center's remaining budget and committed exactly once, under a script lock so two people processing at the same time cannot spend the same money twice. Requesters get draft emails, approvers get one daily reminder draft, and every decision is logged.",
  problem: "Purchase requests arrive by email and chat, approvals get lost, and nobody knows how much of a budget is already promised. Approving the same request twice, or two requests that together break the budget, happens more often than anyone admits.",
  audience: "Office managers, finance teams and team leads who approve spending.",
  value: "One list of requests with their status, approvals routed by amount, budgets that cannot be overspent by accident and a record of every decision.",
  preview: "With the sample data, two new requests are routed (a desk to the team lead, a booth to finance) and a laptop whose amount was typed as text is marked Fix. Processing decisions approves the travel request and commits $1,500 to Marketing, rejects the toner and puts the software licences on hold because IT has only $1,000 left. A reminder draft goes to finance for the offsite request that has waited a week. Nothing is sent and nothing is ordered.",
  prerequisites: ["Project 40 (Gmail drafts).", "Project 69 (triggers and locks).", "Project 10 (settings sheets)."],
  services: ["SpreadsheetApp", "GmailApp", "LockService", "PropertiesService", "ScriptApp (triggers)"],
  learningObjectives: [
    "Model a request's life as explicit states: new, awaiting approval, approved, rejected, on hold.",
    "Route approvals with rules stored in a sheet instead of code.",
    "Commit money exactly once and check the remaining budget at approval time.",
    "Protect shared totals with LockService.",
    "Send at most one reminder per approver per day with a stored marker.",
    "Install a time-driven trigger only once.",
  ],
  concepts: {
    js: [
      { name: "Array.find() for rules", text: "The first rule whose limit covers the amount wins; order matters." },
      { name: "null as no limit", text: "An empty Up to cell becomes null and matches any amount." },
      { name: "Grouping with an object", text: "waiting[approver] collects one list per approver." },
      { name: "try … finally", text: "The lock is released even when something fails." },
      { name: "Number formatting", text: "toFixed(2) and a regular expression add cents and separators." },
    ],
    services: [
      { name: "LockService.getScriptLock()", text: "One person processes decisions at a time." },
      { name: "PropertiesService", text: "Remembers when each approver was last reminded." },
      { name: "ScriptApp.newTrigger()", text: "A daily reminder at about 8:00." },
      { name: "GmailApp.createDraft()", text: "Approval requests, outcomes and reminders, never sent." },
    ],
    classes: [
      { name: "Requests row", text: "ID | Submitted | Requester | Item | Supplier | Amount | Cost Center | Status | Approver | Decision | Approver Draft | Requester Draft." },
      { name: "Rules row", text: "Up to | Approver (an empty Up to means no limit)." },
      { name: "Budget row", text: "Cost Center | Budget | Committed." },
    ],
    methods: [
      { name: "LockService.getScriptLock()", returns: "Lock", params: "", text: "A lock shared by every run of the script.", context: "Lock", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
      { name: "Lock.tryLock(timeoutInMillis)", returns: "Boolean", params: "Integer", text: "Waits up to 10 seconds for the lock.", context: "Lock", doc: "https://developers.google.com/apps-script/reference/lock/lock#tryLock(Integer)" },
      { name: "Properties.setProperty(key, value)", returns: "Properties", params: "String, String", text: "reminded:<approver> = today.", context: "Properties", doc: "https://developers.google.com/apps-script/reference/properties/properties#setProperty(String,String)" },
      { name: "ClockTriggerBuilder.atHour(hour)", returns: "ClockTriggerBuilder", params: "Integer", text: "The reminder runs at about that hour.", context: "ScriptApp", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#atHour(Integer)" },
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "Every message is a draft.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
    ],
    mistakes: [
      "Checking the budget when the request is submitted instead of when it is approved.",
      "Processing Approved rows again on every run, so money is committed twice.",
      "Reading and writing a shared total without a lock.",
      "Sending a reminder every time the trigger runs instead of once a day.",
      "Typing amounts or dates as text, so checks and reminders silently skip them.",
    ],
    limitations: [
      "The script cannot prove who typed Approved: use sheet protection so only approvers can edit the Decision column, and the version history to see who did.",
      "Budgets are simple totals; partial deliveries, refunds and currency conversion are not modelled.",
      "On hold requests stay on hold until the budget changes or someone rejects them.",
      "In the lesson Gmail, locks and triggers are simulated; the lock is always free.",
    ],
  },
  requirements: [
    "reviewNew(): new requests with a valid email, item, positive numeric amount and known cost center get the approver of the first Rules row that covers the amount, Status Awaiting approval and an approval request draft; otherwise Fix: <problem>.",
    "processDecisions(): under a script lock, Approved within the remaining budget → Approved, amount committed once; over the budget → On hold; Rejected → Rejected; anything else → Check decision; outcome drafts to requesters once.",
    "remindApprovers(): one reminder draft per approver per day for requests without a decision older than reminderDays.",
    "installReminderTrigger(): one daily trigger at about 8:00, never two.",
    "Every routing and decision is added to the Audit Log; nothing is sent or ordered.",
  ],
  entry: "reviewNew",
  functions: [
    { name: "reviewNew", label: "Review new requests", file: "Code.gs" },
    { name: "processDecisions", label: "Process decisions", file: "Code.gs" },
    { name: "remindApprovers", label: "Prepare reminders", file: "Code.gs" },
    { name: "installReminderTrigger", label: "Install daily reminders", file: "Code.gs" },
    { name: "onOpen", label: "Add the Purchasing menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupPurchasing", label: "Create the four practice sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Routing, decisions, budget, reminders and trigger" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no drafts, no triggers)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: four practice sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Requests",
  outputSheet: "Requests",
  datasets: {
    sample: ds("Sample (three new requests, three decisions, two waiting)", SAMPLE),
    larger: ds("Larger (adds an unknown cost center, a zero amount, \" approved \" with spaces and an unclear decision)", LARGER),
    invalid: ds("Invalid (the Rules sheet has no open-ended row and the booth costs $7,200)", INVALID, BAD_RULES),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Requests after reviewNew", dataset: "sample", run: "reviewNew", table: R_REVIEWED, expect: [R_CHECK] },
    { label: "Budget after processDecisions", dataset: "sample", run: "processDecisions", table: B_DECIDED, expect: [B_CHECK] },
    { label: "Execution log of processDecisions", dataset: "sample", run: "processDecisions", text: LOG_D, expect: [{ type: "log", equals: LOG_D }] },
  ],
  config: {
    sheets: ["Requests (ID | Submitted | Requester | Item | Supplier | Amount | Cost Center | Status | Approver | Decision | Approver Draft | Requester Draft)", "Rules (Up to | Approver)", "Budget (Cost Center | Budget | Committed)", "Audit Log (Time | Request ID | Event | Detail)"],
    values: [{ key: "reminderDays", value: "3", note: "PURCHASE: days before a reminder" }, { key: "reminderHour", value: "8", note: "PURCHASE: hour of the daily reminder trigger" }, { key: "Rules", value: "500 → lead, 5000 → finance, empty → director", note: "Rules sheet: first matching row wins" }],
    scriptProperties: [{ key: "reminded:<approver>", value: "yyyy-MM-dd", note: "Written by the script: the day of the last reminder draft" }],
    folderIds: [],
    api: "None. GmailApp drafts, LockService, PropertiesService and a time-driven trigger.",
  },
  architecture: {
    stages: [
      { id: "check", label: "Check new requests", kind: "process", highlight: "h1", input: "New row", output: "Problem or \"\"", methods: ["RegExp.test()"], text: "Data first.", errors: "Fix: amount is not a number" },
      { id: "route", label: "Route by amount", kind: "process", highlight: "h2", input: "Amount + Rules", output: "Approver + request draft", methods: ["Array.find()", "GmailApp.createDraft()"], text: "First matching rule.", errors: "no approver rule covers" },
      { id: "decide", label: "A person decides", kind: "data", highlight: "h3", input: "Decision cell", output: "Approved or Rejected", methods: [], text: "Only the approver.", errors: "Check decision" },
      { id: "commit", label: "Check and commit budget", kind: "process", highlight: "h3", input: "Decision + Budget", output: "Approved, On hold or Rejected", methods: ["LockService.getScriptLock()"], text: "Once, under a lock.", errors: "On hold: over budget" },
      { id: "remind", label: "Daily reminders", kind: "output", highlight: "h5", input: "Waiting requests", output: "One draft per approver per day", methods: ["PropertiesService", "ScriptApp.newTrigger()"], text: "Marker per approver.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Check before routing", file: "Code.gs", start: "function checkRequest_(r, centers) {", end: "return \"unknown cost center \" + r[PC.center];",
      explain: "A new request must have a valid requester email, an item, an amount that is a real number above zero and a cost center that exists in Budget. The first problem is written as Fix: <problem>.",
      why: "An approver should only see requests that could actually be bought; a text amount would break every comparison later.",
      input: "Amount \"1,250\" (text)", output: "Fix: amount is not a number",
      methods: ["typeof", "Array.indexOf()"], concepts: ["validation"],
      risks: "Number(\"1,250\") is NaN; converting silently would hide the typo.",
      modify: "Flag possible duplicates (Exercise 5)." },
    { id: "h2", title: "Rules in a sheet", file: "Code.gs", start: "function approverFor_(rules, amount) {", end: "return rule ? rule.approver : \"\";",
      explain: "Rules are read in sheet order. The first rule whose Up to limit is at least the amount gives the approver; an empty limit matches everything and should be last.",
      why: "Finance can change limits and approvers without editing code, and the order makes the result predictable.",
      input: "$2,400.00", output: "finance@example.com (up to $5,000)",
      methods: ["Array.find()"], concepts: ["configuration as data"],
      risks: "Without an open-ended last row, large requests have no approver (Investigation 1).",
      modify: "Lower the lead's limit (Experiment 3)." },
    { id: "h3", title: "Commit once, under a lock", file: "Code.gs", start: "function processDecisions() {", end: "budget.sheet.getRange(budget.rowOf[r[PC.center]], 3).setValue(budget.committed[r[PC.center]]);",
      explain: "The whole run holds the script lock. Only rows still Awaiting approval or On hold are looked at; an Approved decision within the remaining budget adds the amount to Committed at once, in memory and in the sheet.",
      why: "Without the lock two people could each see $1,800 left and approve $1,500 twice. Without the status check a second run would commit the same money again (Investigation 2).",
      input: "PR-1005 Approved, $1,800 left in MKT", output: "Approved; MKT committed 9,700",
      methods: ["LockService.getScriptLock()", "Lock.tryLock()"], concepts: ["concurrency", "idempotency"],
      risks: "Forgetting releaseLock() in a finally block keeps others waiting until the script ends.",
      modify: "Raise IT's budget (Experiment 2)." },
    { id: "h4", title: "What a decision means", file: "Code.gs", start: "function decide_(decision, r, budget) {", end: "if (r[PC.amount] > left) return { status:",
      explain: "Rejected gets a polite message; anything that is not Approved or Rejected asks the approver to correct the cell; an approval larger than what is left goes On hold with the remaining amount.",
      why: "A decision is checked against the budget at the moment it is processed, when the numbers are current.",
      input: "approved, $6,000 vs $1,000 left", output: HOLD,
      methods: ["String.prototype.toLowerCase()"], concepts: ["state machine"],
      risks: "Treating any non-empty decision as approval would approve Maybe.",
      modify: "Reject the on-hold request (Experiment 5)." },
    { id: "h5", title: "One reminder per approver per day", file: "Code.gs", start: "function remindApprovers() {", end: "props.setProperty(\"reminded:\" + approver, today);",
      explain: "Requests without a decision that are older than reminderDays are grouped by approver. Each approver gets one draft listing them, and a Script Property records the day, so a second run that day prepares nothing.",
      why: "A trigger can run more than once, and people ignore repeated reminders. The marker keeps it to one a day.",
      input: "PR-1007 waiting 7 days", output: LOG_M,
      methods: ["PropertiesService.getScriptProperties()", "GmailApp.createDraft()"], concepts: ["rate limiting", "idempotency"],
      risks: "A Submitted date typed as text is skipped (Investigation 3).",
      modify: "Remind after one day (Experiment 4)." },
  ],
  buildSteps: [
    { title: "Look at the workflow", action: "Open Requests, Rules and Budget.", control: "Data tab", data: "Eight requests; three rules; three cost centers.", expected: "Who approves $2,400?", explain: "finance@example.com.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [C("Rules", "B3", "finance@example.com")] } },
    { title: "Check and route", action: "Write checkRequest_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: LOG_R, explain: "The text amount is caught.", checkpoint: { label: "New requests are checked and routed", cases: [{ dataset: "sample", run: "reviewNew", expect: [R_CHECK, { type: "log", equals: LOG_R }, { type: "draft", to: "finance@example.com", subject: "Approval needed: PR-1002 (Conference booth, $2,400.00)" }] }] } },
    { title: "Decide and commit", action: "Write decide_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: LOG_D, explain: "Approved, rejected, on hold.", checkpoint: { label: "Decisions commit the budget once", cases: [{ dataset: "sample", run: "processDecisions", expect: [D_CHECK, B_CHECK, { type: "log", equals: LOG_D }] }, { dataset: "sample", runs: ["processDecisions", "processDecisions"], expect: [C("Budget", "C2", 9700)] }] } },
    { title: "Remind once a day", action: "Write remindApprovers(). Click Check Step.", control: "Check Step", code: "@solution", expected: LOG_M, explain: "One draft per approver per day.", checkpoint: { label: "Reminders are prepared once a day", cases: [{ dataset: "sample", run: "remindApprovers", expect: [{ type: "log", equals: LOG_M }, { type: "draft", to: "finance@example.com", includes: "PR-1007 Team offsite venue ($3,200.00)" }] }, { dataset: "sample", runs: ["remindApprovers", "remindApprovers"], expect: [{ type: "draftCount", count: 1 }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Approve the offsite", start: "sample", predict: { question: "PR-1007 ($3,200, OPS) is approved. How much is committed to OPS afterwards?", choices: ["7,700", "4,500", "3,200"], answer: "7,700" }, change: "Set Requests J8 to Approved.", ops: [{ op: "setCell", sheet: "Requests", a1: "J8", value: "Approved" }], run: "processDecisions", expected: "PR-1007 Approved; OPS committed 7,700.", expect: [C("Requests", "H8", "Approved"), C("Budget", "C3", 7700)], explain: "4,500 + 3,200: committed at approval time." },
    { id: "e2", title: "A bigger IT budget", start: "sample", predict: { question: "IT's budget is raised to 25,000. What happens to PR-1004?", choices: ["Approved", "Still on hold", "Rejected"], answer: "Approved" }, change: "Set Budget B4 to 25000.", ops: [{ op: "setCell", sheet: "Budget", a1: "B4", value: 25000 }], run: "processDecisions", expected: "PR-1004 Approved; IT committed 20,000.", expect: [C("Requests", "H5", "Approved"), C("Budget", "C4", 20000), { type: "log", includes: "2 approved" }], explain: "On hold requests are looked at again on every run." },
    { id: "e3", title: "A lower lead limit", start: "sample", predict: { question: "The lead's limit drops to $100. Who approves the $420 desk?", choices: ["finance@example.com", "lead@example.com", "director@example.com"], answer: "finance@example.com" }, change: "Set Rules A2 to 100.", ops: [{ op: "setCell", sheet: "Rules", a1: "A2", value: 100 }], run: "reviewNew", expected: "PR-1001 goes to finance.", expect: [C("Requests", "I2", "finance@example.com"), { type: "draft", to: "finance@example.com", subject: "Approval needed: PR-1001 (Standing desk, $420.00)" }], explain: "Rules are data: change the sheet, not the code." },
    { id: "e4", title: "Remind after one day", start: "sample", predict: { question: "reminderDays becomes 1. Which request joins PR-1007 in finance's reminder?", choices: ["PR-1008", "PR-1002", "PR-1006"], answer: "PR-1008" }, change: "Set reminderDays to 1 in PURCHASE.", patches: [{ file: "Code.gs", find: "  reminderDays: 3,", replace: "  reminderDays: 1," }], run: "remindApprovers", expected: "One draft listing PR-1007 and PR-1008.", expect: [{ type: "draft", to: "finance@example.com", includes: "PR-1008 Projector ($900.00)" }, { type: "log", includes: "older than 1 days" }], explain: "PR-1006 has a decision, so it is not listed." },
    { id: "e5", title: "Reject instead of waiting", start: "sample", predict: { question: "The director rejects PR-1004. What is its status?", choices: ["Rejected", "On hold: over budget ($1,000.00 left in IT)", "Approved"], answer: "Rejected" }, change: "Set Requests J5 to Rejected.", ops: [{ op: "setCell", sheet: "Requests", a1: "J5", value: "Rejected" }], run: "processDecisions", expected: "Rejected, with a draft to Luis.", expect: [C("Requests", "H5", "Rejected"), { type: "draft", to: "luis.ortega@example.com", includes: "was not approved" }], explain: "A decision always beats waiting." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the decisions", objective: "Explain one run.", instructions: "Run Process decisions, read Requests, Budget and the Audit Log, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count Approved in Status.", "Look for On hold.", "Read Budget C2."], verify: { answers: [{ q: "How many requests were approved?", accept: ["1", "one"] }, { q: "Which request is on hold?", accept: ["PR-1004", "pr-1004"] }, { q: "How much is committed to MKT now?", accept: ["9700", "9,700", "$9,700", "$9,700.00"] }] }, solution: { text: "1; PR-1004; 9,700." }, explanation: "Status, budget and log agree." },
    { id: "x2", kind: "modify", title: "Remind at 7:00", objective: "Change a setting.", instructions: "Change reminderHour so the daily trigger runs at about 7:00, then run Install daily reminders.", starter: { dataset: "sample", code: "solution" }, expected: "A trigger every 1 day at about 07:00.", hints: ["PURCHASE.reminderHour.", "atHour() reads it.", "Only one trigger is installed."], verify: { cases: [{ dataset: "sample", run: "installReminderTrigger", expect: [{ type: "trigger", fn: "remindApprovers", everyIncludes: "at about 07:00" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  reminderHour: 8,", replace: "  reminderHour: 7," }] }, explanation: "Settings in one object are easy to find." },
    { id: "x3", kind: "build", title: "A budget report", objective: "Show what is left.", instructions: "Add budgetReport(): it logs MKT $1,800.00 left · OPS $15,500.00 left · IT $1,000.00 left", starter: { dataset: "sample", code: "solution" }, expected: "MKT $1,800.00 left · OPS $15,500.00 left · IT $1,000.00 left", hints: ["readBudget_() has centers, total and committed.", "money_() formats.", "join(\" · \")."], verify: { cases: [{ dataset: "sample", run: "budgetReport", expect: [{ type: "log", equals: "MKT $1,800.00 left · OPS $15,500.00 left · IT $1,000.00 left" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Appends one line to the Audit Log. */", replace: REPORT_FN + "\n\n/** Appends one line to the Audit Log. */" }] }, explanation: "Reuse the same reader the workflow uses." },
    { id: "x4", kind: "test", title: "Test a rejection", objective: "Protect the rejected path.", instructions: "Add a test: decide_(\"rejected\", …) gives the status Rejected. Verify runs your tests on the real code and on a version that only recognizes reject.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["decide_(\"rejected\", req(100), budget()).status.", "Compare with \"Rejected\".", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (decision === \"rejected\") {", replace: "  if (decision === \"reject\") {" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch a broken rejection" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"an unclear decision asks for Approved or Rejected\"", replace: "    test_(\"a rejection is rejected\", () => {\n      assertEqual_(decide_(\"rejected\", req(100), budget()).status, \"Rejected\");\n    }),\n    test_(\"an unclear decision asks for Approved or Rejected\"" }] }, explanation: "Every state gets a test." },
    { id: "x5", kind: "extend", title: "Possible duplicates", objective: "Stop accidental double requests.", instructions: "In reviewNew(), before checking a new request, mark it Fix: possible duplicate of <ID> when another row (not Rejected) has the same requester, item and amount.", starter: { dataset: "sample", code: "solution" }, expected: "A second Trade show travel request from Maya is marked as a duplicate of PR-1005.", hints: ["rows.find((x, j) => j > 0 && j !== i && …).", "Compare requester, item and amount.", "Skip Rejected rows."], verify: { cases: [{ dataset: "sample", run: "reviewNew", ops: [{ op: "appendRow", sheet: "Requests", row: ["PR-1013", "2026-03-16", "maya.chen@example.com", "Trade show travel", "Skyways", 1500, "MKT", "", "", "", "", ""] }], expect: [C("Requests", "H10", "Fix: possible duplicate of PR-1005")] }, { dataset: "sample", run: "reviewNew", expect: [{ type: "log", equals: LOG_R }] }] }, solution: { patches: [{ file: "Code.gs", find: "    const problem = checkRequest_(r, centers)", replace: DUP_FIX + "    const problem = checkRequest_(r, centers)" }] }, explanation: "A cheap check that saves an awkward refund." },
  ],
  investigations: [
    { id: "d1", title: "Nobody can approve the booth", scenario: "The $7,200 conference booth was marked Fix instead of going to someone for approval.", start: "invalid", expected: "Awaiting approval (director@example.com)", actual: NO_RULE, symptoms: ["Smaller requests are routed", "The amount is a real number", "Rules has two rows"], objective: "Find why no approver was found.", hints: ["Read the Rules sheet.", "Which rule covers $7,200?", "What does an empty Up to mean?"], cause: { question: "What is the cause?", options: ["Rules has no open-ended last row, so amounts above $5,000 have no approver", "The amount is text", "MKT is unknown", "Gmail failed"], answer: 0 }, fix: { solution: false, ops: [{ op: "appendRow", sheet: "Rules", row: ["", "director@example.com"] }] }, verify: { cases: [{ useCurrentState: true, run: "reviewNew", expect: [C("Requests", "I3", "director@example.com"), C("Requests", "H3", AW)] }] }, explanation: "Run again after adding the row: the request is routed.", prevention: "Keep an open-ended row last and test the largest amounts." },
    { id: "d2", title: "Approved, then on hold", scenario: "Maya's approved travel request switched to On hold after decisions were processed a second time, and Marketing shows more committed than approved.", start: "sample", patches: [{ file: "Code.gs", find: "      if (r[PC.status] !== \"Awaiting approval\" && String(r[PC.status]).indexOf(\"On hold\") !== 0) continue;", replace: "      if (r[PC.status] === \"Rejected\") continue;" }], expected: "PR-1005 Approved; MKT committed 9,700 after any number of runs", actual: "PR-1005 On hold after the second run", symptoms: ["The first run looked right", "The second run changed an approved row", "No new decisions were made"], objective: "Find why an approved request is processed again.", hints: ["Run processDecisions twice.", "Which rows does the loop skip?", "Is Approved a final state?"], cause: { question: "What is the cause?", options: ["The status check now lets Approved rows through, so they are processed again against a smaller budget", "The budget sheet is wrong", "Maya changed her decision", "The lock failed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["processDecisions", "processDecisions"], expect: [C("Requests", "H6", "Approved"), C("Budget", "C2", 9700), { type: "log", equals: LOG_D2 }] }] }, explanation: "Final states must be skipped; only open states are processed.", prevention: "Test every action twice in a row." },
    { id: "d3", title: "No reminder for Lena", scenario: "Lena's offsite request has waited a week, but finance got no reminder this morning.", start: "sample", ops: [{ op: "setCell", sheet: "Requests", a1: "B8", value: "'2026-03-09" }], expected: LOG_M, actual: "Reminders: 0 draft(s) for 0 approver(s) with requests older than 3 days. Nothing was sent.", symptoms: ["B8 looks like a date", "Other dates align to the right, B8 to the left", "No error"], objective: "Find why the request is skipped.", hints: ["Is B8 a Date or text?", "What does remindApprovers do with a non-date?", "How did the value get typed?"], cause: { question: "What is the cause?", options: ["Submitted holds text, not a date, so the age check skips the request", "reminderDays is too high", "Finance was reminded today", "The trigger is missing"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Requests", a1: "B8", value: "2026-03-09" }] }, verify: { cases: [{ useCurrentState: true, run: "remindApprovers", expect: [{ type: "log", equals: LOG_M }] }] }, explanation: "Dates typed with an apostrophe, or pasted as text, are not dates.", prevention: "Use data validation (date) on the Submitted column, or a form." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is the budget checked when the decision is processed, not when the request arrives?", options: ["Other approvals may have used the money in between", "It is faster", "Sheets requires it", "Approvers cannot read the budget"], answer: 0, explain: "The numbers must be current.", misconception: "A check at submission goes stale.", codeRef: "h4", concept: "Timing of checks" },
    { id: "q2", category: "concept", type: "mc", q: "Why does processDecisions() hold a script lock?", options: ["So two runs cannot both read the same remaining budget and overspend it", "To make it faster", "To hide the sheet", "Because Gmail needs it"], answer: 0, explain: "Concurrency.", misconception: "Two people at once is normal.", codeRef: "h3", concept: "Locks" },
    { id: "q3", category: "method", type: "mc", q: "Which rule gives the approver for $500 with limits 500, 5000 and empty?", options: ["The first (up to 500)", "The second", "The empty one", "None"], answer: 0, explain: "amount <= limit; the first match wins.", misconception: "Up to includes the limit.", codeRef: "h2", concept: "Rules" },
    { id: "q4", category: "method", type: "mc", q: "Which call installs the daily reminder?", options: ["ScriptApp.newTrigger(\"remindApprovers\").timeBased().everyDays(1).atHour(8).create()", "ScriptApp.daily(\"remindApprovers\")", "Utilities.sleep(86400000)", "LockService.schedule()"], answer: 0, explain: "A time-driven trigger.", misconception: "Scripts do not keep running.", codeRef: "h5", concept: "Triggers" },
    { id: "q5", category: "prediction", type: "predict", q: "processDecisions runs twice on the sample. What is committed to MKT?", answer: "9700", accept: ["9700", "9,700", "$9,700.00"], explain: "Approved is final; it is skipped the second time.", misconception: "Not 11,200.", codeRef: "h3", concept: "Idempotency" },
    { id: "q6", category: "prediction", type: "predict", q: "remindApprovers runs twice on the same day. How many reminder drafts exist?", answer: "1", accept: ["1", "one"], explain: "The reminded:<approver> marker.", misconception: "Not 2.", codeRef: "h5", concept: "Rate limiting" },
    { id: "q7", category: "debugging", type: "mc", q: "A request shows Check decision: write Approved or Rejected. What was in the Decision cell?", options: ["Something else, such as Maybe or OK", "Approved", "Nothing", " approved "], answer: 0, explain: "Spaces and case are ignored; other words are not guessed.", misconception: "The script does not interpret OK.", codeRef: "h4", concept: "Input normalization" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are approval requests and outcomes drafts?", options: ["A person checks and sends every message; the script never sends", "Drafts are free", "GmailApp cannot send", "To avoid the lock"], answer: 0, explain: "Human control of outgoing messages.", misconception: "Prepare, don't send.", codeRef: "h2", concept: "Human in the loop" },
    { id: "q9", category: "modification", type: "complete", q: "Complete: const rule = rules.find(x => x.limit === null || amount __ x.limit);", answer: "<=", accept: ["<="], explain: "Up to includes the limit.", misconception: "< would send $500 to finance.", codeRef: "h2", concept: "Comparisons" },
    { id: "q10", category: "transfer", type: "short", q: "Describe another approval in your work that needs routing rules, a budget or quota check and a lock.", answer: "For example time-off requests: route by team, check remaining days at approval time under a lock, draft the reply and log it.", rubric: ["Routing rules", "Check at decision time", "Lock", "Draft and log"], explain: "The same states and checks apply.", misconception: "Approval is more than a yes.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "purchase request approval workflow", focus: "how routing rules, decisions, budget commitments, locks and reminders fit together",
    planVars: { PROCESS: "purchase requests from a shared sheet" },
    planTask: "I want a Google Apps Script for {{PROCESS}}: route each request to an approver by amount from a Rules sheet, let the approver decide in the sheet, check and commit the budget once under a lock, prepare draft emails and a daily reminder.",
    modifyVars: { FEATURES: "Duplicate detection; a budget report; a second approval for amounts over $10,000" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the states, the lock, budget checks at decision time, drafts only and the audit log.",
    modifyTitle: "Grow the approval workflow", modifyWhen: "When finance asks for more control.",
    symptom: "Money was committed twice for one request",
    constraints: "Rules in a sheet; only Approved/Rejected move a request; budget checked at decision time under LockService; final states skipped; one reminder per approver per day; drafts only; audit log",
  }),
  tests: [
    { id: "t1", name: "New requests are checked and routed", kind: "local", dataset: "sample", run: "reviewNew", expect: [R_CHECK, { type: "sheetValues", sheet: "Audit Log", values: A_REVIEWED }, { type: "log", equals: LOG_R }, { type: "draftCount", count: 2 }, { type: "noSend" }], explain: "Two routed, one to fix." },
    { id: "t2", name: "Decisions commit the budget", kind: "local", dataset: "sample", run: "processDecisions", expect: [D_CHECK, B_CHECK, { type: "sheetValues", sheet: "Audit Log", values: A_DECIDED }, { type: "log", equals: LOG_D }, { type: "draft", to: "maya.chen@example.com", subject: "Purchase request PR-1005: approved" }], explain: "Approved, rejected, on hold." },
    { id: "t3", name: "A second run commits nothing more", kind: "local", dataset: "sample", runs: ["processDecisions", "processDecisions"], expect: [{ type: "log", equals: LOG_D2 }, C("Budget", "C2", 9700), { type: "draftCount", count: 2 }, C("Requests", "H6", "Approved")], explain: "Final states are skipped." },
    { id: "t4", name: "One reminder per approver per day", kind: "local", dataset: "sample", runs: ["remindApprovers", "remindApprovers"], expect: [{ type: "log", equals: LOG_M2 }, { type: "draftCount", count: 1 }, { type: "prop", key: "reminded:finance@example.com", value: "2026-03-16" }], explain: "The marker in Script Properties." },
    { id: "t5", name: "Larger: every kind of problem", kind: "local", dataset: "larger", runs: ["reviewNew", "processDecisions"], expect: [{ type: "log", equals: "Decisions: 2 approved, 1 rejected, 1 on hold, 1 unclear. Nothing was ordered or sent." }, C("Requests", "H10", "Fix: unknown cost center HR"), C("Requests", "H11", "Fix: amount must be more than 0"), C("Requests", "H12", "Approved"), C("Requests", "H13", "Check decision: write Approved or Rejected")], explain: "\" approved \" counts; Maybe does not." },
    { id: "t6", name: "No rule, no approver", kind: "local", dataset: "invalid", run: "reviewNew", expect: [C("Requests", "H3", NO_RULE), { type: "log", equals: "Reviewed 3 new request(s): 1 awaiting approval, 2 to fix. Approval requests are drafts; nothing was sent." }], explain: "A missing rule is reported, not guessed." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without side effects." },
    { id: "t8", name: "Setup, menu and one trigger", kind: "local", dataset: "empty", runs: ["setupPurchasing", "onOpen", "installReminderTrigger", "installReminderTrigger"], expect: [{ type: "menu", name: "Purchasing", items: MENU }, C("Requests", "A2", "PR-1"), { type: "sheetExists", sheet: "Budget" }, { type: "triggerCount", fn: "remindApprovers", count: 1 }], explain: "Installing twice still leaves one trigger." },
    { id: "t9", name: "The real workflow", kind: "manual", manual: "In a test spreadsheet run setupPurchasing (every approver is you). Review new requests: an approval draft appears in Gmail Drafts. Write Approved in Decision and process decisions: Budget Committed grows once, a draft to you appears, Sent stays empty. Process again: nothing changes. Install daily reminders and check Triggers in the editor shows one.", explain: "Checked with real Gmail and triggers." },
  ],
  extension: {
    title: "Two approvals for large requests",
    brief: "Requests over $10,000 need the director and then finance: add a second Decision column and only approve when both said Approved.",
    requirements: ["The second approver gets a draft only after the first approves.", "Either rejection rejects the request.", "Budget is committed once, after the second approval."],
    acceptance: ["A $12,000 request with one approval stays Awaiting second approval.", "Running twice changes nothing.", "All existing tests pass."],
    hints: ["Add a status Awaiting second approval.", "Reuse decide_() for the final step.", "Log both decisions."],
  },
  reflection: ["Which approvals in your work are still done by email?", "Who should be allowed to edit the Decision column?", "When should a budget be checked?", "What happens when two people approve at once?", "Which messages must a person always send?"],
  reliability: {
    runTwice: "reviewNew only looks at rows with an empty Status; processDecisions skips final states (Approved, Rejected) and reuses an existing requester draft; reminders are marked per approver per day; the trigger is installed once.",
    missingData: "Invalid requests get Fix: <problem>; an empty Decision is left alone; an unclear one gets Check decision; a Submitted value that is not a date is not reminded; a missing Rules row gives Fix: no approver rule covers ….",
    serviceFails: "processDecisions waits up to 10 seconds for the lock and otherwise stops without changes. An error stops the run; rows already processed keep their status and committed amount, and the next run continues with the rest. Draft creation is not retried automatically.",
    permissions: "The current spreadsheet, Gmail (https://mail.google.com/, the scope GmailApp needs; the script only creates drafts) and time-driven triggers (https://www.googleapis.com/auth/script.scriptapp).",
    resources: "Writes Requests H–L, Budget Committed and the Audit Log; creates Gmail drafts; stores reminded:<approver> in Script Properties; installs one daily trigger when you ask. It never sends email or places orders.",
    recovery: "Fix the data or rules and run again. To undo an approval, reduce Committed by hand, set Status back to Awaiting approval and change the Decision. Delete unwanted drafts in Gmail; remove the trigger under Triggers in the editor.",
  },
  install: boundInstall({
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupPurchasing(): it creates Requests (one practice request from you), Rules (every approver is you), Budget and Audit Log. Protect the Decision column (Data → Protect sheets and ranges) so only approvers can edit it.",
    run: "reviewNew, then write Approved in Decision and run processDecisions (or the Purchasing menu after reloading). installReminderTrigger once if you want daily reminders.",
    verify: "The practice request is Approved, Budget Committed grew by its amount, Gmail Drafts has the approval request and the outcome, Sent is empty; a second run changes nothing; Triggers shows one remindApprovers trigger.",
    troubleshoot: [{ problem: "Another person is processing decisions; nothing was changed.", fix: "Wait a minute and run again; the other run holds the lock." }, { problem: "Fix: no approver rule covers …", fix: "Add an open-ended last row (empty Up to) to Rules." }],
    reset: "Delete the practice drafts, remove the trigger (Triggers in the editor), delete the reminded:… Script Properties and the four sheets.",
    extraPermissions: ["Read, compose, send and permanently delete all your email from Gmail (https://mail.google.com/). GmailApp needs this scope; this application only creates drafts.", "Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only for the optional daily reminder trigger."],
  }),
  recording: {
    hook: "In this lesson we'll build a purchase approval workflow: requests routed by amount, decisions in the sheet, budgets that can't be overspent and reminders that don't nag.",
    objectives: ["Routing rules", "Decision states", "Budget under a lock", "Daily reminders"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Lost approvals, unknown budgets.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The requests", show: "Requests.", click: "Run tab → Requests", type: "", highlight: "h1", explain: "New, waiting, decided.", expected: "The sheet.", action: { tab: "run", sheet: "Requests" } },
      { title: "Route", show: "Run tab.", click: "Function menu → Review new requests → Run", type: "", highlight: "h2", explain: "First matching rule.", expected: "Approvers and drafts.", action: { tab: "run", run: "reviewNew", sheet: "Requests" } },
      { title: "Decide", show: "Run tab.", click: "Function menu → Process decisions → Run", type: "", highlight: "h3", explain: "Approved, rejected, on hold.", expected: "Budget changes once.", action: { tab: "run", run: "processDecisions", sheet: "Budget" } },
      { title: "The lock", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "One run at a time.", expected: "processDecisions highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Reminders", show: "Card 5.", click: "Code tab → card 5", type: "", highlight: "h5", explain: "One a day per approver.", expected: "remindApprovers highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Approved, then on hold", type: "", highlight: "h3", explain: "Final states must be skipped.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the approval workflow", type: "", highlight: "", explain: "Two approvals.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "States, rules, locks and markers: the four tools that make an approval workflow trustworthy.",
    optional: "Show the larger dataset: an unknown cost center, a zero amount, \" approved \" with spaces and Maybe.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Setup.gs and Tests.gs and paste the manifest.", "Run setupPurchasing, then reviewNew.", "Write Approved in Decision and run processDecisions.", "Open Gmail Drafts and the Budget sheet."],
  },
  publication: {
    title: "Google Apps Script Purchase Approval Workflow — Routing Rules, Budget Checks, Locks and Reminders in Google Sheets",
    alt: "Build a Purchase Request Approval System With Apps Script: Approvers, Budgets and an Audit Log",
    thumbnail: "A Requests sheet with Approved, Rejected and On hold labels, a budget bar and a lock icon; text \"Approve once. Spend once.\"",
    chapters: ["Lost approvals", "Check and route", "Rules in a sheet", "Decisions", "Budget under a lock", "Reminders once a day", "Install the trigger", "Debug a double commit", "Extend with AI"],
  },
  officialReferences: [
    { label: "LockService", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
    { label: "Installable triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable" },
    { label: "PropertiesService", url: "https://developers.google.com/apps-script/reference/properties/properties-service" },
    { label: "GmailApp.createDraft", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
  ],
  glossary: [
    ["Approval routing", "Choosing who must approve a request from its properties, such as the amount."],
    ["Committed budget", "Money promised to approved requests, even before it is spent."],
    ["Final state", "A status that the workflow never processes again, such as Approved or Rejected."],
    ["Script lock", "A lock shared by every run of a script, so only one changes shared data at a time."],
    ["Rate limit", "A rule that limits how often something happens, such as one reminder a day."],
    ["Time-driven trigger", "An installable trigger that runs a function on a schedule."],
  ],
};
