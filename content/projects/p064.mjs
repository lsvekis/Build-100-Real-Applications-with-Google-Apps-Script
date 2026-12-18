// Project 64 — Currency Exchange Data Tracker. Authored lesson content.
// Source code lives in collections/07-external-apis/project-064-currency-exchange-data-tracker/.
import fs from "node:fs";
import { apiInstall, prompts, stubFunctions } from "../kit/common.mjs";
import { FX, FX_RATES, fxLatest, fxSeries } from "../kit/apis.mjs";

const SRC = fs.readFileSync(new URL("../../collections/07-external-apis/project-064-currency-exchange-data-tracker/solution/Code.gs", import.meta.url), "utf8");
const SPEC = JSON.parse(fs.readFileSync(new URL("../stubs/s64.json", import.meta.url), "utf8"));
const S = SPEC.stubs;
const STAGE2 = stubFunctions(SRC, { appendNew_: S.appendNew_, changePercent: S.changePercent, installDailyTrigger: S.installDailyTrigger });
const STAGE3 = stubFunctions(SRC, { changePercent: S.changePercent, installDailyTrigger: S.installDailyTrigger });

const SETTINGS = (symbols) => [["Setting", "Value"], ["Base", "CAD"], ["Symbols", symbols], ["Backfill Start", "'2026-03-09"], ["Backfill End", "'2026-03-13"]];
const HTTP = [{ url: FX + "/latest", query: { base: "CAD", symbols: "USD,EUR,GBP,CHF" }, body: { amount: 1, base: "CAD", date: "2026-03-13", rates: Object.assign({ CHF: 0.6134 }, FX_RATES["2026-03-13"]) }, note: "Frankfurter /latest with CHF (sample rates)" }, fxLatest("2026-03-13"), fxSeries("2026-03-09", "2026-03-13"), { url: FX + "/latest", query: { base: "XYZ" }, status: 404, body: { message: "not found" }, note: "unknown currency (sample error)" }];
const SYMS = ["USD", "EUR", "GBP"];
const histRows = (dates) => [["Date", "Base", "Currency", "Rate"]].concat([].concat(...dates.map(d => SYMS.map(c => ["'" + d, "CAD", c, FX_RATES[d][c]]))));
const ds = (label, sheets, http) => ({ label, sheets, http });
const HISTORY_1 = histRows(["2026-03-13"]);
const LOG_R = "Recorded 3 new rate(s) for 2026-03-13 (0 already recorded).";
const LOG_B = "Backfilled 15 new rate(s) for 5 day(s) from 2026-03-09 to 2026-03-13 (0 already recorded).";
const SUMMARY = [["Currency", "Latest date", "Latest", "Previous", "Change %", "Low", "High", "Days"],
  ["USD", "'2026-03-13", 0.6991, 0.6964, 0.39, 0.6964, 0.7002, 5],
  ["EUR", "'2026-03-13", 0.6428, 0.641, 0.28, 0.641, 0.6433, 5],
  ["GBP", "'2026-03-13", 0.5402, 0.5387, 0.28, 0.5387, 0.5405, 5]];
const HIST_CHECK = { type: "sheetValues", sheet: "Rate History", values: HISTORY_1 };
const SUM_CHECK = { type: "sheetValues", sheet: "Rate Summary", values: SUMMARY };
const setS = (a1, value) => ({ op: "setCell", sheet: "FX Settings", a1, value });
const Sm = (a1, value) => ({ type: "cell", sheet: "Rate Summary", a1, value });
const MENU = ["Record latest rates→recordRates", "Backfill history→backfillRates", "Build summary→buildSummary", "Install daily trigger→installDailyTrigger", "Remove daily trigger→removeDailyTrigger"];
const ALERT_FN = `/** Logs every currency whose last change is at least limit percent (up or down). */
function bigMoves(limit) {
  limit = limit === undefined ? 0.3 : limit;
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(FX.summarySheet).getDataRange().getValues().slice(1);
  const moves = rows.filter(r => r[4] !== "" && Math.abs(r[4]) >= limit).map(r => r[0] + " " + (r[4] > 0 ? "+" : "") + r[4] + "%");
  const text = moves.length ? "Big moves: " + moves.join(", ") : "No big moves.";
  console.log(text);
  return moves.length;
}`;
const TRACE = JSON.stringify([
  ["FX Settings", "Base CAD; Symbols USD, EUR, GBP", "checked: three-letter codes"],
  ["UrlFetchApp.fetch", "GET /v1/latest?base=CAD&symbols=USD,EUR,GBP", "200, date 2026-03-13 (Friday; Monday's rates are not out yet)"],
  ["ratesToRows", "rates { EUR, GBP, USD }", "3 rows in the order of Symbols"],
  ["appendNew_", "keys such as 2026-03-13|CAD|USD", "3 new, 0 already recorded"],
  ["Run again", "same date", "0 new, 3 already recorded"],
  ["installDailyTrigger", "no trigger yet", "every 1 day at about 12:00"],
]);

