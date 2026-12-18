import fs from "node:fs";
import { prompts, stubFunctions } from "../kit/common.mjs";
import { ai, aiError, aiInstall, AI_PROPS, KEY } from "../kit/gemini.mjs";

const DIR = "../../collections/10-professional-capstones/project-096-intelligent-business-reporting-platform/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s96.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { numbersNotIn_: S.numbersNotIn_, writeReport_: S.writeReport_ });
const STAGE3 = stubFunctions(SRC, { writeReport_: S.writeReport_ });

const D = (iso) => ({ __date: iso });
const FOLDER = "virtual-folder-reports";
const S_HEAD = ["Date", "Region", "Product", "Units", "Revenue"];
const s = (day, region, product, units, revenue) => [day, region, product, units, revenue];
const PREV = [s("2026-03-02", "North", "Laptops", 18, 16200), s("2026-03-03", "South", "Laptops", 12, 10800), s("2026-03-04", "North", "Monitors", 30, 6000), s("2026-03-05", "South", "Keyboards", 40, 2000), s("2026-03-06", "North", "Keyboards", 50, 2500), s("2026-03-07", "South", "Monitors", 20, 4000)];
const CUR = [s("2026-03-09", "North", "Laptops", 20, 18000), s("2026-03-10", "South", "Laptops", 15, 13500), s("2026-03-11", "North", "Monitors", 40, 8000), s("2026-03-11", "North", "Laptops", 3, "n/a"), s("2026-03-12", "South", "Monitors", 25, 5000), s("2026-03-12", "North", "Keyboards", 60, 3000), s("2026-03-13", "South", "Keyboards", 50, 2500), s("next week", "South", "Monitors", 5, 1000), s("2026-03-14", "North", "Laptops", 5, 4500), s("2026-03-15", "South", "Monitors", 10, 2000)];
const OLDER = [s("2026-02-23", "North", "Laptops", 14, 12600), s("2026-02-24", "South", "Monitors", 18, 3600), s("2026-02-25", "East", "Keyboards", 30, 1500), s("2026-02-26", "North", "Monitors", 22, 4400), s("2026-02-27", "South", "Laptops", 9, 8100)];
const SALES = [S_HEAD].concat(PREV, CUR);
const M_HEAD = ["Metric ID", "Label", "Column", "Aggregate", "Target"];
const METRICS = [M_HEAD, ["M1", "Revenue", "Revenue", "sum", 50000], ["M2", "Units sold", "Units", "sum", 250], ["M3", "Average order", "Revenue", "average", ""], ["M4", "Orders", "Revenue", "count", ""]];
const R_HEAD = ["Week starting", "Doc ID", "AI summary", "Tokens", "Built"];
const WEEK = "Week: 2026-03-09 to 2026-03-15";
const GOOD = {
  summary: "Revenue reached 56,500, up 36% on the previous week and above the 50,000 target. Units sold rose 32% to 225 but stayed below the target of 250.",
  highlights: ["North brought in 33,500 of the revenue.", "Orders rose from 6 to 8.", "The average order grew 2% to 7,063."],
  watch: ["Units sold are 25 short of the target."],
};
const WRONG = Object.assign({}, GOOD, { summary: "Revenue reached 60,000, up 36% on the previous week.", watch: ["Units sold are below the target."] });
const OK_GOOD = Object.assign({}, GOOD, { watch: ["Units sold are below the target of 250."] });
const FX = { good: ai([WEEK], OK_GOOD, { input: 420 }) };
const PROPS = Object.assign({ REPORT_FOLDER_ID: FOLDER }, AI_PROPS);
const SHEETS = { Sales: SALES, Metrics: METRICS, Reports: [R_HEAD, ["2026-03-02", "virtual-doc-week0302", "Checked", 690, D("2026-03-09T11:00:00.000Z")]] };
const OLD_DOC = { id: "virtual-doc-week0302", name: "Weekly report 2026-03-02", parent: FOLDER, updated: "2026-03-09T11:00:00Z", doc: "! Weekly business report: 2026-03-02 to 2026-03-08\nNumbers are calculated by the script from the Sales sheet." };
const DRIVE = { folders: [{ id: FOLDER, name: "Weekly reports" }], files: [OLD_DOC] };
const ds = (label, sheets, http, drive) => ({ label, sheets: Object.assign({}, SHEETS, sheets || {}), http: http || [FX.good], drive: drive || DRIVE, props: { script: PROPS } });

const RUNS = (names, extra) => Object.assign({ runs: names }, extra || {});
const BLOG = "Report for 2026-03-09 to 2026-03-15: 4 metric(s), 2 row(s) skipped, AI summary Checked (" + FX.good.body.usage.total_tokens + " tokens). Nothing was sent.";
const ALOG = "The report for 2026-03-09 to 2026-03-15 is already built (virtual-doc-0001). Nothing was changed.";
const MENU = ["Build this week's report→buildWeeklyReport", "Install the weekly trigger→installWeeklyTrigger"];
const ROW_REV = "Revenue\t56,500\t41,500\t+36%\t50,000\tOn target";
const ROW_UNITS = "Units sold\t225\t170\t+32%\t250\tBelow target";
const WITHHELD = "Withheld: quoted 60,000, which is not in the tables";
const MEDIAN_ERR = "Metrics: M3 has the aggregate median. Use sum, average or count.";
const WRONG_FX = ai([WEEK], WRONG, { input: 420, note: "Prepared Gemini summary that quotes a number not in the tables (written for the lesson)" });
const LASTC = (text) => ({ type: "js", expr: "(function(v){ return String(v[v.length - 1][2]).indexOf(" + JSON.stringify(text) + ") === 0; })(vals('Reports'))", label: "Reports: last AI summary status starts with " + text, expected: text + "…" });
const WEEKS_FN = `/** Logs the weeks in the Reports sheet with their AI summary status. */
function weeksBuilt() {
  const tz = Session.getScriptTimeZone();
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(REPORT.reportsSheet).getDataRange().getValues().slice(1);
  const text = rows.length + " report(s): " + rows.map(r => dayKey_(r[0], tz) + " " + r[2]).join(", ");
  console.log(text);
  return rows.length;
}`;
const RE_OK = String.raw`String(t).match(/\d+(?:,\d{3})*(?:\.\d+)?/g)`;
const RE_BAD = String.raw`String(t).match(/\d+(?:,\d{3})*/g)`;
const DOC0309 = { id: "virtual-doc-0309", name: "Weekly report 2026-03-09", parent: FOLDER, updated: "2026-03-16T12:00:00Z", doc: "! Weekly business report: 2026-03-09 to 2026-03-15\nNumbers are calculated by the script from the Sales sheet." };
const REPORTS_L = [R_HEAD, ["2026-02-23", "virtual-doc-week0223", "Checked", 640, D("2026-03-02T12:00:00.000Z")], ["2026-03-02", "virtual-doc-week0302", "Checked", 690, D("2026-03-09T11:00:00.000Z")], ["2026-03-09", "virtual-doc-0309", "Checked", 503, D("2026-03-16T12:00:00.000Z")]];
const METRICS_BAD = [M_HEAD, METRICS[1], METRICS[2], ["M3", "Average order", "Revenue", "median", ""], METRICS[4]];
const TRACE = JSON.stringify([
  ["Reports", "2026-03-09 not built yet", "build it"],
  ["Metrics", "four metrics from the sheet", "sum, sum, average, count"],
  ["cleanRows_", "16 rows", "14 used, 2 skipped (n/a, next week)"],
  ["metricsFor_", "9–15 March vs 2–8 March", "Revenue 56,500, +36%, On target"],
  ["summary_", "numbers fenced as data", "summary, highlights, watch"],
  ["numbersNotIn_", "every quoted number", "all in the tables: Checked"],
  ["writeReport_", "Weekly report 2026-03-09", "tables and the checked summary"],
]);

