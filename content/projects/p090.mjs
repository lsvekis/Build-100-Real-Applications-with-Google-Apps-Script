// Project 90 — Complete Business Process Automation Platform. Authored lesson content.
// Source code lives in collections/09-business-workflows/project-090-business-process-automation-platform/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/09-business-workflows/project-090-business-process-automation-platform/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s90.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { nextStep_: S.nextStep_, review_: S.review_ });
const STAGE3 = stubFunctions(SRC, { review_: S.review_ });

const D = (iso) => ({ __date: iso });
const R_HEAD = ["ID", "Workflow", "Requester", "Title", "Amount", "Details", "Status", "Step", "Approver", "Decision", "Note"];
const REQ = {
  r1: ["R-1", "Purchase", "ana@northwind.example", "Laptop stand", 80, "", "", "", "", "", ""],
  r2: ["R-2", "Purchase", "ben@northwind.example", "Design software licence", 1500, "", "Pending", "Manager", "maya@northwind.example", "Approved", "Waiting for Manager"],
  r3: ["R-3", "Purchase", "keiko@northwind.example", "Meeting room chairs", 900, "", "Pending", "Manager", "maya@northwind.example", "Approved", "Waiting for Manager"],
  r4: ["R-4", "Leave", "luis@northwind.example", "Holiday", "", "", "", "", "", "", ""],
  r5: ["R-5", "Travel", "farah@northwind.example", "Client visit Montreal", 6200, "Train and two nights", "", "", "", "", ""],
  r6: ["R-6", "Travel", "george@northwind.example", "Conference in Berlin", 2400, "Flights and hotel", "Pending", "Director", "director@northwind.example", "Rejected", "Waiting for Director"],
  r7: ["R-7", "Leave", "omar@northwind.example", "Day off", "", "20 March", "Approved", "", "", "", "Approved"],
  r8: ["R-8", "Purchase", "lena@northwind.example", "Second monitor", 300, "", "Pending", "Manager", "maya@northwind.example", "", "Waiting for Manager"],
  r9: ["R-9", "Training", "raj@northwind.example", "Spreadsheet course", 450, "", "", "", "", "", ""],
  r10: ["R-10", "Purchase", "dev@northwind.example", "Standing desk", 650, "", "Pending", "Manager", "maya@northwind.example", "ok", "Waiting for Manager"],
  r11: ["R-11", "Leave", "ivy@northwind.example", "Two days off", "", "2–3 April", "", "", "", "", ""],
};
const RULES = [["Workflow", "Field", "Rule"], ["Purchase", "Title", "required"], ["Purchase", "Amount", "number>0"], ["Leave", "Details", "required"], ["Travel", "Amount", "number>0"], ["Travel", "Amount", "max:5000"]];
const STEPS = [["Workflow", "Role", "Condition"], ["Purchase", "Manager", "always"], ["Purchase", "Finance", "amount>1000"], ["Leave", "Manager", "always"], ["Travel", "Manager", "always"], ["Travel", "Director", "amount>2000"]];
const ROLES = [["Role", "Email"], ["Manager", "maya@northwind.example"], ["Finance", "finance@northwind.example"], ["Director", "director@northwind.example"]];
const TEMPLATES = [["Key", "Subject", "Body"],
  ["approval", "Approval needed: {{ID}} {{Title}}", "Hi,\n\n{{Requester}} asks for approval of {{Workflow}} request {{ID}}: {{Title}} ({{Amount}}).\n\nWrite Approved or Rejected in the Decision column.\n\nOperations"],
  ["approved", "Approved: {{ID}} {{Title}}", "Hi,\n\nYour {{Workflow}} request {{ID}} ({{Title}}) is approved.\n\nOperations"],
  ["rejected", "Not approved: {{ID}} {{Title}}", "Hi,\n\nYour {{Workflow}} request {{ID}} ({{Title}}) was not approved.\n\nOperations"],
  ["changes", "Changes needed: {{ID}} {{Title}}", "Hi,\n\nPlease fix your {{Workflow}} request {{ID}}: {{Note}}.\n\nOperations"]];
const HIST = [["Time", "ID", "Event", "Detail"], [D("2026-03-13T15:00:00.000Z"), "R-7", "approved by Manager", "Pending → Approved; final"]];
const ds = (label, reqs, rules) => ({ label, sheets: { Requests: [R_HEAD].concat(reqs), Rules: rules || RULES, Steps: STEPS, Roles: ROLES, Templates: TEMPLATES, History: HIST }, gmail: { labels: [], threads: [] } });
const SAMPLE = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8"].map(k => REQ[k]);
const LARGER = SAMPLE.concat(["r9", "r10", "r11"].map(k => REQ[k]));
const BAD_RULES = RULES.map(r => r[2] === "max:5000" ? ["Travel", "Amount", "below 5000"] : r);

const C = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const upd = (k, cols) => REQ[k].map((v, j) => (j in cols ? cols[j] : v));
const R_AFTER = [R_HEAD,
  upd("r1", { 6: "Pending", 7: "Manager", 8: "maya@northwind.example", 10: "Waiting for Manager" }),
  upd("r2", { 7: "Finance", 8: "finance@northwind.example", 9: "", 10: "Waiting for Finance" }),
  upd("r3", { 6: "Approved", 7: "", 8: "", 9: "", 10: "Approved" }),
  upd("r4", { 6: "Needs changes", 10: "Details is required. Fix it and clear Status to resubmit." }),
  upd("r5", { 6: "Needs changes", 10: "Amount must be at most 5000. Fix it and clear Status to resubmit." }),
  upd("r6", { 6: "Rejected", 9: "", 10: "Rejected at Director" }),
  REQ.r7, REQ.r8];
