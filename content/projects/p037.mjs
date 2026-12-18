// Project 37 — Automated Weekly Email Report Builder. Authored lesson content.
// Source code lives in collections/04-gmail-communication/project-037-weekly-email-report-builder/.
import fs from "node:fs";
import { gmailInstall, prompts, stubFunctions } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/04-gmail-communication/project-037-weekly-email-report-builder/solution/Code.gs", import.meta.url), "utf8");
const S_TEXT = "  // Step 3: the plain-text report.\n  return \"\";";
const S_HTML = "  // Step 3: the same report as HTML, with every value escaped.\n  return \"\";";
const S_DRAFT = "  // Step 4: create one draft per week, log it, and never send.";
const STAGE2 = stubFunctions(SRC, { reportText: S_TEXT, reportHtml: S_HTML, createWeeklyReportDraft: S_DRAFT });
const STAGE3 = stubFunctions(SRC, { createWeeklyReportDraft: S_DRAFT });

const H = ["Date", "Region", "Rep", "Product", "Amount", "Status"];
const SALES = [H,
  ["2026-03-02", "East", "Ana", "Widget", 1200, "Paid"],
  ["2026-03-04", "West", "Ben", "Gadget", 800, "Paid"],
  ["2026-03-06", "East", "Ana", "Gadget", 400, "Paid"],
  ["2026-03-08", "North", "Cara", "Widget", 600, "Paid"],
  ["2026-03-09", "East", "Ana", "Widget", 1500, "Paid"],
  ["2026-03-10", "West", "Ben", "Widget", 900, "Paid"],
  ["2026-03-11", "North", "Cara", "Gadget", 450.5, "Paid"],
  ["2026-03-12", "East", "Dev", "Gadget", 700, "Paid"],
  ["2026-03-12", "West", "Ben", "Gadget", 300, "Cancelled"],
  ["2026-03-13", "West", "Ben", "Service", 650, "Paid"],
  ["2026-03-15", "North", "Cara", "Widget", 250, "Paid"],
  ["2026-03-16", "East", "Ana", "Widget", 999, "Paid"]];
const S = [["Setting", "Value"], ["Recipients", "team@northwind.example, manager@northwind.example"], ["Subject", "Weekly sales — week of {{Week}}"], ["Greeting", "Hi team,"], ["Skip Empty Weeks", "Yes"], ["Week Of", ""]];
const LOG = [["Week", "Draft ID", "Created At", "Total"], ["2026-03-02", "r-0042", "2026-03-09", 3000]];
const MORE = SALES.concat([
  ["2026-03-14", "South & Islands", "Eli <Lead>", "Widget", 1234567.891, "Paid"],
  ["2026-03-14", "East", "Ana", "Refund", -200, "Paid"],
  ["2026-03-15", "East", "Ana", "Widget", 50, " cancelled "],
  ["", "", "", "Note: totals checked by Dana", "", ""],
]);
const ds = (label, sheets) => ({ label, sheets, gmail: { labels: [], threads: [] } });
const BASE = { "Sales": SALES, "Report Settings": S, "Report Log": LOG };
const TO = "team@northwind.example, manager@northwind.example";
const SUBJECT = "Weekly sales — week of 2026-03-09";
const PREVIEW_LOG = "Preview for the week of 2026-03-09: 6 orders, $4,450.50. No draft was created.";
const DRAFT_LOG = "Created draft r-0101 to " + TO + " for the week of 2026-03-09. Nothing was sent.";
const TOTAL_LINE = "Total sales: $4,450.50 from 6 orders (+48.4% vs the previous week).";
const LINES = [["Subject: " + SUBJECT], ["Hi team,"], [""], ["Here is the sales summary for Monday 9 March to Sunday 15 March 2026."], [""], [TOTAL_LINE], ["Cancelled orders not counted: 1."], [""], ["By region:"], ["- East: $2,200.00 (2 orders)"], ["- West: $1,550.00 (2 orders)"], ["- North: $700.50 (2 orders)"], [""], ["Top rep: Ben ($1,550.00)."], [""], ["This draft was prepared by Apps Script from the Sales sheet. Please check it before sending."]];
const MENU = ["Preview last week's report→previewWeeklyReport", "Create report draft→createWeeklyReportDraft"];
const set = (a1, value) => ({ op: "setCell", sheet: "Report Settings", a1, value });
const NUMBERS_FN = `/** Logs the week's orders, total and average order value. */
function weeklyNumbers() {
  const report = buildReport_(SpreadsheetApp.getActiveSpreadsheet());
  const s = report.summary;
  const average = s.orders ? s.total / s.orders : 0;
  console.log("Week of " + report.week + ": " + s.orders + " orders, " + money(s.total) + ", average " + money(average));
  return average;
}`;
const TRACE_ROWS = JSON.stringify(SALES.slice(1).map(r => [r[0], r[1], r[2], r[4], r[5]]));
const install = gmailInstall({
  files: ["Code.gs", "Triggers.gs", "Setup.gs", "Tests.gs (optional)"],
  data: "Run setupWeeklyReport() once: it creates Sales, Report Settings (with your own address in Recipients) and Report Log. Paste or type a few weeks of sales rows with real dates.",
  run: "previewWeeklyReport, then createWeeklyReportDraft (or use the Weekly Report menu after reloading). Run installWeeklyTrigger once to create the draft every Monday at 7 a.m.",
  verify: "Report Preview shows the text; Gmail Drafts has the report with a region table; Report Log has one row for the week.",
  troubleshoot: [
    { problem: "The report says there were no sales", fix: "The Date column must hold real dates (right-aligned), not text, and last week means Monday to Sunday before today." },
    { problem: "A second draft is not created", fix: "That is on purpose: delete the week's row in Report Log to make a new draft." },
  ],
  reset: "Delete the practice drafts in Gmail, clear Report Log below the header and run removeWeeklyTrigger if you installed the trigger.",
});
install.permissions = install.permissions.concat(["Allow this application to run when you are not present (https://www.googleapis.com/auth/script.scriptapp), only for the Monday trigger in Triggers.gs."]);

