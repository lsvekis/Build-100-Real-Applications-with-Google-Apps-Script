// Project 19 — Automated Weekly Report Generator. Authored lesson content.
// Source code lives in collections/02-document-automation/project-019-automated-weekly-report-generator/.
import fs from "node:fs";
import { docsInstall, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/02-document-automation/project-019-automated-weekly-report-generator/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p019 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const LOGCHECK = between(SRC, "  const log = getOrCreateSheet_(", "    return \"skipped\";\n  }\n");
const APPEND = "  log.appendRow([parseDay_(weeks.current.start), parseDay_(weeks.current.end), doc.getUrl(), \"Created\"]);\n";
const STAGE4 = swap(swap(SRC, LOGCHECK, ""), APPEND, "");
const MAIN = between(SRC, "function generateWeeklyReport() {", "\n}\n");
const STAGE2 = swap(SRC, MAIN, `function generateWeeklyReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const metrics = readMetrics(readTable_(ss, WEEK_CONFIG.metricsSheet));
  const data = readTable_(ss, WEEK_CONFIG.dataSheet);
  findColumns(data[0], [WEEK_CONFIG.dateColumn, WEEK_CONFIG.groupColumn].concat(metrics.map(m => m.column)), WEEK_CONFIG.dataSheet);
  console.log(metrics.length + " metrics: " + metrics.map(m => m.name + " (" + m.aggregation + ")").join(", ") + " · " + (data.length - 1) + " data rows");
}
`);
const STAGE3 = swap(SRC, MAIN, `function generateWeeklyReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const metrics = readMetrics(readTable_(ss, WEEK_CONFIG.metricsSheet));
  const data = readTable_(ss, WEEK_CONFIG.dataSheet);
  const cols = findColumns(data[0], [WEEK_CONFIG.dateColumn, WEEK_CONFIG.groupColumn].concat(metrics.map(m => m.column)), WEEK_CONFIG.dataSheet);
  const weeks = reportWeeks(new Date(), tz);
  const split = splitRows(data.slice(1), cols, metrics, weeks, tz);
  console.log("This week " + weeks.current.start + " to " + weeks.current.end + ": " + split.current.length + " rows · last week " + weeks.previous.start + " to " + weeks.previous.end + ": " + split.previous.length + " rows · " + split.skipped + " skipped");
  metrics.forEach(m => {
    const now = aggregate(split.current.map(r => r[cols[m.column]]), m.aggregation);
    const before = aggregate(split.previous.map(r => r[cols[m.column]]), m.aggregation);
    console.log(m.name + ": " + formatValue(now, m.format) + " vs " + formatValue(before, m.format) + " · " + compare(now, before, m.higherIsBetter).verdict);
  });
}
`);

const pad = n => String(n).padStart(2, "0");
const DATA = [["Date", "Team", "Orders", "Revenue", "Tickets", "Satisfaction"]];
for (let i = 14; i >= 1; i--) {
  const day = "2026-03-" + pad(16 - i);
  const north = 25 + (i * 7) % 11, south = 18 + (i * 5) % 9;
  DATA.push([day, "North", north, north * 48, 6 + (i * 5) % 4, Math.round((4.2 + ((i * 3) % 5) / 10) * 10) / 10]);
  DATA.push([day, "South", south, south * 52, 4 + (i * 3) % 5, Math.round((4.0 + ((i * 7) % 6) / 10) * 10) / 10]);
}
const LARGER_DATA = DATA.concat([["2026-03-12", "West", 10, 520, 2, 4.8], ["TBD", "North", 5, 240, 1, 4.0], ["2026-03-13", "South", "n/a", 0, 1, 4.1], ["", "", "", "", "", ""]]);
const METRICS = [["Metric", "Column", "Aggregation", "Format", "Higher Is Better"], ["Orders", "Orders", "sum", "number", "yes"], ["Revenue", "Revenue", "sum", "money", "yes"], ["Support tickets", "Tickets", "sum", "number", "no"], ["Satisfaction", "Satisfaction", "average", "decimal", "yes"]];
const LOG0 = [["Week Start", "Week End", "Document URL", "Status"], ["2026-03-02", "2026-03-08", "virtual://docs/earlier-week", "Created"]];
const PROPS = { WEEKLY_REPORTS_FOLDER_ID: "virtual-folder-weekly" };
const ds = (label, s) => ({ label, sheets: s, props: PROPS, drive: { folders: [{ id: "virtual-folder-weekly", name: "Weekly Reports" }] } });
const REPORT = "Weekly Report 2026-03-09 to 2026-03-15";
const TEXT = "Weekly Report\nMarch 9 – March 15, 2026 · compared with March 2 – March 8\nSummary\nMetric\tThis week\tLast week\tChange\nOrders\t375\t359\t+4.5% ▲\nRevenue\t$18,632\t$17,836\t+4.5% ▲\nSupport tickets\t96\t95\t+1.1% ▲\nSatisfaction\t4.3\t4.3\t-0.5% ▼\nBy team\nTeam\tOrders\tRevenue\tSupport tickets\tSatisfaction\nNorth\t217\t$10,416\t54\t4.4\nSouth\t158\t$8,216\t42\t4.2\nHighlights\nRevenue improved (+4.5%)\nOrders improved (+4.5%)\nSupport tickets got worse (+1.1%)\nSatisfaction got worse (-0.5%)\nData notes\nAll rows were used.";
const SUMMARY_TABLE = [["Metric", "This week", "Last week", "Change"], ["Orders", "375", "359", "+4.5% ▲"], ["Revenue", "$18,632", "$17,836", "+4.5% ▲"], ["Support tickets", "96", "95", "+1.1% ▲"], ["Satisfaction", "4.3", "4.3", "-0.5% ▼"]];
const LOG_AFTER = LOG0.concat([["2026-03-09", "2026-03-15", "virtual://docs/virtual-doc-0001", "Created"]]);
const LOG = "Created report for 2026-03-09 to 2026-03-15 · 14 rows this week, 14 last week, 0 skipped";
const SHADED = `(() => { const d = state.drive.items.find(i => i.name === ${JSON.stringify(REPORT)}); if (!d) return false; const t = d.doc.body.filter(e => e.t === "table"); return t.length === 2 && t.every(x => x.rows[0].every(c => c.bg === "#e8eaed") && x.rows[1].every(c => !c.bg)); })()`;
const TREND_FN = `/** One row per Monday-to-Sunday week in Daily Metrics, with every metric, in a Weekly Trend sheet. */
function writeWeeklyTrend() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const metrics = readMetrics(readTable_(ss, WEEK_CONFIG.metricsSheet));
  const data = readTable_(ss, WEEK_CONFIG.dataSheet);
  const cols = findColumns(data[0], [WEEK_CONFIG.dateColumn].concat(metrics.map(m => m.column)), WEEK_CONFIG.dataSheet);
  const weeks = new Map();
  data.slice(1).forEach(r => {
    const date = r[cols[WEEK_CONFIG.dateColumn]];
    if (!(date instanceof Date) || metrics.some(m => typeof r[cols[m.column]] !== "number")) return;
    const start = dayKey_(addDays_(date, -DAYS_.indexOf(Utilities.formatDate(date, tz, "EEE")), tz), tz);
    if (!weeks.has(start)) weeks.set(start, []);
    weeks.get(start).push(r);
  });
  const rows = Array.from(weeks.keys()).sort().map(start => [parseDay_(start)].concat(metrics.map(m =>
    Math.round(aggregate(weeks.get(start).map(r => r[cols[m.column]]), m.aggregation) * 100) / 100)));
  let sheet = ss.getSheetByName("Weekly Trend");
  if (!sheet) sheet = ss.insertSheet("Weekly Trend");
  sheet.clearContents();
  const out = [["Week Start"].concat(metrics.map(m => m.name))].concat(rows);
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
}`;

export default {
  number: 19,
  difficulty: "Intermediate",
  learningMinutes: 70,
  quickVideoMinutes: 9,
  completeVideoMinutes: 21,
  description: "Turn a sheet of daily metrics into a formatted Google Docs report every Monday: the metrics to report come from a configuration sheet, each one is compared with the previous week (with \"higher is better\" or \"lower is better\"), broken down by team and summarized in highlights. A time-driven trigger runs it, and a log makes sure each week is reported once.",
  problem: "Every Monday someone filters last week's rows, adds up the numbers, compares them with the week before in a calculator, pastes them into a document and writes a few sentences. It takes an hour, the date range is sometimes wrong, and fewer support tickets get reported as a decline.",
  audience: "Team leads, operations and sales managers, and anyone who sends a weekly numbers report.",
  value: "The report arrives on time with the right week, consistent formatting and comparisons that understand which direction is good.",
  preview: "With the simulated clock on Monday, March 16, 2026, the report covers March 9–15 and compares it with March 2–8. Orders rose from 359 to 375 (+4.5% ▲, improved). Support tickets rose from 95 to 96, which is reported as \"got worse\" because fewer tickets is better. A By team table shows North and South, and the run is recorded in Report Log so a second run that week does nothing.",
  prerequisites: ["Project 15 (building documents in code) and Project 9 (filtering data by date)."],
  services: ["DocumentApp", "DriveApp", "SpreadsheetApp", "PropertiesService", "Utilities", "ScriptApp (trigger, real Apps Script only)"],
  learningObjectives: [
    "Describe a report with a configuration sheet: column, aggregation, format and direction.",
    "Calculate the last full Monday–Sunday week, and the week before, in the spreadsheet's time zone.",
    "Compare two values as a percentage and decide whether the change is good or bad.",
    "Build a report document with tables, a bulleted list and data notes.",
    "Run a function on a schedule with a time-driven trigger, installed once.",
    "Prevent duplicate reports with a log sheet.",
  ],
  concepts: {
    js: [
      { name: "Date keys", text: "\"yyyy-MM-dd\" strings sort and compare correctly as text." },
      { name: "Configuration objects", text: "Each metric is { name, column, aggregation, format, higherIsBetter }." },
      { name: "Percentage change", text: "(now − before) / before, undefined when before is 0." },
      { name: "XOR with ===", text: "(change > 0) === higherIsBetter is true for good changes in both directions." },
      { name: "Stable sort", text: "Highlights are sorted by the size of the change." },
    ],
    services: [
      { name: "ScriptApp", text: "newTrigger().timeBased().onWeekDay().atHour().create() schedules the report (Triggers.gs)." },
      { name: "DocumentApp", text: "create(), appendTable(), appendListItem() and TableCell.setBackgroundColor()." },
      { name: "DriveApp", text: "File.moveTo() puts the new report in Weekly Reports." },
    ],
    classes: [
      { name: "ClockTriggerBuilder", text: "Configures a time-driven trigger before create()." },
      { name: "Trigger", text: "getHandlerFunction() tells which function a trigger runs." },
    ],
    methods: [
      { name: "ScriptApp.newTrigger(functionName)", returns: "TriggerBuilder", params: "String", text: "Starts building a trigger for a function.", context: "Real Apps Script", doc: "https://developers.google.com/apps-script/reference/script/script-app#newTrigger(String)" },
      { name: "ClockTriggerBuilder.onWeekDay(day)", returns: "ClockTriggerBuilder", params: "ScriptApp.WeekDay", text: "Runs once a week on that day.", context: "Real Apps Script", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#onWeekDay(Weekday)" },
      { name: "ScriptApp.getProjectTriggers()", returns: "Trigger[]", params: "none", text: "Lists the project's triggers, used to avoid installing twice.", context: "Real Apps Script", doc: "https://developers.google.com/apps-script/reference/script/script-app#getProjectTriggers()" },
      { name: "File.moveTo(destination)", returns: "File", params: "Folder", text: "Moves the new document into the reports folder.", context: "Any", doc: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
      { name: "Sheet.appendRow(rowContents)", returns: "Sheet", params: "Object[]", text: "Adds one row to Report Log.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "Gives the weekday (EEE) and date keys in the right time zone.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    ],
    mistakes: [
      "Reporting the current, unfinished week instead of the last full week.",
      "Using < instead of <= for the end date, which drops Sundays.",
      "Calling every increase \"improved\", even for tickets or costs.",
      "Installing the trigger again every time, so the report is created several times.",
      "Dividing by last week's value when it is 0.",
    ],
    limitations: [
      "Triggers are not simulated in the practice workspace; run installWeeklyTrigger() in real Apps Script (test t11).",
      "A trigger runs as the person who installed it, in the script's time zone; set the project time zone to match the spreadsheet.",
      "Aggregations are sum and average; ratios such as revenue per order are left to the extension.",
      "The report is created, not emailed; sharing it stays a deliberate step.",
    ],
  },
  requirements: [
    "Read Metrics (Metric, Column, Aggregation, Format, Higher Is Better) and Daily Metrics (Date, Team and every configured column); Aggregation must be sum or average.",
    "Report the last full Monday–Sunday week before today and compare it with the week before, using dates in the spreadsheet's time zone.",
    "Skip rows with an invalid date or a metric that is not a number, and say how many in Data notes.",
    "Create \"Weekly Report <start> to <end>\" in Weekly Reports with a Summary table (this week, last week, change with ▲ ▼ ■), a By team table, Highlights sorted by size of change and Data notes.",
    "Use Higher Is Better to say whether a change improved or got worse; with no data last week, say there is no comparison.",
    "Append the week to Report Log, and do nothing if that week is already in it. A trigger in Triggers.gs runs the report every Monday at 7 a.m.",
  ],
  entry: "generateWeeklyReport",
  functions: [
    { name: "generateWeeklyReport", label: "Create the report for last week", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupWeeklyReport", label: "Create the folder and sample sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Configuration, weeks, comparison and the report document" },
    { name: "Triggers.gs", path: "solution/Triggers.gs", role: "Install or remove the Monday trigger (real Apps Script only)", runnable: false },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for weeks, aggregation, comparison and formatting" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Weekly Reports folder and sample sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Daily Metrics",
  outputSheet: "@drive",
  datasets: {
    sample: ds("Sample (2 weeks × 2 teams, earlier report logged)", { "Daily Metrics": DATA, Metrics: METRICS, "Report Log": LOG0 }),
    larger: ds("Larger (a new team, a text date, a text value, a blank row)", { "Daily Metrics": LARGER_DATA, Metrics: METRICS, "Report Log": LOG0 }),
    invalid: ds("Invalid Metrics sheet (Higher Is Better column missing)", { "Daily Metrics": DATA, Metrics: METRICS.map(r => r.slice(0, 4)), "Report Log": LOG0 }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Weekly report for March 9–15 (simulated Google Doc)", dataset: "sample", run: "generateWeeklyReport", doc: REPORT, expect: [{ type: "docText", doc: REPORT, equals: TEXT }] },
    { label: "Report Log after the run", dataset: "sample", run: "generateWeeklyReport", table: LOG_AFTER, expect: [{ type: "sheetValues", sheet: "Report Log", values: LOG_AFTER }] },
    { label: "Execution log", dataset: "sample", run: "generateWeeklyReport", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Daily Metrics (one row per team per day)", "Metrics (what to report and how)", "Report Log (one row per week reported)"],
    values: [{ key: "WEEK_CONFIG.groupColumn", value: "Team", note: "column used for the By team table" }, { key: "WEEK_CONFIG.currency", value: "$", note: "for money metrics" }, { key: "Trigger", value: "Mondays, 7–8 a.m.", note: "installWeeklyTrigger() in Triggers.gs" }],
    scriptProperties: [{ key: "WEEKLY_REPORTS_FOLDER_ID", value: "ID of the Weekly Reports folder", note: "set by setupWeeklyReport()" }],
    folderIds: [{ key: "WEEKLY_REPORTS_FOLDER_ID", note: "Script Property" }],
    api: "None. Docs, Drive and triggers are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "config", label: "Metrics configuration", kind: "data", highlight: "h1", input: "Metrics", output: "Metric objects", methods: ["getValues()"], text: "The report is described in a sheet.", errors: "Aggregation for Orders must be sum or average." },
      { id: "weeks", label: "Report weeks", kind: "process", highlight: "h2", input: "Today", output: "Last full week and the week before", methods: ["Utilities.formatDate()"], text: "Monday to Sunday, in the right time zone.", errors: "" },
      { id: "split", label: "Split rows", kind: "validate", highlight: "h3", input: "Daily Metrics", output: "This week, last week, skipped", methods: ["instanceof Date", "typeof"], text: "Inclusive ranges with date keys.", errors: "Sundays missing" },
      { id: "compare", label: "Compare", kind: "process", highlight: "h4", input: "Two aggregates", output: "Change and verdict", methods: ["Math.abs()"], text: "Direction-aware.", errors: "Fewer tickets reported as worse" },
      { id: "report", label: "Report and log", kind: "output", highlight: "h6", input: "Summary, teams", output: "A Google Doc and a log row", methods: ["appendTable()", "appendRow()"], text: "Once per week.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "The report described in a sheet", file: "Code.gs", start: "function readMetrics(values) {", end: "      higherIsBetter: String(r[cols[\"Higher Is Better\"]]).trim().toLowerCase() !== \"no\"",
      explain: "Each Metrics row becomes an object: the display name, the Daily Metrics column to read, sum or average, the format and whether higher is better (anything except \"no\" means yes). An unknown aggregation stops the run with a clear message instead of producing a wrong number.",
      why: "Adding, removing or renaming a metric is a sheet edit, not a code change.",
      input: "[\"Support tickets\", \"Tickets\", \"sum\", \"number\", \"no\"]", output: "{ name: \"Support tickets\", column: \"Tickets\", aggregation: \"sum\", format: \"number\", higherIsBetter: false }",
      methods: ["Array.prototype.filter()", "Array.prototype.map()"], concepts: ["configuration as data", "fail fast"],
      risks: "A Column that does not exist in Daily Metrics stops the run in findColumns() (investigation 1).",
      modify: "Add a Target column and show whether each metric met it." },
    { id: "h2", title: "The last full week", file: "Code.gs", start: "function reportWeeks(today, tz) {", end: "    previous: { start: key(-14), end: key(-8) }",
      explain: "The weekday of today in the spreadsheet's time zone (Mon = 0 … Sun = 6) gives this week's Monday. The report week runs from 7 days before that Monday to the day before it; the comparison week is the 7 days before that. Each boundary becomes a \"yyyy-MM-dd\" key.",
      why: "Whether it runs on Monday at 7 a.m. or is run by hand on Thursday, the report covers the same complete week.",
      input: "Monday, March 16, 2026 09:00", output: "current 2026-03-09 … 2026-03-15, previous 2026-03-02 … 2026-03-08",
      methods: ["Utilities.formatDate()", "Array.prototype.indexOf()"], concepts: ["calendar weeks", "time zones"],
      risks: "Using the server's weekday (getDay()) can be a day off near midnight in another time zone.",
      modify: "Support weeks that start on Sunday." },
    { id: "h3", title: "Sort rows into weeks", file: "Code.gs", start: "function splitRows(rows, cols, metrics, weeks, tz) {", end: "  return out;",
      explain: "Blank rows are ignored. A row with a date that is not a real date, or with any configured metric that is not a number, is counted as skipped. Otherwise the row's date key is compared with the week boundaries as text; because the keys are yyyy-MM-dd, text order is date order. Both ends are inclusive.",
      why: "Bad rows are counted and reported instead of silently changing the totals.",
      input: "28 rows", output: "14 this week, 14 last week, 0 skipped",
      methods: ["instanceof Date", "typeof", "String comparison"], concepts: ["date ranges", "validation"],
      risks: "< instead of <= for the end key drops every Sunday (investigation 2).",
      modify: "List the skipped rows' numbers in Data notes." },
    { id: "h4", title: "Good or bad change", file: "Code.gs", start: "function compare(now, before, higherIsBetter) {", end: "  return { change, verdict: (change > 0) === higherIsBetter ? \"better\" : \"worse\" };",
      explain: "With no data or zero last week there is no meaningful percentage, so the verdict is \"new\". Tiny changes (under 0.05%) are \"flat\". Otherwise (change > 0) === higherIsBetter is true when the value went up and up is good, or went down and down is good.",
      why: "Ten more support tickets is not an improvement; the report must say so.",
      input: "Tickets 96 vs 95, higherIsBetter false", output: "{ change: 0.0105…, verdict: \"worse\" }",
      methods: ["Math.abs()"], concepts: ["direction-aware metrics", "edge cases"],
      risks: "Ignoring higherIsBetter calls every increase an improvement (investigation 3).",
      modify: "Treat changes under 2% as flat." },
    { id: "h5", title: "Numbers people can read", file: "Code.gs", start: "function formatChange(change) {", end: "  return sign + Math.abs(change * 100).toFixed(1) + \"%\" + arrow;",
      explain: "The change is shown with a sign, one decimal and an arrow: ▲ for up, ▼ for down, ■ for no change. formatValue() (just above) shows whole numbers with thousands separators, money with the currency sign and decimals with one place.",
      why: "Readers scan arrows and signs before they read numbers.",
      input: "0.0842", output: "\"+8.4% ▲\"",
      methods: ["Number.prototype.toFixed()", "Math.abs()"], concepts: ["formatting"],
      risks: "toFixed() on a negative number already includes \"-\"; using Math.abs() avoids \"--3.1%\".",
      modify: "Colour improved rows green with setBackgroundColor()." },
    { id: "h6", title: "One report per week", file: "Code.gs", start: "  const log = getOrCreateSheet_(", end: "    return \"skipped\";",
      explain: "Report Log is created with headers if needed. If any row's Week Start is the report week's start, the run stops with \"already exists\" and returns \"skipped\". After a successful report, appendRow() records the week, its end and the document link.",
      why: "Triggers can fire twice, and people press Run by hand; the week is still reported once.",
      input: "Log with the week of 2026-03-02", output: "Report created and the week of 2026-03-09 logged",
      methods: ["Sheet.getDataRange()", "Array.prototype.some()", "Sheet.appendRow()"], concepts: ["idempotency", "logs"],
      risks: "Checking the log after creating the document would still leave duplicate documents if two runs overlap.",
      modify: "Allow a forced rerun when a Rebuild checkbox is ticked." },
  ],
  buildSteps: [
    { title: "Load two weeks of metrics", action: "Open the Data tab and click Load Sample Data.", control: "Load Sample Data", data: "28 daily rows for two teams, 4 metrics and one earlier report in Report Log.", expected: "Daily Metrics, Metrics and Report Log sheets.", explain: "Which week should Monday's report cover?", checkpoint: { label: "Data is loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Daily Metrics", rows: 29 }, { type: "rowCount", sheet: "Metrics", rows: 5 }] } },
    { title: "Read the configuration", action: "Read Metrics and check every configured column exists. Click Check Step.", control: "Check Step", code: STAGE2, expected: "4 metrics … · 28 data rows.", explain: "The report is described in a sheet.", checkpoint: { label: "Configuration is read", cases: [{ dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "log", equals: "4 metrics: Orders (sum), Revenue (sum), Support tickets (sum), Satisfaction (average) · 28 data rows" }] }, { dataset: "invalid", run: "generateWeeklyReport", expect: [{ type: "throws", message: "Missing column in Metrics: Higher Is Better" }] }] } },
    { title: "Find the weeks and compare", action: "Write reportWeeks(), splitRows(), aggregate() and compare(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "14 rows in each week; tickets got worse.", explain: "The right week, compared the right way.", checkpoint: { label: "Weeks and comparisons are right", cases: [{ dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "log", includes: ["This week 2026-03-09 to 2026-03-15: 14 rows · last week 2026-03-02 to 2026-03-08: 14 rows · 0 skipped", "Orders: 375 vs 359 · better", "Support tickets: 96 vs 95 · worse"] }] }] } },
    { title: "Build the report", action: "Write buildReport_(). Click Check Step.", control: "Check Step", code: STAGE4, expected: "The report in Weekly Reports with two tables and highlights.", explain: "Tables, bullets and notes.", checkpoint: { label: "The report is built", cases: [{ dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "docText", doc: REPORT, equals: TEXT }, { type: "js", expr: SHADED, label: "Both table headers are shaded" }] }] } },
    { title: "Log the week", action: "Check Report Log first and append the week after the report. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "One report; the second run says it already exists.", explain: "Once per week, however often it runs.", checkpoint: { label: "Each week is reported once", cases: [{ dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "sheetValues", sheet: "Report Log", values: LOG_AFTER }] }, { dataset: "sample", runs: ["generateWeeklyReport", "generateWeeklyReport"], expect: [{ type: "fileCount", folder: "Weekly Reports", count: 1 }, { type: "log", equals: "Report for the week of 2026-03-09 already exists." }] }] } },
  ],
  trace: `function trace(sheets) {
  const M = sheets.Metrics || [], D = sheets["Daily Metrics"] || [];
  const steps = [{ label: "Today", detail: "Monday, March 16, 2026 (simulated clock)", state: "report week 2026-03-09 … 2026-03-15" }];
  M.slice(1).forEach(r => {
    const col = D[0] ? D[0].indexOf(r[1]) : -1;
    const sum = (from, to) => D.slice(1).filter(x => String(x[0]) >= from && String(x[0]) <= to && typeof x[col] === "number").map(x => x[col]);
    const a = sum("2026-03-09", "2026-03-15"), b = sum("2026-03-02", "2026-03-08");
    const agg = v => !v.length ? null : r[2] === "average" ? v.reduce((s, x) => s + x, 0) / v.length : v.reduce((s, x) => s + x, 0);
    const now = agg(a), before = agg(b);
    const ch = now === null || !before ? null : (now - before) / before;
    steps.push({ label: r[0] + " (" + r[2] + ")", detail: (now === null ? "no data" : Math.round(now * 10) / 10) + " vs " + (before === null ? "no data" : Math.round(before * 10) / 10), state: ch === null ? "new" : (ch * 100).toFixed(1) + "% · " + ((ch > 0) === (String(r[4]).toLowerCase() !== "no") ? "better" : "worse") });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "More tickets is good?", start: "sample", predict: { question: "Set Higher Is Better to yes for Support tickets. What does its highlight say?", choices: ["Support tickets improved (+1.1%)", "Support tickets got worse (+1.1%)", "Support tickets was unchanged"], answer: "Support tickets improved (+1.1%)" }, change: "Set Metrics!E4 to yes.", ops: [{ op: "setCell", sheet: "Metrics", a1: "E4", value: "yes" }], run: "generateWeeklyReport", expected: "The verdict flips; the numbers do not change.", expect: [{ type: "docText", doc: REPORT, includes: "Support tickets improved (+1.1%)" }], explain: "Direction is configuration; choose it per metric." },
    { id: "e2", title: "Add an average metric", start: "sample", predict: { question: "Add \"Orders per team-day\" (Orders, average, decimal). What does it show this week?", choices: ["26.8", "375", "4.5"], answer: "26.8" }, change: "Append Orders per team-day | Orders | average | decimal | yes to Metrics.", ops: [{ op: "appendRow", sheet: "Metrics", row: ["Orders per team-day", "Orders", "average", "decimal", "yes"] }], run: "generateWeeklyReport", expected: "A new row in Summary and a new column in By team.", expect: [{ type: "docText", doc: REPORT, includes: "Orders per team-day\t26.8\t25.6\t+4.5% ▲" }], explain: "375 orders over 14 team-days is 26.8." },
    { id: "e3", title: "A week already reported", start: "sample", predict: { question: "Someone added the week of 2026-03-09 to Report Log by hand. What does the run do?", choices: ["Nothing: it says the report already exists", "Creates a second report", "Stops with an error"], answer: "Nothing: it says the report already exists" }, change: "Append 2026-03-09 | 2026-03-15 | virtual://docs/manual | Created to Report Log.", ops: [{ op: "appendRow", sheet: "Report Log", row: ["2026-03-09", "2026-03-15", "virtual://docs/manual", "Created"] }], run: "generateWeeklyReport", expected: "No new document; the log says it already exists.", expect: [{ type: "fileCount", folder: "Weekly Reports", count: 0 }, { type: "log", equals: "Report for the week of 2026-03-09 already exists." }], explain: "Report Log is the record of what was done; it is checked before anything is created." },
    { id: "e4", title: "Report in euros", start: "sample", predict: { question: "Set currency to €. How is revenue shown?", choices: ["€18,632", "$18,632", "18,632 €"], answer: "€18,632" }, change: "Set WEEK_CONFIG.currency to €.", patches: [{ file: "Code.gs", find: "  currency: \"$\",", replace: "  currency: \"€\"," }], run: "generateWeeklyReport", expected: "Revenue\t€18,632\t€17,836.", expect: [{ type: "docText", doc: REPORT, includes: "Revenue\t€18,632\t€17,836" }], explain: "Formats are applied in one place." },
    { id: "e5", title: "A value typed as text", start: "sample", predict: { question: "Type \"twelve\" in one of this week's Orders cells. What changes?", choices: ["That row is skipped and Data notes says so", "The run stops", "Orders counts it as 12"], answer: "That row is skipped and Data notes says so" }, change: "Set Daily Metrics!C16 to twelve.", ops: [{ op: "setCell", sheet: "Daily Metrics", a1: "C16", value: "twelve" }], run: "generateWeeklyReport", expected: "13 rows this week; \"1 row(s) skipped …\".", expect: [{ type: "docText", doc: REPORT, includes: "1 row(s) skipped because the date or a metric value was not valid." }, { type: "log", includes: "13 rows this week" }], explain: "Bad rows are excluded and reported, not guessed." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the weekly report", objective: "Follow the report for the sample data.", instructions: "Use the trace, the report and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at the first line under the title.", "Which metric has Higher Is Better = no?", "Which Body method builds the Summary table?"], verify: { answers: [{ q: "On which date does the reported week start (yyyy-mm-dd)?", accept: ["2026-03-09", "March 9", "march 9, 2026", "9 March 2026"] }, { q: "Which metric went up but is reported as getting worse?", accept: ["Support tickets", "support tickets", "tickets"] }, { q: "Which Body method builds the Summary table?", accept: ["appendTable", "appendTable()", "body.appendTable"] }] }, solution: { text: "2026-03-09; Support tickets; Body.appendTable()." }, explanation: "The last full week before Monday, March 16 starts on Monday, March 9." },
    { id: "x2", kind: "modify", title: "A different report name", objective: "Change the document name.", instructions: "Name reports \"Weekly Report - week of <start>\".", starter: { dataset: "sample", code: "solution" }, expected: "Weekly Report - week of 2026-03-09.", hints: ["The name is set in buildReport_().", "weeks.current.start is the key.", "Drop the end date from the name."], verify: { cases: [{ dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "docExists", doc: "Weekly Report - week of 2026-03-09", folder: "Weekly Reports" }] }] }, solution: { patches: [{ file: "Code.gs", find: "DocumentApp.create(\"Weekly Report \" + weeks.current.start + \" to \" + weeks.current.end)", replace: "DocumentApp.create(\"Weekly Report - week of \" + weeks.current.start)" }] }, explanation: "Names that start the same sort by date in Drive." },
    { id: "x3", kind: "build", title: "Say how much data was used", objective: "Add a sentence to the report.", instructions: "Under the date line, add \"Based on <n> rows from <t> teams.\" using this week's rows.", starter: { dataset: "sample", code: "solution" }, expected: "Based on 14 rows from 2 teams.", hints: ["teams is a Map from team to rows.", "Add up the lengths of teams.values().", "teams.size is the number of teams."], verify: { cases: [{ dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "docText", doc: REPORT, includes: "compared with March 2 – March 8\nBased on 14 rows from 2 teams.\nSummary" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  body.appendParagraph(\"Summary\").setHeading(H1);", replace: "  const used = Array.from(teams.values()).reduce((s, rows) => s + rows.length, 0);\n  body.appendParagraph(\"Based on \" + used + \" rows from \" + teams.size + \" teams.\");\n  body.appendParagraph(\"Summary\").setHeading(H1);" }] }, explanation: "Readers trust a number more when they know what it is based on." },
    { id: "x4", kind: "test", title: "Test an unchanged value", objective: "Protect the flat verdict with a unit test.", instructions: "Add a test: compare(100, 100, true) returns { change: 0, verdict: \"flat\" }. Verify runs your tests on the real code and on a version without the flat check.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the version without the check fails.", hints: ["Copy the tickets test.", "Use the same value twice.", "Expect change 0 and verdict flat."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (Math.abs(change) < 0.0005) return { change: 0, verdict: \"flat\" };\n", replace: "" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches \"no change\" being called worse" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"no data last week means there is nothing to compare\"", replace: "    test_(\"no change is flat, not worse\", () => {\n      assertEqual_(compare(100, 100, true), { change: 0, verdict: \"flat\" });\n    }),\n    test_(\"no data last week means there is nothing to compare\"" }] }, explanation: "Without the check, (0 > 0) === true is false, so an unchanged metric would be reported as getting worse." },
    { id: "x5", kind: "extend", title: "Weekly trend sheet", objective: "Keep a history of every week.", instructions: "Add writeWeeklyTrend(): a Weekly Trend sheet with one row per Monday–Sunday week found in Daily Metrics (Week Start as a date) and each metric's value, rounded to 2 decimals.", starter: { dataset: "sample", code: "solution" }, expected: "Two rows: 2026-03-02 (359, 17836, 95, 4.34) and 2026-03-09 (375, 18632, 96, 4.31).", hints: ["Find each row's Monday with DAYS_ and addDays_().", "Group rows in a Map by that Monday's key.", "Reuse aggregate() for each metric."], verify: { cases: [{ dataset: "sample", run: "writeWeeklyTrend", expect: [{ type: "sheetValues", sheet: "Weekly Trend", values: [["Week Start", "Orders", "Revenue", "Support tickets", "Satisfaction"], ["2026-03-02", 359, 17836, 95, 4.34], ["2026-03-09", 375, 18632, 96, 4.31]] }] }] }, solution: { patches: [{ file: "Code.gs", append: TREND_FN }] }, explanation: "The same configuration and helpers build a history, ready for a chart." },
  ],
  investigations: [
    { id: "d1", title: "Monday's report failed", scenario: "Someone renamed a metric's column in the Metrics sheet. The Monday trigger failed and no report was created.", start: "sample", ops: [{ op: "setCell", sheet: "Metrics", a1: "B4", value: "Ticket" }], expected: "A report for March 9–15.", actual: "Error: Missing column in Daily Metrics: Ticket", symptoms: ["The run stops before any document is made", "Report Log is unchanged", "Daily Metrics looks fine"], objective: "Find why the scheduled Monday run stops with an error.", hints: ["Read the error message.", "Compare Metrics!B4 with the Daily Metrics headers.", "Column must match a header exactly."], cause: { question: "What is the cause?", options: ["The Metrics row points to a column called Ticket, but the Daily Metrics header is Tickets", "The week is wrong", "The trigger was deleted", "The folder is missing"], answer: 0 }, fix: { ops: [{ op: "setCell", sheet: "Metrics", a1: "B4", value: "Tickets" }] }, verify: { cases: [{ useCurrentState: true, run: "generateWeeklyReport", expect: [{ type: "docExists", doc: REPORT, folder: "Weekly Reports" }] }] }, explanation: "The configuration must name real columns. Failing before creating anything means a fixed rerun produces exactly one report.", prevention: "Use a dropdown on Metrics!B:B with the Daily Metrics headers." },
    { id: "d2", title: "The totals are too low", scenario: "The team's own count of last week's orders is higher than the report's.", start: "sample", patches: [{ file: "Code.gs", find: "day >= weeks.current.start && day <= weeks.current.end", replace: "day >= weeks.current.start && day < weeks.current.end" }], expected: "Orders 375 this week.", actual: "Ran without an error, but the report shows fewer orders this week, from 12 rows instead of 14.", symptoms: ["Every metric this week is a little low", "Last week's numbers are right", "The log says 12 rows this week"], objective: "Find which rows are left out of the weekly totals.", hints: ["Read the log's row counts.", "Which day is missing?", "Is the end date included?"], cause: { question: "What is the cause?", options: ["The end of this week is compared with <, so Sunday's rows are left out", "Two rows have bad dates", "North has fewer rows", "Sunday is not a work day"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "docText", doc: REPORT, includes: "Orders\t375\t359" }] }] }, explanation: "Week boundaries are inclusive at both ends: start <= day <= end.", prevention: "Assert the row count per week in a test (the log in t4)." },
    { id: "d3", title: "More tickets reported as good news", scenario: "The support lead complains that the report celebrates rising ticket numbers.", start: "sample", patches: [{ file: "Code.gs", find: "verdict: (change > 0) === higherIsBetter ? \"better\" : \"worse\"", replace: "verdict: change > 0 ? \"better\" : \"worse\"" }], expected: "Support tickets got worse (+1.1%).", actual: "Ran without an error, but Highlights say \"Support tickets improved (+1.1%)\".", symptoms: ["Every increase is \"improved\"", "Numbers and arrows are right", "Only lower-is-better metrics are wrong"], objective: "Find why an increase in a lower-is-better metric is reported as an improvement.", hints: ["Look at Metrics!E4.", "Where is higherIsBetter used?", "Read compare()."], cause: { question: "What is the cause?", options: ["The verdict ignores higherIsBetter, so every increase counts as an improvement", "The arrow is wrong", "Tickets are summed instead of averaged", "The Metrics sheet is sorted"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "docText", doc: REPORT, includes: "Support tickets got worse (+1.1%)" }] }] }, explanation: "A change is good when its direction matches the metric's preferred direction.", prevention: "Keep a lower-is-better metric in your test data (Tests.gs)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the report cover the last full week instead of the last 7 days?", options: ["Weeks are compared like for like, whatever day or time the script runs", "7-day ranges cannot be calculated", "Triggers only run on Mondays", "To make the report shorter"], answer: 0, explain: "Monday-to-Sunday weeks are stable.", misconception: "\"Last 7 days\" changes with the run time.", codeRef: "h2", concept: "Calendar weeks" },
    { id: "q2", category: "concept", type: "mc", q: "Why is Report Log checked before the document is created?", options: ["So a second run in the same week creates nothing", "Logs must be read first", "To save the folder ID", "Documents need a log row"], answer: 0, explain: "Idempotency.", misconception: "Triggers and people can both run it.", codeRef: "h6", concept: "Idempotency" },
    { id: "q3", category: "method", type: "mc", q: "What does ScriptApp.newTrigger(\"generateWeeklyReport\").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create() do?", options: ["Runs generateWeeklyReport every Monday between 7 and 8 a.m.", "Runs it once at 7 a.m. today", "Runs it every hour on Mondays", "Emails the report at 7"], answer: 0, explain: "atHour() picks a one-hour window.", misconception: "The exact minute is chosen by Google.", codeRef: "h6", concept: "Triggers" },
    { id: "q4", category: "method", type: "mc", q: "Why does Triggers.gs check getProjectTriggers() first?", options: ["To avoid installing a second trigger that would run the report twice", "Triggers must be listed before use", "To read the time zone", "It is required by newTrigger()"], answer: 0, explain: "Each create() adds another trigger.", misconception: "Running the installer twice is a common mistake.", codeRef: "h6", concept: "Trigger management" },
    { id: "q5", category: "prediction", type: "predict", q: "What does compare(45, 50, false).verdict return?", answer: "better", accept: ["better"], explain: "Down 10% and lower is better.", misconception: "A decrease can be good.", codeRef: "h4", concept: "Direction-aware metrics" },
    { id: "q6", category: "prediction", type: "predict", q: "If the report runs on Thursday, March 19, 2026, which date does the reported week start on?", answer: "2026-03-09", accept: ["2026-03-09", "March 9", "march 9, 2026"], explain: "The last full week before the week of March 16.", misconception: "The week is not \"the last 7 days\".", codeRef: "h2", concept: "Calendar weeks" },
    { id: "q7", category: "debugging", type: "error", q: "The weekly totals are slightly lower than expected and the log says 12 rows this week. What do you check first?", options: ["Whether the week's end date is included in the comparison", "The currency", "The trigger time", "Report Log"], answer: 0, explain: "Investigation 2.", misconception: "Off-by-one errors hide at boundaries.", codeRef: "h3", concept: "Inclusive ranges" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is the trigger installer in its own file and not called by setup?", options: ["Scheduling is a deliberate step the owner takes once, after checking the report works", "Setup cannot call ScriptApp", "Triggers need their own project", "Files must be separated"], answer: 0, explain: "Test first, then schedule.", misconception: "Automatic scheduling can surprise people.", codeRef: "h6", concept: "Deliberate automation" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the call that moves the report into the folder: DriveApp.getFileById(doc.getId()).____(folder);", answer: "moveTo", accept: ["moveto", "moveTo"], explain: "File.moveTo().", misconception: "addFile() is the older way.", codeRef: "h6", concept: "Drive" },
    { id: "q10", category: "transfer", type: "short", q: "Which other recurring report could use a configuration sheet and a trigger like this?", answer: "Monthly finance summaries, daily stock levels, weekly class attendance, monthly website traffic, quarterly KPI reviews.", rubric: ["Names a report", "Names its metrics and direction", "Names the schedule"], explain: "Configure, compare, schedule.", misconception: "Only the metrics and the schedule change.", codeRef: "h1", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Weekly report generator", focus: "how the report week is chosen and how changes are judged",
    planVars: { DOCUMENT: "a weekly metrics report in Google Docs" },
    planTask: "I want a Google Apps Script that creates {{DOCUMENT}} every Monday from daily rows in a sheet, configured by a Metrics sheet, compared with the previous week and broken down by team.",
    modifyVars: { FEATURES: "Targets per metric; a ratio metric (revenue per order); a 2% flat threshold" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "Smarter weekly metrics", modifyWhen: "When your report needs targets or ratios.",
    symptom: "Weekly totals are lower than expected and Sunday's rows seem to be missing",
    constraints: "One report per week; never email or share the report automatically; do not install triggers from setup",
  }),
  tests: [
    { id: "t1", name: "The report has the exact expected text", kind: "local", dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "docText", doc: REPORT, equals: TEXT }], explain: "Weeks, values, changes, highlights." },
    { id: "t2", name: "Summary table values", kind: "local", dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "docTable", doc: REPORT, index: 0, values: SUMMARY_TABLE }], explain: "Aggregation and formatting." },
    { id: "t3", name: "Report Log records the week", kind: "local", dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "sheetValues", sheet: "Report Log", values: LOG_AFTER }], explain: "appendRow()." },
    { id: "t4", name: "Log names the week and row counts", kind: "local", dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "log", equals: LOG }, { type: "return", value: "created" }], explain: "14 rows per week." },
    { id: "t5", name: "A missing column stops the run", kind: "local", dataset: "invalid", run: "generateWeeklyReport", expect: [{ type: "throws", message: "Missing column in Metrics: Higher Is Better" }], explain: "Fail fast." },
    { id: "t6", name: "Running twice creates one report", kind: "local", dataset: "sample", runs: ["generateWeeklyReport", "generateWeeklyReport"], expect: [{ type: "fileCount", folder: "Weekly Reports", count: 1 }, { type: "return", value: "skipped" }], explain: "Idempotency." },
    { id: "t7", name: "Table headers are shaded", kind: "local", dataset: "sample", run: "generateWeeklyReport", expect: [{ type: "js", expr: SHADED, label: "Both headers #e8eaed" }], explain: "TableCell.setBackgroundColor()." },
    { id: "t8", name: "Larger data: a new team, a text date, a text value, a blank row", kind: "local", dataset: "larger", run: "generateWeeklyReport", expect: [{ type: "log", equals: "Created report for 2026-03-09 to 2026-03-15 · 15 rows this week, 14 last week, 2 skipped" }, { type: "docText", doc: REPORT, includes: ["West\t10\t$520\t2\t4.8", "2 row(s) skipped"] }], explain: "Validation and grouping." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup creates the sheets once and a report can be built from them", kind: "local", dataset: "empty", runs: ["setupWeeklyReport", "setupWeeklyReport", "generateWeeklyReport"], expect: [{ type: "rowCount", sheet: "Daily Metrics", rows: 29 }, { type: "fileCount", folder: "Weekly Reports", count: 1 }], explain: "Idempotent setup with two full weeks." },
    { id: "t11", name: "Real Apps Script: the Monday trigger", kind: "manual", manual: "Install the script, run setupWeeklyReport and generateWeeklyReport once by hand, then run installWeeklyTrigger twice. Open Triggers (clock icon) and confirm there is exactly one weekly trigger for generateWeeklyReport on Monday, 7–8 a.m. After the next Monday, confirm a new report and a new Report Log row.", explain: "Triggers are not simulated; check them in real Apps Script." },
  ],
  extension: {
    title: "Targets and traffic lights",
    brief: "Add a Target column to Metrics and show, for each metric, whether this week met its target, with a coloured Status cell in the Summary table.",
    requirements: ["Target is optional; empty means no target.", "Met when the value is on the right side of the target for its direction.", "The Status cell is green (#d9ead3) when met and red (#f4cccc) when not.", "Highlights mention missed targets first."],
    acceptance: ["A target of 400 orders shows Orders as not met.", "A target of 100 tickets (lower is better) shows Support tickets as met.", "All existing tests still pass."],
    hints: ["Add a fifth column to the Summary rows.", "Colour with getRow(r).getCell(4).setBackgroundColor().", "Sort highlights with missed targets first."],
  },
  reflection: ["Which of your metrics are better when lower?", "Who reads your weekly report, and what do they look at first?", "What should happen if the data for one day is missing?", "Who should own the trigger in your team?", "When should a report be re-created, and how?"],
  reliability: {
    runTwice: "Report Log is checked first, so a week is reported once (test t6).",
    missingData: "Missing sheets, columns, an unknown aggregation or the folder property stop the run before anything is created. Rows with invalid dates or values are skipped and counted in Data notes. A metric with no data shows \"no data\" and no comparison.",
    serviceFails: "If the run fails, nothing is logged, so the next trigger or a manual run tries again. Failed trigger runs are emailed to the trigger's owner by Google.",
    permissions: "Spreadsheets, Google Docs and Google Drive access, plus permission to run when you are not present (for the trigger). It never emails or shares the report.",
    resources: "Creates one Google Doc per week in Weekly Reports and one Report Log row. installWeeklyTrigger() creates one trigger.",
    recovery: "Fix the data or configuration and run generateWeeklyReport by hand. To rebuild a week, delete its Report Log row (and the old document if you want).",
  },
  install: docsInstall({
    files: ["Code.gs", "Triggers.gs", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupWeeklyReport() once: it creates the Weekly Reports folder and Metrics and Daily Metrics sheets with two full weeks of sample data ending yesterday. Then run generateWeeklyReport() by hand. When the report looks right, run installWeeklyTrigger() once.",
    run: "generateWeeklyReport",
    verify: "A Weekly Report document appears in Weekly Reports and Report Log has a row for last week. After installWeeklyTrigger(), the Triggers page lists one weekly trigger.",
    troubleshoot: [
      { problem: "Missing column in Daily Metrics: …", fix: "A Metrics row names a column that is not a Daily Metrics header; fix the spelling." },
      { problem: "Report for the week of … already exists", fix: "That week is in Report Log. Delete its row to rebuild it." },
      { problem: "The report runs twice every Monday", fix: "Two triggers are installed; run removeWeeklyTrigger() and then installWeeklyTrigger() once." },
    ],
    reset: "Delete Report Log rows to rebuild weeks and run removeWeeklyTrigger() to stop the schedule. The script never deletes reports.",
    resourceIds: "setupWeeklyReport() creates the Weekly Reports folder and saves its ID in Script Properties.",
  }),
  recording: {
    hook: "In this lesson we'll build a weekly report in Google Apps Script that knows which week to report, which direction is good for each metric, and runs itself every Monday.",
    objectives: ["Configure metrics in a sheet", "Find the last full week", "Judge changes by direction", "Schedule with a trigger"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "An hour of copying every Monday.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Show the configuration", show: "Metrics sheet.", click: "Data tab → Metrics", type: "", highlight: "", explain: "Column, aggregation, format, direction.", expected: "Four metrics.", action: { tab: "data", sheet: "Metrics" } },
      { title: "The weeks", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Last full Monday to Sunday.", expected: "reportWeeks highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h4", explain: "Ask: is the ticket change good?", expected: "Each metric with its verdict.", action: { tab: "code", highlight: "h4", trace: true } },
      { title: "Direction", show: "Card 4.", click: "Card 4", type: "", highlight: "h4", explain: "(change > 0) === higherIsBetter.", expected: "compare highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Run it", show: "Run tab.", click: "Run Application", type: "", highlight: "", explain: "Open the report.", expected: "Weekly Report in Weekly Reports.", action: { tab: "run", run: "generateWeeklyReport", sheet: "@drive" } },
      { title: "Once per week", show: "Report Log.", click: "Report Log tab", type: "", highlight: "h6", explain: "Run again: nothing new.", expected: "One new row.", action: { tab: "run", sheet: "Report Log" } },
      { title: "The trigger", show: "Code tab, Triggers.gs.", click: "Triggers.gs", type: "", highlight: "", explain: "Installed once, by you.", expected: "installWeeklyTrigger.", action: { tab: "code" } },
      { title: "Change the configuration", show: "Experiment 2.", click: "Experiments → Add an average metric", type: "", highlight: "", explain: "A new metric without code.", expected: "A new Summary row.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Smarter weekly metrics", type: "", highlight: "", explain: "Targets and ratios, verified by tests.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a weekly report that picks the right week, understands which changes are good and runs on its own. Configure your own metrics and install the trigger when you're happy with it.",
    optional: "Show investigation 2: how < instead of <= drops Sundays.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Triggers.gs and Setup.gs (and Tests.gs).", "Save the project.", "Run setupWeeklyReport and complete the authorization (Sheets, Docs and Drive).", "Run generateWeeklyReport and open the report.", "Run it again and show the \"already exists\" message.", "Run installWeeklyTrigger and authorize it.", "Open the Triggers page (clock icon) and show the Monday trigger.", "Explain how to remove it with removeWeeklyTrigger."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Automatic Weekly Reports in Google Docs from Sheets Data",
    alt: "Scheduled Weekly Metrics Report with Apps Script Triggers",
    thumbnail: "A weekly report with ▲ ▼ changes next to a clock icon, text \"Every Monday, automatically\".",
    chapters: ["The Monday report", "Metrics configuration", "The last full week", "Splitting rows", "Comparing weeks", "Good or bad change", "Building the report", "Once per week", "The trigger", "Extend with AI"],
  },
  officialReferences: [
    { label: "ScriptApp.newTrigger()", url: "https://developers.google.com/apps-script/reference/script/script-app#newTrigger(String)" },
    { label: "Installable triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable" },
    { label: "ClockTriggerBuilder", url: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder" },
    { label: "Body.appendTable()", url: "https://developers.google.com/apps-script/reference/document/body#appendTable(String[][])" },
  ],
  glossary: [
    ["Metric", "A number tracked over time, such as orders or tickets."],
    ["Aggregation", "How daily values become one weekly value: sum or average."],
    ["Higher is better", "Whether an increase is good news for a metric."],
    ["Full week", "Monday to Sunday, both included."],
    ["Time-driven trigger", "A schedule that runs a function automatically."],
    ["Report log", "A sheet recording which weeks were already reported."],
    ["Percentage change", "(this week − last week) ÷ last week."],
    ["Configuration sheet", "A sheet that controls what the script does."],
  ],
};