const NOW = D("2026-03-16T13:00:00.000Z");
const H_AFTER = HIST.concat([
  [NOW, "R-1", "submitted", "New → Pending; waiting for Manager"],
  [NOW, "R-2", "approved by Manager", "Pending → Pending; waiting for Finance"],
  [NOW, "R-3", "approved by Manager", "Pending → Approved; final"],
  [NOW, "R-4", "validated", "New → Needs changes; Details is required"],
  [NOW, "R-5", "validated", "New → Needs changes; Amount must be at most 5000"],
  [NOW, "R-6", "rejected", "Pending → Rejected; by Director"]]);
const LOG_P = "Processed: 1 started, 1 to the next step, 1 approved, 1 rejected, 2 need changes, 0 to check. 6 draft(s) prepared; nothing was sent.";
const LOG_P2 = "Processed: 0 started, 0 to the next step, 0 approved, 0 rejected, 0 need changes, 0 to check. 0 draft(s) prepared; nothing was sent.";
const LOG_PL = "Processed: 2 started, 1 to the next step, 1 approved, 1 rejected, 2 need changes, 2 to check. 7 draft(s) prepared; nothing was sent.";
const LOG_R = "Report: 8 request(s); New 0, Pending 3, Needs changes 2, Approved 2, Rejected 1.";
const REPORT = [["Workflow", "New", "Pending", "Needs changes", "Approved", "Rejected"], ["Purchase", 0, 3, 0, 1, 0], ["Leave", 0, 0, 1, 1, 0], ["Travel", 0, 0, 1, 0, 1]];
const ERR = "Rules: unknown rule \"below 5000\" for Travel Amount. Nothing was changed.";
const MENU = ["Process requests→processAll", "Daily report→dailyReport", "Install triggers→installTriggers"];
const FIN_DRAFT = { type: "draft", to: "finance@northwind.example", subject: "Approval needed: R-2 Design software licence", includes: ["ben@northwind.example asks for approval of Purchase request R-2", "(1500)"] };
const CHANGES_DRAFT = { type: "draft", to: "farah@northwind.example", subject: "Changes needed: R-5 Client visit Montreal", includes: "Amount must be at most 5000" };
const PENDING = "Pending by approver: maya@northwind.example 2, finance@northwind.example 1";
const PENDING_FN = `/** Logs how many Pending requests wait for each approver, in first-seen order. */
function pendingByApprover() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PLATFORM.requestSheet).getDataRange().getValues().slice(1).filter(r => r[RC.status] === "Pending");
  const counts = {}, order = [];
  rows.forEach(r => { const a = r[RC.approver]; if (!(a in counts)) { counts[a] = 0; order.push(a); } counts[a]++; });
  const text = "Pending by approver: " + (order.length ? order.map(a => a + " " + counts[a]).join(", ") : "none");
  console.log(text);
  return text;
}`;
const TRACE = JSON.stringify([
  ["readConfig_", "Rules, Steps, Roles, Templates checked", "nothing changes if one is wrong"],
  ["R-1 new Purchase 80", "rules pass; first step Manager (always)", "Pending, draft to maya"],
  ["R-2 Approved by Manager", "next step: Finance (amount>1000)", "Pending Finance, decision cleared"],
  ["R-3 Approved by Manager", "900: no step left", "Approved, draft to Keiko"],
  ["R-4 / R-5", "Details required / max:5000", "Needs changes, drafts to requesters"],
  ["R-6 Rejected by Director", "final", "Rejected, draft to George"],
  ["History", "6 rows", "every change recorded"],
]);