export default {
  number: 37,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "A weekly sales report that writes itself: last week's rows are totalled, compared with the week before, broken down by region with a top rep, and turned into a Gmail draft with a plain-text and an HTML version. One draft per week, logged, and never sent automatically; an optional Monday trigger prepares it before you start work.",
  problem: "Every Monday someone copies numbers from the sales sheet into an email, recalculates totals, forgets the cancelled orders and sends a slightly different format each week.",
  audience: "Team leads, sales managers, office managers and anyone who sends a regular numbers email.",
  value: "The same correct report every week, ready in Drafts on Monday morning, so the only manual step is reading it and clicking Send.",
  preview: "With the sample data, today is Monday 16 March 2026, so the report covers 9 to 15 March: $4,450.50 from 6 orders, up 48.4% on the previous week's $3,000.00. One cancelled order is not counted, East leads with $2,200.00 and Ben is the top rep. Monday's new sale belongs to this week and waits for the next report. A second run finds the week in Report Log and creates nothing.",
  prerequisites: ["Project 19 (weekly report and trigger).", "Project 31 (Gmail drafts)."],
  services: ["GmailApp", "SpreadsheetApp", "Utilities", "ScriptApp (trigger, real Apps Script only)"],
  learningObjectives: [
    "Work out last week's Monday-to-Monday range in the spreadsheet's time zone.",
    "Summarise rows: count, total, cancelled, groups and a top performer.",
    "Compare with the previous week as a rounded percentage.",
    "Build a plain-text and an escaped HTML version of the same report.",
    "Create one draft per week with htmlBody and log it.",
    "Schedule the draft with a time-driven trigger that is installed once.",
  ],
  concepts: {
    js: [
      { name: "Half-open ranges", text: "start <= date < end: Monday 00:00 is the start of one week and not the end of the other." },
      { name: "Grouping with objects", text: "regions[name] collects totals and counts." },
      { name: "Number.prototype.toFixed()", text: "Two decimals for money, one for percentages." },
      { name: "Regular expressions", text: "\\B(?=(\\d{3})+(?!\\d)) adds thousands separators." },
      { name: "HTML escaping", text: "&, <, > and \" become entities so data cannot break the HTML." },
    ],
    services: [
      { name: "GmailApp.createDraft(to, subject, body, options)", text: "options.htmlBody is shown by mail apps that support HTML." },
      { name: "Utilities.formatDate()", text: "The weekday number u and the readable dates." },
      { name: "ScriptApp.newTrigger()", text: "Runs createWeeklyReportDraft every Monday (Triggers.gs)." },
      { name: "Sheet.appendRow()", text: "Report Log keeps one row per week." },
    ],
    classes: [
      { name: "Summary", text: "{ orders, total, cancelled, regions[], topRep }." },
      { name: "Report Log row", text: "Week, Draft ID, Created At, Total." },
    ],
    methods: [
      { name: "GmailApp.createDraft(recipient, subject, body, options)", returns: "GmailDraft", params: "String, String, String, Object", text: "A draft with optional htmlBody, cc, bcc and more.", context: "Any (needs Gmail authorization)", doc: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String,Object)" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "Formats a date; u is the weekday number, 1 = Monday.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
      { name: "ScriptApp.newTrigger(functionName)", returns: "TriggerBuilder", params: "String", text: "Starts building a trigger.", context: "Real Apps Script", doc: "https://developers.google.com/apps-script/reference/script/script-app#newTrigger(String)" },
      { name: "ClockTriggerBuilder.onWeekDay(day)", returns: "ClockTriggerBuilder", params: "ScriptApp.WeekDay", text: "Once a week on that day.", context: "Real Apps Script", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#onWeekDay(Weekday)" },
    ],
    mistakes: [
      "Using <= end, so Monday's new sales are counted in last week.",
      "Counting cancelled orders in the total.",
      "Putting sheet values into HTML without escaping them.",
      "Creating a new draft every time the trigger or a person runs the script.",
      "Sending the report automatically instead of leaving a draft.",
    ],
    limitations: [
      "Weeks run Monday to Sunday in the spreadsheet's time zone.",
      "Mail apps differ in how they show HTML; the plain-text version is always included.",
      "Triggers are not simulated here; Triggers.gs runs only in real Apps Script.",
      "Currency formatting is fixed in REPORT_CONFIG, not taken from the sheet's number format.",
    ],
  },
  requirements: [
    "Sales headers: Date, Region, Rep, Product, Amount, Status; rows with Status Cancelled are counted separately and not added.",
    "Report Settings: Recipients (comma separated), Subject with {{Week}}, Greeting, Skip Empty Weeks, Week Of (empty = last week, else a Monday).",
    "previewWeeklyReport(): write the subject and text to Report Preview; create no draft.",
    "createWeeklyReportDraft(): one draft per week with a plain-text and an HTML body; log the week, draft ID, time and total; skip weeks already in the log and, if set, empty weeks.",
    "Never send email. Triggers.gs installs the Monday trigger once.",
  ],
  entry: "previewWeeklyReport",
  functions: [
    { name: "previewWeeklyReport", label: "Preview last week's report (no draft)", file: "Code.gs" },
    { name: "createWeeklyReportDraft", label: "Create the report draft", file: "Code.gs" },
    { name: "onOpen", label: "Add the Weekly Report menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupWeeklyReport", label: "Create the sheets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Week range, summary, text and HTML, and the draft" },
    { name: "Triggers.gs", path: "solution/Triggers.gs", role: "Install or remove the Monday trigger (real Apps Script only)", runnable: false },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for weeks, sums, money and escaping" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the three sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the three scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Sales",
  outputSheet: "Report Preview",
  datasets: {
    sample: ds("Sample (two weeks of sales, one cancelled order, one sale this Monday)", BASE),
    larger: ds("Larger (a million-dollar order, a negative refund row, a cancelled status with spaces, a note row, HTML characters in names)", Object.assign({}, BASE, { "Sales": MORE })),
    invalid: ds("Invalid settings (Week Of is a Wednesday)", Object.assign({}, BASE, { "Report Settings": S.map(r => r[0] === "Week Of" ? ["Week Of", "2026-03-11"] : r) })),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Report Preview after previewWeeklyReport", dataset: "sample", run: "previewWeeklyReport", table: [["Line"]].concat(LINES), expect: [{ type: "sheetValues", sheet: "Report Preview", range: "A1:A16", values: LINES }] },
    { label: "Execution log of createWeeklyReportDraft", dataset: "sample", run: "createWeeklyReportDraft", text: DRAFT_LOG, expect: [{ type: "log", equals: DRAFT_LOG }] },
  ],
  config: {
    sheets: ["Sales (your data; Status Cancelled is left out of totals)", "Report Settings (Recipients, Subject, Greeting, Skip Empty Weeks, Week Of)", "Report Log (one row per week; delete a row to make that week's draft again)", "Report Preview (written by the preview)"],
    values: [{ key: "Recipients", value: "team@northwind.example, manager@northwind.example", note: "use your own address while practising" }, { key: "Subject", value: "Weekly sales — week of {{Week}}", note: "{{Week}} becomes the Monday, yyyy-MM-dd" }, { key: "Week Of", value: "(empty)", note: "a Monday to rebuild an older week" }, { key: "Trigger", value: "Mondays, 7–8 a.m.", note: "installWeeklyTrigger() in Triggers.gs" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. GmailApp, SpreadsheetApp, Utilities and ScriptApp are built-in Apps Script services.",
  },
  architecture: {
    stages: [
      { id: "week", label: "Last week", kind: "data", highlight: "h1", input: "Today, time zone", output: "Monday 9 March 00:00 to Monday 16 March 00:00", methods: ["Utilities.formatDate()"], text: "Half-open range.", errors: "Week Of must be a Monday" },
      { id: "sum", label: "Summary", kind: "process", highlight: "h2", input: "Sales rows", output: "Orders, total, regions, top rep", methods: ["Array.prototype.forEach()"], text: "Cancelled rows are counted apart.", errors: "Sales headers must be: …" },
      { id: "text", label: "Text and HTML", kind: "process", highlight: "h3", input: "Summary, previous week", output: "Two bodies", methods: ["escapeHtml()"], text: "Every value is escaped in HTML.", errors: "" },
      { id: "once", label: "Once per week", kind: "validate", highlight: "h4", input: "Report Log", output: "Skip or continue", methods: ["Array.prototype.find()"], text: "The log is the memory.", errors: "" },
      { id: "draft", label: "Draft", kind: "output", highlight: "h5", input: "Recipients, subject, bodies", output: "A Gmail draft and a log row", methods: ["GmailApp.createDraft()"], text: "Never sent.", errors: "\"x\" is not an email address." },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Last week, Monday to Monday", file: "Code.gs", start: "function weekRange(today, tz) {", end: "  return { start: new Date(p[0], p[1] - 1, monday - 7), end: new Date(p[0], p[1] - 1, monday) };",
      explain: "Today is formatted in the spreadsheet's time zone as year, month, day and weekday number (u: 1 = Monday … 7 = Sunday). Subtracting weekday − 1 gives this week's Monday; last week starts 7 days earlier. The Date constructor handles month boundaries.",
      why: "A report that always covers the last complete week can run any day, and a trigger on Monday morning gets the full previous week.",
      input: "Monday 16 March 2026, 09:00", output: "start 9 March 00:00, end 16 March 00:00",
      methods: ["Utilities.formatDate()", "Date constructor"], concepts: ["time zones", "week arithmetic"],
      risks: "Treating Sunday as day 0 moves Sunday's report a week ahead (exercise 4).",
      modify: "Use Week Of to rebuild an older week." },
    { id: "h2", title: "One pass over the rows", file: "Code.gs", start: "function summarize(rows, start, end) {", end: "  if (top) s.topRep = { name: top, total: reps[top] };",
      explain: "Rows outside start <= date < end are ignored. Cancelled rows are counted but not added. Every other row adds to the order count, the total, its region's total and count, and its rep's total. Regions are then sorted by total, and the rep with the highest total is the top rep.",
      why: "One loop builds every number the report needs, so the numbers always agree with each other.",
      input: "12 sales rows", output: "6 orders, $4,450.50, 1 cancelled; East, West, North; Ben $1,550.00",
      methods: ["Array.prototype.forEach()", "Array.prototype.sort()"], concepts: ["aggregation", "half-open ranges"],
      risks: "Using <= end adds Monday's new sale to last week (investigation 2).",
      modify: "Add totals by product." },
    { id: "h3", title: "Safe HTML", file: "Code.gs", start: "function reportHtml(s, prev, greeting, when) {", end: "  html += \"</table><p>Top rep: \" + h(s.topRep.name) + \" (\" + h(money(s.topRep.total)) + \").</p>\";",
      explain: "The HTML version shows the same facts with a bold total and a region table. Every value from the sheet or settings goes through escapeHtml(), so a region called South & Islands or a name with < and > is shown as text instead of breaking the table.",
      why: "Readers get a tidy table, and data can never change the email's layout or add links.",
      input: "Region \"South & Islands\"", output: "<td>South &amp; Islands</td>",
      methods: ["String.prototype.replace()"], concepts: ["escaping", "two formats"],
      risks: "Unescaped values can break the HTML or inject markup.",
      modify: "Colour the change green or red." },
    { id: "h4", title: "Once per week", file: "Code.gs", start: "  const earlier = log.getDataRange().getValues().slice(1).find(r => weekKey_(r[0], tz) === report.week);", end: "    return null;",
      explain: "Before creating anything the Report Log is searched for the week. If it is there, the run stops with a message that names the existing draft and how to make a new one.",
      why: "A trigger, a person and a retry can all run the same Monday; the team should still get one draft.",
      input: "A second run on 16 March", output: "A draft for the week of 2026-03-09 already exists (r-0101).",
      methods: ["Array.prototype.find()"], concepts: ["idempotency", "logs as memory"],
      risks: "Without the check, every run adds another draft.",
      modify: "Replace the old draft instead (delete it first, with care)." },
    { id: "h5", title: "A draft with two bodies", file: "Code.gs", start: "  const draft = GmailApp.createDraft(report.settings.recipients.join(\", \"), report.subject, report.text, { htmlBody: report.html });", end: "  log.appendRow([report.week, draft.getId(), new Date(), report.summary.total]);",
      explain: "createDraft() gets the recipients, the subject with the week filled in, the plain-text body and, in options, the HTML body. The draft's ID and the week's total are logged.",
      why: "Mail apps that show HTML get the table; others get clean text. Nothing leaves your mailbox until you click Send.",
      input: "Summary of 9–15 March", output: "Draft r-0101 to team@… and manager@…",
      methods: ["GmailApp.createDraft()", "GmailDraft.getId()", "Sheet.appendRow()"], concepts: ["draft-first", "audit log"],
      risks: "sendEmail() here would send numbers nobody checked.",
      modify: "Add a CC from the settings (exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the sales", action: "Open Sales, Report Settings and Report Log.", control: "Data tab", data: "12 rows from 2 to 16 March, one cancelled; the week of 2 March is already logged.", expected: "Which row belongs to this week, not last week?", explain: "Monday 16 March.", checkpoint: { label: "Sales and settings are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Sales", rows: 13 }, { type: "rowCount", sheet: "Report Log", rows: 2 }] } },
    { title: "Week and summary", action: "Write weekRange() and summarize(). Click Check Step (it runs previewWeeklyReport).", control: "Check Step", code: STAGE2, expected: PREVIEW_LOG, explain: "Half-open week, cancelled rows apart.", checkpoint: { label: "Last week is summarised", cases: [{ dataset: "sample", run: "previewWeeklyReport", expect: [{ type: "log", equals: PREVIEW_LOG }, { type: "gmailUnchanged" }] }] } },
    { title: "Text and HTML", action: "Write reportText() and reportHtml(). Click Check Step.", control: "Check Step", code: STAGE3, expected: "The 16 preview lines.", explain: "The same facts in two formats.", checkpoint: { label: "The report text is right", cases: [{ dataset: "sample", run: "previewWeeklyReport", expect: [{ type: "sheetValues", sheet: "Report Preview", range: "A1:A16", values: LINES }] }] } },
    { title: "The draft", action: "Write createWeeklyReportDraft(). Click Check Step.", control: "Check Step", code: "@solution", expected: "One draft with a region table, logged.", explain: "Ready to read, not sent.", checkpoint: { label: "The report draft is created", cases: [{ dataset: "sample", run: "createWeeklyReportDraft", expect: [{ type: "draft", to: TO, subject: SUBJECT, includes: [TOTAL_LINE, "<td>East</td>"] }, { type: "rowCount", sheet: "Report Log", rows: 3 }, { type: "log", equals: DRAFT_LOG }, { type: "noSend" }] }] } },
    { title: "Monday morning, twice", action: "Click Check Step: it runs the draft twice, as a trigger and a person might.", control: "Check Step", code: "@solution", expected: "Still one draft.", explain: "The log prevents a second draft.", checkpoint: { label: "One draft per week", cases: [{ dataset: "sample", runs: ["createWeeklyReportDraft", "createWeeklyReportDraft"], expect: [{ type: "draftCount", count: 1 }, { type: "log", includes: "already exists (r-0101)" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE_ROWS};
  return rows.map(r => {
    const inWeek = r[0] >= "2026-03-09" && r[0] < "2026-03-16";
    const counted = inWeek && r[4] !== "Cancelled";
    return { label: r[0] + " " + r[1] + " " + r[2], detail: "$" + r[3] + (inWeek ? (counted ? " → added" : " → cancelled, counted apart") : r[0] < "2026-03-09" ? " → previous week (for the comparison)" : " → this week, next report"), state: counted ? "Counted" : "Not counted" };
  });
}`,
  experiments: [
    { id: "e1", title: "A late big order", start: "sample", predict: { question: "A $1,000 sale is added for Saturday 14 March in a new region, South. What is the total?", choices: ["$5,450.50", "$4,450.50", "$5,449.50"], answer: "$5,450.50" }, change: "Append a row to Sales.", ops: [{ op: "appendRow", sheet: "Sales", row: ["2026-03-14", "South", "Eli", "Widget", 1000, "Paid"] }], run: "createWeeklyReportDraft", expected: "$5,450.50 from 7 orders; South appears in the table.", expect: [{ type: "draft", to: TO, includes: ["Total sales: $5,450.50 from 7 orders", "<td>South</td>"] }], explain: "Any row inside the week counts, in any order in the sheet." },
    { id: "e2", title: "A cancellation", start: "sample", predict: { question: "Ben's $650 service order on 13 March is cancelled. Who is the top rep now?", choices: ["Ana", "Ben", "Cara"], answer: "Ana" }, change: "Set Sales!F11 to Cancelled.", ops: [{ op: "setCell", sheet: "Sales", a1: "F11", value: "Cancelled" }], run: "createWeeklyReportDraft", expected: "Ana ($1,500.00) leads Ben ($900.00); total $3,800.50, +26.7%.", expect: [{ type: "draft", to: TO, includes: ["Top rep: Ana ($1,500.00).", "+26.7% vs the previous week", "Cancelled orders not counted: 2."] }], explain: "Cancelled rows leave every total, including the rep's." },
    { id: "e3", title: "Already drafted", start: "sample", predict: { question: "Report Log already has the week 2026-03-09. How many drafts does a run create?", choices: ["0", "1", "2"], answer: "0" }, change: "Append 2026-03-09 to Report Log.", ops: [{ op: "appendRow", sheet: "Report Log", row: ["2026-03-09", "r-0099", "2026-03-16", 4450.5] }], run: "createWeeklyReportDraft", expected: "No draft; the message names r-0099.", expect: [{ type: "draftCount", count: 0 }, { type: "log", includes: "already exists (r-0099)" }], explain: "The log is how the script remembers." },
    { id: "e4", title: "An older, empty week", start: "sample", predict: { question: "Set Week Of to Monday 23 February, a week with no sales. What happens?", choices: ["No draft: no sales that week", "A draft showing $0.00", "An error"], answer: "No draft: no sales that week" }, change: "Set Report Settings!B6 to 2026-02-23.", ops: [set("B6", "2026-02-23")], run: "createWeeklyReportDraft", expected: "No sales in the week of 2026-02-23: no draft was created.", expect: [{ type: "draftCount", count: 0 }, { type: "log", equals: "No sales in the week of 2026-02-23: no draft was created." }], explain: "Skip Empty Weeks keeps empty reports out of everyone's inbox." },
    { id: "e5", title: "One reader", start: "sample", predict: { question: "Recipients becomes only sales-lead@northwind.example. Who is the draft to?", choices: ["sales-lead@northwind.example", "team@northwind.example", "Both"], answer: "sales-lead@northwind.example" }, change: "Set Report Settings!B2.", ops: [set("B2", "sales-lead@northwind.example")], run: "createWeeklyReportDraft", expected: "The draft goes to one address.", expect: [{ type: "draft", to: "sales-lead@northwind.example", subject: SUBJECT }], explain: "Recipients are data, not code." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the report", objective: "Follow the sample data into the draft.", instructions: "Use the trace, the preview and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Preview last week's report.", "Which week does 16 March belong to?", "Look at the createDraft call."], verify: { answers: [{ q: "What is the total for the week of 9 March?", accept: ["$4,450.50", "4450.50", "4,450.50", "4450.5", "$4450.50"] }, { q: "Why is the sale on Monday 16 March not counted?", accept: ["it is this week", "it belongs to this week", "the current week", "this week has not finished", "end is exclusive", "it is in the next report", "it is not last week"] }, { q: "Which createDraft option carries the HTML version?", accept: ["htmlBody", "options.htmlBody"] }] }, solution: { text: "$4,450.50; it belongs to this week, which is not finished (the range ends at Monday 00:00, exclusive); htmlBody." }, explanation: "Week ranges and two bodies are the core of the report." },
    { id: "x2", kind: "modify", title: "Euros", objective: "Change the currency in one place.", instructions: "Show amounts in euros (€) by changing REPORT_CONFIG only.", starter: { dataset: "sample", code: "solution" }, expected: "Total sales: €4,450.50 …", hints: ["Look at the top of Code.gs.", "money() uses REPORT_CONFIG.currency.", "Keep the decimal point and commas."], verify: { cases: [{ dataset: "sample", run: "createWeeklyReportDraft", expect: [{ type: "draft", to: TO, includes: ["Total sales: €4,450.50 from 6 orders", "- East: €2,200.00 (2 orders)"] }] }] }, solution: { patches: [{ file: "Code.gs", find: "  currency: \"$\"", replace: "  currency: \"€\"" }] }, explanation: "One configuration value changes every amount in both bodies." },
    { id: "x3", kind: "build", title: "Average order value", objective: "Reuse the report builder for a new output.", instructions: "Add weeklyNumbers(). It builds the report with buildReport_() and logs: Week of 2026-03-09: 6 orders, $4,450.50, average $741.75. An empty week has an average of $0.00.", starter: { dataset: "sample", code: "solution" }, expected: "Week of 2026-03-09: 6 orders, $4,450.50, average $741.75", hints: ["buildReport_(SpreadsheetApp.getActiveSpreadsheet()).", "average = total / orders, but only when orders > 0.", "Format with money()."], verify: { cases: [{ dataset: "sample", run: "weeklyNumbers", expect: [{ type: "log", equals: "Week of 2026-03-09: 6 orders, $4,450.50, average $741.75" }, { type: "draftCount", count: 0 }] }, { dataset: "sample", ops: [set("B6", "2026-02-23")], run: "weeklyNumbers", expect: [{ type: "log", equals: "Week of 2026-02-23: 0 orders, $0.00, average $0.00" }] }] }, solution: { patches: [{ file: "Code.gs", append: NUMBERS_FN }] }, explanation: "A function that builds data separately from the one that sends it out is easy to reuse." },
    { id: "x4", kind: "test", title: "Test a Sunday", objective: "Protect weekRange() with a test.", instructions: "Add a test: on Sunday 15 March 2026 the last complete week is 2 to 9 March. Verify runs your tests on the real code and on a version that treats Sunday as day 0.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["Copy the first test.", "new Date(2026, 2, 15, 18, 0).", "Expect [\"2026-03-02\", \"2026-03-09\"]."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  const monday = p[2] - (p[3] - 1);", replace: "  const monday = p[2] - ((p[3] % 7) - 1);" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the Sunday bug" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"cancelled rows and other weeks are not counted\"", replace: "    test_(\"on a Sunday last week is still the week before\", () => {\n      const w = weekRange(new Date(2026, 2, 15, 18, 0), tz);\n      assertEqual_([ymd(w.start), ymd(w.end)], [\"2026-03-02\", \"2026-03-09\"]);\n    }),\n    test_(\"cancelled rows and other weeks are not counted\"" }] }, explanation: "JavaScript's getDay() says Sunday is 0; Utilities' u says 7. Mixing them is a classic bug." },
    { id: "x5", kind: "extend", title: "Copy the finance team", objective: "Add an option to the draft.", instructions: "Add an optional CC setting. When Report Settings has a CC row with an address, the draft is created with that cc; without it, nothing changes.", starter: { dataset: "sample", code: "solution" }, expected: "With CC = finance@northwind.example the draft has that cc.", hints: ["Read map[\"CC\"] in readSettings().", "Build the options object with htmlBody and, when set, cc.", "Object.assign({ htmlBody: … }, cc ? { cc } : {})."], verify: { cases: [{ dataset: "sample", ops: [{ op: "appendRow", sheet: "Report Settings", row: ["CC", "finance@northwind.example"] }], run: "createWeeklyReportDraft", expect: [{ type: "draft", to: TO, cc: "finance@northwind.example" }, { type: "noSend" }] }] }, solution: { patches: [{ file: "Code.gs", find: "    skipEmpty: String(map[\"Skip Empty Weeks\"] || \"Yes\").trim().toLowerCase() === \"yes\",", replace: "    skipEmpty: String(map[\"Skip Empty Weeks\"] || \"Yes\").trim().toLowerCase() === \"yes\",\n    cc: String(map[\"CC\"] || \"\").trim()," }, { file: "Code.gs", find: "report.text, { htmlBody: report.html });", replace: "report.text, Object.assign({ htmlBody: report.html }, report.settings.cc ? { cc: report.settings.cc } : {}));" }] }, explanation: "createDraft options take cc, bcc, replyTo and more." },
  ],
  investigations: [
    { id: "d1", title: "The report will not build", scenario: "Someone wanted last Wednesday's numbers and typed 2026-03-11 into Week Of. Now nothing works.", start: "invalid", expected: DRAFT_LOG, actual: "Error: Report Settings: Week Of must be a Monday (2026-03-11 is a Wednesday). Leave it empty for last week.", symptoms: ["No draft", "The error names Week Of", "The data is fine"], objective: "Find the setting that is not accepted.", hints: ["Read the error.", "Look at Report Settings!B6.", "What does an empty Week Of mean?"], cause: { question: "What is the cause?", options: ["Week Of is a Wednesday; it must be a Monday or empty", "The recipients are wrong", "The log is full", "There are no sales"], answer: 0 }, fix: { ops: [set("B6", "")] }, verify: { cases: [{ useCurrentState: true, run: "createWeeklyReportDraft", expect: [{ type: "log", equals: DRAFT_LOG }] }] }, explanation: "A report for half a week would be misleading; the script refuses it.", prevention: "Use data validation: a date that is a Monday, or empty." },
    { id: "d2", title: "Monday sneaks in", scenario: "After a change to summarize(), last week's total includes this Monday's $999 sale.", start: "sample", patches: [{ file: "Code.gs", find: "    if (!(r[0] >= start && r[0] < end)) return;", replace: "    if (!(r[0] >= start && r[0] <= end)) return;" }], expected: TOTAL_LINE, actual: "Ran without an error, but the draft says Total sales: $5,449.50 from 7 orders (+21.1% vs the previous week).", symptoms: ["One order too many", "Totals change during Monday", "The previous week is wrong too"], objective: "Find which rows are counted twice across weeks.", hints: ["When does last week end?", "Is Monday 00:00 in last week or this week?", "Compare < and <=."], cause: { question: "What is the cause?", options: ["The range uses <= end, so rows at Monday 00:00 count in the week that has just ended", "The time zone is wrong", "The cancelled check", "Ben's sale is a duplicate"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "createWeeklyReportDraft", expect: [{ type: "draft", to: TO, includes: TOTAL_LINE }] }] }, explanation: "Half-open ranges (start <= x < end) put every moment in exactly one week.", prevention: "Keep a row exactly on a Monday in the test data, as the sample does." },
    { id: "d3", title: "Cancelled orders count", scenario: "After a refactor, the total is $300 too high and the cancelled line has disappeared.", start: "sample", patches: [{ file: "Code.gs", find: "    if (String(r[5]).trim().toLowerCase() === \"cancelled\") { s.cancelled++; return; }", replace: "    // status check removed during refactor" }], expected: TOTAL_LINE, actual: "Ran without an error, but the draft says Total sales: $4,750.50 from 7 orders (+58.4% vs the previous week) and has no cancelled line.", symptoms: ["Total too high", "No cancelled line", "Order count one too high"], objective: "Find why cancelled rows are added.", hints: ["Which row is cancelled?", "Where is Status read?", "Look for cancelled in summarize()."], cause: { question: "What is the cause?", options: ["summarize() no longer checks the Status column, so cancelled orders are added", "The week is wrong", "The cancelled row is in another week", "money() rounds up"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "createWeeklyReportDraft", expect: [{ type: "draft", to: TO, includes: [TOTAL_LINE, "Cancelled orders not counted: 1."] }] }] }, explanation: "Business rules such as \"cancelled does not count\" deserve their own line and their own test.", prevention: "Test summarize() with a cancelled row, as Tests.gs does." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the script create a draft instead of sending the report?", options: ["A person checks the numbers before anyone else sees them", "Gmail cannot send HTML", "Drafts are faster", "Triggers cannot send"], answer: 0, explain: "Draft-first.", misconception: "Automation should prepare, people decide.", codeRef: "h5", concept: "Draft-first" },
    { id: "q2", category: "concept", type: "mc", q: "Why is the week written as start <= date < end?", options: ["Every moment belongs to exactly one week, including Monday 00:00", "It is shorter", "Dates cannot be equal", "Sheets require it"], answer: 0, explain: "Half-open ranges.", misconception: "<= end counts Monday twice.", codeRef: "h2", concept: "Half-open ranges" },
    { id: "q3", category: "method", type: "mc", q: "How do you give createDraft() an HTML version?", options: ["Pass { htmlBody: html } as the fourth argument", "Use createHtmlDraft()", "Put HTML in the subject", "Call draft.setHtml()"], answer: 0, explain: "options.htmlBody.", misconception: "The plain body is still needed.", codeRef: "h5", concept: "Draft options" },
    { id: "q4", category: "method", type: "mc", q: "What does Utilities.formatDate(date, tz, \"u\") return for a Sunday?", options: ["\"7\"", "\"0\"", "\"Sun\"", "\"1\""], answer: 0, explain: "u is 1 = Monday … 7 = Sunday.", misconception: "getDay() returns 0 for Sunday.", codeRef: "h1", concept: "Weekday numbers" },
    { id: "q5", category: "prediction", type: "predict", q: "What does money(1234.5) return?", answer: "$1,234.50", accept: ["$1,234.50"], explain: "Thousands separator, two decimals.", misconception: "Not $1234.5.", codeRef: "h3", concept: "Formatting" },
    { id: "q6", category: "prediction", type: "predict", q: "This week $2,000, last week $1,600. What does changeText() return?", answer: "+25.0% vs the previous week", accept: ["+25.0% vs the previous week", "+25.0%"], explain: "(2000 − 1600) / 1600 = 25%.", misconception: "Not 20% (that divides by this week).", codeRef: "h3", concept: "Percent change" },
    { id: "q7", category: "debugging", type: "error", q: "The total includes this Monday's sale. Where do you look?", options: ["The date comparison in summarize(): it should be < end", "money()", "The recipients", "escapeHtml()"], answer: 0, explain: "Investigation 2.", misconception: "The time zone is not the cause here.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are previewWeeklyReport() and createWeeklyReportDraft() built on the same buildReport_()?", options: ["The preview shows exactly what the draft will contain", "Gmail requires it", "It is faster", "Triggers need two functions"], answer: 0, explain: "One builder, two outputs.", misconception: "Copying code would let them drift apart.", codeRef: "h4", concept: "Reuse" },
    { id: "q9", category: "modification", type: "complete", q: "Complete escapeHtml so < is replaced: .replace(/</g, \"____\")", answer: "&lt;", accept: ["&lt;"], explain: "The entity for <.", misconception: "&gt; is for >.", codeRef: "h3", concept: "Escaping" },
    { id: "q10", category: "transfer", type: "short", q: "What other regular email could be built the same way?", answer: "Weekly support ticket summary, monthly expenses, daily stock levels, project status, attendance, website statistics.", rubric: ["Names the data", "Names the period", "Names who reads it"], explain: "Range, summary, two bodies, draft, log.", misconception: "It is not only for sales.", codeRef: "h5", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "weekly email report", focus: "how the week range is chosen, what is counted, and how the draft is made once per week",
    planVars: { WORK: "support tickets closed per agent" },
    planTask: "I want a Google Apps Script that summarises last week's {{WORK}} from a sheet and creates a Gmail draft with a plain-text and an HTML version, once per week, never sending it.",
    modifyVars: { FEATURES: "Totals by product; a four-week trend line; a CC setting" },
    modifyTask: "Add these features: {{FEATURES}}. Keep one draft per week and keep escaping all HTML values.",
    modifyTitle: "Grow the weekly report", modifyWhen: "When managers ask for more detail.",
    symptom: "Last week's total changes during Monday",
    constraints: "Half-open week in the sheet's time zone; cancelled rows apart; HTML escaped; one draft per week logged; never send",
  }),
  tests: [
    { id: "t1", name: "The preview has the right text", kind: "local", dataset: "sample", run: "previewWeeklyReport", expect: [{ type: "sheetValues", sheet: "Report Preview", range: "A1:A16", values: LINES }, { type: "log", equals: PREVIEW_LOG }, { type: "draftCount", count: 0 }], explain: "Read-only preview." },
    { id: "t2", name: "The draft has both bodies and is logged", kind: "local", dataset: "sample", run: "createWeeklyReportDraft", expect: [{ type: "draft", to: TO, subject: SUBJECT, includes: [TOTAL_LINE, "<table", "<td>North</td><td align=\"right\">$700.50</td>"] }, { type: "rowCount", sheet: "Report Log", rows: 3 }, { type: "noSend" }], explain: "Draft-first, logged." },
    { id: "t3", name: "One draft per week", kind: "local", dataset: "sample", runs: ["createWeeklyReportDraft", "createWeeklyReportDraft"], expect: [{ type: "draftCount", count: 1 }, { type: "rowCount", sheet: "Report Log", rows: 3 }], explain: "Idempotent." },
    { id: "t4", name: "A bad recipient stops the run", kind: "local", dataset: "sample", ops: [set("B2", "team@northwind.example; manager")], run: "createWeeklyReportDraft", expect: [{ type: "throws", message: "is not an email address" }, { type: "draftCount", count: 0 }], explain: "Fail before creating anything." },
    { id: "t5", name: "Week Of must be a Monday", kind: "local", dataset: "invalid", run: "createWeeklyReportDraft", expect: [{ type: "throws", message: "Week Of must be a Monday (2026-03-11 is a Wednesday)" }], explain: "Fail fast." },
    { id: "t6", name: "Larger data: big numbers, refunds, messy status, notes, HTML characters", kind: "local", dataset: "larger", run: "createWeeklyReportDraft", expect: [{ type: "draft", to: TO, includes: ["Total sales: $1,238,818.39 from 8 orders", "Cancelled orders not counted: 2.", "South &amp; Islands", "Eli &lt;Lead&gt;"], notIncludes: ["<td>South & Islands</td>", "NaN", "undefined"] }], explain: "Real sheets are messy." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupWeeklyReport", "setupWeeklyReport", "onOpen"], expect: [{ type: "menu", name: "Weekly Report", items: MENU }, { type: "rowCount", sheet: "Report Settings", rows: 6 }, { type: "cell", sheet: "Report Settings", a1: "B2", value: "learner@example.com" }], explain: "Idempotent setup." },
    { id: "t9", name: "Real Gmail: the draft and the Monday trigger", kind: "manual", manual: "Install the script with your own address in Recipients, add two weeks of rows, run createWeeklyReportDraft and open Gmail Drafts to check the table. Then run installWeeklyTrigger, check Triggers in the Apps Script editor, and run removeWeeklyTrigger when you have finished practising.", explain: "HTML display and triggers are checked in real Gmail and Apps Script." },
  ],
  extension: {
    title: "A four-week trend",
    brief: "Add a small section with the totals of the last four weeks, oldest first, as text and as a simple HTML bar made of coloured cells, so readers see the direction at a glance.",
    requirements: ["Four totals from summarize() with four ranges.", "Bars scale to the largest week.", "Weeks with no sales show 0.", "Still one draft per week."],
    acceptance: ["The trend for the sample shows 0, 0, 3,000.00, 4,450.50.", "The HTML stays escaped.", "All existing tests pass."],
    hints: ["Reuse weekStarting() with start − 7 × n days.", "Width = Math.round(total / max × 200) pixels.", "Add the lines in reportText() and reportHtml()."],
  },
  reflection: ["Which weekly email do you write by hand today?", "Which numbers would your readers look at first?", "What should happen in a week with no data?", "Who should check the draft before it goes out?", "What would make you trust an automatic report?"],
  reliability: {
    runTwice: "The week is looked up in Report Log first; a second run creates nothing and says which draft exists.",
    missingData: "Missing sheets, wrong headers, empty or wrong Recipients and a Week Of that is not a Monday stop the run with a message; rows without a real date are ignored; an empty week is skipped when Skip Empty Weeks is Yes.",
    serviceFails: "If Gmail fails, no log row is written, so the next run tries again.",
    permissions: "The current spreadsheet, Gmail (https://mail.google.com/) to create drafts, and, for the trigger, https://www.googleapis.com/auth/script.scriptapp.",
    resources: "Writes Report Preview and Report Log and creates one draft per week. Never sends or deletes.",
    recovery: "Delete a wrong draft in Gmail and the week's row in Report Log, fix the data and run again.",
  },
  install,
  recording: {
    hook: "In this lesson we'll build a weekly email report with Google Apps Script: last week's numbers are summarised, compared and turned into a Gmail draft with a table, ready every Monday morning and never sent without you.",
    objectives: ["Work out last week in the right time zone", "Summarise and compare", "Build plain-text and escaped HTML", "Create one draft per week"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Monday copy-and-paste.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The sales", show: "Sales sheet.", click: "Run tab → Sales", type: "", highlight: "", explain: "Two weeks and a Monday.", expected: "12 rows.", action: { tab: "run", sheet: "Sales" } },
      { title: "Last week", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Monday to Monday.", expected: "weekRange highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Predict", show: "The trace.", click: "Step Through Example", type: "", highlight: "h2", explain: "Ask: which rows count?", expected: "One step per row.", action: { tab: "code", highlight: "h2", trace: true } },
      { title: "Preview", show: "Run tab.", click: "Function menu → Preview → Run", type: "", highlight: "h2", explain: "$4,450.50, +48.4%.", expected: "Report Preview.", action: { tab: "run", run: "previewWeeklyReport", sheet: "Report Preview" } },
      { title: "Safe HTML", show: "Card 3.", click: "Card 3", type: "", highlight: "h3", explain: "Escape every value.", expected: "reportHtml highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "The draft", show: "Run tab.", click: "Function menu → Create the report draft → Run", type: "", highlight: "h5", explain: "One draft, logged.", expected: "The Gmail tab.", action: { tab: "run", run: "createWeeklyReportDraft", sheet: "@gmail" } },
      { title: "A cancellation", show: "Experiment 2.", click: "Experiments → A cancellation", type: "", highlight: "h2", explain: "Top rep changes.", expected: "Ana leads.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Monday sneaks in", type: "", highlight: "h2", explain: "< versus <=.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the weekly report", type: "", highlight: "", explain: "Products and trends.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a weekly report draft. Next, we'll preview and apply Gmail labels with a classification assistant.",
    optional: "Show the larger dataset: a million-dollar order, a refund and HTML characters in names.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Triggers.gs, Setup.gs and Tests.gs.", "Run setupWeeklyReport and complete the authorization.", "Add two weeks of sales rows.", "Run createWeeklyReportDraft and open the draft in Gmail.", "Run installWeeklyTrigger and show it under Triggers.", "Run removeWeeklyTrigger and delete the practice draft."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Weekly Email Report Draft from Google Sheets",
    alt: "Automate Your Monday Report Email with Apps Script (Draft, Never Sent)",
    thumbnail: "A Gmail draft with a small region table and +48.4% in green, text \"Monday report, ready\".",
    chapters: ["The Monday email", "Last week in the right time zone", "One pass summary", "Comparing weeks", "Text and safe HTML", "One draft per week", "The Monday trigger", "Debug the week boundary", "Extend with AI"],
  },
  officialReferences: [
    { label: "GmailApp.createDraft() with options", url: "https://developers.google.com/apps-script/reference/gmail/gmail-app#createDraft(String,String,String,Object)" },
    { label: "Utilities.formatDate()", url: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    { label: "Installable triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable" },
  ],
  glossary: [
    ["Half-open range", "A range that includes its start and excludes its end."],
    ["Summary", "Totals and counts calculated from many rows."],
    ["HTML body", "The formatted version of an email."],
    ["Escaping", "Turning special characters into safe text."],
    ["Trigger", "A rule that runs a function on a schedule or event."],
    ["Report Log", "The sheet that records which weeks have a draft."],
  ],
};