export default {
  number: 64,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 9,
  completeVideoMinutes: 23,
  description: "A tracker that records daily reference exchange rates from the Frankfurter API into a Rate History sheet, without ever adding the same rate twice. It can backfill a week of history with one time-series request, build a summary with the latest rate, the change since the previous day and the low and high, and install one daily trigger so the history grows by itself. Frankfurter publishes central-bank reference rates and needs no key.",
  problem: "A small business invoices in several currencies and looks up rates on a website when it needs them. There is no record of past rates, and nobody can say how much a rate moved this week.",
  audience: "Small businesses, finance and operations staff, and teachers who want real economic data in a sheet.",
  value: "A clean, duplicate-free history that builds itself every day, with a summary anyone can read.",
  preview: "With the sample data, Record latest rates asks for CAD against USD, EUR and GBP and adds three rows dated 2026-03-13 (the lesson's clock is Monday morning, before Monday's rates are published, so Friday's are the latest). Running it again adds nothing. Backfill history fetches 9–13 March in one request; Build summary shows USD up 0.39%.",
  prerequisites: ["Project 61 (UrlFetchApp and checking responses).", "Project 46 or 49 (triggers), helpful but not required."],
  services: ["UrlFetchApp", "SpreadsheetApp", "ScriptApp (triggers)", "Ui (menu)"],
  learningObjectives: [
    "Request the latest and a date range from a documented rates API.",
    "Prevent duplicates with a key built from date, base and currency.",
    "Understand why the latest date can be earlier than today (publication times and weekends).",
    "Summarize a time series: latest, previous, change, low and high.",
    "Install exactly one time-based trigger and remove it again.",
    "Explain the difference between reference rates and prices you can trade at.",
  ],
  concepts: {
    js: [
      { name: "Composite key", text: "date|base|currency identifies one recorded rate." },
      { name: "Lookup object", text: "seen[key] = true makes the duplicate check fast." },
      { name: "Object.keys().sort()", text: "Dates in yyyy-MM-dd form sort correctly as text." },
      { name: "Math.min.apply / Math.max.apply", text: "The low and high of a list." },
      { name: "Math.round(x * 100) / 100", text: "Two decimals for a percentage." },
    ],
    services: [
      { name: "UrlFetchApp.fetch(url, params)", text: "One request for the latest rates, one for a range." },
      { name: "ScriptApp.newTrigger()", text: "timeBased().everyDays(1).atHour(12).create() runs recordRates daily." },
      { name: "ScriptApp.getProjectTriggers()", text: "Lists the script's triggers so you never add a second one." },
    ],
    classes: [
      { name: "Rate row", text: "Date | Base | Currency | Rate, such as 2026-03-13 | CAD | USD | 0.6991." },
      { name: "Frankfurter response", text: "{ amount, base, date, rates: { USD: … } } or, for a range, rates keyed by date." },
    ],
    methods: [
      { name: "UrlFetchApp.fetch(url, params)", returns: "HTTPResponse", params: "String, Object", text: "Makes the request.", context: "Any (needs the external request permission)", doc: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app#fetch(String,Object)" },
      { name: "ScriptApp.newTrigger(functionName)", returns: "TriggerBuilder", params: "String", text: "Starts a trigger for a function.", context: "Any", doc: "https://developers.google.com/apps-script/reference/script/script-app#newTrigger(String)" },
      { name: "ClockTriggerBuilder.everyDays(n)", returns: "ClockTriggerBuilder", params: "Integer", text: "Runs every n days.", context: "Any", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#everyDays(Integer)" },
      { name: "ClockTriggerBuilder.atHour(hour)", returns: "ClockTriggerBuilder", params: "Integer", text: "Runs at about this hour in the script's time zone.", context: "Any", doc: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder#atHour(Integer)" },
      { name: "ScriptApp.getProjectTriggers()", returns: "Trigger[]", params: "", text: "This script's triggers for the current user.", context: "Any", doc: "https://developers.google.com/apps-script/reference/script/script-app#getProjectTriggers()" },
    ],
    mistakes: [
      "Appending every run's rates without checking, so weekend runs repeat Friday's rates.",
      "Assuming the latest date is today.",
      "Installing a new trigger every time the menu is used.",
      "Treating reference rates as the rate a bank will give you.",
      "Using floating-point rates as exact money amounts.",
    ],
    limitations: [
      "Reference rates are published once per working day (around 16:00 Central European Time for the ECB).",
      "Frankfurter's v1 address still works; the provider documents a newer version too, so check the documentation before relying on it long term.",
      "The lesson's simulator records triggers but never runs them.",
      "In the lesson the API answers from prepared responses; real rates differ.",
    ],
  },
  requirements: [
    "FX Settings: Base, Symbols (three-letter codes, not the base), optional Backfill Start and End (at most 31 days apart).",
    "recordRates(): latest rates, added to Rate History only when not recorded yet.",
    "backfillRates(): one time-series request; duplicates skipped.",
    "buildSummary(): latest, previous, change %, low, high and days per currency.",
    "installDailyTrigger() adds one daily trigger for recordRates; removeDailyTrigger() removes it.",
  ],
  entry: "recordRates",
  functions: [
    { name: "recordRates", label: "Record latest rates", file: "Code.gs" },
    { name: "backfillRates", label: "Backfill history", file: "Code.gs" },
    { name: "buildSummary", label: "Build summary", file: "Code.gs" },
    { name: "installDailyTrigger", label: "Install daily trigger", file: "Code.gs" },
    { name: "removeDailyTrigger", label: "Remove daily trigger", file: "Code.gs" },
    { name: "onOpen", label: "Add the Exchange Rates menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupFx", label: "Create FX Settings", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Settings, requests, history without duplicates, summary and trigger" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no requests)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates FX Settings" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes (including triggers) and urlFetchWhitelist", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "FX Settings",
  outputSheet: "Rate History",
  datasets: {
    sample: ds("Sample (CAD against USD, EUR, GBP; empty history)", { "FX Settings": SETTINGS("USD, EUR, GBP") }, HTTP),
    larger: ds("Larger (four days of history already recorded)", { "FX Settings": SETTINGS("USD, EUR, GBP"), "Rate History": histRows(["2026-03-09", "2026-03-10", "2026-03-11", "2026-03-12"]) }, HTTP),
    invalid: ds("Invalid (EURO is not a currency code)", { "FX Settings": SETTINGS("USD, EURO") }, HTTP),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Rate History after recordRates", dataset: "sample", run: "recordRates", table: HISTORY_1, expect: [HIST_CHECK] },
    { label: "Execution log of backfillRates", dataset: "sample", run: "backfillRates", text: LOG_B, expect: [{ type: "log", equals: LOG_B }] },
  ],
  config: {
    sheets: ["FX Settings (Setting | Value)", "Rate History (Date | Base | Currency | Rate)", "Rate Summary (rebuilt)"],
    values: [{ key: "triggerHour", value: "12", note: "FX: the daily run, after the morning publication in Europe" }, { key: "maxBackfillDays", value: "31", note: "FX: the longest range per request" }, { key: "timezone", value: "America/Toronto", note: "FX: for dates stored as date cells" }],
    scriptProperties: [],
    folderIds: [],
    api: "Frankfurter (https://frankfurter.dev): free, open-source, no key; reference rates from central banks.",
  },
  architecture: {
    stages: [
      { id: "settings", label: "Read the settings", kind: "data", highlight: "h1", input: "FX Settings", output: "{ base, symbols, start, end }", methods: ["Range.getValues()"], text: "Codes checked before any request.", errors: "EURO is not a three-letter currency code" },
      { id: "fetch", label: "Latest or range", kind: "data", highlight: "h2", input: "Base and symbols", output: "Rates", methods: ["UrlFetchApp.fetch()"], text: "/latest or /start..end.", errors: "The rates API answered 404" },
      { id: "dedupe", label: "Only new rows", kind: "process", highlight: "h3", input: "Rows", output: "Rate History", methods: ["Range.setValues()"], text: "date|base|currency keys.", errors: "" },
      { id: "summary", label: "Summary and schedule", kind: "output", highlight: "h4", input: "Rate History", output: "Rate Summary, one trigger", methods: ["ScriptApp.newTrigger()"], text: "Latest, change, low, high.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Currency codes checked first", file: "Code.gs", start: "function readFxSettings(values) {", end: "  return { base, symbols, start, end };",
      explain: "Base and Symbols are upper-cased and must be three letters (ISO 4217 codes such as CAD, USD, EUR). The base cannot also be a symbol. Backfill dates are read whether the cell holds text or a date.",
      why: "A typo such as EURO would otherwise cost a request and give an error from the API that is harder to read.",
      input: "Symbols \"USD, EURO\"", output: "FX Settings: EURO is not a three-letter currency code.",
      methods: ["String.prototype.toUpperCase()", "RegExp.test()"], concepts: ["validation"],
      risks: "Three letters is not proof the API supports the currency; the API's /currencies list is the real source.",
      modify: "Check symbols against /currencies." },
    { id: "h2", title: "Latest rates", file: "Code.gs", start: "function recordRates() {", end: "  const message = \"Recorded \" + result.added + \" new rate(s) for \" + data.date + \" (\" + result.skipped + \" already recorded).\";",
      explain: "/latest?base=CAD&symbols=USD,EUR,GBP returns the most recent published rates and the date they belong to. That date can be earlier than today: rates are published once per working day, so on a weekend or early in the morning you get the previous working day's rates. The log says which date was recorded.",
      why: "Using the response's own date instead of today's date keeps the history true.",
      input: "Monday 09:00 in Toronto", output: "date 2026-03-13 (Friday)",
      methods: ["UrlFetchApp.fetch()", "JSON.parse()"], concepts: ["publication schedules"],
      risks: "Writing today's date would label Friday's rates as Monday's.",
      modify: "Record the request time in another column." },
    { id: "h3", title: "No duplicates", file: "Code.gs", start: "function appendNew_(ss, rows) {", end: "  return { added: fresh.length, skipped: rows.length - fresh.length };",
      explain: "Every existing row becomes a key (date|base|currency) in a lookup object. New rows whose key is already there are skipped; the key is added as soon as a row is kept, so a batch cannot duplicate itself. Only new rows are written, below the existing ones.",
      why: "Triggers, retries and people clicking twice all run the same code again. A key makes every run safe to repeat.",
      input: "Run recordRates twice", output: "3 added, then 0 added and 3 skipped",
      methods: ["Range.setValues()", "Sheet.getLastRow()"], concepts: ["idempotency", "deduplication"],
      risks: "Comparing a date cell with text would never match; rowKey() turns both into yyyy-MM-dd.",
      modify: "Update a rate if the provider corrects it." },
    { id: "h4", title: "Exactly one trigger", file: "Code.gs", start: "function installDailyTrigger() {", end: "  ScriptApp.newTrigger(\"recordRates\").timeBased().everyDays(1).atHour(FX.triggerHour).create();",
      explain: "getProjectTriggers() lists this script's triggers. If one already runs recordRates, nothing is added. Otherwise a time-based trigger runs recordRates every day at about 12:00 in the script's time zone; Apps Script chooses the exact minute within that hour.",
      why: "Each extra trigger means another run and another request. Checking first keeps it to one.",
      input: "Install twice", output: "1 trigger",
      methods: ["ScriptApp.getProjectTriggers()", "ScriptApp.newTrigger()", "ClockTriggerBuilder.everyDays()", "ClockTriggerBuilder.atHour()"], concepts: ["triggers", "idempotency"],
      risks: "A trigger runs as the person who created it, with their permissions.",
      modify: "Change triggerHour." },
    { id: "h5", title: "Change since the previous day", file: "Code.gs", start: "function buildSummary() {", end: "    table.push([cur, last.date, last.rate, prev ? prev.rate : \"\", prev ? changePercent(last.rate, prev.rate) : \"\", Math.min.apply(null, rates), Math.max.apply(null, rates), points.length]);",
      explain: "For each currency the history is filtered to the base, sorted by date and summarized: the last two points give the latest rate, the previous rate and the change in percent; all points give the low, high and number of days.",
      why: "People want to know how much a rate moved, not just what it is.",
      input: "USD 0.6964 → 0.6991", output: "+0.39%",
      methods: ["Array.prototype.sort()", "Math.min()", "Math.max()"], concepts: ["time series"],
      risks: "With only one day there is no change; the cell stays empty.",
      modify: "Flag big moves (Exercise 3)." },
  ],
  buildSteps: [
    { title: "Look at the settings", action: "Open FX Settings and the Requests tab.", control: "Data tab", data: "CAD against three currencies; two prepared responses and one error.", expected: "Which currencies are tracked?", explain: "USD, EUR, GBP", checkpoint: { label: "Settings are loaded", noCode: true, expect: [{ type: "cell", sheet: "FX Settings", a1: "B3", value: "USD, EUR, GBP" }] } },
    { title: "Rates to rows", action: "Write ratesToRows(). Click Check Step: it runs recordRates.", control: "Check Step", code: STAGE2, expected: "Three rows dated 2026-03-13.", explain: "One row per currency.", checkpoint: { label: "History is right", cases: [{ dataset: "sample", run: "recordRates", expect: [HIST_CHECK] }] } },
    { title: "No duplicates", action: "Finish appendNew_(). Click Check Step: it runs recordRates twice.", control: "Check Step", code: STAGE3, expected: "Still three rows; the log says 3 already recorded.", explain: "Keys.", checkpoint: { label: "Running twice is safe", cases: [{ dataset: "sample", runs: ["recordRates", "recordRates"], expect: [HIST_CHECK, { type: "log", includes: "Recorded 0 new rate(s) for 2026-03-13 (3 already recorded)." }] }] } },
    { title: "Summary and trigger", action: "Write changePercent() and installDailyTrigger(). Click Check Step.", control: "Check Step", code: "@solution", expected: "USD +0.39%; one trigger.", explain: "Time series and scheduling.", checkpoint: { label: "Summary and one trigger", cases: [{ dataset: "sample", runs: ["backfillRates", "buildSummary", "installDailyTrigger", "installDailyTrigger"], expect: [SUM_CHECK, { type: "triggerCount", count: 1, fn: "recordRates" }, { type: "trigger", fn: "recordRates", everyIncludes: "every 1 day at about 12:00" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A different order", start: "sample", predict: { question: "Symbols becomes GBP, USD, EUR. Which currency is in C2?", choices: ["GBP", "EUR", "USD"], answer: "GBP" }, change: "Set FX Settings!B3 to GBP, USD, EUR.", ops: [setS("B3", "GBP, USD, EUR")], run: "recordRates", expected: "C2 is GBP.", expect: [{ type: "cell", sheet: "Rate History", a1: "C2", value: "GBP" }], explain: "Rows follow Symbols, not the API's order." },
    { id: "e2", title: "An earlier trigger", start: "sample", predict: { question: "triggerHour becomes 6. When does the trigger run?", choices: ["Every day at about 06:00", "Every 6 hours", "At 6 minutes past"], answer: "Every day at about 06:00" }, change: "Change FX.triggerHour to 6 and install the trigger.", patches: [{ file: "Code.gs", find: "  triggerHour: 12,", replace: "  triggerHour: 6," }], run: "installDailyTrigger", expected: "every 1 day at about 06:00", expect: [{ type: "trigger", fn: "recordRates", everyIncludes: "at about 06:00" }], explain: "At 06:00 in Toronto the day's European rates are not published yet, so it would record the previous day's; noon is safer." },
    { id: "e3", title: "An unknown currency", start: "sample", predict: { question: "Base becomes XYZ (three letters, but not a currency). What happens?", choices: ["The API answers 404 and nothing is recorded", "Rates for XYZ are recorded", "The settings check refuses it"], answer: "The API answers 404 and nothing is recorded" }, change: "Set FX Settings!B2 to XYZ.", ops: [setS("B2", "XYZ")], run: "recordRates", expected: "Error: The rates API answered 404 …", expect: [{ type: "throws", message: "answered 404" }, { type: "sheetExists", sheet: "Rate History", not: true }], explain: "The local check only knows the shape of a code; the API knows the list." },
    { id: "e4", title: "Too long a range", start: "sample", predict: { question: "Backfill Start becomes 2026-01-01. How many requests are sent?", choices: ["0", "1", "74"], answer: "0" }, change: "Set FX Settings!B4 to 2026-01-01.", ops: [setS("B4", "'2026-01-01")], run: "backfillRates", expected: "Error: backfill at most 31 days at a time.", expect: [{ type: "throws", message: "at most 31 days" }, { type: "requestCount", count: 0 }], explain: "Limits protect the provider and your sheet." },
    { id: "e5", title: "One decimal", start: "larger", predict: { question: "changePercent rounds to one decimal. What is EUR's change?", choices: ["-0.1", "-0.14", "0"], answer: "-0.1" }, change: "Round to one decimal in changePercent() and build the summary.", patches: [{ file: "Code.gs", find: "  return Math.round((latest - previous) / previous * 10000) / 100;", replace: "  return Math.round((latest - previous) / previous * 1000) / 10;" }], run: "buildSummary", expected: "E3 is -0.1.", expect: [Sm("E3", -0.1)], explain: "Rounding hides small moves." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Why Friday?", objective: "Read the response's date.", instructions: "Run Record latest rates, open the Requests tab and Rate History, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Look at the Date column.", "Look at appendNew_().", "Count the requests."], verify: { answers: [{ q: "Which date do the recorded rates have?", accept: ["2026-03-13", "13 March 2026", "March 13"] }, { q: "Which function stops duplicates?", accept: ["appendNew_", "appendNew_()", "appendNew"] }, { q: "How many requests does one recordRates run send?", accept: ["1", "one"] }] }, solution: { text: "2026-03-13; appendNew_; 1." }, explanation: "The response's date, not today's." },
    { id: "x2", kind: "modify", title: "Add Swiss francs to new sheets", objective: "Change a default in setup code.", instructions: "Change setupFx() in Setup.gs so new spreadsheets track CHF as well (USD, EUR, GBP, CHF). Verify runs setupFx and recordRates in a new spreadsheet; a response with CHF is prepared.", starter: { dataset: "sample", code: "solution" }, expected: "Rate History has four rows; the last is CHF.", hints: ["Open Setup.gs.", "Find the Symbols row.", "Add , CHF."], verify: { cases: [{ dataset: "empty", runs: ["setupFx", "recordRates"], ops: [{ op: "addFixture", fixture: HTTP[0] }], expect: [{ type: "cell", sheet: "Rate History", a1: "C5", value: "CHF" }, { type: "cell", sheet: "Rate History", a1: "D5", value: 0.6134 }] }] }, solution: { patches: [{ file: "Setup.gs", find: "    [\"Symbols\", \"USD, EUR, GBP\"],", replace: "    [\"Symbols\", \"USD, EUR, GBP, CHF\"]," }] }, explanation: "Defaults live in setup; each sheet can still change them." },
    { id: "x3", kind: "build", title: "Big moves", objective: "Read the summary back.", instructions: "Add bigMoves(limit): it logs every currency in Rate Summary whose change is at least limit percent (default 0.3), like: Big moves: USD +0.39%", starter: { dataset: "sample", code: "solution" }, expected: "Big moves: USD +0.39%", hints: ["Read Rate Summary.", "Math.abs(change) >= limit.", "Add + for positive changes."], verify: { cases: [{ dataset: "sample", runs: ["backfillRates", "buildSummary", "bigMoves"], expect: [{ type: "log", equals: "Big moves: USD +0.39%" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Base, Symbols and the optional backfill range, checked before any request. */", replace: ALERT_FN + "\n\n/** Base, Symbols and the optional backfill range, checked before any request. */" }] }, explanation: "Fetch, store, then analyse." },
    { id: "x4", kind: "test", title: "Test the key", objective: "Protect duplicate detection with a test.", instructions: "Add a test: rowKey() gives the same key for the date text \"2026-03-13\" and for a Date of that day. Verify runs your tests on the real code and on a version that uses String(r[0]).", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["new Date(2026, 2, 13) is 13 March in the script's time zone.", "assertEqual_(rowKey([d, \"CAD\", \"USD\"]), \"2026-03-13|CAD|USD\").", "Real Sheets often turn date text into a date."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return toIsoDate(r[0]) + \"|\" + r[1] + \"|\" + r[2];", replace: "  return String(r[0]) + \"|\" + r[1] + \"|\" + r[2];" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch a key that depends on how the date is stored" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"change is a percentage with two decimals\"", replace: "    test_(\"a date cell gives the same key as date text\", () => {\n      assertEqual_(rowKey([new Date(2026, 2, 13), \"CAD\", \"USD\"]), \"2026-03-13|CAD|USD\");\n    }),\n    test_(\"change is a percentage with two decimals\"" }] }, explanation: "The same rate stored two ways must still be one rate." },
    { id: "x5", kind: "extend", title: "A history limit", objective: "Keep the sheet small.", instructions: "Support an optional Keep Days setting in FX Settings. After new rows are added, delete history rows older than Keep Days before the newest date. With Keep Days 2 and a backfill of 9–13 March, only 12 and 13 March remain (6 rows).", starter: { dataset: "sample", code: "solution" }, expected: "Rate History has 7 rows with Keep Days 2.", hints: ["Return keepDays from readFxSettings() and pass it to appendNew_().", "Compare dates as yyyy-MM-dd text.", "Rewrite the kept rows with clearContent() and setValues()."], verify: { cases: [{ dataset: "sample", ops: [setS("A6", "Keep Days"), setS("B6", 2)], run: "backfillRates", expect: [{ type: "rowCount", sheet: "Rate History", rows: 7 }, { type: "cell", sheet: "Rate History", a1: "A2", value: "'2026-03-12" }] }, { dataset: "sample", run: "backfillRates", expect: [{ type: "rowCount", sheet: "Rate History", rows: 16 }] }] }, solution: { patches: [
      { file: "Code.gs", find: "  return { base, symbols, start, end };", replace: "  return { base, symbols, start, end, keepDays: Number(map[\"Keep Days\"]) || 0 };" },
      { file: "Code.gs", find: "  const result = appendNew_(ss, ratesToRows(data.date, data.base, data.rates, s.symbols));", replace: "  const result = appendNew_(ss, ratesToRows(data.date, data.base, data.rates, s.symbols), s.keepDays);" },
      { file: "Code.gs", find: "  const result = appendNew_(ss, rows);", replace: "  const result = appendNew_(ss, rows, s.keepDays);" },
      { file: "Code.gs", find: "function appendNew_(ss, rows) {", replace: "function appendNew_(ss, rows, keepDays) {" },
      { file: "Code.gs", find: "  if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, 4).setValues(fresh);\n", replace: "  if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, 4).setValues(fresh);\n  if (keepDays > 0) {\n    const all = sh.getDataRange().getValues();\n    const dates = all.slice(1).map(r => toIsoDate(r[0])).sort();\n    const newest = new Date(dates[dates.length - 1] + \"T00:00:00Z\");\n    const cutoff = Utilities.formatDate(new Date(newest.getTime() - (keepDays - 1) * 86400000), \"UTC\", \"yyyy-MM-dd\");\n    const kept = all.slice(1).filter(r => toIsoDate(r[0]) >= cutoff);\n    if (kept.length < all.length - 1) {\n      sh.getRange(2, 1, all.length - 1, 4).clearContent();\n      if (kept.length) sh.getRange(2, 1, kept.length, 4).setValues(kept);\n    }\n  }\n" },
    ] }, explanation: "History grows forever unless you decide otherwise." },
  ],
  investigations: [
    { id: "d1", title: "EURO is refused", scenario: "Someone added the euro to Symbols by name. Now nothing is recorded.", start: "invalid", expected: LOG_R.replace("3 new", "2 new"), actual: "Error: FX Settings: EURO is not a three-letter currency code.", symptoms: ["No request in the Requests tab", "The message names EURO", "USD alone works"], objective: "Find why the settings are refused.", hints: ["Read the message.", "Currency codes are three letters.", "The euro's code is EUR."], cause: { question: "What is the cause?", options: ["EURO is not the ISO code; the euro is EUR", "The API is down", "CAD is not supported", "There is no history sheet"], answer: 0 }, fix: { solution: false, ops: [setS("B3", "USD, EUR")] }, verify: { cases: [{ useCurrentState: true, run: "recordRates", expect: [{ type: "log", equals: "Recorded 2 new rate(s) for 2026-03-13 (0 already recorded)." }] }] }, explanation: "Codes, not names.", prevention: "Copy codes from the API's /currencies list." },
    { id: "d2", title: "Friday three times", scenario: "After someone simplified appendNew_(), the history has Friday's rates three times after a weekend of daily runs.", start: "sample", patches: [{ file: "Code.gs", find: "    if (seen[k]) return false;", replace: "    if (seen[k] === undefined) return true;" }], expected: "3 rows after two runs", actual: "6 rows: Friday's rates twice", symptoms: ["Duplicates have the same date", "The log says 0 already recorded", "Only repeated runs are affected"], objective: "Find why duplicates get through.", hints: ["Run recordRates twice.", "Read the filter in appendNew_().", "What does the filter return for a key it has seen?"], cause: { question: "What is the cause?", options: ["The filter keeps every row: it returns true for new keys and also falls through to true for seen ones", "The API returns a new date", "rowKey() is wrong", "The trigger runs twice"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["recordRates", "recordRates"], expect: [{ type: "rowCount", sheet: "Rate History", rows: 4 }] }] }, explanation: "A filter must return false for what it drops.", prevention: "Keep the run-twice check as a test." },
    { id: "d3", title: "Two triggers", scenario: "The manager clicked Install daily trigger twice and now there are two runs every day.", start: "sample", patches: [{ file: "Code.gs", find: "  const existing = ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === \"recordRates\");", replace: "  const existing = ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === \"recordRate\");" }], expected: "One trigger", actual: "Two triggers for recordRates", symptoms: ["Each click adds a trigger", "The message about an existing trigger never appears", "Duplicates are stopped by the history key, but requests double"], objective: "Find why the check never finds the trigger.", hints: ["Compare the names.", "getHandlerFunction() returns the function name.", "One letter."], cause: { question: "What is the cause?", options: ["The check compares with recordRate, so the existing recordRates trigger is never found", "Triggers cannot be listed", "atHour is wrong", "everyDays(1) creates two"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", runs: ["installDailyTrigger", "installDailyTrigger"], expect: [{ type: "triggerCount", count: 1, fn: "recordRates" }] }] }, explanation: "A name in a string is not checked by anything.", prevention: "Keep the function name in one constant." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "On Monday at 09:00 in Toronto, why does /latest return Friday's date?", options: ["Reference rates are published once per working day, and Monday's are not out yet", "The API is broken", "The time zone is wrong", "The cache is old"], answer: 0, explain: "Publication schedules.", misconception: "Latest is not today.", codeRef: "h2", concept: "Publication" },
    { id: "q2", category: "concept", type: "mc", q: "Why are rates keyed by date, base and currency?", options: ["So the same rate is never recorded twice, however often the code runs", "To sort them", "The API needs it", "To save space"], answer: 0, explain: "Idempotency.", misconception: "Not just the date.", codeRef: "h3", concept: "Deduplication" },
    { id: "q3", category: "method", type: "mc", q: "Which call lists the script's existing triggers?", options: ["ScriptApp.getProjectTriggers()", "ScriptApp.getTriggers()", "TriggerApp.list()", "ScriptApp.triggers"], answer: 0, explain: "Then check getHandlerFunction().", misconception: "There is no TriggerApp.", codeRef: "h4", concept: "Triggers" },
    { id: "q4", category: "method", type: "mc", q: "Which builder runs a function every day at about noon?", options: ["timeBased().everyDays(1).atHour(12)", "timeBased().daily(12)", "everyHours(24).at(12)", "timeBased().noon()"], answer: 0, explain: "everyDays + atHour.", misconception: "There is no daily().", codeRef: "h4", concept: "Triggers" },
    { id: "q5", category: "prediction", type: "predict", q: "changePercent(0.9, 1) returns what?", answer: "-10", accept: ["-10"], explain: "(0.9 - 1) / 1 × 100.", misconception: "Not 0.9.", codeRef: "h5", concept: "Percentages" },
    { id: "q6", category: "prediction", type: "predict", q: "recordRates runs three times on a Saturday. How many new rows does the third run add?", answer: "0", accept: ["0", "none"], explain: "Same date, same keys.", misconception: "Triggers do not change the data.", codeRef: "h3", concept: "Idempotency" },
    { id: "q7", category: "debugging", type: "mc", q: "Rate History has the same date three times for each currency. What do you check first?", options: ["The duplicate check in appendNew_() and how keys are built", "The API key", "The summary", "The menu"], answer: 0, explain: "Keys.", misconception: "The API is not adding rows.", codeRef: "h3", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is the trigger installed from a menu item instead of on every open?", options: ["So it is a deliberate choice and never duplicated", "onOpen cannot create triggers", "It is faster", "Triggers need a menu"], answer: 0, explain: "Simple onOpen triggers cannot do actions that need authorization anyway.", misconception: "Automatic is not always better.", codeRef: "h4", concept: "Triggers" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the range address: FX.api + \"/\" + start + \"____\" + end", answer: "..", accept: [".."], explain: "Frankfurter's documented range form.", misconception: "Not a dash.", codeRef: "h2", concept: "Endpoints" },
    { id: "q10", category: "transfer", type: "short", q: "Name another value you could record daily without duplicates, and what its key would be.", answer: "For example a product price (date|product), a stock level (date|warehouse|item), a public statistic (date|region).", rubric: ["Names a value", "Gives a key", "Explains why it prevents duplicates"], explain: "Same pattern.", misconception: "The key decides what counts as the same.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "exchange rate tracker", focus: "how duplicate rows are prevented and why the latest date can be earlier than today",
    planVars: { API: "the Frankfurter exchange rates API" },
    planTask: "I want a Google Apps Script that records daily reference rates from {{API}} into a history sheet without duplicates, backfills a range, summarizes changes and installs one daily trigger.",
    modifyVars: { FEATURES: "Big-move alerts; a history limit; a chart of the last 30 days" },
    modifyTask: "Add these features: {{FEATURES}}. Keep the duplicate keys, one trigger only, and the checks before requests.",
    modifyTitle: "Grow the tracker", modifyWhen: "When the history is used in reports.",
    symptom: "The same date appears several times in the history",
    constraints: "UrlFetchApp with muteHttpExceptions; documented Frankfurter endpoints; date|base|currency keys; one trigger; reference rates are not trading prices; no keys in code",
  }),
  tests: [
    { id: "t1", name: "Latest rates are recorded", kind: "local", dataset: "sample", run: "recordRates", expect: [HIST_CHECK, { type: "log", equals: LOG_R }], explain: "Three rows." },
    { id: "t2", name: "Running twice adds nothing", kind: "local", dataset: "sample", runs: ["recordRates", "recordRates"], expect: [HIST_CHECK, { type: "requestCount", count: 2 }], explain: "Idempotent." },
    { id: "t3", name: "Backfill and summary", kind: "local", dataset: "sample", runs: ["backfillRates", "buildSummary"], expect: [{ type: "rowCount", sheet: "Rate History", rows: 16 }, SUM_CHECK, { type: "request", urlIncludes: "/2026-03-09..2026-03-13?base=CAD&symbols=USD%2CEUR%2CGBP" }], explain: "One range request." },
    { id: "t4", name: "A bad code stops before any request", kind: "local", dataset: "invalid", run: "recordRates", expect: [{ type: "throws", message: "EURO is not a three-letter currency code" }, { type: "requestCount", count: 0 }], explain: "Fail fast." },
    { id: "t5", name: "Larger: existing history is respected", kind: "local", dataset: "larger", runs: ["recordRates", "backfillRates"], expect: [{ type: "rowCount", sheet: "Rate History", rows: 16 }, { type: "log", includes: "Backfilled 0 new rate(s) for 5 day(s) from 2026-03-09 to 2026-03-13 (15 already recorded)." }], explain: "Date cells and text keys match." },
    { id: "t6", name: "One trigger, removed again", kind: "local", dataset: "sample", runs: ["installDailyTrigger", "installDailyTrigger", "removeDailyTrigger"], expect: [{ type: "triggerCount", count: 0 }, { type: "log", equals: "Removed 1 trigger(s)." }], explain: "Install once, remove cleanly." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests without requests." },
    { id: "t8", name: "The menu and setup work", kind: "local", dataset: "empty", runs: ["setupFx", "setupFx", "onOpen"], expect: [{ type: "menu", name: "Exchange Rates", items: MENU }, { type: "rowCount", sheet: "FX Settings", rows: 5 }], explain: "Idempotent setup." },
    { id: "t9", name: "Real API: Frankfurter", kind: "manual", manual: "In a test spreadsheet run setupFx, change the backfill dates to last week, run backfillRates, recordRates and buildSummary, and allow access. Then run installDailyTrigger and check Triggers (the clock icon) shows one daily trigger. Remove it when you are done.", explain: "Checked against the real API and real triggers." },
  ],
  extension: {
    title: "Convert invoice amounts",
    brief: "Add an Invoices sheet (Date | Currency | Amount) and a Converted column that uses the recorded rate for that date (or the previous working day's rate if none).",
    requirements: ["Rates come from Rate History, not new requests.", "A missing rate is reported, not guessed.", "Say on the sheet that reference rates are not the rate a bank charges."],
    acceptance: ["A Saturday invoice uses Friday's rate.", "A currency that is not tracked is reported.", "All existing tests pass."],
    hints: ["Build a lookup keyed by date|currency.", "Step back one day at a time, at most 5 days.", "1 CAD = rate USD, so USD amount / rate = CAD."],
  },
  reflection: ["Which values do you look up repeatedly?", "Would a history of them help you?", "What should the key be?", "When is the right time for a daily run?", "Who should be told about big changes?"],
  reliability: {
    runTwice: "Rates are keyed by date, base and currency, so repeated runs (by hand or by the trigger) add nothing new; installDailyTrigger never adds a second trigger.",
    missingData: "Settings are checked first; a response without a requested rate stops the run with the currency's name.",
    serviceFails: "A code other than 200 or text that is not JSON stops the run before anything is written.",
    permissions: "The current spreadsheet, external requests (limited to https://api.frankfurter.dev/) and managing this script's triggers.",
    resources: "Appends to Rate History and rewrites Rate Summary. Creates at most one daily trigger. Sends only currency codes and dates to Frankfurter.",
    recovery: "Fix the settings and run again; remove the trigger with Remove daily trigger.",
  },
  install: apiInstall({
    files: ["Code.gs", "Setup.gs", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupFx() once, then change Backfill Start and End to last week's dates.",
    run: "backfillRates, recordRates and buildSummary (or the Exchange Rates menu after reloading). Run installDailyTrigger only if you want the history to grow by itself.",
    verify: "Rate History has one row per currency per working day; Rate Summary shows the changes.",
    troubleshoot: [{ problem: "FX Settings: … is not a three-letter currency code", fix: "Use ISO codes such as USD, EUR, GBP, JPY." }],
    reset: "Run removeDailyTrigger, then delete the Rate History, Rate Summary and FX Settings sheets.",
    apis: [{ name: "Frankfurter", docs: "https://frankfurter.dev", endpoint: FX + "/latest", terms: "Free and open source, no key and no published usage caps; rates come from central banks such as the European Central Bank. The provider also documents a newer API version." }],
    triggers: true,
  }),
  recording: {
    hook: "In this lesson we'll track exchange rates in Google Sheets with Apps Script, without ever recording the same rate twice.",
    objectives: ["Latest and range requests", "Duplicate-free history", "Summaries", "One daily trigger"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "No record of past rates.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "Settings", show: "FX Settings.", click: "Run tab → FX Settings", type: "", highlight: "h1", explain: "Codes.", expected: "Base and symbols.", action: { tab: "run", sheet: "FX Settings" } },
      { title: "Record", show: "Run tab.", click: "Function menu → Record latest rates → Run", type: "", highlight: "h2", explain: "Friday's rates on Monday.", expected: "Rate History.", action: { tab: "run", run: "recordRates", sheet: "Rate History" } },
      { title: "Again", show: "Run tab.", click: "Run again", type: "", highlight: "h3", explain: "Nothing new.", expected: "3 already recorded.", action: { tab: "run", run: "recordRates", sheet: "Rate History" } },
      { title: "Keys", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "date|base|currency.", expected: "appendNew_ highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Backfill and summary", show: "Run tab.", click: "Backfill history, then Build summary", type: "", highlight: "h5", explain: "+0.39%.", expected: "Rate Summary.", action: { tab: "run", run: "buildSummary", sheet: "Rate Summary" } },
      { title: "Trigger", show: "Triggers tab.", click: "Install daily trigger, then Run tab → Requests · Triggers", type: "", highlight: "h4", explain: "One trigger.", expected: "every 1 day at about 12:00.", action: { tab: "run", run: "installDailyTrigger", sheet: "@web" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Friday three times", type: "", highlight: "h3", explain: "A filter that keeps everything.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the tracker", type: "", highlight: "", explain: "Alerts and limits.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "Our history now grows by itself, safely. Next, we'll inspect public web pages politely.",
    optional: "Show the larger dataset: existing history is respected.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Paste the manifest.", "Run setupFx and set last week's dates.", "Run backfillRates, recordRates and buildSummary.", "Install the trigger, check the Triggers page, remove it."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Track Exchange Rates in Google Sheets (No Duplicates, Daily Trigger)",
    alt: "Exchange Rate History in Google Sheets with Apps Script and a Free API",
    thumbnail: "A rate history table and a small line chart, text \"Rates, Daily\".",
    chapters: ["No record of past rates", "Reference rates", "The latest endpoint", "Why Friday on Monday", "Keys and duplicates", "Backfilling a range", "The summary", "One trigger", "Debug duplicates", "Extend with AI"],
  },
  officialReferences: [
    { label: "UrlFetchApp", url: "https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app" },
    { label: "ScriptApp.newTrigger", url: "https://developers.google.com/apps-script/reference/script/script-app#newTrigger(String)" },
    { label: "ClockTriggerBuilder", url: "https://developers.google.com/apps-script/reference/script/clock-trigger-builder" },
    { label: "Installable triggers", url: "https://developers.google.com/apps-script/guides/triggers/installable" },
    { label: "Frankfurter documentation", url: "https://frankfurter.dev" },
  ],
  glossary: [
    ["Reference rate", "A rate published by a central bank for information; not a price you can buy or sell at."],
    ["Base currency", "The currency the rates are expressed against (1 CAD = …)."],
    ["ISO 4217 code", "A three-letter currency code such as CAD, USD or EUR."],
    ["Time series", "Values recorded over a sequence of dates."],
    ["Idempotent", "Safe to run again: the second run changes nothing."],
    ["Time-based trigger", "An installable trigger that runs a function on a schedule."],
  ],
};