export default {
  number: 90,
  difficulty: "Advanced",
  learningMinutes: 95,
  quickVideoMinutes: 12,
  completeVideoMinutes: 34,
  description: "The capstone of Collection 9: one Apps Script that runs many request workflows (purchases, leave, travel) entirely from configuration sheets. Rules says how each workflow's requests are validated, Steps lists the approvals in order with conditions such as amount>1000, Roles says who approves, and Templates holds every notification's text. Each run moves every request at most one step: new requests are validated and sent to their first approver, decisions move them on or close them, every notification is a Gmail draft and every change is recorded in History. A daily report counts requests by workflow and status, and a lock and two controlled triggers make it safe to leave running.",
  problem: "Every team builds its own approval spreadsheet with its own script, and each one handles validation, approvals, emails and history a little differently, or not at all. Changing an approval limit means editing code.",
  audience: "Operations teams and Workspace developers who support several approval processes for an organization.",
  value: "New workflows, approval limits, approvers and messages are rows in a sheet. Every request follows the same tested path with the same audit trail.",
  preview: "With the sample data, one run sends Ana's laptop stand to her manager, moves Ben's 1500 software licence on to Finance after the manager approved, approves Keiko's 900 chairs (no Finance step under 1000), asks Luis and Farah to fix their requests (missing details, travel over 5000), and closes George's conference trip that the director rejected. Six drafts are prepared, History gets six rows, and a second run changes nothing.",
  prerequisites: ["Project 82 (approval workflows).", "Project 86 (stages and history).", "Project 89 (locks and triggers)."],
  services: ["SpreadsheetApp", "GmailApp (drafts only)", "LockService", "ScriptApp (triggers)"],
  learningObjectives: [
    "Drive several workflows from configuration sheets instead of code.",
    "Validate configuration before touching any request.",
    "Validate requests with reusable rules and report every problem.",
    "Route approvals through ordered, conditional steps.",
    "Fill notification templates and keep every message a draft.",
    "Record an audit history, report by status and run safely on triggers.",
  ],
  concepts: {
    js: [
      { name: "Configuration as data", text: "cfg.rules, cfg.steps, cfg.roles and cfg.templates are built from sheets once per run." },
      { name: "Small rule language", text: "required, number>0, email, max:N and amount>N are parsed and checked." },
      { name: "Template rendering", text: "text.replace(/\\{\\{(\\w+)\\}\\}/g, …) fills placeholders and leaves unknown ones visible." },
      { name: "Searching forward", text: "nextStep_(steps, from, r) finds the next step whose condition applies." },
      { name: "Fail fast", text: "readConfig_ throws on the first bad row, before any request changes." },
    ],
    services: [
      { name: "LockService.getScriptLock()", text: "One run at a time, from triggers or the menu." },
      { name: "GmailApp.createDraft()", text: "Every notification waits for a person." },
      { name: "ScriptApp.newTrigger()", text: "Hourly processing and a daily report, each installed once." },
      { name: "Sheet.appendRow()", text: "One History row per change." },
    ],
    classes: [
      { name: "Requests row", text: "ID | Workflow | Requester | Title | Amount | Details | Status | Step | Approver | Decision | Note." },
      { name: "Steps row", text: "Workflow | Role | Condition (always, amount>1000, …), in order." },
      { name: "Rules row", text: "Workflow | Field | Rule (required, number>0, email, max:N)." },
    ],
    methods: [
      { name: "GmailApp.createDraft(recipient, subject, body)", returns: "GmailDraft", params: "String, String, String", text: "Notifications from templates.", context: "Gmail", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
      { name: "Lock.tryLock(timeoutInMillis)", returns: "Boolean", params: "Integer", text: "Skips a run while another is working.", context: "Lock", doc: "https://developers.google.com/apps-script/reference/lock/lock#tryLock(Integer)" },
      { name: "ClockTriggerBuilder.everyHours(n)", returns: "ClockTriggerBuilder", params: "Integer", text: "Hourly processing.", context: "ScriptApp", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#everyHours(Integer)" },
      { name: "String.prototype.replace(regex, fn)", returns: "String", params: "RegExp, Function", text: "Fills {{placeholders}}.", context: "JavaScript", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes a request row at once.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    ],
    mistakes: [
      "Hard-coding approval limits and approvers in the script.",
      "Leaving the decision in place after using it, so the next step is approved by the previous approver's word.",
      "Ignoring step conditions, so small requests wait for Finance.",
      "Processing requests with a broken configuration and fixing the damage later.",
      "Sending notifications automatically instead of preparing drafts.",
    ],
    limitations: [
      "Approvers work in the sheet; a web app or form would be friendlier for large teams.",
      "Conditions only look at the amount; richer conditions need a small expression parser.",
      "Everyone with edit access can change configuration; protect those sheets.",
      "In the lesson Gmail, locks and triggers are simulated; the organization is fictional.",
    ],
  },
  requirements: [
    "readConfig_(): Rules, Steps, Roles and Templates are read and checked first; any unknown field, rule, condition or missing template stops the run before a request changes.",
    "processAll(): under a script lock, each request moves at most one step; final statuses and Needs changes wait for a person.",
    "New requests are validated (every problem listed); invalid ones become Needs changes with a draft to the requester; valid ones go to the first applicable step with a draft to its approver, or are approved when no step applies.",
    "Pending requests follow the Decision: Approved → next applicable step or Approved; Rejected → Rejected; the decision is cleared once used; anything else is reported.",
    "Every change is appended to History; dailyReport() counts requests by workflow and status; installTriggers() keeps one hourly and one daily trigger; nothing is sent.",
  ],
  entry: "processAll",
  functions: [
    { name: "processAll", label: "Process requests", file: "Code.gs" },
    { name: "dailyReport", label: "Daily report", file: "Code.gs" },
    { name: "installTriggers", label: "Install triggers", file: "Code.gs" },
    { name: "onOpen", label: "Add the Workflows menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupPlatform", label: "Create the configuration and practice sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Configuration, validation, routing, templates, history, report and triggers" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no sheets, no drafts)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: configuration sheets and a practice request" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: Gmail and triggers", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Requests",
  outputSheet: "Requests",
  datasets: {
    sample: ds("Sample (eight requests in three workflows)", SAMPLE),
    larger: ds("Larger (adds an unknown workflow, an unclear decision and a valid leave request)", LARGER),
    invalid: ds("Invalid (a rule is written as \"below 5000\")", SAMPLE, BAD_RULES),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Requests after processAll", dataset: "sample", run: "processAll", table: R_AFTER, expect: [{ type: "sheetValues", sheet: "Requests", values: R_AFTER }] },
    { label: "History after processAll", dataset: "sample", run: "processAll", table: H_AFTER, expect: [{ type: "sheetValues", sheet: "History", values: H_AFTER }] },
    { label: "Execution log of processAll", dataset: "sample", run: "processAll", text: LOG_P, expect: [{ type: "log", equals: LOG_P }] },
  ],
  config: {
    sheets: ["Requests (ID | Workflow | Requester | Title | Amount | Details | Status | Step | Approver | Decision | Note)", "Rules (Workflow | Field | Rule)", "Steps (Workflow | Role | Condition)", "Roles (Role | Email)", "Templates (Key | Subject | Body)", "History (Time | ID | Event | Detail)", "Report (written)"],
    values: [{ key: "Rules", value: "required, number>0, email, max:N", note: "Rules sheet: one rule per row" }, { key: "Conditions", value: "always, amount>N, amount>=N, amount<N, amount<=N", note: "Steps sheet" }, { key: "processEveryHours", value: "1", note: "PLATFORM: hourly trigger" }, { key: "reportHour", value: "7", note: "PLATFORM: daily report trigger" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. SpreadsheetApp, GmailApp drafts, LockService and ScriptApp.",
  },
  architecture: {
    stages: [
      { id: "config", label: "Read and check configuration", kind: "data", highlight: "h1", input: "Rules, Steps, Roles, Templates", output: "cfg", methods: ["Range.getValues()"], text: "Fail fast.", errors: "Nothing was changed" },
      { id: "validate", label: "Validate new requests", kind: "process", highlight: "h2", input: "Request, rules", output: "Problems", methods: [], text: "Every problem listed.", errors: "Needs changes" },
      { id: "route", label: "Next applicable step", kind: "process", highlight: "h3", input: "Steps, amount", output: "Approver", methods: [], text: "Conditions skip steps.", errors: "Role has no email" },
      { id: "decide", label: "Follow decisions", kind: "process", highlight: "h4", input: "Decision", output: "Next step or final", methods: [], text: "Decision cleared once used.", errors: "Check decision" },
      { id: "notify", label: "Drafts and history", kind: "output", highlight: "h5", input: "Template, request", output: "Gmail draft, History row", methods: ["GmailApp.createDraft()", "Sheet.appendRow()"], text: "Nothing is sent.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Configuration is checked first", file: "Code.gs", start: "function readConfig_(ss) {", end: "  [\"approval\", \"approved\", \"rejected\", \"changes\"].forEach(k => { if (!cfg.templates[k]) throw new Error(\"Templates: missing \" + k + \". Nothing was changed.\"); });",
      explain: "Every configuration sheet is read into cfg and checked: fields and rules must be known, conditions must parse, the four templates must exist. One bad row stops the run with a message that names it, before any request is touched.",
      why: "Configuration is code written by non-developers. A typo must stop the platform, not approve the wrong requests.",
      input: "Travel | Amount | below 5000", output: "Rules: unknown rule \"below 5000\" … Nothing was changed.",
      methods: ["Range.getValues()", "RegExp.test()"], concepts: ["configuration as data", "fail fast"],
      risks: "Silently ignoring an unknown rule would let every large travel request through.",
      modify: "Lower Finance's limit (Experiment 1)." },
    { id: "h2", title: "Reusable validation rules", file: "Code.gs", start: "function validate_(r, rules) {", end: "    else if (rule.rule.indexOf(\"max:\") === 0 && typeof v === \"number\" && v > Number(rule.rule.slice(4))) problems.push(rule.field + \" must be at most \" + rule.rule.slice(4));",
      explain: "Each workflow has its own list of rules; each rule checks one field. Every problem is collected, so the requester fixes everything at once.",
      why: "The same four rule types cover most forms; adding a workflow means adding rows, not code.",
      input: "R-5 Travel 6200", output: "Amount must be at most 5000",
      methods: ["Array.forEach()"], concepts: ["validation", "rule engine"],
      risks: "Stopping at the first problem makes people resubmit several times.",
      modify: "Fix Farah's amount (Experiment 3)." },
    { id: "h3", title: "The next step that applies", file: "Code.gs", start: "function nextStep_(steps, from, r) {", end: "  return m[1] === \">\" ? a > x : m[1] === \">=\" ? a >= x : m[1] === \"<\" ? a < x : a <= x;",
      explain: "Steps are tried in order after the current one; the first whose condition applies is next. always always applies; amount conditions compare the request's amount. No step left means the request is approved.",
      why: "Small purchases need one approval, large ones two or three: the Steps sheet says so.",
      input: "R-3 900 after Manager", output: "-1 (no Finance step under 1000) → Approved",
      methods: ["RegExp.exec()"], concepts: ["conditional routing"],
      risks: "Ignoring conditions sends every request through every step (Investigation 3).",
      modify: "Test the boundary (Exercise 4)." },
    { id: "h4", title: "Decisions are used once", file: "Code.gs", start: "function review_(r, cfg, n) {", end: "  return moveTo_(r, cfg, nextStep_(steps, index, r), n, \"approved by \" + r[RC.step]);",
      explain: "A Pending request waits until its approver writes a decision. The decision is cleared as soon as it is read, then Rejected closes the request and Approved moves it to the next applicable step. Anything else is put back and reported.",
      why: "The next approver must make their own decision; an old \"Approved\" must never carry over.",
      input: "R-2 Approved by Manager", output: "Pending Finance, Decision empty",
      methods: ["Array.findIndex()"], concepts: ["state machine", "separation of duties"],
      risks: "Not clearing the decision lets the manager's approval also count for Finance (Investigation 2).",
      modify: "Count pending per approver (Exercise 3)." },
    { id: "h5", title: "Templates, drafts and history", file: "Code.gs", start: "function notify_(cfg, key, to, r, note, n) {", end: "  return String(text).replace(/\\{\\{(\\w+)\\}\\}/g, (m, k) => (k in values ? String(values[k]) : m));",
      explain: "Every notification comes from the Templates sheet. render_() fills {{ID}}, {{Title}}, {{Amount}} and the rest; unknown placeholders stay visible so mistakes are noticed. The result is a draft; processAll() writes one History row per change.",
      why: "Operations can change every message without a developer, and every message is checked by a person before it goes out.",
      input: "approval template, R-2", output: "Approval needed: R-2 Design software licence",
      methods: ["GmailApp.createDraft()", "String.replace()"], concepts: ["templates", "drafts only", "audit history"],
      risks: "Sending automatically from templates would spread a typo to everyone.",
      modify: "Change a subject (Experiment 4)." },
  ],
  buildSteps: [
    { title: "Look at the configuration", action: "Open Rules, Steps, Roles, Templates and Requests.", control: "Data tab", data: "Three workflows, eight requests.", expected: "Which step needs amount>1000?", explain: "Purchase Finance.", checkpoint: { label: "The configuration is loaded", noCode: true, expect: [C("Steps", "C3", "amount>1000")] } },
    { title: "Validate requests", action: "Write validate_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "R-4 and R-5 need changes.", explain: "Every problem listed.", checkpoint: { label: "Invalid requests are returned", cases: [{ dataset: "sample", run: "processAll", expect: [C("Requests", "G5", "Needs changes"), C("Requests", "K6", "Amount must be at most 5000. Fix it and clear Status to resubmit."), CHANGES_DRAFT] }] } },
    { title: "Route through steps", action: "Write nextStep_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "R-1 to the manager; conditions skip Finance for small amounts.", explain: "Conditional routing.", checkpoint: { label: "New requests reach the right approver", cases: [{ dataset: "sample", run: "processAll", expect: [C("Requests", "G2", "Pending"), C("Requests", "I2", "maya@northwind.example")] }, { dataset: "sample", ops: [{ op: "setCell", sheet: "Steps", a1: "C2", value: "amount>100" }], run: "processAll", expect: [C("Requests", "G2", "Approved"), { type: "draft", to: "ana@northwind.example", subject: "Approved: R-1 Laptop stand" }] }] } },
    { title: "Follow decisions", action: "Write review_(). Click Check Step.", control: "Check Step", code: "@solution", expected: LOG_P, explain: "Decisions used once.", checkpoint: { label: "Decisions move requests", cases: [{ dataset: "sample", run: "processAll", expect: [{ type: "sheetValues", sheet: "Requests", values: R_AFTER }, { type: "log", equals: LOG_P }, FIN_DRAFT, { type: "noSend" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A lower Finance limit", start: "sample", predict: { question: "Finance's condition becomes amount>500. Where does Keiko's 900 chairs request go?", choices: ["To Finance", "Approved", "Needs changes"], answer: "To Finance" }, change: "Set Steps C3 to amount>500.", ops: [{ op: "setCell", sheet: "Steps", a1: "C3", value: "amount>500" }], run: "processAll", expected: "R-3 Pending at Finance.", expect: [C("Requests", "G4", "Pending"), C("Requests", "H4", "Finance")], explain: "A policy change is one cell." },
    { id: "e2", title: "A new Finance address", start: "sample", predict: { question: "Finance's email becomes finance.team@northwind.example. Who gets R-2's approval draft?", choices: ["finance.team@northwind.example", "finance@northwind.example"], answer: "finance.team@northwind.example" }, change: "Set Roles B3 to finance.team@northwind.example.", ops: [{ op: "setCell", sheet: "Roles", a1: "B3", value: "finance.team@northwind.example" }], run: "processAll", expected: "The draft goes to the new address.", expect: [{ type: "draft", to: "finance.team@northwind.example", subject: "Approval needed: R-2 Design software licence" }], explain: "People change; roles stay." },
    { id: "e3", title: "Farah fixes her amount", start: "sample", predict: { question: "R-5's amount becomes 4800. What happens?", choices: ["Pending at Manager", "Needs changes", "Approved"], answer: "Pending at Manager" }, change: "Set Requests E6 to 4800.", ops: [{ op: "setCell", sheet: "Requests", a1: "E6", value: 4800 }], run: "processAll", expected: "R-5 Pending, Manager.", expect: [C("Requests", "G6", "Pending"), C("Requests", "H6", "Manager")], explain: "The Director step comes later, after the manager." },
    { id: "e4", title: "A friendlier subject", start: "sample", predict: { question: "The approval subject becomes \"Please approve {{ID}}: {{Title}}\". What is Ana's manager's subject?", choices: ["Please approve R-1: Laptop stand", "Approval needed: R-1 Laptop stand"], answer: "Please approve R-1: Laptop stand" }, change: "Set Templates B2.", ops: [{ op: "setCell", sheet: "Templates", a1: "B2", value: "Please approve {{ID}}: {{Title}}" }], run: "processAll", expected: "Please approve R-1: Laptop stand.", expect: [{ type: "draft", to: "maya@northwind.example", subject: "Please approve R-1: Laptop stand" }], explain: "Messages are configuration too." },
    { id: "e5", title: "Luis resubmits", start: "sample", predict: { question: "R-4 gets Details 6–10 April (Status still empty). What happens?", choices: ["Pending at Manager", "Needs changes", "Approved"], answer: "Pending at Manager" }, change: "Set Requests F5 to 6–10 April.", ops: [{ op: "setCell", sheet: "Requests", a1: "F5", value: "6–10 April" }], run: "processAll", expected: "R-4 Pending at Manager.", expect: [C("Requests", "G5", "Pending")], explain: "Valid now, so it starts its steps." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read one run", objective: "Explain the routing.", instructions: "Run Process requests, read Requests, History and the Gmail tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the drafts.", "Who approves R-2 now?", "Why did R-3 finish?"], verify: { answers: [{ q: "How many drafts were prepared?", accept: ["6", "six"] }, { q: "Which role does R-2 wait for now?", accept: ["Finance"] }, { q: "Why was R-3 approved without Finance?", accept: ["900", "under 1000", "amount is not over 1000", "below 1000", "less than 1000"] }] }, solution: { text: "6; Finance; its amount (900) is not over 1000, so the Finance step does not apply." }, explanation: "Configuration explains every route." },
    { id: "x2", kind: "modify", title: "Report at six", objective: "Change a schedule.", instructions: "Make the daily report trigger run at about 6:00, then install the triggers.", starter: { dataset: "sample", code: "solution" }, expected: "dailyReport every 1 day at about 06:00.", hints: ["PLATFORM.reportHour.", "atHour reads it.", "Two triggers in total."], verify: { cases: [{ dataset: "sample", runs: ["installTriggers", "installTriggers"], expect: [{ type: "trigger", fn: "dailyReport", everyIncludes: "06:00" }, { type: "triggerCount", fn: "processAll", count: 1 }, { type: "triggerCount", fn: "dailyReport", count: 1 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  reportHour: 7,", replace: "  reportHour: 6," }] }, explanation: "Schedules live in one object." },
    { id: "x3", kind: "build", title: "Who is holding things up?", objective: "Find the bottleneck.", instructions: "Add pendingByApprover(): it logs how many Pending requests wait for each approver, in first-seen order. After processing it logs: " + PENDING, starter: { dataset: "sample", code: "solution" }, expected: PENDING, hints: ["Filter Status Pending.", "Count by r[RC.approver].", "Keep an order array."], verify: { cases: [{ dataset: "sample", runs: ["processAll", "pendingByApprover"], expect: [{ type: "log", equals: PENDING }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Menu and daily trigger: requests per workflow and status in the Report sheet. */", replace: PENDING_FN + "\n\n/** Menu and daily trigger: requests per workflow and status in the Report sheet. */" }] }, explanation: "Operational questions come from the same data." },
    { id: "x4", kind: "test", title: "Test the boundary", objective: "Protect amount<=N.", instructions: "Add a test: applies_(\"amount<=100\", …) is true for exactly 100. Verify runs your tests on the real code and on a version where <= behaves like <.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["applies_(\"amount<=100\", req(100)).", "Expect true.", "Boundaries hide bugs."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "m[1] === \"<\" ? a < x : a <= x;", replace: "m[1] === \"<\" ? a < x : a < x;" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch the boundary" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"small requests skip finance\"", replace: "    test_(\"at most includes the limit\", () => {\n      assertEqual_(applies_(\"amount<=100\", req(100)), true);\n    }),\n    test_(\"small requests skip finance\"" }] }, explanation: "Approval limits are exactly where mistakes cost money." },
    { id: "x5", kind: "extend", title: "Name the approver in History", objective: "A more useful audit trail.", instructions: "When a request starts waiting for a role, make the History detail name the approver's address too: waiting for Finance (finance@northwind.example).", starter: { dataset: "sample", code: "solution" }, expected: "History row for R-2 ends with waiting for Finance (finance@northwind.example).", hints: ["moveTo_().", "cfg.roles[role].", "Only the detail changes."], verify: { cases: [{ dataset: "sample", run: "processAll", expect: [C("History", "D4", "Pending → Pending; waiting for Finance (finance@northwind.example)")] }] }, solution: { patches: [{ file: "Code.gs", find: "  return { event: event, detail: \"waiting for \" + role, note: \"Waiting for \" + role };", replace: "  return { event: event, detail: \"waiting for \" + role + \" (\" + cfg.roles[role] + \")\", note: \"Waiting for \" + role };" }] }, explanation: "Auditors ask who, not only which role." },
  ],
  investigations: [
    { id: "d1", title: "Nothing is processed", scenario: "After someone edited Rules, Process requests stops at once and no request moves.", start: "invalid", expected: LOG_P, actual: ERR, symptoms: ["No draft, no History row", "Rules has \"below 5000\"", "Requests are untouched"], objective: "Find the cause and recover.", hints: ["Read the error.", "Which rule types exist?", "Was anything changed?"], cause: { question: "What is the cause?", options: ["A rule is written in words the platform does not know, so configuration checking stops the run", "Gmail is down", "The lock is stuck", "Travel has no steps"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Rules", a1: "C6", value: "max:5000" }] }, verify: { cases: [{ useCurrentState: true, run: "processAll", expect: [{ type: "log", equals: LOG_P }] }] }, explanation: "Failing fast on configuration protects every request.", prevention: "Use data validation lists on Rules and Steps." },
    { id: "d2", title: "Finance never saw it", scenario: "Ben's 1500 licence is Approved, but Finance never decided: two hourly runs went by.", start: "sample", patches: [{ file: "Code.gs", find: "  r[RC.decision] = \"\";\n  if (decision === \"Rejected\") {", replace: "  if (decision === \"Rejected\") {" }], expected: "R-2 Pending at Finance after two runs", actual: "R-2 Approved after the second run", symptoms: ["History shows approved by Manager, then approved by Finance", "Decision still says Approved", "Finance has an unanswered draft"], objective: "Find why one decision counted twice.", hints: ["Run Process requests twice.", "Look at Decision after the first run.", "Read review_()."], cause: { question: "What is the cause?", options: ["The decision is no longer cleared after use, so the manager's Approved also counts for Finance", "Finance approved by email", "The condition is wrong", "The lock failed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["processAll", "processAll"], expect: [C("Requests", "G3", "Pending"), C("Requests", "H3", "Finance"), { type: "log", equals: LOG_P2 }] }] }, explanation: "Each approver's decision is used once, then cleared.", prevention: "Test two runs after every decision." },
    { id: "d3", title: "Finance gets small purchases", scenario: "Finance complains that 900 chairs and 80 laptop stands now wait for them.", start: "sample", patches: [{ file: "Code.gs", find: "    if (applies_(steps[i].condition, r)) return i;", replace: "    return i;" }], expected: "R-3 Approved", actual: "R-3 Pending at Finance", symptoms: ["Every Purchase goes to Finance", "Steps still says amount>1000", "Travel goes to the Director for any amount"], objective: "Find why conditions are ignored.", hints: ["Read Steps.", "Read nextStep_().", "Where is applies_ called?"], cause: { question: "What is the cause?", options: ["nextStep_ no longer checks the step's condition", "The amounts are text", "Roles are wrong", "Rules are missing"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "processAll", expect: [C("Requests", "G4", "Approved")] }] }, explanation: "Configuration only works if the code reads all of it.", prevention: "Keep a small and a large request in tests." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are approval limits kept in the Steps sheet instead of the code?", options: ["Operations can change policy without a developer, and every workflow uses the same tested code", "Sheets are faster", "Gmail needs it", "To save quota"], answer: 0, explain: "Configuration as data.", misconception: "Code changes are riskier than row changes.", codeRef: "h1", concept: "Configuration" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the configuration checked before any request is processed?", options: ["A typo must stop the platform instead of routing requests wrongly", "It is faster", "Sheets requires it", "To send alerts"], answer: 0, explain: "Fail fast.", misconception: "Fixing wrong approvals later is much harder.", codeRef: "h1", concept: "Validation" },
    { id: "q3", category: "method", type: "mc", q: "What does render_(\"Hi {{Title}} {{Unknown}}\", r, \"\") return for Laptop stand?", options: ["Hi Laptop stand {{Unknown}}", "Hi Laptop stand ", "Hi {{Title}} {{Unknown}}", "An error"], answer: 0, explain: "Unknown placeholders stay visible.", misconception: "Hiding them hides mistakes.", codeRef: "h5", concept: "Templates" },
    { id: "q4", category: "method", type: "mc", q: "Which condition sends a request of exactly 1000 to Finance?", options: ["amount>=1000", "amount>1000", "amount<1000", "always>1000"], answer: 0, explain: ">= includes the limit.", misconception: "> excludes it.", codeRef: "h3", concept: "Conditions" },
    { id: "q5", category: "prediction", type: "predict", q: "processAll runs twice on the sample. How many drafts exist?", answer: "6", accept: ["6", "six"], explain: "The second run moves nothing.", misconception: "Not 12.", codeRef: "h5", concept: "Idempotency" },
    { id: "q6", category: "prediction", type: "predict", q: "Which role does a 2400 Travel request reach after the Manager approves?", answer: "Director", accept: ["Director"], explain: "amount>2000.", misconception: "Not Finance: that is a Purchase step.", codeRef: "h3", concept: "Routing" },
    { id: "q7", category: "debugging", type: "mc", q: "A request is approved by Finance although Finance never decided. What is the likely cause?", options: ["The previous decision was not cleared", "Finance's email is wrong", "The lock failed", "The template is missing"], answer: 0, explain: "Use decisions once.", misconception: "State carries over.", codeRef: "h4", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does each request move at most one step per run?", options: ["Every step needs a person's decision, and the history shows each move", "Sheets limits it", "To save drafts", "Triggers require it"], answer: 0, explain: "One step per decision.", misconception: "Faster is not better when approvals are skipped.", codeRef: "h4", concept: "Design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the rule so Travel amounts above 3000 need changes: max:__", answer: "3000", accept: ["3000"], explain: "A row in Rules.", misconception: "No code change.", codeRef: "h2", concept: "Rules" },
    { id: "q10", category: "transfer", type: "short", q: "Describe a new workflow you could add to this platform using only rows.", answer: "For example Equipment loans: Rules (Title required, Details required), Steps (Manager always, IT amount>500), a Roles row for IT and the same templates.", rubric: ["Rules rows", "Steps with conditions", "Roles", "Templates or reuse"], explain: "The platform pattern.", misconception: "New workflows need no new code.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "business process automation platform", focus: "how configuration, validation, routing, decisions, templates and history fit together",
    planVars: { PROCESSES: "purchase, leave and travel requests" },
    planTask: "I want one Google Apps Script platform for {{PROCESSES}}: Rules, Steps, Roles and Templates sheets checked first, validation, conditional approval steps, decisions used once, Gmail drafts from templates, a History sheet, a daily report and controlled triggers.",
    modifyVars: { FEATURES: "Pending per approver; reminders for requests waiting over 3 days; a Withdrawn status" },
    modifyTask: "Add these features: {{FEATURES}}. Keep configuration checked first, one step per run, decisions cleared, drafts only, History and the lock.",
    modifyTitle: "Grow the platform", modifyWhen: "When a new team wants its own workflow.",
    symptom: "A request was approved without the second approver",
    constraints: "Configuration sheets checked first; every problem listed; conditional steps; decisions used once; templates; Gmail drafts only; History; LockService; one trigger per handler",
  }),
  tests: [
    { id: "t1", name: "One run", kind: "local", dataset: "sample", run: "processAll", expect: [{ type: "sheetValues", sheet: "Requests", values: R_AFTER }, { type: "sheetValues", sheet: "History", values: H_AFTER }, { type: "log", equals: LOG_P }], explain: "Six moves." },
    { id: "t2", name: "Notifications are drafts", kind: "local", dataset: "sample", run: "processAll", expect: [FIN_DRAFT, CHANGES_DRAFT, { type: "draft", to: "keiko@northwind.example", subject: "Approved: R-3 Meeting room chairs" }, { type: "draftCount", count: 6 }, { type: "noSend" }], explain: "Never sent." },
    { id: "t3", name: "A second run changes nothing", kind: "local", dataset: "sample", runs: ["processAll", "processAll"], expect: [{ type: "log", equals: LOG_P2 }, { type: "draftCount", count: 6 }, { type: "rowCount", sheet: "History", rows: 8 }], explain: "Each step waits for a person." },
    { id: "t4", name: "The daily report", kind: "local", dataset: "sample", runs: ["processAll", "dailyReport"], expect: [{ type: "sheetValues", sheet: "Report", values: REPORT }, { type: "log", equals: LOG_R }], explain: "By workflow and status." },
    { id: "t5", name: "Larger: unknown workflow and unclear decision", kind: "local", dataset: "larger", run: "processAll", expect: [{ type: "log", equals: LOG_PL }, C("Requests", "K10", "Check: unknown workflow Training"), C("Requests", "K11", "Check decision: write Approved or Rejected"), C("Requests", "J11", "ok")], explain: "Problems stay on their rows." },
    { id: "t6", name: "Invalid configuration changes nothing", kind: "local", dataset: "invalid", run: "processAll", expect: [{ type: "throws", message: ERR }, { type: "draftCount", count: 0 }, { type: "rowCount", sheet: "History", rows: 2 }], explain: "Fail fast." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Rules, conditions and templates." },
    { id: "t8", name: "Setup, menu and triggers", kind: "local", dataset: "empty", runs: ["setupPlatform", "onOpen", "installTriggers", "installTriggers", "processAll"], expect: [{ type: "menu", name: "Workflows", items: MENU }, { type: "triggerCount", fn: "processAll", count: 1 }, { type: "triggerCount", fn: "dailyReport", count: 1 }, C("Requests", "H2", "Manager")], explain: "The practice request reaches you." },
    { id: "t9", name: "The real platform", kind: "manual", manual: "In a test spreadsheet run setupPlatform (every role is you). Process requests: an approval draft for R-1 appears. Write Approved in Decision and process again: R-1 (1200) moves to Finance with another draft. Approve again: R-1 is Approved and History has three rows. Install triggers twice and check Triggers: one of each. Sent stays empty.", explain: "Checked with real Gmail and triggers." },
  ],
  extension: {
    title: "Reminders for slow approvals",
    brief: "Once a day, prepare one reminder draft per approver listing requests that have waited more than 3 days at their step.",
    requirements: ["Waiting time comes from History.", "At most one reminder per approver per day.", "Drafts only."],
    acceptance: ["A request pending since 4 days ago appears in its approver's reminder.", "A second run the same day creates nothing.", "All existing tests pass."],
    hints: ["Find the last History row per request.", "Key reminders in Script Properties.", "Add it to dailyReport's trigger."],
  },
  reflection: ["Which approval processes in your organization could share one platform?", "Who should be allowed to edit Steps and Rules?", "Which conditions besides amount would you need?", "What must History record for an audit?", "How would you roll out a configuration change safely?"],
  reliability: {
    runTwice: "Each request moves at most one step and only on a person's decision; decisions are cleared once used; final statuses are skipped; triggers are installed once per handler.",
    missingData: "Every validation problem is listed for the requester; unknown workflows, statuses and decisions are written to the Note; configuration errors stop the run before any change.",
    serviceFails: "An error on one request (for example a role without an email) is written to its Note and the others continue. Nothing is retried automatically; the next run continues from the sheet.",
    permissions: "The current spreadsheet, Gmail (https://mail.google.com/, needed for drafts; nothing is sent) and triggers (https://www.googleapis.com/auth/script.scriptapp).",
    resources: "Writes Requests, History and Report, creates Gmail drafts and installs two triggers when asked. It never sends, deletes or approves on anyone's behalf.",
    recovery: "Fix configuration or data and run again. To redo a step, set Status and Step back by hand and add a History row explaining why. Delete unwanted drafts in Gmail.",
  },
  install: workInstall({
    gmail: true, triggers: true,
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupPlatform(): it creates Rules, Steps, Roles (every role is you), Templates, Requests with one practice request, and History.",
    run: "processAll and dailyReport (or the Workflows menu after reloading); installTriggers when it works.",
    verify: "An approval draft for R-1 appears; after you write Approved and process again it moves to Finance; History records each move; Sent stays empty.",
    troubleshoot: [{ problem: "Rules: unknown rule …", fix: "Use required, number>0, email or max:N (for example max:5000)." }, { problem: "Role … has no email on the Roles sheet.", fix: "Add the role and its email address to Roles." }],
    reset: "Remove the two triggers, delete the drafts and the Rules, Steps, Roles, Templates, Requests, History and Report sheets.",
  }),
  recording: {
    hook: "In this capstone we'll build one platform that runs every approval process from a few configuration sheets: validation, routing, drafts, history and reports.",
    objectives: ["Configuration first", "Rules and routing", "Decisions used once", "Templates and history"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "One spreadsheet per process.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The configuration", show: "Steps.", click: "Run tab → Steps", type: "", highlight: "h1", explain: "Policy as rows.", expected: "The sheet.", action: { tab: "run", sheet: "Steps" } },
      { title: "Process", show: "Run tab.", click: "Function menu → Process requests → Run", type: "", highlight: "h4", explain: "Six moves.", expected: "Requests.", action: { tab: "run", run: "processAll", sheet: "Requests" } },
      { title: "Validation", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Every problem.", expected: "validate_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Routing", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Conditions skip steps.", expected: "nextStep_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "History and report", show: "Run tab.", click: "Function menu → Daily report → Run", type: "", highlight: "h5", explain: "By status.", expected: "Report.", action: { tab: "run", run: "dailyReport", sheet: "Report" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Finance never saw it", type: "", highlight: "h4", explain: "Clear the decision.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the platform", type: "", highlight: "", explain: "Reminders.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "One tested engine, many workflows, every decision recorded.",
    optional: "Show the larger dataset: an unknown workflow and an unclear decision stay on their rows.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Setup.gs and Tests.gs and paste the manifest.", "Run setupPlatform, then Process requests.", "Approve in the sheet and process again."],
  },
  publication: {
    title: "Google Apps Script Business Process Automation Platform — Configurable Approvals, Validation, Templates, Audit History and Triggers",
    alt: "Build One Configurable Approval Platform for Every Team With Apps Script",
    thumbnail: "Rules, Steps, Roles and Templates tabs feeding a Requests sheet and History; text \"Policy as rows\".",
    chapters: ["One spreadsheet per process", "Configuration sheets", "Fail fast", "Validation rules", "Conditional steps", "Decisions used once", "Templates and drafts", "History and report", "Debug a double approval", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailApp.createDraft", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String)" },
    { label: "LockService", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
    { label: "Installable triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable" },
    { label: "Protect ranges and sheets", url: "https://support.google.com/docs/answer/1218656" },
  ],
  glossary: [
    ["Configuration as data", "Behaviour described in rows that people edit, read by one tested program."],
    ["Routing", "Deciding which approver a request goes to next."],
    ["Condition", "A rule that decides whether a step applies, such as amount>1000."],
    ["Separation of duties", "Each approver makes their own decision; one person's approval never counts for another."],
    ["Template", "Message text with placeholders filled for each request."],
    ["Audit trail", "The History rows that show every change, when and why."],
  ],
};
