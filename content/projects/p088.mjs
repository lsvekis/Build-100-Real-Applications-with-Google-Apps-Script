// Project 88 — Business Operations Audit Dashboard. Authored lesson content.
// Source code lives in collections/09-business-workflows/project-088-business-operations-audit-dashboard/.
import fs from "node:fs";
import { boundInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/09-business-workflows/project-088-business-operations-audit-dashboard/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s88.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { unresolved_: S.unresolved_, failureSummary: S.failureSummary });
const STAGE3 = stubFunctions(SRC, { failureSummary: S.failureSummary });

const D = (iso) => ({ __date: iso });
const L_HEAD = ["Time", "Workflow", "Run ID", "Record", "Action", "Result", "Message"];
const R = (t, w, run, rec, act, res, msg) => [D("2026-03-" + t + ":00.000Z"), w, run, rec, act, res, msg || ""];
const LOG = [
  R("15T13:00", "Onboarding", "on-0315", "E-1", "create folder", "Success"),
  R("15T13:00", "Onboarding", "on-0315", "E-1", "create tasks", "Success"),
  R("15T13:01", "Onboarding", "on-0315", "E-2", "create folder", "Failed", "Folder not found: 1AbC"),
  R("10T15:00", "Expenses", "ex-0310", "X-1", "check receipt", "Success"),
  R("10T15:00", "Expenses", "ex-0310", "X-2", "check receipt", "Failed", "Receipt not found: 77a"),
  R("10T15:01", "Expenses", "ex-0310", "X-3", "check receipt", "Failed", "Receipt not found: 91b"),
  R("16T12:45", "CRM", "cr-0316b", "C-105", "follow-up", "Success"),
  R("16T12:45", "CRM", "cr-0316b", "C-106", "follow-up", "Success"),
  R("16T11:00", "CRM", "cr-0316a", "C-105", "follow-up", "Failed", "Task list not found: list-old"),
  R("16T11:00", "CRM", "cr-0316a", "C-106", "follow-up", "Failed", "Task list not found: list-old"),
  R("16T12:00", "Onboarding", "on-0316", "E-2", "create folder", "Success"),
  R("16T12:01", "Onboarding", "on-0316", "E-3", "create document", "Failed", "Template not found: 9XyZ"),
  R("16T12:30", "Purchasing", "pu-0316", "PR-7", "decide", "Success"),
  R("16T12:30", "Purchasing", "pu-0316", "PR-8", "decide", "Success"),
  R("16T12:31", "Purchasing", "pu-0316", "PR-9", "decide", "Failed", "Budget center missing: OPS"),
  R("16T12:50", "Support", "su-0316", "T-1005", "import", "Success"),
  R("16T12:50", "Support", "su-0316", "T-1006", "import", "Success"),
];
const MORE = [
  R("16T12:55", "", "x-1", "Z-1", "import", "Success"),
  R("16T12:56", "Support", "su-0316", "T-1007", "import", "Error", "Unknown"),
  R("13T09:00", "Reports", "rp-0313", "W-11", "weekly report", "Success"),
];
const SET = [["Setting", "Value"], ["Stale hours", 72]];
const ds = (label, log, settings) => ({ label, sheets: { Settings: settings || SET, "Audit Log": [L_HEAD].concat(log) } });

const C = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const DASH = [["Workflow", "Runs", "Actions", "Failed", "Failure %", "Last run", "Last run failures", "Status"],
  ["Onboarding", 2, 5, 2, 40, D("2026-03-16T12:01:00.000Z"), 1, "Failing"],
  ["Expenses", 1, 3, 2, 67, D("2026-03-10T15:01:00.000Z"), 2, "Stale"],
  ["CRM", 2, 4, 2, 50, D("2026-03-16T12:45:00.000Z"), 0, "OK"],
  ["Purchasing", 1, 3, 1, 33, D("2026-03-16T12:31:00.000Z"), 1, "Failing"],
  ["Support", 1, 2, 0, 0, D("2026-03-16T12:50:00.000Z"), 0, "OK"]];
const UNRES = [["Workflow", "Record", "Failures", "First failure", "Last failure", "Last message", "Age (h)"],
  ["Expenses", "X-2", 1, D("2026-03-10T15:00:00.000Z"), D("2026-03-10T15:00:00.000Z"), "Receipt not found: 77a", 142],
  ["Expenses", "X-3", 1, D("2026-03-10T15:01:00.000Z"), D("2026-03-10T15:01:00.000Z"), "Receipt not found: 91b", 141],
  ["Onboarding", "E-3", 1, D("2026-03-16T12:01:00.000Z"), D("2026-03-16T12:01:00.000Z"), "Template not found: 9XyZ", 0],
  ["Purchasing", "PR-9", 1, D("2026-03-16T12:31:00.000Z"), D("2026-03-16T12:31:00.000Z"), "Budget center missing: OPS", 0]];
