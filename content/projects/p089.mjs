// Project 89 — Scheduled Multi-Service Automation System. Authored lesson content.
// Source code lives in collections/09-business-workflows/project-089-scheduled-multi-service-automation/.
import fs from "node:fs";
import { workInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/09-business-workflows/project-089-scheduled-multi-service-automation/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s89.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { digest_: S.digest_, installTrigger: S.installTrigger });
const STAGE3 = stubFunctions(SRC, { installTrigger: S.installTrigger });

const D = (iso) => ({ __date: iso });
const O_HEAD = ["Message ID", "Received", "Order", "Customer", "Amount", "Status"];
const ORDERS = [
  ["msg-o1", D("2026-03-15T14:00:00.000Z"), "#1040", "Ana Silva <ana@birch.example>", 59.9, "New"],
  ["msg-o2", D("2026-03-15T16:30:00.000Z"), "#1041", "Ben Okafor <ben@lakeside.example>", 24, "New"],
];
const m = (id, from, subject, date) => ({ id, labels: ["orders"], messages: [{ id, from, to: "shop@northwind.example", subject, date, body: "Order details." }] });
const TH = [
  m("msg-o1", "Ana Silva <ana@birch.example>", "Order #1040 - 2 items - $59.90", "2026-03-15T14:00:00Z"),
  m("msg-o2", "Ben Okafor <ben@lakeside.example>", "Order #1041 - 1 item - $24.00", "2026-03-15T16:30:00Z"),
  m("msg-o3", "Keiko Sato <keiko@sato.example>", "Order #1042 - 5 items - $210.75", "2026-03-15T22:10:00Z"),
  m("msg-o4", "Luis Ortega <luis@ortega.example>", "Order #1043 - 3 items - $1,129.50", "2026-03-16T01:30:00Z"),
  m("msg-o5", "Luis Ortega <luis@ortega.example>", "Question about order 1043", "2026-03-16T03:00:00Z"),
  m("msg-o6", "Farah Haddad <farah@cedar.example>", "Order #1044 - 1 item - $15.00", "2026-03-16T12:15:00Z"),
  m("msg-o7", "George Li <george@lilogistics.example>", "Order #1045 - 2 items - $48.00", "2026-03-16T12:40:00Z"),
  { id: "th-news", labels: [], messages: [{ id: "msg-n1", from: "News <news@tools.example>", to: "shop@northwind.example", subject: "Order #9999 - our newsletter - $0.00", date: "2026-03-16T10:00:00Z", body: "Not an order." }] },
];
const RUNS_HEAD = ["Time", "Run ID", "Step", "Result", "Attempts", "Detail"];
const RUNS = [RUNS_HEAD, [D("2026-03-16T12:00:00.000Z"), "run-20260316-0800", "collect", "Success", 1, "0 new order email(s)"]];
const SET = [["Setting", "Value"], ["Manager Email", "ops@northwind.example"], ["Paused", "No"]];
const PROPS = { "digest:2026-03-15": "run-20260315-0900" };
const ds = (label, settings, extra) => Object.assign({ label, sheets: { Settings: settings || SET, Orders: [O_HEAD].concat(ORDERS), Runs: RUNS }, gmail: { labels: ["orders"], threads: TH }, props: PROPS }, extra || {});

const C = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const NOW = D("2026-03-16T13:00:00.000Z");
const O_AFTER = [O_HEAD].concat(ORDERS, [
  ["msg-o3", D("2026-03-15T22:10:00.000Z"), "#1042", "Keiko Sato <keiko@sato.example>", 210.75, "New"],
  ["msg-o4", D("2026-03-16T01:30:00.000Z"), "#1043", "Luis Ortega <luis@ortega.example>", 1129.5, "New"],
  ["msg-o5", D("2026-03-16T03:00:00.000Z"), "", "Luis Ortega <luis@ortega.example>", "", "Check: no order number or amount"],
  ["msg-o6", D("2026-03-16T12:15:00.000Z"), "#1044", "Farah Haddad <farah@cedar.example>", 15, "New"]]);
const SUMMARY = [["Day", "Orders", "Total"], [D("2026-03-15T04:00:00.000Z"), 4, 1424.15], [D("2026-03-16T04:00:00.000Z"), 1, 15]];
const RUNS_AFTER = RUNS.concat([
  [NOW, "run-20260316-0900", "collect", "Success", 1, "4 new order email(s); 1 left for the next run"],
  [NOW, "run-20260316-0900", "summarize", "Success", 1, "2 day(s) summarized"],
  [NOW, "run-20260316-0900", "digest", "Success", 1, "digest draft for 2026-03-15 prepared"]]);
