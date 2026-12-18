// Project 09 — Dynamic Spreadsheet Report Generator. Authored lesson content.
// Source code lives in collections/01-sheets-foundations/project-009-dynamic-spreadsheet-report-generator/.
import fs from "node:fs";
import { boundInstall, realSteps, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/01-sheets-foundations/project-009-dynamic-spreadsheet-report-generator/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p009 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const at = (a) => { const i = SRC.indexOf(a); if (i < 0) throw new Error("p009 anchor missing: " + a); return i; };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const MAIN_TAIL = between(SRC, "  const result = buildReport(data, criteria);", "  console.log(describeCriteria(criteria, ss.getSpreadsheetTimeZone()) + \" → \" + result.rows.length + \" rows\");");
// Step 4: filter and group without writing
const STAGE4 = swap(SRC, MAIN_TAIL, "  const result = buildReport(data, criteria);\n  console.log(result.rows.length + \" rows \" + JSON.stringify(result.summary));");
// Step 3: validated criteria
const STAGE3 = SRC.slice(0, at("  const result = buildReport(")) + "  console.log(describeCriteria(criteria, ss.getSpreadsheetTimeZone()));\n}\n\n" + SRC.slice(at("/** Turns a two-column"), at("/** True if one data row")) + SRC.slice(at("function describeCriteria("));
// Step 2: read the settings
const STAGE2 = SRC.slice(0, at("  const criteria = parseCriteria(settings);")) + "  console.log(Object.keys(settings).join(\", \") + \" | Region \" + settings.Region);\n}\n\n" + SRC.slice(at("/** Turns a two-column"), at("/** Validates the settings")) + SRC.slice(at("function readTable_("));

const SALES = [["Date", "Region", "Category", "Rep", "Amount"], ["2026-02-26", "East", "Hardware", "Ana", 400], ["2026-03-02", "East", "Software", "Ana", 1200], ["2026-03-03", "West", "Hardware", "Ben", 300], ["2026-03-04", "East", "Hardware", "Cara", 80], ["2026-03-05", "North", "Services", "Dev", 950], ["2026-03-06", "West", "Software", "Ben", 640], ["2026-03-09", "East", "Services", "Cara", 220], ["2026-03-10", "West", "Hardware", "Ana", 150], ["2026-03-12", "East", "Software", "Ana", 500], ["2026-03-15", "west", "Services", "Ben", 410], ["2026-03-16", "East", "Software", "Cara", 700]];
const SETTINGS = [["Setting", "Value"], ["Start Date", "2026-03-01"], ["End Date", "2026-03-15"], ["Region", "East, West"], ["Category", ""], ["Min Amount", 100], ["Group By", "Rep"]];
const setting = (name, value) => SETTINGS.map(r => r[0] === name ? [name, value] : r);
const REPORT = [["Date", "Region", "Category", "Rep", "Amount"], ["2026-03-02", "East", "Software", "Ana", 1200], ["2026-03-03", "West", "Hardware", "Ben", 300], ["2026-03-06", "West", "Software", "Ben", 640], ["2026-03-09", "East", "Services", "Cara", 220], ["2026-03-10", "West", "Hardware", "Ana", 150], ["2026-03-12", "East", "Software", "Ana", 500], ["2026-03-15", "west", "Services", "Ben", 410]];
const SUMMARY = [["Rep", "Count", "Total", "Average"], ["Ana", 3, 1850, 616.67], ["Ben", 3, 1350, 450], ["Cara", 1, 220, 220], ["Total", 7, 3420, 488.57]];
const CRIT = "2026-03-01 to 2026-03-15; region east, west; category all; min 100; by Rep";
const LOG = CRIT + " → 7 rows";
const LARGER = SALES.concat([["2026-03-07", "South", "Training", "Eve", 300], ["2026-03-08", "East", "Training", "Eve", 260], ["", "", "", "", ""], ["2026-03-11", "West", "Software", "Dev", ""], ["2026-03-13", "East", "Hardware", "Ben", 99.99], ["2026-03-14", "East ", "Hardware", "Ana", 120.5]]);
const OPTIONS_FN = `/** Writes the distinct regions, categories and reps, to help fill in Report Settings. */
function listReportOptions() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const data = readTable_(ss, REPORT_CONFIG.dataSheet);
  const names = ["Region", "Category", "Rep"];
  const cols = findColumns(data[0], names);
  const lists = names.map(name => {
    const seen = new Map();
    data.slice(1).forEach(row => {
      const value = String(row[cols[name]]).trim();
      if (value && !seen.has(value.toLowerCase())) seen.set(value.toLowerCase(), value);
    });
    return Array.from(seen.values()).sort();
  });
  const height = Math.max(...lists.map(list => list.length));
  const rows = [];
  for (let i = 0; i < height; i++) rows.push(lists.map(list => list[i] || ""));
  writeTable_(ss, "Report Options", [names].concat(rows));
}

function describeCriteria(c, tz) {`;

export default {
  number: 9,
  difficulty: "Intermediate",
  learningMinutes: 65,
  quickVideoMinutes: 8,
  completeVideoMinutes: 18,
  description: "Let users choose a date range, regions, categories, a minimum amount and a grouping in a Report Settings sheet; validate those settings, filter the data with one predicate function and write a filtered report plus a grouped summary.",
  problem: "Every manager wants the same data cut a different way: this region, last two weeks, only big deals, grouped by rep. Copying and filtering by hand for each request is slow, and nobody can tell afterwards which filters were used.",
  audience: "Analysts, sales and operations coordinators, administrators who answer \"can you pull…\" requests from a shared sheet.",
  value: "Non-programmers change the report by editing a settings sheet; bad settings are rejected with a clear message; the log records exactly which criteria produced the report.",
  preview: "With the sample settings (1–15 March, East and West, at least 100, grouped by Rep), Filtered Report lists 7 sales in date order and Report Summary shows Ana 3 sales 1,850, Ben 3 sales 1,350, Cara 1 sale 220 and a Total of 3,420.",
  prerequisites: ["Projects 07 and 08 (header lookup, configuration, dates) are helpful."],
  services: ["SpreadsheetApp", "Utilities"],
  learningObjectives: [
    "Read user-defined settings from a sheet into an object.",
    "Validate settings and stop with a message a non-programmer understands.",
    "Write one predicate function that applies every criterion, with blank meaning \"all\".",
    "Filter by an inclusive date range and by case-insensitive lists.",
    "Group filtered rows by a user-chosen column and sort groups by total.",
    "Record the criteria used in the log so every report can be explained.",
  ],
  concepts: {
    js: [
      { name: "Settings object", text: "readSettings() turns Setting | Value rows into { \"Start Date\": …, Region: … }." },
      { name: "Predicate function", text: "matches(row, cols, criteria) returns true or false; filter() keeps the rows where it is true." },
      { name: "Early return", text: "matches() returns false as soon as one criterion fails, which keeps each rule on one line." },
      { name: "Dynamic property access", text: "row[cols[criteria.groupBy]] groups by whichever column the user chose." },
      { name: "Array.from(map, fn)", text: "Turns the groups Map into summary rows in one step." },
      { name: "Comparing dates", text: "date < start and date > end compare Date objects by their time value." },
    ],
    services: [{ name: "SpreadsheetApp", text: "Reads Sales and Report Settings; writes Filtered Report and Report Summary." }, { name: "Utilities", text: "formatDate() writes the date range into the log." }],
    classes: [{ name: "Range", text: "getValues() returns settings dates as Date objects, so they can be compared directly." }],
    methods: [
      { name: "Array.prototype.filter()", returns: "Array", params: "test function", text: "Keeps the rows for which matches() returns true.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter" },
      { name: "Array.prototype.sort()", returns: "Array (sorted in place)", params: "compare function", text: "a[col] - b[col] sorts dates or amounts ascending.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort" },
      { name: "Array.prototype.includes()", returns: "boolean", params: "value", text: "Checks whether a row's region is in the chosen list.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, time zone, pattern", text: "Formats the start and end dates for the log.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
      { name: "Range.getValues()", returns: "Object[][]", params: "none", text: "Reads both the data and the settings.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
    ],
    mistakes: [
      "Using date >= end to exclude the end date: sales on the last day disappear.",
      "Comparing \"West\" with \"west\" exactly: rows typed in a different case are lost.",
      "Treating a blank setting as \"match nothing\" instead of \"match everything\".",
      "Accepting any Group By value: a typo groups by undefined and every row lands in one group.",
      "Not logging the criteria: nobody can reproduce last week's report.",
    ],
    limitations: [
      "Dates are whole days; data with times later than midnight on the end date would need an end-of-day adjustment.",
      "One grouping level; a pivot by two columns is an extension.",
      "Settings are read by label, so the labels in column A must be spelled exactly.",
    ],
  },
  requirements: [
    "Read Sales (Date, Region, Category, Rep, Amount) and Report Settings (Setting | Value).",
    "Settings: Start Date and End Date (inclusive, blank = open), Region and Category (comma-separated, case-insensitive, blank = all), Min Amount (blank = none), Group By (Region, Category or Rep).",
    "Reject a non-date date, Start after End, a non-numeric Min Amount or an unknown Group By with a \"Report Settings: …\" message.",
    "Keep rows that meet every criterion; rows without a date or amount never match. Sort by date.",
    "Summarize by the chosen column (Count, Total, Average), largest total first, plus a Total row.",
    "Write Filtered Report and Report Summary and log the criteria and the row count.",
  ],
  entry: "generateReport",
  functions: [
    { name: "generateReport", label: "Generate the report from Report Settings", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupReportGenerator", label: "Create Sales and Report Settings if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Settings, validation, the matches() predicate and the pure buildReport()" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for settings, criteria and grouping" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the two input sheets with sample data" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Report Settings",
  outputSheet: "Filtered Report",
  datasets: {
    sample: { label: "Sample (11 sales, settings by Rep)", sheets: { Sales: SALES, "Report Settings": SETTINGS } },
    larger: { label: "Larger dataset (17 rows, blanks and odd spacing)", sheets: { Sales: LARGER, "Report Settings": SETTINGS } },
    invalid: { label: "Invalid setting (Group By Month)", sheets: { Sales: SALES, "Report Settings": setting("Group By", "Month") } },
    noMatches: { label: "Settings that match nothing", sheets: { Sales: SALES, "Report Settings": setting("Category", "Training") } },
    noSettings: { label: "Missing Report Settings sheet", hidden: true, sheets: { Sales: SALES } },
  },
  expectedOutputs: [
    { label: "Filtered Report sheet", dataset: "sample", run: "generateReport", table: REPORT, expect: [{ type: "sheetValues", sheet: "Filtered Report", values: REPORT }] },
    { label: "Report Summary sheet", dataset: "sample", run: "generateReport", table: SUMMARY, expect: [{ type: "sheetValues", sheet: "Report Summary", values: SUMMARY }] },
    { label: "Execution log", dataset: "sample", run: "generateReport", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Sales (input)", "Report Settings (user criteria)", "Filtered Report (generated)", "Report Summary (generated)"],
    values: [{ key: "Report Settings", value: "Start Date, End Date, Region, Category, Min Amount, Group By", note: "edited by users" }, { key: "REPORT_CONFIG.groupable", value: "Region, Category, Rep", note: "allowed Group By values" }],
    scriptProperties: [], folderIds: [], templateIds: [],
    api: "None. This project uses only the Spreadsheet and Utilities services.",
  },
  architecture: {
    stages: [
      { id: "settings", label: "Read settings", kind: "data", highlight: "h1", input: "Report Settings rows", output: "{ Start Date, End Date, Region, … }", methods: ["getValues()", "forEach()"], text: "Labels become keys; values keep their types.", errors: "Report Settings sheet not found." },
      { id: "validate", label: "Validate criteria", kind: "validate", highlight: "h2", input: "Settings object", output: "Criteria object", methods: ["instanceof Date", "includes()"], text: "Bad settings stop the run with a plain message.", errors: "Group By must be one of Region, Category, Rep." },
      { id: "filter", label: "Filter rows", kind: "process", highlight: "h3", input: "Sales rows + criteria", output: "7 matching rows", methods: ["filter()", "matches()"], text: "One predicate applies every criterion.", errors: "Exclusive end date drops the last day" },
      { id: "group", label: "Group and sort", kind: "process", highlight: "h4", input: "Matching rows", output: "Summary by Rep", methods: ["Map", "Array.from()", "sort()"], text: "Group by the user's chosen column.", errors: "Average over all rows instead of the group" },
      { id: "output", label: "Report, summary, log", kind: "output", highlight: "h5", input: "Rows, summary, criteria", output: "Two sheets and a criteria line", methods: ["setValues()", "Utilities.formatDate()"], text: "The log says exactly what was filtered.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Settings sheet to object", file: "Code.gs", start: "function readSettings(values) {", end: "  return settings;",
      explain: "Each row after the header is destructured into name and value. The label is trimmed and used as a key, so \" Region \" still becomes Region; rows without a label are ignored. Values keep the type getValues() gave them: Start Date is a Date, Min Amount a number, Region a string. The rest of the code reads settings[\"Start Date\"] instead of a cell address.",
      why: "Users edit labels and values they can read; the code never depends on which row a setting is in.",
      input: "[[\"Setting\", \"Value\"], [\"Start Date\", 2026-03-01], …, [\"Group By\", \"Rep\"]]", output: "{ \"Start Date\": Date, \"End Date\": Date, Region: \"East, West\", Category: \"\", \"Min Amount\": 100, \"Group By\": \"Rep\" }",
      methods: ["Array.prototype.forEach()", "String.prototype.trim()"], concepts: ["key/value settings", "destructuring"],
      risks: "A misspelled label (\"Start date\") becomes a different key and the setting is silently ignored.",
      modify: "Warn about unknown labels by comparing Object.keys(settings) with the expected list." },
    { id: "h2", title: "Validate before filtering", file: "Code.gs", start: "function parseCriteria(settings) {", end: "    throw new Error(\"Report Settings: Group By must be one of \" + REPORT_CONFIG.groupable.join(\", \") + \".\");",
      explain: "dateSetting_ returns null for a blank date and throws if the value is not a real Date (for example \"1st March\" typed as text). A Start Date after the End Date is rejected. Min Amount must be blank or a number. Group By defaults to Category and must be one of the allowed columns. Every message starts with \"Report Settings:\" so the user knows where to look.",
      why: "Settings are typed by people. Checking them first turns a confusing empty report into a clear instruction.",
      input: "{ \"Group By\": \"Month\", … }", output: "Exception: Report Settings: Group By must be one of Region, Category, Rep.",
      methods: ["instanceof", "Array.prototype.includes()"], concepts: ["input validation", "user-facing errors", "defaults"],
      risks: "A date typed as text is not a Date; the run stops (investigation 1). That is better than silently ignoring the filter.",
      modify: "Add a Max Amount setting with the same check as Min Amount." },
    { id: "h3", title: "One predicate for every criterion", file: "Code.gs", start: "function matches(row, cols, c) {", end: "  if (c.minAmount !== null && !(row[cols.Amount] >= c.minAmount)) return false;",
      explain: "matches() answers one question: should this row be in the report? It returns false at the first criterion that fails. Rows without a real date or a numeric amount never match. Each optional criterion is skipped when blank: if c.start is null the start check does nothing, and an empty regions list matches every region. Regions and categories are compared in lower case, so \"west\" matches West. The end date is inclusive: a sale on 15 March is kept.",
      why: "Keeping all the rules in one small function makes them easy to read, test and extend.",
      input: "[2026-03-15, \"west\", \"Services\", \"Ben\", 410]", output: "true",
      methods: ["instanceof", "Array.prototype.includes()", "String.prototype.toLowerCase()"], concepts: ["predicate functions", "early return", "blank means all"],
      risks: "Writing date >= c.end makes the end date exclusive and drops the last day (investigation 2).",
      modify: "Add a Rep setting: one more line with the same shape as the Region check (exercise 3)." },
    { id: "h4", title: "Group by the user's choice", file: "Code.gs", start: "  const groups = new Map();", end: "    .sort((a, b) => b[2] - a[2]);",
      explain: "criteria.groupBy is a column name such as Rep; cols[criteria.groupBy] is its index, so the same code groups by Region, Category or Rep. Each group keeps a count and a running total, rounded to cents. Array.from(groups, fn) turns the Map into rows [key, count, total, average], and sort() puts the largest total first. Ana: 1200 + 150 + 500 = 1850 in 3 sales, average 616.67.",
      why: "Letting the user pick the grouping removes the need for three nearly identical reports.",
      input: "7 matching rows, groupBy \"Rep\"", output: "[[\"Ana\", 3, 1850, 616.67], [\"Ben\", 3, 1350, 450], [\"Cara\", 1, 220, 220]]",
      methods: ["Map", "Array.from()", "Array.prototype.sort()"], concepts: ["grouping", "dynamic keys", "sorting"],
      risks: "Dividing a group's total by all matching rows instead of the group's count gives wrong averages (investigation 3).",
      modify: "Add a Share column: group total ÷ overall total, as a percentage." },
    { id: "h5", title: "Explain the report in the log", file: "Code.gs", start: "function describeCriteria(c, tz) {", end: "    \"; min \" + (c.minAmount === null ? \"none\" : c.minAmount) + \"; by \" + c.groupBy;",
      explain: "describeCriteria turns the criteria back into one readable line: dates formatted with Utilities.formatDate in the spreadsheet's time zone (or \"any\" when blank), lists joined with commas (or \"all\"), the minimum (or \"none\") and the grouping. generateReport logs it with the row count: \"2026-03-01 to 2026-03-15; region east, west; category all; min 100; by Rep → 7 rows\".",
      why: "When someone asks \"where did this number come from?\", the log answers it.",
      input: "criteria object", output: "\"2026-03-01 to 2026-03-15; region east, west; category all; min 100; by Rep\"",
      methods: ["Utilities.formatDate()", "Array.prototype.join()"], concepts: ["auditability", "readable logs"],
      risks: "Logging the raw object would print dates in UTC ISO format, which is harder to read and can show the previous day.",
      modify: "Also write the criteria line into Filtered Report above the table." },
  ],
  buildSteps: [
    { title: "Load sales and settings", action: "Open the Data tab and click Load Sample Data.", control: "Load Sample Data", data: "11 sales and a Report Settings sheet.", expected: "Sales and Report Settings sheets.", explain: "Read the settings: which sales should appear?", checkpoint: { label: "Both sheets are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Sales", rows: 12 }, { type: "rowCount", sheet: "Report Settings", rows: 7 }] } },
    { title: "Read the settings", action: "Read both sheets and turn Report Settings into an object. Click Check Step.", control: "Check Step", code: STAGE2, expected: "Start Date, End Date, Region, Category, Min Amount, Group By | Region East, West.", explain: "Labels become keys.", checkpoint: { label: "Settings are read", cases: [{ dataset: "sample", run: "generateReport", expect: [{ type: "log", includes: "Start Date, End Date, Region, Category, Min Amount, Group By | Region East, West" }] }, { dataset: "noSettings", run: "generateReport", expect: [{ type: "throws", message: "Report Settings sheet not found." }] }] } },
    { title: "Validate the criteria", action: "Add parseCriteria() and describeCriteria(). Click Check Step.", control: "Check Step", code: STAGE3, expected: CRIT + "; Group By Month is rejected.", explain: "Clear messages for bad settings.", checkpoint: { label: "Criteria are validated", cases: [{ dataset: "sample", run: "generateReport", expect: [{ type: "log", includes: CRIT }] }, { dataset: "invalid", run: "generateReport", expect: [{ type: "throws", message: "Report Settings: Group By must be one of Region, Category, Rep." }] }] } },
    { title: "Filter and group", action: "Add matches() and buildReport(). Click Check Step.", control: "Check Step", code: STAGE4, expected: "7 rows; Ana 1850, Ben 1350, Cara 220.", explain: "One predicate, one grouping.", checkpoint: { label: "Filter and summary are correct", cases: [{ dataset: "sample", run: "generateReport", expect: [{ type: "log", includes: '7 rows [["Ana",3,1850,616.67],["Ben",3,1350,450],["Cara",1,220,220],["Total",7,3420,488.57]]' }] }] } },
    { title: "Write the report", action: "Write Filtered Report and Report Summary and log the criteria. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Both tables match; inputs unchanged.", explain: "The log records the criteria.", checkpoint: { label: "Report and summary match", cases: [{ dataset: "sample", runs: ["generateReport", "generateReport"], expect: [{ type: "sheetValues", sheet: "Filtered Report", values: REPORT }, { type: "sheetValues", sheet: "Report Summary", values: SUMMARY }, { type: "unchanged", sheet: "Sales" }] }] } },
  ],
  trace: `function trace(sheets) {
  const S = sheets.Sales || [], R = sheets["Report Settings"] || [];
  const set = {}; R.slice(1).forEach(r => { if (String(r[0]).trim()) set[String(r[0]).trim()] = r[1]; });
  const iso = v => typeof v === "string" ? v.slice(0, 10) : (v && v.toISOString ? new Date(v.getTime() - 5 * 3600000).toISOString().slice(0, 10) : "");
  const list = v => String(v === undefined ? "" : v).split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
  const start = iso(set["Start Date"]), end = iso(set["End Date"]), regions = list(set.Region), cats = list(set.Category), min = typeof set["Min Amount"] === "number" ? set["Min Amount"] : null;
  const steps = [{ label: "Criteria", detail: (start || "any") + " to " + (end || "any") + "; region " + (regions.join(", ") || "all") + "; category " + (cats.join(", ") || "all") + "; min " + (min === null ? "none" : min), state: "group by " + (set["Group By"] || "Category") }];
  let kept = 0;
  S.slice(1).forEach((r, i) => {
    const d = iso(r[0]); let why = "";
    if (!d || typeof r[4] !== "number") why = "no date or amount";
    else if (start && d < start) why = "before start";
    else if (end && d > end) why = "after end";
    else if (regions.length && !regions.includes(String(r[1]).trim().toLowerCase())) why = "region " + r[1] + " not chosen";
    else if (cats.length && !cats.includes(String(r[2]).trim().toLowerCase())) why = "category " + r[2] + " not chosen";
    else if (min !== null && !(r[4] >= min)) why = "amount " + r[4] + " below " + min;
    if (!why) kept++;
    steps.push({ label: "Row " + (i + 2) + ": " + [d, r[1], r[3], r[4]].join(" "), detail: why ? "✗ " + why : "✓ kept", state: kept + " kept" });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Group by category", start: "sample", predict: { question: "Change Group By to Category. Which category has the largest total?", choices: ["Software", "Hardware", "Services"], answer: "Software" }, change: "Set Report Settings!B7 to Category.", ops: [{ op: "setCell", sheet: "Report Settings", a1: "B7", value: "Category" }], run: "generateReport", expected: "Software 2,340 (3 sales), Services 630, Hardware 450.", expect: [{ type: "sheetValues", sheet: "Report Summary", range: "A1:C2", values: [["Category", "Count", "Total"], ["Software", 3, 2340]] }], explain: "The same rows, grouped differently, with no code change." },
    { id: "e2", title: "All regions", start: "sample", predict: { question: "Clear the Region setting. How many rows are in the report?", choices: ["7", "8", "10", "11"], answer: "8" }, change: "Clear Report Settings!B4.", ops: [{ op: "setCell", sheet: "Report Settings", a1: "B4", value: "" }], run: "generateReport", expected: "8 rows: the North sale (950) is added.", expect: [{ type: "log", includes: "region all;" }, { type: "log", includes: "→ 8 rows" }], explain: "A blank criterion means \"all\", not \"none\"." },
    { id: "e3", title: "Only big deals", start: "sample", predict: { question: "Raise Min Amount to 500. How many rows remain?", choices: ["2", "3", "4", "7"], answer: "3" }, change: "Set Report Settings!B6 to 500.", ops: [{ op: "setCell", sheet: "Report Settings", a1: "B6", value: 500 }], run: "generateReport", expected: "3 rows: 1200, 640 and 500 (500 counts: the minimum is inclusive).", expect: [{ type: "log", includes: "→ 3 rows" }], explain: ">= makes the minimum inclusive." },
    { id: "e4", title: "Extend the date range", start: "sample", predict: { question: "Set End Date to 2026-03-16. What is Cara's total?", choices: ["220", "700", "920", "1,620"], answer: "920" }, change: "Set Report Settings!B3 to 2026-03-16.", ops: [{ op: "setCell", sheet: "Report Settings", a1: "B3", value: "2026-03-16" }], run: "generateReport", expected: "8 rows; Cara 2 sales, 920.", expect: [{ type: "sheetValues", sheet: "Report Summary", range: "A4:C4", values: [["Cara", 2, 920]] }], explain: "Both ends of the date range are inclusive." },
    { id: "e5", title: "Two categories", start: "sample", predict: { question: "Set Category to \"software, services\". How many rows?", choices: ["3", "5", "7", "2"], answer: "5" }, change: "Set Report Settings!B5 to software, services.", ops: [{ op: "setCell", sheet: "Report Settings", a1: "B5", value: "software, services" }], run: "generateReport", expected: "5 rows; the two hardware sales are left out.", expect: [{ type: "log", includes: "category software, services" }, { type: "log", includes: "→ 5 rows" }], explain: "Lists are split on commas and compared in lower case, so users can type naturally." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the generator", objective: "Follow the filter for the sample data.", instructions: "Use the trace and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the ✓ rows in the trace.", "Region was typed in lower case.", "Which function reads the Setting | Value rows?"], verify: { answers: [{ q: "How many rows are in the Filtered Report?", accept: ["7", "seven"] }, { q: "The 15 March sale says \"west\" in lower case. Why is it included?", accept: ["case-insensitive", "lower case", "lowercase", "toLowerCase", "case insensitive", "compared in lower case"] }, { q: "Which function turns Report Settings into an object?", accept: ["readSettings", "readSettings()"] }] }, solution: { text: "7; regions are compared in lower case; readSettings()." }, explanation: "The trace shows which criterion rejected each row." },
    { id: "x2", kind: "modify", title: "Largest sales first", objective: "Change the sort order.", instructions: "Sort the Filtered Report by Amount, largest first, instead of by date.", starter: { dataset: "sample", code: "solution" }, expected: "1200, 640, 500, 410, 300, 220, 150.", hints: ["Find keep.sort(...).", "Compare cols.Amount instead of cols.Date.", "b - a sorts descending."], verify: { cases: [{ dataset: "sample", run: "generateReport", expect: [{ type: "sheetValues", sheet: "Filtered Report", range: "E2:E4", values: [[1200], [640], [500]] }, { type: "cell", sheet: "Filtered Report", a1: "E8", value: 150 }] }] }, solution: { patches: [{ file: "Code.gs", find: "  keep.sort((a, b) => a[cols.Date] - b[cols.Date]);", replace: "  keep.sort((a, b) => b[cols.Amount] - a[cols.Amount]);" }] }, explanation: "The compare function decides the order; swapping a and b reverses it." },
    { id: "x3", kind: "build", title: "Add a Rep filter", objective: "Add a new user setting.", instructions: "Support an optional Rep setting (comma-separated, blank = all). Verify adds a Rep | Ana row to Report Settings and also runs without it.", starter: { dataset: "sample", code: "solution" }, expected: "With Rep Ana: 3 rows. Without the setting: 7 rows.", hints: ["In parseCriteria: reps: list_(settings.Rep).", "In matches, copy the Region line and use cols.Rep and c.reps.", "Guard with c.reps && c.reps.length so old criteria objects still work."], verify: { cases: [{ dataset: "sample", ops: [{ op: "appendRow", sheet: "Report Settings", row: ["Rep", "Ana"] }], run: "generateReport", expect: [{ type: "log", includes: "→ 3 rows" }] }, { dataset: "sample", run: "generateReport", expect: [{ type: "log", includes: "→ 7 rows", label: "Blank Rep still matches all" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "    categories: list_(settings.Category),\n", replace: "    categories: list_(settings.Category),\n    reps: list_(settings.Rep),\n" },
      { file: "Code.gs", find: "  if (c.minAmount !== null && !(row[cols.Amount] >= c.minAmount)) return false;", replace: "  if (c.reps && c.reps.length && !c.reps.includes(String(row[cols.Rep]).trim().toLowerCase())) return false;\n  if (c.minAmount !== null && !(row[cols.Amount] >= c.minAmount)) return false;" },
    ] }, explanation: "A new criterion is one setting, one parsed field and one line in matches()." },
    { id: "x4", kind: "test", title: "Test the inclusive end date", objective: "Protect the date range rule.", instructions: "Add a test: a sale dated exactly on the End Date matches. Verify runs your tests on the real code and on a version with an exclusive end date.", starter: { dataset: "sample", code: "solution" }, expected: "7 passed, 0 failed; the broken version fails.", hints: ["Copy the blank criteria test.", "matches([d(15), \"X\", \"Y\", \"Z\", 1], COLS, Object.assign({}, ALL, { end: d(15) }))", "Expect true."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (c.end && date > c.end) return false;", replace: "  if (c.end && date >= c.end) return false;" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the exclusive end date" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: '    test_("an invalid Group By is rejected"', replace: "    test_(\"the end date is inclusive\", () => {\n      assertEqual_(matches([d(15), \"X\", \"Y\", \"Z\", 1], COLS, Object.assign({}, ALL, { end: d(15) })), true);\n    }),\n    test_(\"an invalid Group By is rejected\"" }] }, explanation: "Off-by-one date errors are invisible in most reports. A test makes the rule explicit." },
    { id: "x5", kind: "extend", title: "List the available options", objective: "Help users fill in the settings.", instructions: "Add listReportOptions(): write the distinct regions, categories and reps (case-insensitive, sorted) as three columns to a Report Options sheet.", starter: { dataset: "sample", code: "solution" }, expected: "Region East, North, West; Category Hardware, Services, Software; Rep Ana, Ben, Cara, Dev.", hints: ["Use findColumns for Region, Category and Rep.", "A Map keyed by the lower-case value keeps the first spelling.", "Pad shorter lists with \"\" so every row has three cells."], verify: { cases: [{ dataset: "sample", run: "listReportOptions", expect: [{ type: "sheetValues", sheet: "Report Options", values: [["Region", "Category", "Rep"], ["East", "Hardware", "Ana"], ["North", "Services", "Ben"], ["West", "Software", "Cara"], ["", "", "Dev"]] }] }] }, solution: { patches: [{ file: "Code.gs", find: "function describeCriteria(c, tz) {", replace: OPTIONS_FN }] }, explanation: "Showing valid values prevents typos in the settings, the most common cause of empty reports." },
  ],
  investigations: [
    { id: "d1", title: "The report stopped after a settings edit", scenario: "A colleague typed a new start date and now the report fails with a message about Start Date.", start: "sample", ops: [{ op: "setCell", sheet: "Report Settings", a1: "B2", value: "1st March" }], expected: "The report runs with 7 rows.", actual: "Exception: Report Settings: Start Date must be a date.", symptoms: ["Report Settings!B2 says 1st March.", "The cell is left-aligned (text).", "The other settings are unchanged."], objective: "Find why the date is rejected.", hints: ["Which function produces this message?", "dateSetting_ checks value instanceof Date.", "Sheets only converts recognizable formats such as 2026-03-01 into dates."], cause: { question: "What is the cause?", options: ["Dates are not allowed in settings", "\"1st March\" is stored as text, not a Date, so the validation stops the run", "The End Date is before the Start Date", "Group By is wrong"], answer: 1 }, verify: { note: "Type 2026-03-01 in Report Settings!B2 (Data tab), then Verify Fix.", cases: [{ useCurrentState: true, run: "generateReport", expect: [{ type: "ok" }, { type: "log", equals: LOG }] }] }, fix: { ops: [{ op: "setCell", sheet: "Report Settings", a1: "B2", value: "2026-03-01" }] }, explanation: "Validation did its job: the message named the setting and the problem.", prevention: "Add data validation (is a valid date) to the Start Date and End Date cells." },
    { id: "d2", title: "The last day is missing", scenario: "Ben says his 410 sale on 15 March is not in the report, although the End Date is 15 March.", start: "sample", patches: [{ file: "Code.gs", find: "  if (c.end && date > c.end) return false;", replace: "  if (c.end && date >= c.end) return false;" }], expected: "7 rows including 15 March.", actual: "Ran without an error, but the report has 6 rows and Ben's total is 940.", symptoms: ["All sales on 15 March are missing.", "Sales on the Start Date are included.", "Changing End Date to 16 March brings 15 March back."], objective: "Find why the end date is excluded.", hints: ["Look at the end-date line in matches().", "A sale on 15 March has date equal to c.end.", "Should equal be kept or rejected?"], cause: { question: "What is the cause?", options: ["Ben's region is lower case", "The end check uses >=, so a sale on the End Date is rejected", "Min Amount is too high", "The data is sorted wrongly"], answer: 1 }, verify: { note: "Fix the end-date line in matches(), then Verify Fix.", cases: [{ dataset: "sample", run: "generateReport", expect: [{ type: "sheetValues", sheet: "Filtered Report", values: REPORT }, { type: "log", equals: LOG }] }] }, fix: { solution: true }, explanation: "Users read \"1 to 15 March\" as including the 15th. The code must agree.", prevention: "Test both boundaries of every range (exercise 4)." },
    { id: "d3", title: "Averages that do not add up", scenario: "Ana's average sale is shown as 264.29, but she made three sales totalling 1,850.", start: "sample", patches: [{ file: "Code.gs", find: "[key, g.count, g.total, round2_(g.total / g.count)]", replace: "[key, g.count, g.total, round2_(g.total / keep.length)]" }], expected: "Ana 616.67, Ben 450, Cara 220.", actual: "Ran without an error, but the averages are Ana 264.29, Ben 192.86, Cara 31.43.", symptoms: ["Counts and totals are correct.", "Every average is the total ÷ 7.", "The Total row's average (488.57) is correct."], objective: "Find the wrong division.", hints: ["1850 ÷ 7 = 264.29.", "How many sales does Ana have?", "Which count should each group use?"], cause: { question: "What is the cause?", options: ["Totals are rounded too early", "Each group's total is divided by all matching rows instead of the group's own count", "The groups are sorted wrongly", "Amounts are text"], answer: 1 }, verify: { note: "Fix the summary line in buildReport(), then Verify Fix.", cases: [{ dataset: "sample", run: "generateReport", expect: [{ type: "sheetValues", sheet: "Report Summary", values: SUMMARY }] }] }, fix: { patches: [{ file: "Code.gs", find: "[key, g.count, g.total, round2_(g.total / keep.length)]", replace: "[key, g.count, g.total, round2_(g.total / g.count)]" }] }, explanation: "Each aggregate must use the same set of rows for its sum and its count.", prevention: "Check one group by hand, and keep the grouping unit test in Tests.gs." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are the report criteria stored in a sheet instead of in the code?", options: ["Users can change the report without editing code, and see what it is based on", "Sheets are faster than code", "Apps Script cannot store dates in code", "To hide the criteria"], answer: 0, explain: "The settings sheet is a small user interface for the report.", misconception: "Settings from users still need validation, which is why parseCriteria exists.", codeRef: "h1", concept: "User-defined criteria" },
    { id: "q2", category: "concept", type: "mc", q: "What does a blank Region setting mean?", options: ["Include every region", "Include no regions", "Stop with an error", "Include only blank regions"], answer: 0, explain: "list_(\"\") returns [], and an empty list skips the Region check.", misconception: "Blank means \"no filter\", not \"filter for blank\".", codeRef: "h3", concept: "Optional criteria" },
    { id: "q3", category: "method", type: "mc", q: "What does data.slice(1).filter(row => matches(row, cols, criteria)) return?", options: ["A new array of the rows that match", "The number of matching rows", "true or false", "The original array, changed"], answer: 0, explain: "filter() builds a new array; the data itself is unchanged.", misconception: "filter() does not modify the array it is called on.", codeRef: "h3", concept: "Array.filter" },
    { id: "q4", category: "method", type: "mc", q: "In row[cols[criteria.groupBy]], what is cols[criteria.groupBy] when Group By is Rep?", options: ["3, the index of the Rep column", "\"Rep\"", "The rep's name", "undefined"], answer: 0, explain: "cols maps column names to indexes; the row value at that index is the group key.", misconception: "Two lookups happen: name → index, then index → value.", codeRef: "h4", concept: "Dynamic keys" },
    { id: "q5", category: "prediction", type: "predict", q: "With the sample settings, what is Ben's total?", answer: "1350", accept: ["1350", "1,350"], explain: "300 + 640 + 410.", misconception: "The 410 sale is on the End Date and typed \"west\", but it is included.", codeRef: "h4", concept: "Grouping" },
    { id: "q6", category: "prediction", type: "predict", q: "How many rows does the report have if Category is set to Training?", answer: "0", accept: ["0", "zero", "none"], explain: "No sales are in Training, so only the header and a Total row of 0 are written.", misconception: "An empty result is not an error; the summary still shows Total 0.", codeRef: "h3", concept: "Empty results" },
    { id: "q7", category: "debugging", type: "error", q: "The run stops with \"Report Settings: Start Date is after End Date.\" What do you change?", options: ["Swap or correct the two dates in Report Settings", "The code", "The Sales sheet", "Group By"], answer: 0, explain: "The message names the sheet and the problem.", misconception: "User-facing validation errors are fixed in the data, not in the code.", codeRef: "h2", concept: "User-facing errors" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is matches() a separate function instead of conditions written inside filter()?", options: ["It can be tested on its own and extended one line at a time", "filter() cannot call functions", "It runs faster", "Apps Script requires named functions"], answer: 0, explain: "Tests.gs calls matches() directly with hand-made rows.", misconception: "A separate function is not slower in any meaningful way.", codeRef: "h3", concept: "Testable predicates" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the check for a Max Amount setting in matches(): if (c.maxAmount !== null && !(row[cols.Amount] ____ c.maxAmount)) return false;", answer: "<=", accept: ["<=", "≤"], explain: "Inclusive, like Min Amount.", misconception: "Using < would exclude a sale of exactly the maximum.", codeRef: "h3", concept: "Inclusive bounds" },
    { id: "q10", category: "transfer", type: "short", q: "What other request in your work could be answered by a settings sheet plus a filter?", answer: "Tickets by status and priority for a date range, attendance by class and week, orders by customer and product, inventory movements by location, timesheets by project and person.", rubric: ["Names a recurring data request", "Lists the criteria a user would set", "Says how the result would be grouped"], explain: "Any recurring \"pull me the data for…\" request fits this pattern.", misconception: "The pattern is not specific to sales.", codeRef: "h1", concept: "Pattern transfer" },
  ],
  prompts: prompts({
    app: "Report generator", focus: "how the settings are validated and how matches() filters each row",
    planVars: { CRITERIA: "a date range, regions, categories, a minimum amount and a Group By column" },
    planTask: "I want a Google Apps Script that reads {{CRITERIA}} from a Report Settings sheet, validates them with clear messages, filters a Sales sheet and writes a filtered report and a grouped summary.",
    modifyVars: { FEATURES: "A Max Amount setting; grouping by two columns (pivot); saving each run's criteria to a Report History sheet" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "More criteria and history", modifyWhen: "When users need more control or an audit trail.",
    symptom: "Sales on the last day of the date range are missing from the report",
    constraints: "Never change Sales; blank settings must still mean all; the sample report must stay identical",
  }),
  tests: [
    { id: "t1", name: "Sample settings produce the expected Filtered Report", kind: "local", dataset: "sample", run: "generateReport", expect: [{ type: "sheetValues", sheet: "Filtered Report", values: REPORT }], explain: "Date range, regions, minimum and sort order." },
    { id: "t2", name: "Summary and criteria log", kind: "local", dataset: "sample", run: "generateReport", expect: [{ type: "sheetValues", sheet: "Report Summary", values: SUMMARY }, { type: "log", equals: LOG }], explain: "Grouping by Rep and the criteria line." },
    { id: "t3", name: "An invalid Group By stops the run", kind: "local", dataset: "invalid", run: "generateReport", expect: [{ type: "throws", message: "Report Settings: Group By must be one of Region, Category, Rep." }, { type: "sheetExists", sheet: "Filtered Report", not: true }], explain: "User-facing validation." },
    { id: "t4", name: "Missing Report Settings sheet stops with a clear error", kind: "local", dataset: "noSettings", run: "generateReport", expect: [{ type: "throws", message: "Report Settings sheet not found." }], explain: "Missing input." },
    { id: "t5", name: "No matching rows: header and Total 0", kind: "local", dataset: "noMatches", run: "generateReport", expect: [{ type: "rowCount", sheet: "Filtered Report", rows: 1 }, { type: "sheetValues", sheet: "Report Summary", values: [["Rep", "Count", "Total", "Average"], ["Total", 0, 0, ""]] }, { type: "log", includes: "→ 0 rows" }], explain: "Boundary condition: no division by zero." },
    { id: "t6", name: "Larger dataset: blank rows, missing amounts and spacing; inputs unchanged", kind: "local", dataset: "larger", run: "generateReport", expect: [{ type: "log", includes: "→ 9 rows" }, { type: "sheetValues", sheet: "Report Summary", range: "A2:D2", values: [["Ana", 4, 1970.5, 492.63]] }, { type: "unchanged", sheet: "Sales" }, { type: "unchanged", sheet: "Report Settings" }], explain: "\"East \" with a trailing space matches; a blank amount and 99.99 do not." },
    { id: "t7", name: "Running twice gives the same result", kind: "local", dataset: "sample", runs: ["generateReport", "generateReport"], expect: [{ type: "rowCount", sheet: "Filtered Report", rows: 8 }, { type: "rowCount", sheet: "Report Summary", rows: 5 }], explain: "Repeated execution." },
    { id: "t8", name: "Changing a setting changes the next run", kind: "local", dataset: "sample", runs: ["generateReport", "generateReport"], between: [{ op: "setCell", sheet: "Report Settings", a1: "B7", value: "Region" }], expect: [{ type: "sheetValues", sheet: "Report Summary", range: "A1:A3", values: [["Region"], ["East"], ["West"]] }], explain: "Old summary rows are cleared." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 6 }], explain: "Unit tests." },
    { id: "t10", name: "Setup does not overwrite existing sheets", kind: "local", dataset: "sample", run: "setupReportGenerator", expect: [{ type: "return", value: "skipped" }, { type: "unchanged", sheet: "Report Settings" }], explain: "Setup functions must detect existing resources." },
    { id: "t11", name: "Real Sheets: typed dates and time zone", kind: "manual", manual: "In a real Google Sheet, type dates in Report Settings in your locale's format and confirm they are right-aligned (dates). Check File → Settings → Time zone, and confirm a sale on the End Date is included.", explain: "Date parsing depends on the spreadsheet locale." },
  ],
  extension: {
    title: "Pivot and report history",
    brief: "Group by two columns (for example Region × Category) as a pivot table, and append each run's criteria and row count to a Report History sheet.",
    requirements: ["A Then By setting adds a second grouping column; blank keeps one level.", "The pivot has one row per first-level value and one column per second-level value, plus totals.", "Each run appends timestamp, criteria line and row count to Report History.", "Report History is never cleared by the report."],
    acceptance: ["Group By Region, Then By Category gives a 2 × 3 pivot for the sample data.", "Two runs add two history rows.", "All existing tests still pass or are updated with a reason."],
    hints: ["Use a key like region + \"|\" + category in the Map.", "Collect the distinct second-level values first to build the header.", "appendRow() adds one history row."],
  },
  reflection: ["Which report do you rebuild by hand most often?", "Which settings would your colleagues need?", "What is the best message for a setting that matches nothing?", "Who should be allowed to edit Report Settings?", "How would you prove which criteria produced last month's numbers?"],
  reliability: {
    runTwice: "Both output sheets are cleared and rebuilt from the inputs each run (tests t7 and t8).",
    missingData: "Missing sheets and invalid settings stop the run with \"Report Settings: …\" messages. Rows without a date or amount never match. No matches gives a header and Total 0.",
    serviceFails: "Inputs are never written. If a run fails between the two writes, run it again.",
    permissions: "Spreadsheet access for the bound file only (@OnlyCurrentDoc).",
    resources: "Creates or rewrites Filtered Report and Report Summary. Never changes Sales or Report Settings.",
    recovery: "Correct the setting named in the error and run again.",
  },
  install: boundInstall({
    files: ["Code.gs", "Tests.gs (optional)", "Setup.gs (optional)"],
    data: "Create Sales and Report Settings sheets and paste the sample CSVs into A1, or run setupReportGenerator from Setup.gs.",
    run: "generateReport",
    verify: "Filtered Report lists 7 sales from 2 to 15 March; Report Summary shows Ana 1,850, Ben 1,350, Cara 220 and Total 3,420. The log shows the criteria line.",
    troubleshoot: [
      { problem: "Exception: Report Settings: Start Date must be a date.", fix: "Type the date in a format your spreadsheet recognizes (for example 2026-03-01); it should be right-aligned." },
      { problem: "The report is empty", fix: "Read the criteria line in the log. A misspelled region or category, or a Min Amount that is too high, matches nothing." },
      { problem: "Exception: Missing column in Sales: …", fix: "The Sales headers must be Date, Region, Category, Rep and Amount." },
    ],
    reset: "Delete Filtered Report and Report Summary; they are rebuilt on the next run. Sales and Report Settings are never changed.",
  }),
  recording: {
    hook: "In this lesson we'll build a report generator in Google Apps Script that reads its filters from a settings sheet, validates them, and writes a filtered report and a grouped summary that anyone can rerun.",
    objectives: ["Read settings from a sheet", "Validate user input with clear messages", "Filter with one predicate function", "Group by a column the user chooses"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Every manager wants a different cut of the data.", expected: "The report preview.", action: { tab: "overview" } },
      { title: "Show the settings", show: "Report Settings.", click: "Data tab → Report Settings", type: "", highlight: "", explain: "Dates, regions, minimum, grouping.", expected: "Six settings.", action: { tab: "data", sheet: "Report Settings" } },
      { title: "Settings to object", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Labels become keys.", expected: "readSettings highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Validate", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "Plain messages for bad settings.", expected: "parseCriteria highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "Sales.", click: "Data tab → Sales", type: "", highlight: "", explain: "Ask: how many rows will match? (7)", expected: "Viewers predict.", action: { tab: "data", sheet: "Sales" } },
      { title: "The predicate", show: "Card 3 and the trace.", click: "Card 3, Step Through Example", type: "", highlight: "h3", explain: "Each row kept or rejected, with the reason.", expected: "✓ and ✗ rows.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Group", show: "Card 4.", click: "Card 4", type: "", highlight: "h4", explain: "Group by the chosen column.", expected: "Grouping highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Run the generator", show: "Run tab.", click: "Run Application, Report Summary", type: "", highlight: "", explain: "Report, summary and the criteria log.", expected: "Ana 1,850, Ben 1,350, Cara 220.", action: { tab: "run", run: "generateReport", sheet: "Report Summary" } },
      { title: "Change a setting", show: "Experiment 1.", click: "Experiments → Group by category", type: "", highlight: "", explain: "No code change, new report.", expected: "Software first.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → More criteria and history", type: "", highlight: "", explain: "Ask for a pivot and history, then verify.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a report generator that takes its criteria from a settings sheet, rejects bad settings with clear messages, filters with one predicate and groups by whatever the user chooses. Try it with your own data.",
    optional: "Change > to >= on the end date and show the 15 March sale disappear (investigation 2).",
    real: realSteps("Sales", "generateReport", "Also create Report Settings. Inspect Filtered Report, Report Summary and the execution log."),
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Dynamic Filtered Report Generator Driven by a Settings Sheet",
    alt: "User-Defined Report Filters and Summaries with Apps Script",
    thumbnail: "A Report Settings sheet with dates and regions next to a grouped summary, text \"Reports on demand\".",
    chapters: ["Report requests", "Sales and settings", "Settings to object", "Validate the criteria", "One predicate", "Group by any column", "Log the criteria", "Run the generator", "Debug the last day", "Extend with AI"],
  },
  officialReferences: [
    { label: "Range.getValues()", url: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
    { label: "Utilities.formatDate()", url: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    { label: "Best practices: batch operations", url: "https://developers.google.com/apps-script/guides/support/best-practices" },
  ],
  glossary: [
    ["Criteria", "The conditions a row must meet to appear in a report."],
    ["Predicate", "A function that returns true or false for one item."],
    ["Settings sheet", "A sheet where users type values the script reads as options."],
    ["Inclusive range", "A range that includes both its start and end values."],
    ["Group By", "The column whose values define the summary rows."],
    ["Early return", "Leaving a function as soon as the answer is known."],
    ["Audit line", "A log entry that records how a result was produced."],
    ["Blank means all", "The convention that an empty criterion does not filter."],
  ],
};