const LOG_D = "Dashboard: 5 workflow(s), 17 action(s), 7 failed; 2 failing, 1 stale, 2 OK.";
const LOG_DL = "Dashboard: 6 workflow(s), 18 action(s), 7 failed; 2 failing, 2 stale, 2 OK. 2 row(s) skipped: missing workflow or unknown result.";
const LOG_U = "Unresolved: 4 record(s); oldest Expenses X-2 (142 h).";
const LOG_F = "Failures by cause: Receipt not found 2, Task list not found 2, Folder not found 1, Template not found 1, Budget center missing 1.";
const ERR = "Stale hours must be a number of hours, for example 72. Fix the Settings sheet; nothing was changed.";
const MENU = ["Build dashboard→buildDashboard", "List unresolved records→unresolvedRecords", "Failures by cause→failureSummary"];
const row = (iso, w, run, rec, act, res, msg) => ({ op: "appendRow", sheet: "Audit Log", row: [D(iso), w, run, rec, act, res, msg || ""] });
const RUNS = "Runs today: cr-0316b, cr-0316a, on-0316, pu-0316, su-0316";
const RUNS_FN = `/** Logs the distinct run IDs that started today, in log order. */
function runsToday() {
  const tz = Session.getScriptTimeZone();
  const today = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd");
  const runs = [];
  readLog_(SpreadsheetApp.getActiveSpreadsheet()).rows.forEach(r => {
    if (Utilities.formatDate(r[LC.time], tz, "yyyy-MM-dd") === today && runs.indexOf(r[LC.run]) < 0) runs.push(r[LC.run]);
  });
  const text = "Runs today: " + (runs.length ? runs.join(", ") : "none");
  console.log(text);
  return text;
}`;
const TOTAL_FIX = `    .concat(stats.map(s => [s.workflow, s.runs, s.actions, s.failed, s.percent, s.lastRun, s.lastFailures, s.status]));
  const actions = stats.reduce((n, s) => n + s.actions, 0), failed = stats.reduce((n, s) => n + s.failed, 0);
  table.push(["Total", stats.reduce((n, s) => n + s.runs, 0), actions, failed, actions ? Math.round(100 * failed / actions) : 0, "", "", ""]);`;
const TRACE = JSON.stringify([
  ["readLog_", "17 rows", "dated, with a workflow and a known result"],
  ["Onboarding", "2 runs, last on-0316 at 08:01", "1 failure in the last run → Failing"],
  ["Expenses", "last run 10 March", "142 h > 72 → Stale"],
  ["CRM", "cr-0316a failed, cr-0316b clean", "OK (history 50%)"],
  ["unresolved_", "sorted by time; success resets", "X-2, X-3, E-3, PR-9"],
  ["failureSummary", "cause_ cuts at the colon", "Receipt not found 2 …"],
]);