const LOG_OK = "run-20260316-0900 finished: collect, summarize, digest.";
const DIGEST = { type: "draft", to: "ops@northwind.example", subject: "Orders digest 2026-03-15", includes: "Yesterday (2026-03-15): 4 order(s), total $1424.15." };
const ERR = "Manager Email on the Settings sheet is not a valid address. Nothing was done.";
const MENU = ["Run now→runJob", "Install the hourly trigger→installTrigger", "Remove the trigger→removeTrigger"];
const SEARCH = "  const search = withRetry_(() => GmailApp.search(JOB.query));";
const FLAKY = (n) => ({ file: "Code.gs", find: SEARCH, replace: "  let flaky = " + n + ";\n  const search = withRetry_(() => { if (flaky-- > 0) throw new Error(\"Service unavailable: try again later\"); return GmailApp.search(JOB.query); });" });
const DRAFT_FAILS = { file: "Code.gs", find: "  GmailApp.createDraft(ctx.settings.manager,", replace: "  if (true) throw new Error(\"Service unavailable: try again later\");\n  GmailApp.createDraft(ctx.settings.manager," };
const LOG_STOP_COLLECT = "run-20260316-0900 stopped at collect: Service unavailable: try again later The next run starts again from the first step; finished work is kept.";
const LOG_STOP_DIGEST = "run-20260316-0900 stopped at digest: Service unavailable: try again later The next run starts again from the first step; finished work is kept.";
const STATUS = "Last run run-20260316-0900: collect Success, summarize Success, digest Success";
const STATUS_FN = `/** Logs the steps of the most recent run from the Runs sheet. */
function lastRunStatus() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(JOB.runSheet).getDataRange().getValues().slice(1);
  if (!rows.length) { console.log("No runs yet."); return ""; }
  const id = rows[rows.length - 1][1];
  const text = "Last run " + id + ": " + rows.filter(r => r[1] === id).map(r => r[2] + " " + r[3]).join(", ");
  console.log(text);
  return text;
}`;
const TRACE = JSON.stringify([
  ["runJob 09:00", "tryLock(1000); Paused = No", "run-20260316-0900"],
  ["collect", "withRetry_(GmailApp.search) — 1 attempt", "5 new messages, 4 taken (oldest first)"],
  ["msg-o5", "no Order # or $ amount", "Check: no order number or amount"],
  ["summarize", "numbers only, by local day", "15 March 4 orders $1424.15"],
  ["digest", "09:00 ≥ 8:00; no digest:2026-03-16 property", "one draft, property set"],
  ["second run", "msg-o7 collected; digest already prepared", "nothing repeated"],
]);