export default {
  number: 96,
  difficulty: "Advanced",
  learningMinutes: 100,
  quickVideoMinutes: 12,
  completeVideoMinutes: 32,
  description: "A weekly reporting platform that combines spreadsheet metrics, automated reports and AI-assisted analysis. Metrics are rows in a sheet (column, sum, average or count, and an optional target). The script calculates every number for this week and the week before, writes a report Doc with tables, and asks Gemini only for a short summary of those numbers. If the summary quotes any number that is not in the tables, it is withheld and the report goes out with the numbers alone. One report per week, recorded in a sheet, built by a Monday trigger.",
  problem: "Weekly reports take a morning to compile, and an AI summary written straight from raw data can quote numbers that are wrong or invented. Managers need numbers they can trust and a summary that only repeats them.",
  audience: "Operations, sales and finance teams who report from Google Sheets every week.",
  value: "A report every Monday without copying, numbers calculated by code, and an AI summary that is checked against them before anyone reads it.",
  preview: "With the sample data the report for 9 to 15 March shows revenue of 56,500 (up 36%, above the 50,000 target), 225 units (below the 250 target), an average order of 7,063 and 8 orders, plus revenue by region. Two sales rows are skipped and counted: one with n/a as revenue and one with next week as the date. The AI summary quotes only numbers in the tables, so it is included. Running the report again for the same week does nothing.",
  prerequisites: ["Projects 21–30 (reports from Sheets).", "Projects 71–80 (Gemini with JSON schemas)."],
  services: ["Gemini API", "SpreadsheetApp", "DocumentApp", "DriveApp", "UrlFetchApp", "LockService", "ScriptApp"],
  learningObjectives: [
    "Define report metrics as configuration rows instead of code.",
    "Clean data before calculating, and report what was skipped.",
    "Calculate every number in code: this week, the previous week, the change and the target status.",
    "Ask AI to summarise numbers it is given, never to calculate them.",
    "Withhold an AI summary that quotes a number that is not in the tables.",
    "Build one report per week, recorded in a sheet, with a weekly trigger.",
  ],
  concepts: {
    js: [
      { name: "Configuration rows", text: "readMetrics_ turns each Metrics row into an object." },
      { name: "Array.reduce()", text: "Adds a column for a set of days." },
      { name: "Regular expressions", text: "/\\d+(?:,\\d{3})*(?:\\.\\d+)?/g finds the numbers in the summary, with thousands commas." },
      { name: "Day keys", text: "yyyy-MM-dd strings make dates easy to compare." },
      { name: "String.replace() with a lookahead", text: "fmt_ adds thousands separators." },
    ],
    services: [
      { name: "Body.appendTable(cells)", text: "Writes the metrics and region tables." },
      { name: "ScriptApp.newTrigger().onWeekDay()", text: "Runs the report every Monday." },
      { name: "LockService", text: "One report run at a time." },
    ],
    classes: [
      { name: "Metrics row", text: "Metric ID | Label | Column | Aggregate | Target." },
      { name: "Reports row", text: "Week starting | Doc ID | AI summary | Tokens | Built." },
      { name: "Metric line", text: "{ id, label, value, previous, change, target, status }." },
    ],
    methods: [
      { name: "Body.appendTable(cells)", returns: "Table", params: "String[][]", text: "A table from a 2D array.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/body#appendTable(String)" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "Day keys in the script's time zone.", context: "Utilities", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
      { name: "ClockTriggerBuilder.onWeekDay(day)", returns: "ClockTriggerBuilder", params: "Weekday", text: "Monday reports.", context: "Script", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#onWeekDay(Weekday)" },
      { name: "Folder.getFilesByName(name)", returns: "FileIterator", params: "String", text: "Finds the week's report to rewrite.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFilesByName(String)" },
      { name: "LockService.getScriptLock()", returns: "Lock", params: "", text: "Stops two runs building the same week.", context: "Lock", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
    ],
    mistakes: [
      "Sending raw rows to the model and letting it calculate totals.",
      "Publishing an AI summary without checking its numbers.",
      "Adding up a column that contains text such as n/a.",
      "Building the same week's report on every run.",
      "Hard-coding metrics so that every change needs a developer.",
    ],
    limitations: [
      "The number check catches invented numbers, not a wrong description of a correct number (for example up instead of down).",
      "Metrics are sum, average or count over one column; filters need code.",
      "The report covers the seven days before the run.",
      "In the lesson Drive and Docs are simulated and the summary is prepared in the documented format; no model runs.",
    ],
  },
  requirements: [
    "Metrics come from the Metrics sheet; an aggregate other than sum, average or count, or a column that is not in Sales, stops the run with a message.",
    "Rows without a date or with a non-number in a metric column are skipped and counted.",
    "Every number (this week, previous week, change in whole percent, target status, revenue by region) is calculated in code.",
    "Gemini gets only the calculated numbers; a summary that quotes a number not in the tables is withheld and the report is still written.",
    "One report Doc per week (Weekly report <first day>) and one Reports row; a week is built again only if its summary was Waiting or Failed. A Monday trigger runs it under a lock. Nothing is sent.",
  ],
  entry: "buildWeeklyReport",
  functions: [
    { name: "buildWeeklyReport", label: "Build this week's report", file: "Code.gs" },
    { name: "installWeeklyTrigger", label: "Install the weekly trigger", file: "Code.gs" },
    { name: "onOpen", label: "Add the Reports menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupReporting", label: "Create the three sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Metrics, cleaning, calculation, summary check and the report Doc" },
    { name: "Gemini.gs", path: "solution/Gemini.gs", role: "Shared Gemini client (same as Collection 8)" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no sheets, no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Sales, Metrics and Reports" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Sales",
  outputSheet: "Reports",
  datasets: {
    sample: ds("Sample (two weeks of sales, four metrics, last week's report built)"),
    larger: ds("Larger (three weeks of sales in three regions; this week's report already built)", { Sales: SALES.concat(OLDER), Reports: REPORTS_L }, null, { folders: DRIVE.folders, files: [OLD_DOC, DOC0309] }),
    invalid: ds("Invalid (metric M3 uses the aggregate median)", { Metrics: METRICS_BAD }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Execution log of buildWeeklyReport", dataset: "sample", run: "buildWeeklyReport", text: BLOG, expect: [{ type: "log", equals: BLOG }] },
    { label: "The metrics table in the report (simulated Doc)", dataset: "sample", run: "buildWeeklyReport", text: ROW_REV.replace(/\t/g, " | ") + "\n" + ROW_UNITS.replace(/\t/g, " | "), expect: [{ type: "docText", doc: "virtual-doc-0001", includes: [ROW_REV, ROW_UNITS] }] },
  ],
  config: {
    sheets: ["Sales (Date | Region | Product | Units | Revenue)", "Metrics (Metric ID | Label | Column | Aggregate | Target)", "Reports (Week starting | Doc ID | AI summary | Tokens | Built)"],
    values: [{ key: "aggregates", value: "sum, average, count", note: "REPORT: allowed in Metrics" }, { key: "Report week", value: "the seven days before the run", note: "Monday trigger → Monday to Sunday" }, { key: "Trigger", value: "Monday, about 07:00", note: "installWeeklyTrigger" }],
    scriptProperties: [{ key: "REPORT_FOLDER_ID", value: "the reports folder ID", note: "Where report Docs are written" }, { key: "GEMINI_API_KEY", value: "your key (never in the code)", note: "Leave it out for bring-your-own-AI mode" }, { key: "GEMINI_MODEL", value: "a current model name", note: "From the Gemini models page" }],
    folderIds: [{ key: "REPORT_FOLDER_ID", note: "Script Property: the reports folder" }],
    api: "Gemini Interactions API with a JSON schema; only calculated numbers are sent; prepared answers in the lesson.",
  },
  architecture: {
    stages: [
      { id: "config", label: "Metrics", kind: "data", highlight: "h1", input: "Metrics sheet", output: "Metric definitions", methods: ["Range.getValues()"], text: "Configuration, not code.", errors: "Use sum, average or count." },
      { id: "clean", label: "Clean the data", kind: "process", highlight: "h1", input: "Sales", output: "Usable rows, skipped count", methods: ["Utilities.formatDate()"], text: "Text in a number column is skipped.", errors: "is not in Sales" },
      { id: "calc", label: "Calculate", kind: "process", highlight: "h2", input: "Rows, two weeks", output: "Metric lines", methods: ["Array.reduce()"], text: "Every number in code.", errors: "" },
      { id: "ai", label: "Summarise and check", kind: "process", highlight: "h3", input: "Calculated numbers", output: "Checked or withheld summary", methods: ["UrlFetchApp.fetch()", "String.match()"], text: "Quoted numbers must be in the tables.", errors: "Withheld" },
      { id: "doc", label: "Write the report", kind: "output", highlight: "h4", input: "Tables, summary", output: "Weekly report Doc", methods: ["Body.appendTable()"], text: "One Doc per week.", errors: "" },
      { id: "schedule", label: "Once a week", kind: "output", highlight: "h5", input: "Monday trigger", output: "Reports row", methods: ["ScriptApp.newTrigger()", "LockService.getScriptLock()"], text: "Built once; Waiting or Failed weeks again.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Clean before calculating", file: "Code.gs", start: "function cleanRows_(values, metrics, tz) {", end: "    rows.push({ day: Utilities.formatDate(date, tz, \"yyyy-MM-dd\"), region: String(r[head.indexOf(\"Region\")]), values: v });",
      explain: "Every column a metric uses must exist in Sales. A row without a real date, or with anything but a number in one of those columns, is skipped and counted; the others become { day, region, values }.",
      why: "A single n/a turns a sum into text. Counting skipped rows tells readers the report is complete or not.",
      input: "16 sales rows", output: "14 used, 2 skipped",
      methods: ["Utilities.formatDate()", "Array.some()"], concepts: ["data quality", "transparency"],
      risks: "Without the number check, n/a is added as text and the revenue cell becomes nonsense (Investigation 2).",
      modify: "Fix the n/a row (Experiment 5)." },
    { id: "h2", title: "Every number from code", file: "Code.gs", start: "function metricsFor_(rows, metrics, days, prevDays) {", end: "    return { id: m.id, label: m.label, value: value, previous: previous, change: change, target: m.target, status: status };",
      explain: "For each metric the column is aggregated over this week's days and the previous week's, the change is a whole percentage, and the target gives On target or Below target.",
      why: "Calculated numbers are exact and repeatable. The model never adds anything up.",
      input: "Revenue, sum, target 50,000", output: "56,500, 41,500, +36%, On target",
      methods: ["Array.filter()", "Math.round()"], concepts: ["single source of truth", "configuration"],
      risks: "A model asked to total raw rows can be confidently wrong.",
      modify: "Lower the units target (Experiment 1)." },
    { id: "h3", title: "Check the summary's numbers", file: "Code.gs", start: "function summary_(week, table, regions) {", end: "  return { status: \"Checked\", tokens: answer.tokens, data: answer.data };",
      explain: "Only the calculated lines are sent, fenced as data. Every number in the summary, highlights and watch items must be one of the numbers in the tables; otherwise the summary is withheld with the numbers it invented.",
      why: "Readers trust a report's numbers. A summary that repeats only those numbers adds value without adding risk.",
      input: "Revenue reached 60,000", output: WITHHELD,
      methods: ["askGemini_() in Gemini.gs", "String.match()"], concepts: ["grounding", "fail safe"],
      risks: "Publishing unchecked summaries spreads wrong numbers to every reader.",
      modify: "Use a summary with a wrong number (Experiment 2)." },
    { id: "h4", title: "The report Doc", file: "Code.gs", start: "function writeReport_(week, startDay, table, regions, summary, skipped) {", end: "  body.appendTable([[\"Region\", \"Revenue\"]].concat(regions.map(g => [g.region, fmt_(g.revenue)])));",
      explain: "The week's Doc is found by name and rewritten, or created and moved into the reports folder. It states where the numbers come from and how many rows were skipped, then writes the two tables.",
      why: "One Doc per week, always in the same place, with its sources stated.",
      input: "Week starting 2026-03-09", output: "Weekly report 2026-03-09",
      methods: ["Body.appendTable()", "File.moveTo()"], concepts: ["reproducible report", "labelled AI content"],
      risks: "Creating a new Doc on every rebuild leaves several versions of the same week.",
      modify: "Rename the status words (Exercise 2)." },
    { id: "h5", title: "Once a week, under a lock", file: "Code.gs", start: "function buildWeeklyReport() {", end: "      return logRows[at][1];",
      explain: "The week is the seven days before today. If Reports already has the week with a summary that is not Waiting or Failed, nothing is done. Week keys are compared as day keys because Sheets may turn them into dates.",
      why: "The trigger and the menu can both run without building or paying for the same report twice.",
      input: "A second run on Monday", output: ALOG,
      methods: ["LockService.getScriptLock()", "Array.findIndex()"], concepts: ["idempotency", "scheduled automation"],
      risks: "Skipping the check rebuilds the report and asks Gemini again on every run (Investigation 3).",
      modify: "List the built weeks (Exercise 3)." },
  ],
  buildSteps: [
    { title: "Look at the data", action: "Open Sales, Metrics and Reports.", control: "Data tab", data: "Two weeks of sales, four metrics.", expected: "Which two rows will be skipped?", explain: "Revenue n/a and the date next week.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [{ type: "cell", sheet: "Sales", a1: "E11", value: "n/a" }] } },
    { title: "Calculate the metrics", action: "Write metricsFor_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "The request to Gemini carries the calculated revenue line.", explain: "Value, previous, change, target status.", checkpoint: { label: "Metrics are calculated", cases: [{ dataset: "sample", run: "buildWeeklyReport", expect: [{ type: "request", method: "POST", payloadIncludes: "M1 Revenue: 56500 (previous week 41500, change 36%, target 50000, On target)" }] }] } },
    { title: "Check the summary", action: "Write numbersNotIn_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "A summary that says 60,000 is withheld.", explain: "Every quoted number must be in the tables.", checkpoint: { label: "Invented numbers are caught", cases: [{ dataset: "sample", run: "buildWeeklyReport", ops: [{ op: "addFixture", fixture: WRONG_FX }], expect: [{ type: "cell", sheet: "Reports", a1: "C3", value: WITHHELD }] }] } },
    { title: "Write the report", action: "Write writeReport_(). Click Check Step, then run it twice.", control: "Check Step", code: "@solution", expected: "Weekly report 2026-03-09 with both tables.", explain: "One Doc per week.", checkpoint: { label: "The report Doc is written", cases: [RUNS(["buildWeeklyReport", "buildWeeklyReport"], { dataset: "sample", expect: [{ type: "docText", doc: "virtual-doc-0001", includes: [ROW_REV, "North\t33,500"] }, { type: "fileCount", folder: FOLDER, count: 2 }, { type: "log", equals: ALOG }] })] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A lower units target", start: "sample", predict: { question: "The units target becomes 200. What does the Units sold row show as its status?", choices: ["On target", "Below target", "Nothing"], answer: "On target" }, change: "Set Metrics E3 to 200.", ops: [{ op: "setCell", sheet: "Metrics", a1: "E3", value: 200 }], run: "buildWeeklyReport", expected: "Units sold is On target; the prepared summary still says 250, so it is withheld.", expect: [{ type: "docText", doc: "virtual-doc-0001", includes: "Units sold\t225\t170\t+32%\t200\tOn target" }, { type: "cell", sheet: "Reports", a1: "C3", value: "Withheld: quoted 250, which is not in the tables" }], explain: "Targets are configuration. The prepared summary was written for 250, so the check withholds it: exactly what should happen when a summary no longer matches the numbers." },
    { id: "e2", title: "A summary with a wrong number", start: "sample", predict: { question: "The summary says revenue reached 60,000. What happens?", choices: ["The summary is withheld; the tables are still written", "The report is not written", "60,000 is shown"], answer: "The summary is withheld; the tables are still written" }, change: "Add a prepared summary that says 60,000.", ops: [{ op: "addFixture", fixture: WRONG_FX }], run: "buildWeeklyReport", expected: "Withheld, with the invented number named.", expect: [{ type: "cell", sheet: "Reports", a1: "C3", value: WITHHELD }, { type: "docText", doc: "virtual-doc-0001", includes: ["No AI summary in this report. " + WITHHELD + ".", ROW_REV] }], explain: "The AI part fails safe; the numbers still go out." },
    { id: "e3", title: "No key", start: "sample", predict: { question: "GEMINI_API_KEY is empty. Is a report written?", choices: ["Yes, without a summary, and the week can be built again", "No", "Yes, with an invented summary"], answer: "Yes, without a summary, and the week can be built again" }, change: "Set the GEMINI_API_KEY Script Property to an empty value.", ops: [{ op: "setProp", key: "GEMINI_API_KEY", value: "" }], run: "buildWeeklyReport", expected: "The report has the tables; the prompt waits in AI Exchange.", expect: [{ type: "cell", sheet: "Reports", a1: "C3", value: "Waiting for the AI answer (see AI Exchange)" }, { type: "docText", doc: "virtual-doc-0001", includes: ROW_REV }], explain: "Paste the answer and build again: a Waiting week is rebuilt into the same Doc and row." },
    { id: "e4", title: "Gemini is busy", start: "sample", predict: { question: "Gemini answers 503 twice. How many requests are made?", choices: ["2", "1", "3"], answer: "2" }, change: "Add a prepared 503 answer.", ops: [{ op: "addFixture", fixture: aiError([WEEK], 503) }], run: "buildWeeklyReport", expected: "One retry, then Failed; the report is written with the numbers.", expect: [LASTC("Failed: Gemini answered 503"), { type: "requestCount", count: 2 }, { type: "docText", doc: "virtual-doc-0001", includes: ROW_REV }], explain: "A failed summary never blocks the numbers, and the next run tries again." },
    { id: "e5", title: "Fix the n/a row", start: "sample", predict: { question: "The n/a revenue becomes 2,700. How many rows are skipped?", choices: ["1", "2", "0"], answer: "1" }, change: "Set Sales E11 to 2700.", ops: [{ op: "setCell", sheet: "Sales", a1: "E11", value: 2700 }], run: "buildWeeklyReport", expected: "Revenue is 59,200; one row is skipped. The prepared summary quotes 56,500, so it is withheld.", expect: [{ type: "docText", doc: "virtual-doc-0001", includes: ["1 row(s) were skipped", "Revenue\t59,200"] }], explain: "Clean data changes the numbers, and the check keeps an out-of-date summary out." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the report", objective: "Explain where each part comes from.", instructions: "Run buildWeeklyReport and read the report Doc, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Read the line under the title.", "Read Revenue by region.", "Read the Change column."], verify: { answers: [{ q: "How many sales rows are skipped?", accept: ["2", "two"] }, { q: "Which region brought in the most revenue?", accept: ["North", "north"] }, { q: "By how much did revenue change?", accept: ["36%", "+36%", "36"] }] }, solution: { text: "2; North; +36%." }, explanation: "Code calculates; the summary only repeats." },
    { id: "x2", kind: "modify", title: "Shorter status words", objective: "Change the wording.", instructions: "Show Met instead of On target and Missed instead of Below target.", starter: { dataset: "sample", code: "solution" }, expected: "Revenue … Met; Units sold … Missed.", hints: ["Find On target.", "It is in metricsFor_.", "Change both words."], verify: { cases: [{ dataset: "sample", run: "buildWeeklyReport", expect: [{ type: "docText", doc: "virtual-doc-0001", includes: ["Revenue\t56,500\t41,500\t+36%\t50,000\tMet", "Units sold\t225\t170\t+32%\t250\tMissed"] }] }] }, solution: { patches: [{ file: "Code.gs", find: "value >= m.target ? \"On target\" : \"Below target\"", replace: "value >= m.target ? \"Met\" : \"Missed\"" }] }, explanation: "The prompt sends the new words too, so the summary stays consistent." },
    { id: "x3", kind: "build", title: "Which weeks are built?", objective: "Use the Reports sheet.", instructions: "Add weeksBuilt(): after building this week it logs 2 report(s): 2026-03-02 Checked, 2026-03-09 Checked", starter: { dataset: "sample", code: "solution" }, expected: "2 report(s): 2026-03-02 Checked, 2026-03-09 Checked", hints: ["Read Reports.", "Use dayKey_ for column A.", "Column C is the AI summary status."], verify: { cases: [RUNS(["buildWeeklyReport", "weeksBuilt"], { dataset: "sample", expect: [{ type: "log", equals: "2 report(s): 2026-03-02 Checked, 2026-03-09 Checked" }] })] }, solution: { patches: [{ file: "Code.gs", find: "function onOpen() {", replace: WEEKS_FN + "\n\nfunction onOpen() {" }] }, explanation: "Sheets may store the week as a date; dayKey_ handles both." },
    { id: "x4", kind: "test", title: "Test decimals", objective: "Protect the number check.", instructions: "Add a test: numbersNotIn_([\"Up 2.5%\"], [2.5]) finds nothing. Verify runs your tests on the real code and on a version whose pattern has no decimal part.", starter: { dataset: "sample", code: "solution" }, expected: "10 passed, 0 failed; the broken version fails.", hints: ["Copy a numbersNotIn_ test.", "Use 2.5.", "Expect []."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 10 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: RE_OK, replace: RE_BAD }], expect: [{ type: "log", notIncludes: " 0 failed", label: "Your tests catch a pattern without decimals" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"each unknown number is listed once\"", replace: "    test_(\"decimals are read whole\", () => {\n      assertEqual_(numbersNotIn_([\"Up 2.5%\"], [2.5]), []);\n    }),\n    test_(\"each unknown number is listed once\"" }] }, explanation: "Without the decimal part, 2.5 is read as 2 and 5." },
    { id: "x5", kind: "extend", title: "The largest order", objective: "Add an aggregate.", instructions: "Support max as an aggregate. Verify adds M5 Largest order (Revenue, max) to Metrics.", starter: { dataset: "sample", code: "solution" }, expected: "Largest order 18,000, previous 16,200, +11%.", hints: ["Add max to REPORT.aggregates.", "Handle it in aggregate_.", "Math.max(...list), 0 for an empty list."], verify: { cases: [{ dataset: "sample", run: "buildWeeklyReport", ops: [{ op: "appendRow", sheet: "Metrics", row: ["M5", "Largest order", "Revenue", "max", ""] }], expect: [{ type: "docText", doc: "virtual-doc-0001", includes: "Largest order\t18,000\t16,200\t+11%" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  aggregates: [\"sum\", \"average\", \"count\"],", replace: "  aggregates: [\"sum\", \"average\", \"count\", \"max\"]," }, { file: "Code.gs", find: "  if (how === \"count\") return list.length;", replace: "  if (how === \"count\") return list.length;\n  if (how === \"max\") return list.length ? Math.max.apply(null, list) : 0;" }] }, explanation: "A new metric is one sheet row once the aggregate exists." },
  ],
  investigations: [
    { id: "d1", title: "median is not allowed", scenario: "The Monday report did not arrive. The trigger's execution shows an error.", start: "invalid", run: "buildWeeklyReport", expected: BLOG, actual: MEDIAN_ERR, symptoms: ["No new Reports row", "Metrics D4 says median", "The message names M3"], objective: "Find why the report stops before calculating.", hints: ["Read the message.", "Look at Metrics D4.", "Which aggregates does REPORT allow?"], cause: { question: "What is the cause?", options: ["M3 uses median, which the platform does not support", "The Sales sheet is empty", "The folder is missing", "The key is wrong"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Metrics", a1: "D4", value: "average" }] }, verify: { cases: [{ useCurrentState: true, run: "buildWeeklyReport", expect: [{ type: "log", equals: BLOG }] }] }, explanation: "Use a supported aggregate, or add median in code with a test. The check stops the run before a wrong number is published.", prevention: "Validate configuration first and name the row in the message." },
    { id: "d2", title: "Revenue is nonsense", scenario: "After a change to the cleaning code, the revenue cell in the report shows a long string of digits and n/a, and the change is NaN%.", start: "sample", patches: [{ file: "Code.gs", find: "    const bad = !(date instanceof Date) || need.some(c => typeof r[head.indexOf(c)] !== \"number\");", replace: "    const bad = !(date instanceof Date);" }], run: "buildWeeklyReport", expected: "Revenue 56,500, +36%", actual: "Revenue 39,500n/a50,003,000…, NaN%", symptoms: ["Only one row is reported as skipped", "Units sold looks normal", "The average order is NaN"], objective: "Find why one cell turns a sum into text.", hints: ["Which row has n/a?", "What does 39500 + \"n/a\" give in JavaScript?", "Which check was removed?"], cause: { question: "What is the cause?", options: ["Rows with text in a metric column are no longer skipped, so n/a is joined into the sum as text", "The Metrics sheet is wrong", "The report week is wrong", "The summary is withheld"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "buildWeeklyReport", expect: [{ type: "docText", doc: "virtual-doc-0001", includes: ROW_REV }] }] }, explanation: "Check types before calculating, and count what you skip.", prevention: "Test the cleaning with a text value in a number column." },
    { id: "d3", title: "The report is rebuilt every run", scenario: "This week's report was built at 07:00, but each time someone clicks the menu it is rebuilt and Gemini is asked again.", start: "larger", patches: [{ file: "Code.gs", find: "    if (at > 0 && !/^(Waiting|Failed)/.test(String(logRows[at][2]))) {", replace: "    if (false) {" }], run: "buildWeeklyReport", expected: "Already built, no request", actual: "Rebuilt, one request", symptoms: ["Reports still has one row for the week", "The Tokens column changes", "The Requests tab shows a request"], objective: "Find why a built week is built again.", hints: ["What does the Reports sheet say about 2026-03-09?", "Where is it read?", "What should happen when the week is there?"], cause: { question: "What is the cause?", options: ["The check for a week already in Reports is skipped", "The trigger runs twice", "The Doc name changed", "The lock is broken"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "buildWeeklyReport", expect: [{ type: "requestCount", count: 0 }, { type: "log", equals: "The report for 2026-03-09 to 2026-03-15 is already built (virtual-doc-0309). Nothing was changed." }] }] }, explanation: "The Reports row is the record that the week is done. Read it first.", prevention: "Test a second run for the same week." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the script, not Gemini, calculate the totals?", options: ["Code is exact and repeatable; a model can be confidently wrong", "Gemini cannot read numbers", "It is cheaper to send rows", "Docs needs code numbers"], answer: 0, explain: "AI summarises; code calculates.", misconception: "A fluent answer is not a correct one.", codeRef: "h2", concept: "Division of work" },
    { id: "q2", category: "concept", type: "mc", q: "Why is a withheld summary better than a summary with a wrong number?", options: ["Readers get the correct tables and are not misled", "It is shorter", "It costs nothing", "It is faster"], answer: 0, explain: "Fail safe.", misconception: "Something is not always better than nothing.", codeRef: "h3", concept: "Fail safe" },
    { id: "q3", category: "method", type: "mc", q: "Which call writes the metrics table into the Doc?", options: ["Body.appendTable(cells)", "Body.appendParagraph(cells)", "Doc.insertTable()", "Sheet.copyTo(doc)"], answer: 0, explain: "A 2D array becomes a table.", misconception: "Tables are not paragraphs.", codeRef: "h4", concept: "Docs" },
    { id: "q4", category: "method", type: "mc", q: "Which trigger builder call makes the report run on Mondays?", options: ["onWeekDay(ScriptApp.WeekDay.MONDAY)", "everyDays(7)", "atDate(Monday)", "onOpen()"], answer: 0, explain: "With atHour(7).", misconception: "everyDays(7) drifts with the install day.", codeRef: "h5", concept: "Triggers" },
    { id: "q5", category: "prediction", type: "predict", q: "What is the revenue this week on the sample (as written in the report)?", answer: "56,500", accept: ["56,500", "56500"], explain: "The two skipped rows are not counted.", misconception: "n/a is not zero.", codeRef: "h2", concept: "Calculation" },
    { id: "q6", category: "prediction", type: "predict", q: "The summary says units fell by 25. What is the AI summary status, in one word?", answer: "Withheld", accept: ["Withheld", "withheld"], explain: "25 is not in the tables.", misconception: "A plausible number is still invented.", codeRef: "h3", concept: "Number check" },
    { id: "q7", category: "debugging", type: "mc", q: "A total shows as a string of digits with n/a in it. What do you check first?", options: ["Whether rows with text in a number column are skipped", "The Gemini model", "The folder ID", "The trigger"], answer: 0, explain: "Adding text to a number joins strings.", misconception: "Sheets cells are not always numbers.", codeRef: "h1", concept: "Data quality" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are metrics rows in a sheet instead of code?", options: ["Owners can add or change a metric or target without changing the script", "Sheets is faster", "Gemini reads them", "Triggers need them"], answer: 0, explain: "Configuration as data.", misconception: "Every change should not need a developer.", codeRef: "h2", concept: "Configuration" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the aggregate list that would allow the largest value: [\"sum\", \"average\", \"count\", \"___\"]", answer: "max", accept: ["max"], explain: "And handle it in aggregate_.", misconception: "The list and the code must agree.", codeRef: "h2", concept: "Extension" },
    { id: "q10", category: "transfer", type: "short", q: "Describe a weekly report in your work built this way: the data sheet, three metrics, and one rule that would withhold the AI summary.", answer: "For example a support report: a Tickets sheet; tickets opened (count), average hours to first reply (average) and tickets closed (count, target 200); withhold the summary if it quotes a number not in the tables or names a customer.", rubric: ["Data sheet", "Metrics", "Withhold rule"], explain: "Data, metrics, checked summary.", misconception: "The pattern fits any recurring report.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "weekly reporting platform", focus: "how configured metrics, cleaning, calculation, the summary check and the weekly record fit together",
    planVars: { DATA: "our weekly sales sheet" },
    planTask: "I want a Google Apps Script report in a Google Sheet that calculates metrics from {{DATA}} for this week and last week, writes a report Doc with tables, and adds a Gemini summary only if every number it quotes is in the tables.",
    modifyVars: { FEATURES: "A max aggregate; a chart image of revenue by region; a filter so a metric can count only one product" },
    modifyTask: "Add these features: {{FEATURES}}. Keep metrics as sheet rows, cleaning with a skipped count, every number calculated in code, the number check on the summary, one Doc and one Reports row per week, and the lock.",
    modifyTitle: "Grow the reports", modifyWhen: "When more teams want their own metrics.",
    symptom: "A total in the report shows text instead of a number",
    constraints: "Metrics in a sheet (sum, average, count); rows with text in metric columns skipped and counted; numbers calculated in code; only calculated numbers sent; summary withheld if it quotes an unknown number; one Doc and Reports row per week; Monday trigger; key in Script Properties; nothing sent",
  }),
  tests: [
    { id: "t1", name: "The weekly report", kind: "local", dataset: "sample", run: "buildWeeklyReport", expect: [{ type: "log", equals: BLOG }, { type: "docText", doc: "virtual-doc-0001", includes: [ROW_REV, ROW_UNITS, "Average order\t7,063\t6,917\t+2%", "South\t23,000", "Drafted by AI from the numbers above and checked"] }, { type: "cell", sheet: "Reports", a1: "B3", value: "virtual-doc-0001" }, { type: "fileCount", folder: FOLDER, count: 2 }], explain: "Tables and a checked summary." },
    { id: "t2", name: "A second run does nothing", kind: "local", ...RUNS(["buildWeeklyReport", "buildWeeklyReport"], { dataset: "sample" }), expect: [{ type: "log", equals: ALOG }, { type: "requestCount", count: 1 }, { type: "rowCount", sheet: "Reports", rows: 3 }], explain: "Built once." },
    { id: "t3", name: "An invented number withholds the summary", kind: "local", dataset: "sample", run: "buildWeeklyReport", ops: [{ op: "addFixture", fixture: WRONG_FX }], expect: [{ type: "cell", sheet: "Reports", a1: "C3", value: WITHHELD }, { type: "docText", doc: "virtual-doc-0001", notIncludes: "Revenue reached 60,000" }], explain: "Never shown; only named as the reason." },
    { id: "t4", name: "Only calculated numbers are sent", kind: "local", dataset: "sample", run: "buildWeeklyReport", expect: [{ type: "request", method: "POST", header: "x-goog-api-key", payloadIncludes: "Region North revenue: 33500" }, { type: "js", expr: "state.http.requests.every(function (r) { return r.payload.indexOf('Laptops') < 0 && r.payload.indexOf('n/a') < 0; })", label: "No sales row is sent" }, { type: "log", notIncludes: KEY }], explain: "Raw rows stay in the sheet." },
    { id: "t5", name: "A built week is skipped", kind: "local", dataset: "larger", run: "buildWeeklyReport", expect: [{ type: "requestCount", count: 0 }, { type: "rowCount", sheet: "Reports", rows: 4 }], explain: "Even when the week key is stored as a date." },
    { id: "t6", name: "A failed week is rebuilt into the same Doc and row", kind: "local", dataset: "larger", run: "buildWeeklyReport", ops: [{ op: "setCell", sheet: "Reports", a1: "C4", value: "Failed: Gemini answered 503 for the summary" }], expect: [{ type: "rowCount", sheet: "Reports", rows: 4 }, { type: "cell", sheet: "Reports", a1: "C4", value: "Checked" }, { type: "docText", doc: "virtual-doc-0309", includes: ROW_REV }, { type: "fileCount", folder: FOLDER, count: 2 }], explain: "Reused by name, row updated." },
    { id: "t7", name: "An unsupported aggregate stops the run", kind: "local", dataset: "invalid", run: "buildWeeklyReport", expect: [{ type: "throws", message: MEDIAN_ERR }, { type: "rowCount", sheet: "Reports", rows: 2 }], explain: "Checked first." },
    { id: "t8", name: "One weekly trigger", kind: "local", ...RUNS(["installWeeklyTrigger", "installWeeklyTrigger"], { dataset: "sample" }), expect: [{ type: "triggerCount", fn: "buildWeeklyReport", count: 1 }], explain: "Old triggers are removed first." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }], explain: "Rules tested without requests." },
    { id: "t10", name: "Setup and menu work on a new spreadsheet", kind: "local", ...RUNS(["setupReporting", "onOpen"], { dataset: "empty" }), expect: [{ type: "menu", name: "Reports", items: MENU }, { type: "cell", sheet: "Metrics", a1: "A2", value: "M1" }, { type: "sheetExists", sheet: "Reports" }], explain: "Practice rows and metrics." },
    { id: "t11", name: "The real report", kind: "manual", manual: "In a test spreadsheet run setupReporting, create a reports folder and save its ID as REPORT_FOLDER_ID. Without a key, build the report and use AI Exchange; with your own key and a current GEMINI_MODEL, build it and read the summary. Change a target, delete the week's Reports row and build again. Install the weekly trigger and check Triggers shows one.", explain: "Checked with real Sheets, Drive, Docs and Gemini." },
  ],
  extension: {
    title: "A chart in the report",
    brief: "Add a bar chart of revenue by region to the report: build it from a temporary range with Charts or an embedded sheet chart, insert it as an image, and remove the temporary range.",
    requirements: ["The chart uses the calculated region totals.", "The Doc is still written if the chart fails.", "Existing tests pass."],
    acceptance: ["The report shows the chart under the region table.", "No extra sheets are left behind.", "All tests pass."],
    hints: ["Sheet.newChart() … .build() and getAs('image/png').", "Body.appendImage(blob).", "Wrap the chart in try … catch."],
  },
  reflection: ["Which weekly report in your work could be built like this?", "Which metrics would you define first?", "Who should own the Metrics sheet?", "What would you never let an AI summary say?", "What would you do with a withheld summary?"],
  reliability: {
    runTwice: "A week with a Checked or Withheld summary is never built again; a Waiting or Failed week is rebuilt into the same Doc and Reports row.",
    missingData: "An unsupported aggregate or a metric column missing from Sales stops the run with a message. Rows without a date or with text in a metric column are skipped and counted in the report. Missing REPORT_FOLDER_ID stops the run.",
    serviceFails: "A failed request (after one retry for 429/5xx) or an answer that breaks the schema leaves the report without a summary, with the reason; the next run asks again. A lock stops two runs building at once.",
    permissions: "The current spreadsheet, Drive (create, move and find report Docs), Docs (write them), triggers, and external requests limited by urlFetchWhitelist to generativelanguage.googleapis.com.",
    resources: "Creates one report Doc per week in your folder and writes Reports and AI Exchange. Sends only the calculated metric lines and region totals to the AI service you use. Nothing is sent to people.",
    recovery: "Delete a week's Reports row to build that week again (the Doc is rewritten). Fix Metrics and run again after an error.",
  },
  install: aiInstall({
    triggers: true,
    files: ["Code.gs", "Gemini.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupReporting() for Sales (with practice rows), Metrics and Reports. Create a folder for reports and save its ID as REPORT_FOLDER_ID in Script Properties.",
    run: "buildWeeklyReport (or Reports → Build this week's report after reloading); installWeeklyTrigger when it works.",
    verify: "A Doc named Weekly report <date> appears with both tables; the AI summary is either checked or absent with the reason; a second run does nothing.",
    reset: "Remove the weekly trigger, delete the report Docs you made, delete the Sales, Metrics, Reports and AI Exchange sheets, and remove your key from Script Properties when done.",
    permissions: ["See, edit, create and delete your Drive files (drive), to create and move report Docs; nothing is shared or deleted.", "See and edit your Docs (documents), to write the reports."],
    troubleshoot: [{ problem: "Add REPORT_FOLDER_ID in Script Properties", fix: "Copy the folder ID from the folder's URL (the part after /folders/) into Script Properties." }, { problem: "Metrics: the column … is not in Sales.", fix: "Use a column header exactly as it appears in row 1 of Sales." }],
  }),
  recording: {
    hook: "In this capstone lesson we'll build a weekly report where code calculates every number and an AI summary is only included if every number it quotes is in the tables.",
    objectives: ["Metrics as configuration", "Clean, then calculate", "A checked AI summary", "One report per week"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "A morning of copying, and risky AI numbers.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Metrics", show: "Metrics.", click: "Run tab → Metrics", type: "", highlight: "h2", explain: "Rows, not code.", expected: "The sheet.", action: { tab: "run", sheet: "Metrics" } },
      { title: "Build the report", show: "Run buildWeeklyReport.", click: "Run → buildWeeklyReport", type: "", highlight: "h5", explain: "Four metrics, two rows skipped.", expected: BLOG, action: { tab: "run", run: "buildWeeklyReport" } },
      { title: "Cleaning", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "n/a is skipped and counted.", expected: "cleanRows_ highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "The number check", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Quoted numbers must be in the tables.", expected: "summary_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "A wrong number", show: "Experiment 2.", click: "Experiments → A summary with a wrong number", type: "", highlight: "h3", explain: "Withheld, tables still written.", expected: "The experiment.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Revenue is nonsense", type: "", highlight: "h1", explain: "Text in a number column.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the reports", type: "", highlight: "", explain: "A max aggregate and a chart.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Code calculates, AI summarises, and the check makes sure the summary only repeats the numbers.",
    optional: "Show the larger dataset: a week that is already built is skipped, and a failed week is rebuilt into the same Doc.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Gemini.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupReporting, create the reports folder, add REPORT_FOLDER_ID.", "Build the report, then install the weekly trigger."],
  },
  publication: {
    title: "Google Apps Script + Gemini Capstone — Weekly Business Reports With a Checked AI Summary",
    alt: "Calculate Metrics in Apps Script, Write a Report Doc and Let Gemini Summarise Only the Numbers It Was Given",
    thumbnail: "A report Doc with a metrics table and a summary marked checked, text \"Code counts, AI explains\".",
    chapters: ["Reports take a morning", "Metrics as rows", "Clean before calculating", "Every number from code", "A summary that is checked", "The report Doc", "Once a week", "Debug a nonsense total", "Extend with AI"],
  },
  officialReferences: [
    { label: "Body.appendTable", url: "https://developers.google.com/apps-script/reference/document/body#appendTable(String)" },
    { label: "ClockTriggerBuilder.onWeekDay", url: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#onWeekDay(Weekday)" },
    { label: "Gemini structured outputs", url: "https://ai.google.dev/gemini-api/docs/structured-output" },
    { label: "Gemini Interactions API reference", url: "https://ai.google.dev/api/interactions-api" },
  ],
  glossary: [
    ["Metric", "A number the report tracks, defined by a column and an aggregate."],
    ["Aggregate", "How values are combined: sum, average or count."],
    ["Target", "The value a metric should reach."],
    ["Week-over-week change", "The difference from the previous week, as a percentage."],
    ["Withheld summary", "An AI summary left out because it quoted a number not in the tables."],
    ["Day key", "A date written as yyyy-MM-dd for comparing days."],
  ],
};