export default {
  number: 88,
  difficulty: "Advanced",
  learningMinutes: 75,
  quickVideoMinutes: 9,
  completeVideoMinutes: 26,
  description: "Operational monitoring for spreadsheet automations. Every workflow writes one row per action to a shared Audit Log: time, workflow, run ID, record, action, result and message. This project turns that log into a Dashboard with runs, failures, the last run and a status per workflow (OK, Failing or Stale), an Unresolved sheet listing the records whose latest attempt failed, oldest first, and a summary of failures by cause. It only reads the log and rewrites its own two sheets.",
  problem: "Automations fail quietly. A receipt check stopped running last week, a template ID went missing this morning, and nobody knows which records still need attention because the evidence is spread over execution logs nobody reads.",
  audience: "Operations leads, administrators and developers who run several Apps Script workflows for a team.",
  value: "One place to see which workflows are healthy, which records still need a person, and which causes keep coming back.",
  preview: "With the sample log of 17 actions from five workflows, the Dashboard shows Onboarding and Purchasing Failing (their last runs had failures), Expenses Stale (no run for 142 hours) and CRM and Support OK; CRM failed this morning but its later run fixed both records. Unresolved lists X-2, X-3, E-3 and PR-9, oldest first. The failure summary puts Receipt not found and Task list not found at the top.",
  prerequisites: ["Project 10 (summary sheets).", "Project 81, 82 or 84 (workflows that write audit rows).", "Project 30 or 70 (error handling)."],
  services: ["SpreadsheetApp"],
  learningObjectives: [
    "Design an audit row that every workflow can write with one helper.",
    "Summarize activity per workflow: runs, actions, failures and the last run.",
    "Tell Failing from Stale with explicit status rules.",
    "Find unresolved records by their latest attempt, ordered by time.",
    "Group failures by cause to find the problems worth fixing first.",
    "Validate monitoring settings before rewriting any output.",
  ],
  concepts: {
    js: [
      { name: "Grouping in first-seen order", text: "An object for lookup plus an order array keeps the sheet's order." },
      { name: "Set for distinct values", text: "new Set(list.map(r => r[LC.run])).size counts runs." },
      { name: "reduce() for the latest", text: "list.reduce((a, b) => b.time > a.time ? b : a) finds the last row." },
      { name: "Replaying events", text: "unresolved_() walks rows by time; a success resets the count." },
      { name: "Two-key sort", text: "counts[b] - counts[a] || first-seen order." },
    ],
    services: [
      { name: "Range.getValues()", text: "The whole log in one call." },
      { name: "Sheet.clearContents()", text: "Output sheets are rewritten, never appended." },
      { name: "Range.setValues()", text: "One write per output table." },
      { name: "Sheet.appendRow()", text: "logAction_() for workflows that write the log." },
    ],
    classes: [
      { name: "Audit Log row", text: "Time | Workflow | Run ID | Record | Action | Result | Message." },
      { name: "Dashboard row", text: "Workflow | Runs | Actions | Failed | Failure % | Last run | Last run failures | Status." },
      { name: "Unresolved row", text: "Workflow | Record | Failures | First failure | Last failure | Last message | Age (h)." },
    ],
    methods: [
      { name: "Range.getValues()", returns: "Object[][]", params: "", text: "Reads the log.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
      { name: "Sheet.appendRow(rowContents)", returns: "Sheet", params: "Object[]", text: "Adds one audit row.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
      { name: "Sheet.clearContents()", returns: "Sheet", params: "", text: "Empties an output sheet before it is rewritten.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#clearContents()" },
      { name: "Range.setValues(values)", returns: "Range", params: "Object[][]", text: "Writes a table at once.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
      { name: "Spreadsheet.insertSheet(name)", returns: "Sheet", params: "String", text: "Creates Dashboard or Unresolved the first time.", context: "Sheets", doc: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet#insertSheet(String)" },
    ],
    mistakes: [
      "Calling a workflow Failing because of failures that a later run already fixed.",
      "Deciding \"latest\" by row order when several workflows append at once.",
      "Counting every message separately, so one cause looks like ten problems.",
      "Missing a workflow that silently stopped running.",
      "Writing output before checking the settings.",
    ],
    limitations: [
      "The dashboard is as good as the log: a workflow that never writes rows is invisible.",
      "Very large logs (tens of thousands of rows) should be archived by month.",
      "Causes are grouped by the text before the first colon; write messages that way.",
      "In the lesson the spreadsheet is simulated.",
    ],
  },
  requirements: [
    "logAction_(workflow, runId, record, action, result, message) appends one audit row.",
    "buildDashboard(): per workflow in first-seen order, runs, actions, failed, failure %, last run, failures in the last run and a status: Stale when the last run is older than Stale hours, else Failing when the last run had failures, else OK.",
    "unresolvedRecords(): records whose latest row by time is Failed, with failures since the last success, first and last failure, the last message and the age in hours, oldest first.",
    "failureSummary(): failures grouped by the text before the first colon, most frequent first.",
    "Rows without a date, workflow or known result are skipped and counted; an invalid Stale hours stops the run before anything is written.",
  ],
  entry: "buildDashboard",
  functions: [
    { name: "buildDashboard", label: "Build dashboard", file: "Code.gs" },
    { name: "unresolvedRecords", label: "List unresolved records", file: "Code.gs" },
    { name: "failureSummary", label: "Failures by cause", file: "Code.gs" },
    { name: "onOpen", label: "Add the Audit menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupAudit", label: "Create the practice sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Audit helper, dashboard, unresolved records and causes" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests on plain rows" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: Settings and Audit Log with practice rows" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: the current spreadsheet only", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Audit Log",
  outputSheet: "Dashboard",
  datasets: {
    sample: ds("Sample (17 audit rows from five workflows)", LOG),
    larger: ds("Larger (adds a row without a workflow, an unknown result and a weekly report workflow)", LOG.concat(MORE)),
    invalid: ds("Invalid (Stale hours is written as text)", LOG, [["Setting", "Value"], ["Stale hours", "three days"]]),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Dashboard", dataset: "sample", run: "buildDashboard", table: DASH, expect: [{ type: "sheetValues", sheet: "Dashboard", values: DASH }] },
    { label: "Unresolved", dataset: "sample", run: "unresolvedRecords", table: UNRES, expect: [{ type: "sheetValues", sheet: "Unresolved", values: UNRES }] },
    { label: "Execution log of failureSummary", dataset: "sample", run: "failureSummary", text: LOG_F, expect: [{ type: "log", equals: LOG_F }] },
  ],
  config: {
    sheets: ["Settings (Setting | Value)", "Audit Log (Time | Workflow | Run ID | Record | Action | Result | Message)", "Dashboard (written)", "Unresolved (written)"],
    values: [{ key: "Stale hours", value: "72", note: "Settings: a workflow whose last run is older than this is Stale" }, { key: "results", value: "Success, Failed", note: "AUDIT: the result values the log may hold" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. SpreadsheetApp only.",
  },
  architecture: {
    stages: [
      { id: "write", label: "Workflows write audit rows", kind: "data", highlight: "h1", input: "One action", output: "Audit Log row", methods: ["Sheet.appendRow()"], text: "Same columns everywhere.", errors: "" },
      { id: "read", label: "Read and check the log", kind: "data", highlight: "h2", input: "Audit Log", output: "Valid rows, skipped count", methods: ["Range.getValues()"], text: "Bad rows are counted.", errors: "skipped" },
      { id: "dash", label: "Status per workflow", kind: "process", highlight: "h3", input: "Rows", output: "Dashboard", methods: ["Range.setValues()"], text: "Stale, Failing or OK.", errors: "Stale hours" },
      { id: "unres", label: "Unresolved records", kind: "process", highlight: "h4", input: "Rows by time", output: "Unresolved sheet", methods: ["Array.sort()"], text: "Latest attempt decides.", errors: "" },
      { id: "cause", label: "Failures by cause", kind: "output", highlight: "h5", input: "Failed rows", output: "Ranked causes", methods: [], text: "Text before the colon.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "One helper for every workflow", file: "Code.gs", start: "function logAction_(workflow, runId, record, action, result, message) {", end: "    .appendRow([new Date(), workflow, runId, record, action, result, message || \"\"]);",
      explain: "Each workflow calls logAction_() once per action, with its own run ID. appendRow adds the row at the end in one step, so several runs can log at the same time without overwriting each other.",
      why: "Monitoring only works when every workflow writes the same columns.",
      input: "\"Onboarding\", \"on-0316\", \"E-3\", \"create document\", \"Failed\", \"Template not found: 9XyZ\"", output: "one Audit Log row",
      methods: ["Sheet.appendRow()"], concepts: ["structured logging", "run IDs"],
      risks: "Free-text messages without a cause before the colon cannot be grouped.",
      modify: "List today's runs (Exercise 3)." },
    { id: "h2", title: "Only valid rows count", file: "Code.gs", start: "function readLog_(ss) {", end: "  return { rows: rows, skipped: all.length - rows.length };",
      explain: "Blank rows are dropped. A row needs a date, a workflow and a known result; others are skipped and counted, and the dashboard log says how many.",
      why: "A dashboard that silently counts junk is worse than none; one that says \"2 skipped\" invites a fix.",
      input: "larger: a row without a workflow, a result Error", output: "2 row(s) skipped",
      methods: ["Array.filter()"], concepts: ["data quality", "visible gaps"],
      risks: "Treating unknown results as successes hides failures.",
      modify: "Add Skipped as a known result." },
    { id: "h3", title: "Stale, Failing or OK", file: "Code.gs", start: "function summarize_(rows, now, staleHours) {", end: "      status: hours > staleHours ? \"Stale\" : lastFailures ? \"Failing\" : \"OK\",",
      explain: "Rows are grouped by workflow. The last run is the run of the latest row; only its failures decide Failing, so problems fixed by a later run no longer alarm. A workflow whose last run is older than Stale hours is Stale whatever its results.",
      why: "The most dangerous failure is the workflow that stopped running: it writes no failures at all.",
      input: "CRM: cr-0316a 2 failed, cr-0316b clean", output: "OK (50% over its history)",
      methods: ["Array.reduce()", "Set"], concepts: ["health status", "staleness"],
      risks: "Using all failures instead of the last run keeps CRM red after it was fixed (Investigation 2).",
      modify: "Allow 200 hours (Experiment 1)." },
    { id: "h4", title: "The latest attempt decides", file: "Code.gs", start: "function unresolved_(rows) {", end: "  return order.map(k => by[k]).filter(u => u.last[LC.result] === \"Failed\").sort((a, b) => a.first - b.first);",
      explain: "Rows are replayed in time order. For each workflow and record a success resets the failure count; a failure counts and remembers when the trouble started. Records whose latest row failed are unresolved, oldest problem first.",
      why: "The question a person asks is \"what still needs me?\", not \"what ever failed?\".",
      input: "C-105 failed at 07:00 and succeeded at 08:45", output: "not unresolved",
      methods: ["Array.sort()", "Array.filter()"], concepts: ["event replay", "time order"],
      risks: "Using row order instead of time breaks when logs are appended out of order (Investigation 3).",
      modify: "Newest first (Exercise 2)." },
    { id: "h5", title: "Failures by cause", file: "Code.gs", start: "function failureSummary() {", end: "  const sorted = order.slice().sort((a, b) => counts[b] - counts[a] || order.indexOf(a) - order.indexOf(b));",
      explain: "Each failed row's message is cut at the first colon (Receipt not found: 77a → Receipt not found) and counted. Causes are listed most frequent first, ties in the order they first appeared.",
      why: "Fixing one cause that failed ten times beats fixing ten one-off problems.",
      input: "7 failed rows", output: LOG_F,
      methods: ["String.split()", "Array.sort()"], concepts: ["grouping", "Pareto"],
      risks: "Without cause_() every receipt ID is its own cause (Experiment 5).",
      modify: "Add a total row (Exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the log", action: "Open Audit Log.", control: "Data tab", data: "17 rows from five workflows.", expected: "Which workflow ran on 10 March?", explain: "Expenses.", checkpoint: { label: "The log is loaded", noCode: true, expect: [C("Audit Log", "B5", "Expenses")] } },
    { title: "Status per workflow", action: "Write summarize_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: LOG_D, explain: "Stale, Failing or OK.", checkpoint: { label: "The dashboard is built", cases: [{ dataset: "sample", run: "buildDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", values: DASH }, { type: "log", equals: LOG_D }] }] } },
    { title: "Unresolved records", action: "Write unresolved_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: LOG_U, explain: "The latest attempt decides.", checkpoint: { label: "Unresolved records are listed", cases: [{ dataset: "sample", run: "unresolvedRecords", expect: [{ type: "sheetValues", sheet: "Unresolved", values: UNRES }, { type: "log", equals: LOG_U }] }] } },
    { title: "Failures by cause", action: "Write failureSummary(). Click Check Step.", control: "Check Step", code: "@solution", expected: LOG_F, explain: "The causes worth fixing first.", checkpoint: { label: "Causes are ranked", cases: [{ dataset: "sample", run: "failureSummary", expect: [{ type: "log", equals: LOG_F }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A longer patience", start: "sample", predict: { question: "Stale hours becomes 200. What is Expenses' status?", choices: ["Failing", "Stale", "OK"], answer: "Failing" }, change: "Set Settings B2 to 200.", ops: [{ op: "setCell", sheet: "Settings", a1: "B2", value: 200 }], run: "buildDashboard", expected: "Expenses Failing: its last run had two failures.", expect: [C("Dashboard", "H3", "Failing")], explain: "Stale hides the failures until the window is wide enough." },
    { id: "e2", title: "E-3 is fixed", start: "sample", predict: { question: "A new Onboarding run creates E-3's document. How many records are unresolved?", choices: ["3", "4", "5"], answer: "3" }, change: "Append a Success row for E-3 at 08:55.", ops: [row("2026-03-16T12:55:00.000Z", "Onboarding", "on-0316b", "E-3", "create document", "Success")], run: "unresolvedRecords", expected: "Unresolved: 3 record(s).", expect: [{ type: "log", includes: "Unresolved: 3 record(s)" }], explain: "A later success resolves the record." },
    { id: "e3", title: "CRM fails again", start: "sample", predict: { question: "A CRM run at 08:58 fails for C-107. What is CRM's status?", choices: ["Failing", "OK", "Stale"], answer: "Failing" }, change: "Append a Failed CRM row in run cr-0316c.", ops: [row("2026-03-16T12:58:00.000Z", "CRM", "cr-0316c", "C-107", "follow-up", "Failed", "Task list not found: list-old")], run: "buildDashboard", expected: "CRM Failing, 3 runs.", expect: [C("Dashboard", "H4", "Failing"), C("Dashboard", "B4", 3)], explain: "Only the last run counts for the status." },
    { id: "e4", title: "One support import fails", start: "sample", predict: { question: "T-1007's import in run su-0316 fails. What is Support's failure %?", choices: ["33", "50", "0"], answer: "33" }, change: "Append a Failed Support row in su-0316.", ops: [row("2026-03-16T12:51:00.000Z", "Support", "su-0316", "T-1007", "import", "Failed", "Thread not found: th-c")], run: "buildDashboard", expected: "Support Failing, 33%.", expect: [C("Dashboard", "H6", "Failing"), C("Dashboard", "E6", 33)], explain: "1 of 3 actions." },
    { id: "e5", title: "No grouping", start: "sample", predict: { question: "cause_() returns the whole message. How often does Receipt not found: 77a appear?", choices: ["1", "2"], answer: "1" }, change: "Make cause_() return the whole message.", patches: [{ file: "Code.gs", find: "  return String(message).split(\":\")[0].trim() || \"(no message)\";", replace: "  return String(message).trim() || \"(no message)\";" }], run: "failureSummary", expected: "Each receipt is its own cause.", expect: [{ type: "log", includes: "Receipt not found: 77a 1" }], explain: "Grouping turns noise into a pattern." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the dashboard", objective: "Explain the statuses.", instructions: "Run Build dashboard and List unresolved records, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Column H.", "Why is Expenses different?", "Count Unresolved rows."], verify: { answers: [{ q: "Which workflow is Stale?", accept: ["Expenses"] }, { q: "Is CRM OK or Failing?", accept: ["OK"] }, { q: "How many records are unresolved?", accept: ["4", "four"] }] }, solution: { text: "Expenses; OK; 4." }, explanation: "History and status are different questions." },
    { id: "x2", kind: "modify", title: "Newest first", objective: "Change the order.", instructions: "List unresolved records with the most recent first failure first.", starter: { dataset: "sample", code: "solution" }, expected: "Purchasing PR-9 at the top.", hints: ["The last sort in unresolved_().", "b.first - a.first.", "The log message names the first row."], verify: { cases: [{ dataset: "sample", run: "unresolvedRecords", expect: [C("Unresolved", "B2", "PR-9"), C("Unresolved", "B5", "X-2")] }] }, solution: { patches: [{ file: "Code.gs", find: ".filter(u => u.last[LC.result] === \"Failed\").sort((a, b) => a.first - b.first);", replace: ".filter(u => u.last[LC.result] === \"Failed\").sort((a, b) => b.first - a.first);" }] }, explanation: "Order is a choice: oldest for fairness, newest for incidents." },
    { id: "x3", kind: "build", title: "Runs today", objective: "Answer \"what ran today?\".", instructions: "Add runsToday(): it logs the distinct run IDs whose rows are dated today, in log order: " + RUNS, starter: { dataset: "sample", code: "solution" }, expected: RUNS, hints: ["readLog_(ss).rows.", "Utilities.formatDate(…, \"yyyy-MM-dd\").", "Skip IDs already listed."], verify: { cases: [{ dataset: "sample", run: "runsToday", expect: [{ type: "log", equals: RUNS }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** \"Receipt not found: 77a\" → \"Receipt not found\"", replace: RUNS_FN + "\n\n/** \"Receipt not found: 77a\" → \"Receipt not found\"" }] }, explanation: "Run IDs make each execution traceable." },
    { id: "x4", kind: "test", title: "Stale beats failing", objective: "Protect the status order.", instructions: "Add a test: a workflow whose last run had a failure but is older than Stale hours is Stale. Verify runs your tests on the real code and on a version that checks failures first.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["row(at(10, 8), \"A\", \"r\", \"1\", \"Failed\").", "now is 16 March, 72 hours.", "Expect \"Stale\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "      status: hours > staleHours ? \"Stale\" : lastFailures ? \"Failing\" : \"OK\",", replace: "      status: lastFailures ? \"Failing\" : hours > staleHours ? \"Stale\" : \"OK\"," }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch the wrong status order" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"old failures with a clean last run are OK\"", replace: "    test_(\"an old failing workflow is Stale\", () => {\n      assertEqual_(summarize_([row(at(10, 8), \"A\", \"r\", \"1\", \"Failed\")], now, 72)[0].status, \"Stale\");\n    }),\n    test_(\"old failures with a clean last run are OK\"" }] }, explanation: "A stopped workflow is the bigger problem; test that it says so." },
    { id: "x5", kind: "extend", title: "A total row", objective: "One line for the whole operation.", instructions: "Add a Total row under the workflows: runs, actions, failed and failure % for all workflows together; the other cells empty.", starter: { dataset: "sample", code: "solution" }, expected: "Total 7 runs, 17 actions, 7 failed, 41%.", hints: ["Push to table before writeTable_.", "Sum with reduce.", "Round the percentage."], verify: { cases: [{ dataset: "sample", run: "buildDashboard", expect: [C("Dashboard", "A7", "Total"), C("Dashboard", "B7", 7), C("Dashboard", "C7", 17), C("Dashboard", "D7", 7), C("Dashboard", "E7", 41)] }] }, solution: { patches: [{ file: "Code.gs", find: "    .concat(stats.map(s => [s.workflow, s.runs, s.actions, s.failed, s.percent, s.lastRun, s.lastFailures, s.status]));", replace: TOTAL_FIX }] }, explanation: "Leaders read the bottom line first." },
  ],
  investigations: [
    { id: "d1", title: "The dashboard will not build", scenario: "After someone tidied Settings, Build dashboard stops with an error and the old Dashboard is still there.", start: "invalid", expected: LOG_D, actual: ERR, symptoms: ["Nothing was rewritten", "Settings says three days", "The log is fine"], objective: "Find the cause and recover.", hints: ["Read Settings.", "What does Number(\"three days\") return?", "Was anything changed?"], cause: { question: "What is the cause?", options: ["Stale hours is text, so it is refused before anything is written", "The log is too long", "A workflow is missing", "The Dashboard sheet is protected"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Settings", a1: "B2", value: 72 }] }, verify: { cases: [{ useCurrentState: true, run: "buildDashboard", expect: [{ type: "log", equals: LOG_D }] }] }, explanation: "Settings are checked first, so a bad value never produces a misleading dashboard.", prevention: "Use data validation (number) on Settings." },
    { id: "d2", title: "CRM is still red", scenario: "The CRM task list was fixed at 08:45 and its next run was clean, but the dashboard still says Failing.", start: "sample", patches: [{ file: "Code.gs", find: "    const lastFailures = list.filter(r => r[LC.run] === last[LC.run] && r[LC.result] === \"Failed\").length;", replace: "    const lastFailures = list.filter(r => r[LC.result] === \"Failed\").length;" }], expected: "CRM OK", actual: "CRM Failing", symptoms: ["cr-0316b had no failures", "Last run failures says 2", "Unresolved does not list CRM"], objective: "Find why fixed failures still count.", hints: ["Read Last run failures.", "Which rows belong to the last run?", "Read summarize_()."], cause: { question: "What is the cause?", options: ["Last run failures counts every failure, not only those in the last run", "The CRM run IDs are wrong", "Stale hours is too long", "The log is out of order"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "buildDashboard", expect: [C("Dashboard", "H4", "OK"), C("Dashboard", "G4", 0)] }] }, explanation: "Status is about now; history is about the past.", prevention: "Test a failure followed by a clean run." },
    { id: "d3", title: "Fixed records listed as unresolved", scenario: "Unresolved lists C-105 and C-106 although CRM's later run succeeded for both.", start: "sample", patches: [{ file: "Code.gs", find: "  rows.slice().sort((a, b) => a[LC.time] - b[LC.time]).forEach(r => {", replace: "  rows.forEach(r => {" }], expected: LOG_U, actual: "Unresolved: 6 record(s); oldest Expenses X-2 (142 h).", symptoms: ["The CRM success rows sit above the failures in the log", "Their times are later", "Other workflows look right"], objective: "Find why the order matters.", hints: ["Look at rows 8–11 of Audit Log.", "What is \"latest\" in unresolved_()?", "Rows can be appended out of order."], cause: { question: "What is the cause?", options: ["Rows are replayed in sheet order instead of time order, so an earlier failure looks like the latest", "CRM failed twice", "The cause grouping is wrong", "Stale hours is too short"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "unresolvedRecords", expect: [{ type: "log", equals: LOG_U }] }] }, explanation: "In a shared log, time is the only reliable order.", prevention: "Keep out-of-order rows in your test data." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is a workflow whose last run was six days ago marked Stale even if it had no failures?", options: ["A workflow that stopped running writes no failures, so silence must be detected", "Old rows are invalid", "To save space", "Sheets requires it"], answer: 0, explain: "Staleness.", misconception: "No failures is not the same as healthy.", codeRef: "h3", concept: "Monitoring" },
    { id: "q2", category: "concept", type: "mc", q: "Why do workflows share one Audit Log with the same columns?", options: ["So one dashboard can read all of them", "appendRow needs it", "To hide errors", "To save quota"], answer: 0, explain: "Structured logging.", misconception: "Execution logs are per run and hard to search.", codeRef: "h1", concept: "Logging" },
    { id: "q3", category: "method", type: "mc", q: "Which expression counts distinct run IDs?", options: ["new Set(list.map(r => r[LC.run])).size", "list.length", "list.map(r => r[LC.run]).length", "Object.keys(list).length"], answer: 0, explain: "A Set keeps one of each.", misconception: "map keeps duplicates.", codeRef: "h3", concept: "Set" },
    { id: "q4", category: "method", type: "mc", q: "Why is appendRow() a good choice for logAction_()?", options: ["It adds one row at the end in a single step, even when several runs log", "It sorts the log", "It sends an alert", "It clears old rows"], answer: 0, explain: "Append-only.", misconception: "Writing to a computed row number can collide.", codeRef: "h1", concept: "Sheets" },
    { id: "q5", category: "prediction", type: "predict", q: "How many actions does the sample dashboard count in total?", answer: "17", accept: ["17"], explain: "5 + 3 + 4 + 3 + 2.", misconception: "Runs are not actions.", codeRef: "h3", concept: "Counting" },
    { id: "q6", category: "prediction", type: "predict", q: "What is Expenses' failure %?", answer: "67", accept: ["67", "67%"], explain: "2 of 3, rounded.", misconception: "Not 66.", codeRef: "h3", concept: "Percent" },
    { id: "q7", category: "debugging", type: "mc", q: "Records fixed by a later run still appear as unresolved. What is the likely cause?", options: ["Rows are processed in sheet order instead of time order", "The cause is wrong", "Stale hours is too short", "The run IDs repeat"], answer: 0, explain: "Sort by time.", misconception: "Logs are not always in order.", codeRef: "h4", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are Dashboard and Unresolved rewritten each time instead of appended?", options: ["They are views of the log; the log is the source of truth", "Sheets cannot append", "To delete history", "To save quota"], answer: 0, explain: "Derived data is recomputed.", misconception: "Never edit the log to fix the view.", codeRef: "h2", concept: "Design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete so causes are cut at the first colon: String(message).split(__)[0].trim()", answer: "\":\"", accept: ["\":\"", "':'", ":"], explain: "The cause comes before the details.", misconception: "Write messages as Cause: detail.", codeRef: "h5", concept: "Grouping" },
    { id: "q10", category: "transfer", type: "short", q: "Describe how you would add one of your own workflows to this dashboard.", answer: "Give each run an ID (for example the date and time), call logAction_ for every record with Success or Failed and a message like Cause: detail, then rebuild the dashboard.", rubric: ["Run ID", "One row per action", "Success or Failed", "Cause: detail messages"], explain: "The same audit pattern.", misconception: "Monitoring starts with logging.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "operations audit dashboard", focus: "how the audit log, statuses, unresolved records and causes fit together",
    planVars: { WORKFLOWS: "onboarding, purchasing and support automations" },
    planTask: "I want a Google Apps Script audit dashboard for {{WORKFLOWS}}: one shared audit log written by a helper, a status per workflow (OK, Failing, Stale), unresolved records by their latest attempt and failures grouped by cause.",
    modifyVars: { FEATURES: "A total row; runs today; a daily draft alert when something is Failing or Stale" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the log read-only, time order, last-run status and settings checked first.",
    modifyTitle: "Grow the audit dashboard", modifyWhen: "When the team relies on it every morning.",
    symptom: "A fixed workflow still shows Failing",
    constraints: "Audit log append-only; status from the last run; Stale before Failing; latest attempt by time; causes before the colon; settings checked first",
  }),
  tests: [
    { id: "t1", name: "The dashboard", kind: "local", dataset: "sample", run: "buildDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", values: DASH }, { type: "log", equals: LOG_D }], explain: "Five workflows." },
    { id: "t2", name: "Rebuilding gives the same dashboard", kind: "local", dataset: "sample", runs: ["buildDashboard", "buildDashboard"], expect: [{ type: "sheetValues", sheet: "Dashboard", values: DASH }, { type: "rowCount", sheet: "Audit Log", rows: 18 }], explain: "The log is only read." },
    { id: "t3", name: "Unresolved records", kind: "local", dataset: "sample", run: "unresolvedRecords", expect: [{ type: "sheetValues", sheet: "Unresolved", values: UNRES }, { type: "log", equals: LOG_U }], explain: "Oldest first." },
    { id: "t4", name: "Failures by cause", kind: "local", dataset: "sample", run: "failureSummary", expect: [{ type: "log", equals: LOG_F }], explain: "Grouped and ranked." },
    { id: "t5", name: "Larger: skipped rows are counted", kind: "local", dataset: "larger", run: "buildDashboard", expect: [{ type: "log", equals: LOG_DL }, C("Dashboard", "A7", "Reports"), C("Dashboard", "H7", "Stale")], explain: "Gaps are visible." },
    { id: "t6", name: "Invalid: nothing is written", kind: "local", dataset: "invalid", run: "buildDashboard", expect: [{ type: "throws", message: ERR }], explain: "Settings first." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests on plain rows." },
    { id: "t8", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupAudit", "onOpen", "buildDashboard"], expect: [{ type: "menu", name: "Audit", items: MENU }, C("Dashboard", "A2", "Practice"), C("Dashboard", "H2", "Failing"), { type: "rowCount", sheet: "Audit Log", rows: 3 }], explain: "Practice rows from logAction_." },
    { id: "t9", name: "The real dashboard", kind: "manual", manual: "In a test spreadsheet run setupAudit, then Build dashboard: Practice is Failing. Call logAction_(\"Practice\", \"run-2\", \"R-2\", \"check\", \"Success\", \"\") from a small function and rebuild: Practice is OK and Unresolved is empty. Add logAction_ calls to one of your own workflows.", explain: "Checked with a real spreadsheet." },
  ],
  extension: {
    title: "A morning alert draft",
    brief: "Every morning, prepare one Gmail draft to the operations lead when any workflow is Failing or Stale, listing them and the oldest unresolved records.",
    requirements: ["At most one draft per day.", "No draft when everything is OK.", "The draft is never sent."],
    acceptance: ["With the sample: one draft naming Onboarding, Purchasing and Expenses.", "A second run the same day creates nothing.", "All existing tests pass."],
    hints: ["Key the day in Script Properties.", "Reuse summarize_() and unresolved_().", "Install a daily trigger like Project 82."],
  },
  reflection: ["Which of your automations would you notice stopping?", "What would your Stale hours be for each?", "Who should read the dashboard every morning?", "Which causes do you expect to see most?", "How long should audit rows be kept?"],
  reliability: {
    runTwice: "The log is only read; Dashboard and Unresolved are rewritten from it, so running again gives the same result.",
    missingData: "Rows without a date, workflow or known result are skipped and counted in the log; an empty log gives an empty dashboard.",
    serviceFails: "Settings are checked before anything is written; if a write fails, run again: the views are rebuilt from the log. Nothing is retried automatically.",
    permissions: "The current spreadsheet only (https://www.googleapis.com/auth/spreadsheets.currentonly).",
    resources: "Reads Audit Log and Settings; rewrites Dashboard and Unresolved; logAction_ appends to Audit Log when your workflows call it.",
    recovery: "Fix the setting or the bad log rows and run again. Never edit audit rows to change the dashboard; add a new row instead.",
  },
  install: boundInstall({
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupAudit(): it creates Settings and Audit Log with two practice rows written by logAction_.",
    run: "buildDashboard, unresolvedRecords and failureSummary (or the Audit menu after reloading).",
    verify: "Dashboard shows Practice as Failing; Unresolved lists R-2; the failure summary shows Value missing 1.",
    troubleshoot: [{ problem: "Stale hours must be a number of hours", fix: "Type a plain number such as 72 in Settings." }, { problem: "A workflow is missing", fix: "It has not written any audit rows yet; add logAction_ calls to it." }],
    reset: "Delete the Settings, Audit Log, Dashboard and Unresolved sheets.",
  }),
  recording: {
    hook: "In this lesson we'll build the dashboard that tells you which automations are healthy, which stopped, and which records still need a person.",
    objectives: ["One audit log", "Stale, Failing or OK", "Unresolved records", "Failures by cause"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Quiet failures.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The log", show: "Audit Log.", click: "Run tab → Audit Log", type: "", highlight: "h1", explain: "One row per action.", expected: "The sheet.", action: { tab: "run", sheet: "Audit Log" } },
      { title: "Dashboard", show: "Run tab.", click: "Function menu → Build dashboard → Run", type: "", highlight: "h3", explain: "Statuses.", expected: "Dashboard.", action: { tab: "run", run: "buildDashboard", sheet: "Dashboard" } },
      { title: "Status rules", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Stale first.", expected: "summarize_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Unresolved", show: "Run tab.", click: "Function menu → List unresolved records → Run", type: "", highlight: "h4", explain: "Latest attempt decides.", expected: "Unresolved.", action: { tab: "run", run: "unresolvedRecords", sheet: "Unresolved" } },
      { title: "Causes", show: "Run tab.", click: "Function menu → Failures by cause → Run", type: "", highlight: "h5", explain: "Fix the top cause.", expected: "The log.", action: { tab: "run", run: "failureSummary", sheet: "Dashboard" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → Fixed records listed as unresolved", type: "", highlight: "h4", explain: "Time order.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the audit dashboard", type: "", highlight: "", explain: "A morning alert.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "If it isn't logged, it can't be monitored; if it's logged well, it can be fixed.",
    optional: "Show the larger dataset: skipped rows and a weekly workflow that went stale.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Setup.gs and Tests.gs.", "Run setupAudit, then Build dashboard.", "Add logAction_ calls to one of your workflows."],
  },
  publication: {
    title: "Google Apps Script Operations Dashboard — Audit Logs, Failing and Stale Workflows, Unresolved Records and Failure Causes",
    alt: "Monitor Your Apps Script Automations With an Audit Log Dashboard in Sheets",
    thumbnail: "A dashboard with OK, Failing and Stale chips over an audit log; text \"Know what broke\".",
    chapters: ["Quiet failures", "One audit row", "Valid rows only", "Stale, Failing, OK", "Unresolved records", "Failures by cause", "Debug out-of-order logs", "Extend with AI"],
  },
  officialReferences: [
    { label: "Sheet.appendRow", url: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
    { label: "Range.setValues", url: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    { label: "Apps Script logging", url: "https://developers.google.com/apps-script/guides/logging" },
    { label: "Best practices", url: "https://developers.google.com/apps-script/guides/support/best-practices" },
  ],
  glossary: [
    ["Audit log", "An append-only record of every action a workflow took and its result."],
    ["Run ID", "An identifier shared by all actions of one execution."],
    ["Stale", "A workflow that has not run for longer than expected."],
    ["Unresolved record", "A record whose most recent attempt failed."],
    ["Root cause", "The underlying problem behind a group of similar failures."],
    ["Operational monitoring", "Watching automations so problems are found before people notice."],
  ],
};