export default {
  number: 89,
  difficulty: "Advanced",
  learningMinutes: 85,
  quickVideoMinutes: 10,
  completeVideoMinutes: 30,
  description: "A scheduled job that coordinates Gmail, Sheets, Script Properties, LockService and a time-driven trigger. Every hour it collects new order emails into an Orders sheet, summarizes orders per day and, once a day after 8:00, prepares a digest draft for the manager. It is built to be left alone: exactly one trigger, one run at a time, a pause switch, a batch limit per run, a Runs log with attempts, and a retry policy that retries only safe reads with growing waits. A step that creates something is tried once and resumed on the next run. Nothing is sent.",
  problem: "Scheduled scripts fail in ways interactive ones do not: two runs overlap, a trigger is installed twice, a brief Google outage stops the night's work, a retry sends the same message twice, or one run tries to do too much and times out.",
  audience: "Developers and operations staff who run unattended Apps Script automations for a team.",
  value: "A job you can trust overnight, with a log that shows what each run did and how many attempts it took.",
  preview: "With the sample data, one run collects four of the five new order emails (oldest first; the fifth waits for the next run), marks a question without an amount for checking, summarizes 15 March as 4 orders and $1424.15, and prepares one digest draft for ops@northwind.example. The Runs log gets three rows. A second run collects the last email and does not prepare a second digest.",
  prerequisites: ["Project 69 (triggers and LockService).", "Project 82 or 85 (once-per-day work).", "Project 88 (run logs)."],
  services: ["ScriptApp (triggers)", "LockService", "SpreadsheetApp", "GmailApp (read and drafts)", "PropertiesService", "Utilities.sleep"],
  learningObjectives: [
    "Coordinate several services as ordered steps that stop at the first failure.",
    "Keep exactly one trigger and one running execution at a time.",
    "Retry only transient errors on safe, repeatable steps, with exponential backoff.",
    "Never retry a step that creates something; resume it on the next run instead.",
    "Limit each run's batch so long backlogs are processed over several runs.",
    "Record every step's result and attempts in a run log, with a pause switch for operators.",
  ],
  concepts: {
    js: [
      { name: "Steps as data", text: "[[\"collect\", collect_], …] runs in order; adding a step is one line." },
      { name: "Retry loop", text: "for (attempt = 1; ; attempt++) with try … catch and a rethrow." },
      { name: "Exponential backoff", text: "baseWaitMs × 2^(attempt − 1): 1 s, then 2 s." },
      { name: "Errors carry data", text: "e.attempts is set before rethrowing, so the log shows it." },
      { name: "Regular expressions", text: "TRANSIENT decides what is worth retrying; ORDER parses subjects." },
    ],
    services: [
      { name: "LockService.getScriptLock()", text: "tryLock(1000): a second run gives up at once." },
      { name: "ScriptApp.getProjectTriggers()", text: "Find, keep one, delete extras." },
      { name: "PropertiesService", text: "digest:<day> remembers the day's draft." },
      { name: "Utilities.sleep()", text: "The wait between retries." },
    ],
    classes: [
      { name: "Orders row", text: "Message ID | Received | Order | Customer | Amount | Status." },
      { name: "Runs row", text: "Time | Run ID | Step | Result | Attempts | Detail." },
      { name: "Settings", text: "Manager Email, Paused (Yes/No)." },
    ],
    methods: [
      { name: "Lock.tryLock(timeoutInMillis)", returns: "Boolean", params: "Integer", text: "false when another run holds the lock.", context: "Lock", doc: "https://developers.google.com/apps-script/reference/lock/lock#tryLock(Integer)" },
      { name: "ScriptApp.deleteTrigger(trigger)", returns: "void", params: "Trigger", text: "Removes an extra copy.", context: "ScriptApp", doc: "https://developers.google.com/apps-script/reference/script/script-app#deleteTrigger(Trigger)" },
      { name: "ClockTriggerBuilder.everyHours(n)", returns: "ClockTriggerBuilder", params: "Integer", text: "1, 2, 4, 6, 8 or 12.", context: "ScriptApp", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#everyHours(Integer)" },
      { name: "Utilities.sleep(milliseconds)", returns: "void", params: "Integer", text: "Waits before a retry.", context: "Utilities", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#sleep(Integer)" },
      { name: "Properties.setProperty(key, value)", returns: "Properties", params: "String, String", text: "Marks the day's digest.", context: "Properties", doc: "https://developers.google.com/apps-script/reference/properties/properties#setProperty(String,String)" },
    ],
    mistakes: [
      "Retrying every error, including ones that will never succeed (bad IDs, missing permissions).",
      "Retrying a step that creates something, so one hiccup makes two drafts or two emails.",
      "Installing a new trigger every time the menu is clicked.",
      "Processing an unlimited backlog in one run and hitting the execution time limit.",
      "Continuing to later steps after an earlier one failed.",
    ],
    limitations: [
      "Executions have a time limit; batch sizes must leave room for slow days.",
      "Hourly triggers run within the hour, not on the minute.",
      "Script Properties are small key/value storage; the Runs sheet holds the history.",
      "In the lesson Gmail, locks and triggers are simulated: the lock is always free, triggers are recorded, and Utilities.sleep does not really wait.",
    ],
  },
  requirements: [
    "runJob(): one run at a time (tryLock); Paused = Yes stops it; steps collect, summarize and digest run in order and the chain stops at the first failure, which is logged.",
    "collect: new order emails (by message ID) are appended oldest first, at most 4 per run; subjects without an order number and amount are marked for checking; Gmail is only read.",
    "summarize: orders and totals per day are rewritten in Summary from the Orders sheet.",
    "digest: once per day after 8:00, one draft to the manager with yesterday's orders, remembered in Script Properties; never retried automatically.",
    "withRetry_() retries only transient errors, up to 3 attempts with 1 s and 2 s waits; installTrigger() keeps exactly one hourly trigger; every step is logged with its attempts.",
  ],
  entry: "runJob",
  functions: [
    { name: "runJob", label: "Run now (what the trigger calls)", file: "Code.gs" },
    { name: "installTrigger", label: "Install the hourly trigger", file: "Code.gs" },
    { name: "removeTrigger", label: "Remove the trigger", file: "Code.gs" },
    { name: "onOpen", label: "Add the Automation menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupAutomation", label: "Create the practice sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Steps, retry policy, lock, trigger and run log" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for retries and parsing" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: Settings (paused), Orders and Runs" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: Gmail and triggers", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Orders",
  outputSheet: "Runs",
  datasets: {
    sample: ds("Sample (two collected orders, five new order emails, yesterday's digest done)"),
    larger: ds("Larger (the same, with two copies of the hourly trigger installed)", null, { triggers: [{ fn: "runJob", every: "every 1 hour" }, { fn: "runJob", every: "every 1 hour" }, { fn: "otherJob", every: "every 1 day" }] }),
    invalid: ds("Invalid (Manager Email is not an address)", [["Setting", "Value"], ["Manager Email", "ops at northwind"], ["Paused", "No"]]),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Runs after one run", dataset: "sample", run: "runJob", table: RUNS_AFTER, expect: [{ type: "sheetValues", sheet: "Runs", values: RUNS_AFTER }] },
    { label: "Summary after one run", dataset: "sample", run: "runJob", table: SUMMARY, expect: [{ type: "sheetValues", sheet: "Summary", values: SUMMARY }] },
    { label: "Execution log of runJob", dataset: "sample", run: "runJob", text: LOG_OK, expect: [{ type: "log", equals: LOG_OK }] },
  ],
  config: {
    sheets: ["Settings (Setting | Value)", "Orders (Message ID | Received | Order | Customer | Amount | Status)", "Summary (written)", "Runs (Time | Run ID | Step | Result | Attempts | Detail)"],
    values: [{ key: "maxPerRun", value: "4", note: "JOB: order emails per run" }, { key: "attempts", value: "3", note: "JOB: tries for a transient error" }, { key: "baseWaitMs", value: "1000", note: "JOB: first wait; doubles each time" }, { key: "digestHour", value: "8", note: "JOB: the digest is prepared after this hour" }, { key: "Paused", value: "No", note: "Settings: Yes stops every run" }],
    scriptProperties: [{ key: "digest:<yyyy-MM-dd>", value: "run ID", note: "Written by the script when the day's digest draft is prepared" }],
    folderIds: [],
    api: "None. GmailApp, SpreadsheetApp, PropertiesService, LockService, ScriptApp and Utilities.",
  },
  architecture: {
    stages: [
      { id: "guard", label: "One run, not paused", kind: "control", highlight: "h1", input: "Trigger", output: "Run ID", methods: ["LockService.getScriptLock()"], text: "Skipped or paused runs say so.", errors: "Skipped" },
      { id: "steps", label: "Steps in order", kind: "control", highlight: "h2", input: "Step list", output: "Runs rows", methods: ["Sheet.appendRow()"], text: "Stop at the first failure.", errors: "stopped at …" },
      { id: "collect", label: "Collect a batch", kind: "data", highlight: "h3", input: "Gmail", output: "Orders rows", methods: ["GmailApp.search()"], text: "Oldest first, 4 per run.", errors: "Check: …" },
      { id: "retry", label: "Retry safe reads", kind: "process", highlight: "h4", input: "Transient error", output: "Another attempt", methods: ["Utilities.sleep()"], text: "1 s, 2 s, then give up.", errors: "after 3 attempts" },
      { id: "digest", label: "Once-a-day draft", kind: "output", highlight: "h5", input: "Summary", output: "Gmail draft", methods: ["GmailApp.createDraft()", "PropertiesService"], text: "Never retried.", errors: "resumed next run" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "One run at a time, and a pause switch", file: "Code.gs", start: "function runJob() {", end: "    const ctx = { ss: ss, settings: settings, now: now, runId:",
      explain: "tryLock(1000) gives up after a second if another run holds the script lock, so overlapping triggers or a manual click never run the steps twice in parallel. Paused = Yes on the Settings sheet stops the job without touching the trigger. Each run gets an ID from the time.",
      why: "Operators need a safe way to stop a job, and a slow run must never overlap the next one.",
      input: "Paused = No, lock free", output: "run-20260316-0900",
      methods: ["LockService.getScriptLock()", "Lock.tryLock()"], concepts: ["concurrency", "kill switch"],
      risks: "Without the lock, two runs can collect the same emails before either writes them.",
      modify: "Pause the job (Experiment 1)." },
    { id: "h2", title: "Steps in order, stop at the first failure", file: "Code.gs", start: "    const steps = [[\"collect\", collect_], [\"summarize\", summarize_], [\"digest\", digest_]];", end: "        return \"failed\";",
      explain: "Each step runs in turn and its result is appended to Runs with the attempts it took. If a step fails, it is logged, later steps are skipped and the run ends; the next run starts again from the first step, and finished work (collected orders, the day's digest) is recognized and not repeated.",
      why: "Later steps depend on earlier ones; a digest built from a failed collection would be wrong.",
      input: "collect fails after 3 attempts", output: LOG_STOP_COLLECT,
      methods: ["Sheet.appendRow()"], concepts: ["orchestration", "resumable runs"],
      risks: "Swallowing the error and continuing hides the failure.",
      modify: "Report the last run (Exercise 3)." },
    { id: "h3", title: "A batch, oldest first", file: "Code.gs", start: "function collect_(ctx) {", end: "  const batch = fresh.slice(0, JOB.maxPerRun);",
      explain: "Messages already in Orders are skipped by message ID. The rest are sorted oldest first and only maxPerRun are taken; the detail says how many are left for the next run.",
      why: "A backlog after a weekend must not make one run hit the execution time limit; small batches finish and the next run continues.",
      input: "5 new emails, maxPerRun 4", output: "4 new order email(s); 1 left for the next run",
      methods: ["GmailApp.search()", "GmailMessage.getId()"], concepts: ["batching", "idempotency"],
      risks: "Taking newest first can leave the oldest orders waiting forever.",
      modify: "A bigger batch (Experiment 2)." },
    { id: "h4", title: "Retry only what is safe and transient", file: "Code.gs", start: "function withRetry_(fn) {", end: "      Utilities.sleep(JOB.baseWaitMs * Math.pow(2, attempt - 1));",
      explain: "fn runs; if it throws an error whose message looks temporary (timed out, try again, too many times, service unavailable, rate limit) and attempts are left, the script waits 1 s, then 2 s, and tries again. Any other error, or the last failure, is rethrown with the number of attempts.",
      why: "Brief outages are common and a search can safely be repeated. Bad IDs or missing permissions will never succeed, so retrying them only wastes time.",
      input: "Service unavailable twice, then success", output: "{ value, attempts: 3 }",
      methods: ["Utilities.sleep()", "RegExp.test()"], concepts: ["retry", "exponential backoff"],
      risks: "Wrapping createDraft in withRetry_ could create two drafts if the first actually succeeded.",
      modify: "Make the search flaky (Experiment 3)." },
    { id: "h5", title: "A once-a-day draft, never retried", file: "Code.gs", start: "function digest_(ctx) {", end: "  props.setProperty(\"digest:\" + day, ctx.runId);",
      explain: "After digestHour, the step checks the digest:<day> property; if it is missing, one draft is prepared and the property is set. The step is not wrapped in withRetry_: if the draft fails, the run stops and the next hourly run tries once more.",
      why: "Something that creates or sends must happen once; the next run is the retry, after a person can see the failure in Runs.",
      input: "09:00, no digest:2026-03-16", output: "Orders digest 2026-03-15 draft",
      methods: ["GmailApp.createDraft()", "Properties.setProperty()"], concepts: ["at-most-once", "checkpoints"],
      risks: "Setting the property before creating the draft would skip the day if the draft fails.",
      modify: "Digest later in the day (Experiment 4)." },
  ],
  buildSteps: [
    { title: "Look at the job", action: "Open Settings, Orders, Runs and the Gmail tab.", control: "Data tab", data: "Two orders, five new emails.", expected: "Is the job paused?", explain: "No.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [C("Settings", "B3", "No")] } },
    { title: "Retries", action: "Write withRetry_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "A flaky search succeeds on attempt 3.", explain: "Transient only.", checkpoint: { label: "Transient errors are retried", cases: [{ dataset: "sample", run: "runJob", patches: [FLAKY(2)], expect: [C("Runs", "E3", 3), C("Runs", "D3", "Success")] }, { dataset: "sample", run: "runJob", patches: [FLAKY(5)], expect: [C("Runs", "E3", 3), C("Runs", "D3", "Failed"), { type: "log", equals: LOG_STOP_COLLECT }] }] } },
    { title: "The daily digest", action: "Write digest_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: LOG_OK, explain: "Once a day.", checkpoint: { label: "One digest per day", cases: [{ dataset: "sample", runs: ["runJob", "runJob"], expect: [DIGEST, { type: "draftCount", count: 1 }, { type: "noSend" }] }] } },
    { title: "Exactly one trigger", action: "Write installTrigger(). Click Check Step.", control: "Check Step", code: "@solution", expected: "One hourly trigger, extras removed.", explain: "Controlled triggers.", checkpoint: { label: "One trigger", cases: [{ dataset: "sample", runs: ["installTrigger", "installTrigger"], expect: [{ type: "triggerCount", fn: "runJob", count: 1 }, { type: "trigger", fn: "runJob", everyIncludes: "every 1 hour" }] }, { dataset: "larger", run: "installTrigger", expect: [{ type: "triggerCount", fn: "runJob", count: 1 }, { type: "triggerCount", fn: "otherJob", count: 1 }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Pause the job", start: "sample", predict: { question: "Paused is set to Yes. What does the next run do?", choices: ["Nothing, and says so", "Only the digest", "Everything"], answer: "Nothing, and says so" }, change: "Set Settings B3 to Yes.", ops: [{ op: "setCell", sheet: "Settings", a1: "B3", value: "Yes" }], run: "runJob", expected: "Paused: Settings says Paused = Yes. Nothing was done.", expect: [{ type: "log", equals: "Paused: Settings says Paused = Yes. Nothing was done." }, { type: "rowCount", sheet: "Orders", rows: 3 }], explain: "Operators can stop the job without editing code or triggers." },
    { id: "e2", title: "A bigger batch", start: "sample", predict: { question: "maxPerRun becomes 10. How many order emails are collected?", choices: ["5", "4", "7"], answer: "5" }, change: "Set maxPerRun to 10.", patches: [{ file: "Code.gs", find: "  maxPerRun: 4,", replace: "  maxPerRun: 10," }], run: "runJob", expected: "Orders has 8 rows (with the header).", expect: [{ type: "rowCount", sheet: "Orders", rows: 8 }], explain: "Batch size trades run length for latency." },
    { id: "e3", title: "A flaky search", start: "sample", predict: { question: "Gmail fails twice with \"Service unavailable\". What does Runs show for collect?", choices: ["Success after 3 attempts", "Failed after 1 attempt", "Success after 1 attempt"], answer: "Success after 3 attempts" }, change: "Make the search fail twice.", patches: [FLAKY(2)], run: "runJob", expected: "collect Success, Attempts 3.", expect: [C("Runs", "E3", 3)], explain: "Transient errors usually pass; the attempts are visible." },
    { id: "e4", title: "Digest at ten", start: "sample", predict: { question: "digestHour becomes 10. Is a digest prepared at 09:00?", choices: ["No", "Yes"], answer: "No" }, change: "Set digestHour to 10.", patches: [{ file: "Code.gs", find: "  digestHour: 8,", replace: "  digestHour: 10," }], run: "runJob", expected: "digest: before 10:00; no digest yet.", expect: [C("Runs", "F5", "before 10:00; no digest yet"), { type: "draftCount", count: 0 }], explain: "A later run that day will prepare it." },
    { id: "e5", title: "The draft fails", start: "sample", predict: { question: "createDraft fails with \"Service unavailable\". How many attempts does Runs show for digest?", choices: ["1", "3"], answer: "1" }, change: "Make the draft fail.", patches: [DRAFT_FAILS], run: "runJob", expected: "digest Failed after 1 attempt; no property set.", expect: [C("Runs", "D5", "Failed"), C("Runs", "E5", 1), { type: "log", equals: LOG_STOP_DIGEST }], explain: "Creating steps are never retried in the same run; the next run tries again." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the run log", objective: "Explain one run.", instructions: "Run Run now, read Runs, Orders and the Gmail tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Read collect's Detail.", "Find msg-o5.", "Count the drafts."], verify: { answers: [{ q: "How many order emails are left for the next run?", accept: ["1", "one"] }, { q: "Which message is marked for checking?", accept: ["msg-o5", "Question about order 1043"] }, { q: "How many digest drafts were prepared?", accept: ["1", "one"] }] }, solution: { text: "1; msg-o5 (Question about order 1043); 1." }, explanation: "The log tells the story of the run." },
    { id: "x2", kind: "modify", title: "Every two hours", objective: "Change the schedule.", instructions: "Make the trigger run every 2 hours, then install it.", starter: { dataset: "sample", code: "solution" }, expected: "A runJob trigger every 2 hours.", hints: ["JOB.everyHours.", "everyHours accepts 1, 2, 4, 6, 8 or 12.", "Only one trigger."], verify: { cases: [{ dataset: "sample", run: "installTrigger", expect: [{ type: "trigger", fn: "runJob", everyIncludes: "every 2 hours" }, { type: "triggerCount", fn: "runJob", count: 1 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  everyHours: 1,", replace: "  everyHours: 2," }] }, explanation: "Schedules are configuration." },
    { id: "x3", kind: "build", title: "Last run status", objective: "Answer \"did last night work?\".", instructions: "Add lastRunStatus(): it logs the steps of the most recent run in Runs. After Run now it logs: " + STATUS, starter: { dataset: "sample", code: "solution" }, expected: STATUS, hints: ["The last row has the latest run ID.", "Filter rows by that ID.", "r[2] + \" \" + r[3]."], verify: { cases: [{ dataset: "sample", runs: ["runJob", "lastRunStatus"], expect: [{ type: "log", equals: STATUS }] }] }, solution: { patches: [{ file: "Code.gs", find: "function logRun_(ctx, step, result, attempts, detail) {", replace: STATUS_FN + "\n\nfunction logRun_(ctx, step, result, attempts, detail) {" }] }, explanation: "The run log is data you can query." },
    { id: "x4", kind: "test", title: "Rate limits are transient", objective: "Protect the retry rule.", instructions: "Add a test: an error \"Rate limit exceeded\" is retried and the third call succeeds. Verify runs your tests on the real code and on a version that does not treat rate limits as transient.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["flaky(2, \"Rate limit exceeded\").", "Expect attempts 3.", "withRetry_ returns { value, attempts }."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "|service unavailable|rate limit/i;", replace: "|service unavailable/i;" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch a missing transient pattern" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"retries stop after the last attempt\"", replace: "    test_(\"rate limits are retried\", () => {\n      assertEqual_(withRetry_(flaky(2, \"Rate limit exceeded\")).attempts, 3);\n    }),\n    test_(\"retries stop after the last attempt\"" }] }, explanation: "Retry rules are policy; test them." },
    { id: "x5", kind: "extend", title: "Mark collected emails", objective: "Coordinate one more service safely.", instructions: "This job only reads Gmail. Instead of labelling messages, make the collect detail name the oldest order email left for the next run, for example: 4 new order email(s); 1 left for the next run (oldest msg-o7).", starter: { dataset: "sample", code: "solution" }, expected: "collect Detail ends with (oldest msg-o7).", hints: ["fresh[batch.length] is the oldest one left.", "getId().", "Only when left > 0."], verify: { cases: [{ dataset: "sample", run: "runJob", expect: [C("Runs", "F3", "4 new order email(s); 1 left for the next run (oldest msg-o7)")] }] }, solution: { patches: [{ file: "Code.gs", find: "(left ? \"; \" + left + \" left for the next run\" : \"\")", replace: "(left ? \"; \" + left + \" left for the next run (oldest \" + fresh[batch.length].getId() + \")\" : \"\")" }] }, explanation: "Good run logs make a backlog visible without changing anything in Gmail." },
  ],
  investigations: [
    { id: "d1", title: "Nothing runs since Friday", scenario: "The Runs sheet has no new rows since someone edited Settings, and the trigger's executions all failed.", start: "invalid", expected: LOG_OK, actual: ERR, symptoms: ["The trigger exists", "Every execution fails at once", "Settings was edited on Friday"], objective: "Find the cause.", hints: ["Read Settings.", "Which check runs first?", "Was anything collected?"], cause: { question: "What is the cause?", options: ["Manager Email is not a valid address, so every run stops before doing anything", "The lock is stuck", "Gmail is down", "The trigger was deleted"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Settings", a1: "B2", value: "ops@northwind.example" }] }, verify: { cases: [{ useCurrentState: true, run: "runJob", expect: [{ type: "log", equals: LOG_OK }] }] }, explanation: "Settings are checked before any step, so a bad value never produces half a run.", prevention: "Validate settings and watch the Runs sheet (Project 88)." },
    { id: "d2", title: "Two digests this morning", scenario: "After a short Gmail outage the manager found two identical digest drafts.", start: "sample", patches: [{ file: "Code.gs", find: "  GmailApp.createDraft(ctx.settings.manager, \"Orders digest \" + yesterday,", replace: "  withRetry_(() => { if (!this.once) { this.once = 1; GmailApp.createDraft(ctx.settings.manager, \"Orders digest \" + yesterday, \"(first attempt)\"); throw new Error(\"Request timed out\"); } });\n  GmailApp.createDraft(ctx.settings.manager, \"Orders digest \" + yesterday," }], expected: "One digest draft", actual: "Two digest drafts", symptoms: ["The first attempt timed out after the draft was saved", "The retry made another", "The property was set once"], objective: "Find why one digest became two.", hints: ["Which steps use withRetry_?", "Did the first attempt really fail?", "What makes a step safe to retry?"], cause: { question: "What is the cause?", options: ["The draft step was retried; the timed-out attempt had already created a draft", "The trigger ran twice", "The property was wrong", "Gmail duplicated it"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "runJob", expect: [{ type: "draftCount", count: 1 }] }] }, explanation: "A timeout does not mean nothing happened. Retry reads, not writes.", prevention: "Only wrap repeatable reads in withRetry_." },
    { id: "d3", title: "Three hourly triggers", scenario: "Runs shows three rows per step every hour and many \"Skipped\" executions.", start: "larger", patches: [{ file: "Code.gs", find: "  mine.slice(1).forEach(t => ScriptApp.deleteTrigger(t));\n  if (mine.length) {", replace: "  if (false) {" }], expected: "One runJob trigger", actual: "Another trigger on every install", symptoms: ["Install the hourly trigger was clicked several times", "Two copies already existed", "Each copy starts a run"], objective: "Find why installing adds triggers.", hints: ["Look at the triggers.", "Read installTrigger().", "What should happen when one exists?"], cause: { question: "What is the cause?", options: ["installTrigger no longer looks for existing triggers, so every click adds one", "The lock fails", "Hourly triggers duplicate themselves", "Settings is paused"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", runs: ["installTrigger", "installTrigger"], expect: [{ type: "triggerCount", fn: "runJob", count: 1 }] }] }, explanation: "Installing must be idempotent: find, keep one, remove extras.", prevention: "Test installing twice." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is the Gmail search retried but the digest draft is not?", options: ["Searching can be repeated safely; a draft may already exist after a timeout", "Drafts never fail", "Search is slower", "Gmail forbids retries"], answer: 0, explain: "Retry reads, not writes.", misconception: "A timeout does not mean nothing happened.", codeRef: "h4", concept: "Retries" },
    { id: "q2", category: "concept", type: "mc", q: "Why does each run collect at most 4 emails?", options: ["So a backlog never makes one run exceed the execution time limit", "Gmail returns 4", "Sheets limits it", "To save drafts"], answer: 0, explain: "Batching.", misconception: "The next run continues.", codeRef: "h3", concept: "Batching" },
    { id: "q3", category: "method", type: "mc", q: "What does lock.tryLock(1000) return when another run holds the lock?", options: ["false after about a second", "It waits forever", "true", "It throws at once"], answer: 0, explain: "tryLock returns a boolean.", misconception: "waitLock throws instead.", codeRef: "h1", concept: "Locks" },
    { id: "q4", category: "method", type: "mc", q: "How long does withRetry_ wait before the third attempt?", options: ["2 seconds", "1 second", "3 seconds", "4 seconds"], answer: 0, explain: "1000 × 2^(2 − 1).", misconception: "Waits double.", codeRef: "h4", concept: "Backoff" },
    { id: "q5", category: "prediction", type: "predict", q: "runJob runs twice on the sample. How many rows does Orders have, header included?", answer: "8", accept: ["8", "eight"], explain: "2 + 4 + 1 + header.", misconception: "The second run takes the last one.", codeRef: "h3", concept: "Resumable" },
    { id: "q6", category: "prediction", type: "predict", q: "runJob runs twice. How many digest drafts exist?", answer: "1", accept: ["1", "one"], explain: "The property remembers the day.", misconception: "Not 2.", codeRef: "h5", concept: "At most once" },
    { id: "q7", category: "debugging", type: "mc", q: "Runs shows three rows per step every hour. What is the likely cause?", options: ["Three copies of the trigger are installed", "The batch is too small", "Retries are too many", "Paused is No"], answer: 0, explain: "Keep exactly one trigger.", misconception: "The lock skips overlaps but each copy still logs.", codeRef: "h2", concept: "Triggers" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does the run stop at the first failed step?", options: ["Later steps depend on earlier ones and would work from incomplete data", "Apps Script requires it", "To save quota", "To retry faster"], answer: 0, explain: "Orchestration.", misconception: "Continuing hides the failure.", codeRef: "h2", concept: "Design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete so up to 5 attempts are made: attempts: __,", answer: "5", accept: ["5"], explain: "One setting.", misconception: "More attempts mean longer runs.", codeRef: "h4", concept: "Configuration" },
    { id: "q10", category: "transfer", type: "short", q: "Describe a scheduled job in your work and which of its steps are safe to retry.", answer: "For example a nightly report: reading sheets and searching Drive can be retried; creating the report document or a draft must happen once, checked with a property or a log.", rubric: ["Ordered steps", "Safe reads retried", "Creating steps once", "Batch, lock and log"], explain: "The same scheduling pattern.", misconception: "Not everything should be retried.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "scheduled automation", focus: "how the lock, steps, batches, retries and the once-a-day draft fit together",
    planVars: { JOB: "an hourly job that collects order emails and prepares a daily digest" },
    planTask: "I want a Google Apps Script for {{JOB}}: one trigger, one run at a time, a pause switch, ordered steps that stop at the first failure, small batches, retries only for transient errors on safe reads, a Runs log, and a once-a-day draft.",
    modifyVars: { FEATURES: "A last-run status; a weekly cleanup step; an alert draft when a step fails three runs in a row" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the lock, the pause switch, batches, retries only for safe reads and drafts only.",
    modifyTitle: "Grow the scheduled job", modifyWhen: "When the job runs unattended every day.",
    symptom: "The manager got two digest drafts",
    constraints: "One trigger; LockService; Paused switch; steps stop at first failure; maxPerRun; retry transient errors on reads only with backoff; once-a-day draft via Script Properties; Runs log",
  }),
  tests: [
    { id: "t1", name: "One full run", kind: "local", dataset: "sample", run: "runJob", expect: [{ type: "sheetValues", sheet: "Orders", values: O_AFTER }, { type: "sheetValues", sheet: "Summary", values: SUMMARY }, { type: "sheetValues", sheet: "Runs", values: RUNS_AFTER }, { type: "log", equals: LOG_OK }], explain: "Three steps." },
    { id: "t2", name: "The digest draft", kind: "local", dataset: "sample", run: "runJob", expect: [DIGEST, { type: "prop", key: "digest:2026-03-16", value: "run-20260316-0900" }, { type: "noSend" }, { type: "draftCount", count: 1 }], explain: "Gmail is read; one draft." },
    { id: "t3", name: "A second run continues and repeats nothing", kind: "local", dataset: "sample", runs: ["runJob", "runJob"], expect: [{ type: "rowCount", sheet: "Orders", rows: 8 }, { type: "draftCount", count: 1 }, { type: "rowCount", sheet: "Runs", rows: 8 }], explain: "Batch continues; digest once." },
    { id: "t4", name: "Transient errors are retried, then reported", kind: "local", dataset: "sample", run: "runJob", patches: [FLAKY(5)], expect: [{ type: "log", equals: LOG_STOP_COLLECT }, C("Runs", "E3", 3), { type: "rowCount", sheet: "Runs", rows: 3 }, { type: "rowCount", sheet: "Orders", rows: 3 }], explain: "Three attempts, then the run stops." },
    { id: "t5", name: "A failed draft is not retried in the same run", kind: "local", dataset: "sample", run: "runJob", patches: [DRAFT_FAILS], expect: [{ type: "log", equals: LOG_STOP_DIGEST }, C("Runs", "E5", 1), { type: "draftCount", count: 0 }], explain: "Resumed next run." },
    { id: "t6", name: "Exactly one trigger", kind: "local", dataset: "larger", runs: ["installTrigger", "installTrigger"], expect: [{ type: "triggerCount", fn: "runJob", count: 1 }, { type: "triggerCount", fn: "otherJob", count: 1 }], explain: "Extras removed, others untouched." },
    { id: "t7", name: "Invalid settings stop everything", kind: "local", dataset: "invalid", run: "runJob", expect: [{ type: "throws", message: ERR }, { type: "rowCount", sheet: "Orders", rows: 3 }], explain: "Nothing half-done." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Retries without waiting." },
    { id: "t9", name: "Setup starts paused", kind: "local", dataset: "empty", runs: ["setupAutomation", "onOpen", "runJob"], expect: [{ type: "menu", name: "Automation", items: MENU }, { type: "log", equals: "Paused: Settings says Paused = Yes. Nothing was done." }, { type: "sheetExists", sheet: "Runs" }], explain: "Nothing runs until you say so." },
    { id: "t10", name: "The real job", kind: "manual", manual: "In a test spreadsheet run setupAutomation. In Gmail label a test email orders with the subject Order #1001 - 2 items - $25.00. Set Paused to No and Run now: one Orders row, a Summary row and Runs rows; after 8:00 one digest draft. Run again: nothing repeated. Install the hourly trigger twice and check Triggers: one runJob. Set Paused to Yes when you are done.", explain: "Checked with real Gmail, triggers and locks." },
  ],
  extension: {
    title: "An alert after repeated failures",
    brief: "When the same step has failed in three runs in a row, prepare one alert draft to the manager naming the step and the last error.",
    requirements: ["At most one alert per step per day.", "No alert for a single failure.", "The draft is never sent."],
    acceptance: ["Three failed collect rows in Runs create one alert.", "A success resets the count.", "All existing tests pass."],
    hints: ["Read the last rows of Runs per step.", "Key alerts in Script Properties.", "Reuse the Project 88 status idea."],
  },
  reflection: ["Which of your scheduled scripts could overlap?", "Which steps are safe to retry?", "How big can a backlog get after a weekend?", "Who should be able to pause the job?", "How would you know it stopped?"],
  reliability: {
    runTwice: "Orders are keyed by message ID, Summary is rewritten, and the digest is remembered per day in Script Properties; overlapping runs are skipped by the lock; installTrigger keeps one trigger.",
    missingData: "Subjects without an order number and amount are marked for checking and left out of the totals; a missing Summary sheet is created; an invalid Manager Email stops the run before any step.",
    serviceFails: "Transient errors on the Gmail search are retried twice with 1 s and 2 s waits; other errors and the digest are not retried. The run logs the failure, stops, and the next run resumes; finished work is kept.",
    permissions: "The current spreadsheet, Gmail (https://mail.google.com/, needed for drafts; the script only reads and drafts) and triggers (https://www.googleapis.com/auth/script.scriptapp).",
    resources: "Appends to Orders and Runs, rewrites Summary, stores digest:<day> in Script Properties, creates one Gmail draft per day and keeps one hourly trigger. It never sends, labels or deletes email.",
    recovery: "Set Paused to Yes to stop. Fix the cause shown in Runs and run again. To redo a digest, delete the draft and the digest:<day> property. Remove the trigger with the menu.",
  },
  install: workInstall({
    gmail: true, triggers: true,
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupAutomation(): it creates Settings (with you as manager and Paused = Yes), Orders and Runs. Label a test email orders with a subject like Order #1001 - 2 items - $25.00.",
    run: "Set Paused to No, then runJob (or Automation → Run now). Install the hourly trigger when it works.",
    verify: "The order appears once in Orders, Runs shows three steps, and after 8:00 one digest draft is in Gmail Drafts.",
    troubleshoot: [{ problem: "Paused: Settings says Paused = Yes", fix: "Change Paused to No on the Settings sheet." }, { problem: "Skipped: the previous run is still working", fix: "Wait for the running execution to finish; check Executions in the editor." }],
    reset: "Remove the trigger, delete the drafts, the digest:… Script Properties and the Settings, Orders, Summary and Runs sheets.",
    scriptProperties: "digest:<yyyy-MM-dd> is written by the script; you never type it.",
  }),
  recording: {
    hook: "In this lesson we'll build a job you can leave running: one trigger, one run at a time, small batches, careful retries and a log of every step.",
    objectives: ["Lock and pause", "Steps that stop on failure", "Retry safe reads", "Once-a-day drafts"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Unattended failures.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The job", show: "Runs.", click: "Run tab → Runs", type: "", highlight: "h2", explain: "One row per step.", expected: "The sheet.", action: { tab: "run", sheet: "Runs" } },
      { title: "Run now", show: "Run tab.", click: "Function menu → Run now → Run", type: "", highlight: "h1", explain: "Three steps.", expected: "Runs.", action: { tab: "run", run: "runJob", sheet: "Runs" } },
      { title: "Batches", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Four per run.", expected: "collect_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Retries", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Transient only.", expected: "withRetry_ highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "The digest", show: "Card 5.", click: "Code tab → card 5", type: "", highlight: "h5", explain: "Once a day.", expected: "digest_ highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Two digests this morning", type: "", highlight: "h4", explain: "Never retry writes.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the scheduled job", type: "", highlight: "", explain: "Alerts.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Retry what is safe, do the rest once, and write down every step.",
    optional: "Show the larger dataset: two copies of the trigger, cleaned up by one install.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Setup.gs and Tests.gs and paste the manifest.", "Run setupAutomation and label a test email orders.", "Set Paused to No, Run now, then install the trigger."],
  },
  publication: {
    title: "Google Apps Script Scheduled Jobs — Triggers, LockService, Batches, Safe Retries with Backoff and a Run Log",
    alt: "Build a Reliable Hourly Apps Script Job: One Trigger, One Run, Careful Retries",
    thumbnail: "A clock, a lock and a Runs sheet with Attempts 3; text \"Retry reads, not writes\".",
    chapters: ["Unattended failures", "Lock and pause", "Steps in order", "Batches", "Retry with backoff", "Once-a-day draft", "One trigger", "Debug double digests", "Extend with AI"],
  },
  officialReferences: [
    { label: "Installable triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable" },
    { label: "LockService", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
    { label: "Quotas and limits", url: "https://developers.google.com/apps-script/guides/services/quotas" },
    { label: "Utilities.sleep", url: "https://developers.google.com/apps-script/reference/utilities/utilities#sleep(Integer)" },
  ],
  glossary: [
    ["Transient error", "A temporary failure that may succeed if tried again shortly."],
    ["Exponential backoff", "Waiting longer after each failed attempt: 1 s, 2 s, 4 s…"],
    ["Batch", "The limited amount of work one run takes on."],
    ["At most once", "A step that must never happen twice, even if that means retrying later."],
    ["Run ID", "An identifier for one execution, shared by its log rows."],
    ["Kill switch", "A setting that stops an automation without changing code."],
  ],
};
