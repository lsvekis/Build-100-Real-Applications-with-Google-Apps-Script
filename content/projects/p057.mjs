// Project 57 — Spreadsheet-Powered Data Dashboard. Authored lesson content.
// Source code lives in collections/06-web-applications/project-057-spreadsheet-data-dashboard-web-app/.
import fs from "node:fs";
import { webInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/06-web-applications/project-057-spreadsheet-data-dashboard-web-app/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s57.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { groupTotals: S.groupTotals, getDashboardData: S.getDashboardData });
const STAGE3 = stubFunctions(SRC, { getDashboardData: S.getDashboardData });

const H = ["Date", "Region", "Product", "Units", "Revenue"];
const ROWS = [H,
  ["2026-01-08", "North", "Widgets", 10, 500],
  ["2026-01-15", "South", "Gadgets", 4, 360],
  ["2026-01-22", "East", "Widgets", 6, 300],
  ["2026-02-03", "North", "Gadgets", 5, 450],
  ["2026-02-11", "West", "Widgets", 12, 600],
  ["2026-02-19", "South", "Widgets", 8, 400],
  ["2026-02-27", "East", "Cables", 20, 200],
  ["2026-03-02", "North", "Widgets", 7, 350],
  ["2026-03-09", "West", "Gadgets", 3, 270],
  ["2026-03-12", "North", "Cables", 15, 150]];
const LARGER = ROWS.concat([
  ["", "North", "Widgets", 3, 150],
  ["2026-03-13", "South", "Widgets", 2, "n/a"],
  ["", "", "", "", ""],
  ["2026-03-14", "North ", "Cables", 5, 50],
  ["2026-03-15", "", "Gadgets", 1, 90]]);
const ds = (label, sheets) => ({ label, sheets });
const g = (key, label, value, text, pct) => ({ key, label, value, text, pct });
const ALL = {
  kpis: { revenue: "$3,580", units: 90, orders: 10, average: "$358" },
  byRegion: [g("North", "North", 1450, "$1,450", 100), g("West", "West", 870, "$870", 60), g("South", "South", 760, "$760", 52), g("East", "East", 500, "$500", 34)],
  byMonth: [g("2026-01", "Jan 2026", 1160, "$1,160", 70), g("2026-02", "Feb 2026", 1650, "$1,650", 100), g("2026-03", "Mar 2026", 770, "$770", 47)],
  byProduct: [g("Widgets", "Widgets", 2150, "$2,150", 100), g("Gadgets", "Gadgets", 1080, "$1,080", 50), g("Cables", "Cables", 350, "$350", 16)],
  regions: ["East", "North", "South", "West"],
  months: [{ key: "2026-01", label: "Jan 2026" }, { key: "2026-02", label: "Feb 2026" }, { key: "2026-03", label: "Mar 2026" }],
  skipped: 0,
  asOf: "16 Mar 2026 09:00",
};
const NORTH_KPIS = "\"kpis\":{\"revenue\":\"$1,450\",\"units\":37,\"orders\":4,\"average\":\"$363\"}";
const PAGE = { type: "html", kind: "webapp", title: "Sales dashboard", includes: ["<h1>Sales dashboard</h1>", "id=\"kpi-revenue\"", "id=\"by-region\"", "google.script.run"] };
const BEST_FN = `/** Called from the page: the region with the most revenue, as text. */
function getBestRegion() {
  const best = groupTotals(readSales_().rows, r => r.region, k => k).sort((a, b) => b.value - a.value)[0];
  return best ? best.label + " (" + best.text + ")" : "No sales yet.";
}`;
const TRACE = JSON.stringify([
  ["Browser", "Opens the dashboard", "doGet() returns Dashboard.html; the script calls getDashboardData({ region: \"\", month: \"\" })"],
  ["Server", "readSales_()", "10 valid rows, 0 skipped"],
  ["Server", "summarize() and groupTotals()", "$3,580 revenue; North $1,450 = 100%, West 60%, South 52%, East 34%"],
  ["Browser", "render(data)", "4 tiles, 3 bar charts, region and month lists filled"],
  ["Browser", "Region → North", "getDashboardData({ region: \"North\" }) → $1,450 from 4 orders"],
]);

export default {
  number: 57,
  difficulty: "Intermediate",
  learningMinutes: 70,
  quickVideoMinutes: 11,
  completeVideoMinutes: 26,
  description: "A responsive sales dashboard web app built from a Sales sheet. The server reads the rows, skips invalid ones, filters by region and month, and returns ready-to-draw values: four KPI tiles (revenue, units, orders, average order) and bar charts by region, month and top product with their bar lengths in percent. The browser only draws: no totals are calculated in the page. The charts are plain HTML and CSS bars, so no chart library is needed.",
  problem: "Managers ask for the same numbers every week. Someone copies the sheet into a slide, filters by hand and makes charts that are out of date by the next meeting.",
  audience: "Anyone who reports totals from a sheet: sales, donations, tickets, hours, expenses.",
  value: "An always-current dashboard on a URL, with filters, that never exposes the raw spreadsheet.",
  preview: "With the sample data the Sales sheet has ten orders from January to March. The dashboard shows $3,580 revenue, 90 units, 10 orders and a $358 average order. North has the longest region bar ($1,450), February the longest month bar ($1,650) and Widgets leads the products. Choosing North shows $1,450 from 4 orders; ?region=North opens the dashboard already filtered.",
  prerequisites: ["Project 54 (doGet and templates).", "Basic CSS: grid and percentage widths."],
  services: ["HtmlService", "SpreadsheetApp", "Utilities", "google.script.run (browser side)"],
  learningObjectives: [
    "Aggregate sheet data on the server into KPIs and grouped totals.",
    "Return chart-ready plain values: labels, formatted text and bar lengths.",
    "Filter on the server from values chosen in the browser.",
    "Draw responsive KPI tiles and bar charts with HTML and CSS only.",
    "Skip and count invalid rows instead of failing the whole dashboard.",
    "Keep presentation (browser) and calculation (server) separate.",
  ],
  concepts: {
    js: [
      { name: "Array.prototype.reduce()", text: "Totals of revenue and units." },
      { name: "Objects as maps", text: "totals[key] += revenue groups the rows." },
      { name: "Math.max.apply()", text: "The largest total sets the 100% bar." },
      { name: "Regular expression for thousands", text: "3580 → 3,580." },
      { name: "element.style.width (browser side)", text: "Draws each bar from its percent." },
    ],
    services: [
      { name: "Range.getValues()", text: "All sales in one read." },
      { name: "Utilities.formatDate()", text: "Month keys (yyyy-MM) and labels (MMM yyyy)." },
      { name: "google.script.run", text: "Reloads the data when a filter changes." },
      { name: "HtmlOutput.addMetaTag()", text: "The viewport tag for phones." },
    ],
    classes: [
      { name: "Sale", text: "{ date, region, product, units, revenue } after reading." },
      { name: "Bar", text: "{ key, label, value, text, pct } — ready to draw." },
    ],
    methods: [
      { name: "Range.getValues()", returns: "Object[][]", params: "", text: "Reads the sheet.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, String, String", text: "Month keys and labels.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
      { name: "Session.getScriptTimeZone()", returns: "String", params: "", text: "The time zone for months.", context: "Any", doc: "https://developers.google.com/apps-script/reference/base/session#getScriptTimeZone()" },
      { name: "HtmlService.createTemplateFromFile(filename)", returns: "HtmlTemplate", params: "String", text: "The dashboard page.", context: "Any", doc: "https://developers.google.com/apps-script/reference/html/html-service#createTemplateFromFile(String)" },
      { name: "google.script.run", returns: "google.script.run", params: "", text: "Calls getDashboardData().", context: "HTML Service pages", doc: "https://developers.google.com/apps-script/guides/html/reference/run" },
    ],
    mistakes: [
      "Sending every raw row to the browser and calculating there.",
      "Returning Date objects (the page receives null).",
      "Dividing by zero when no rows match.",
      "Scaling bars against the sum instead of the largest value.",
      "Comparing filter values without matching capitals.",
    ],
    limitations: [
      "Bars are simple horizontal bars; use a chart library only when you need more.",
      "Large sheets (tens of thousands of rows) are slow to read on every change; cache or pre-aggregate them.",
      "In the simulator the dashboard is drawn above the grid; nothing is published.",
    ],
  },
  requirements: [
    "Sales sheet: Date, Region, Product, Units, Revenue.",
    "summarize(rows): revenue, units, orders and average order, formatted.",
    "groupTotals(rows, keyFn, labelFn): totals with text and pct of the largest.",
    "getDashboardData(filters): region and month filters, three groupings, lists for the filters, skipped rows and the time of the data.",
    "Dashboard.html: tiles, three bar charts, filters, a no-data message and the status line.",
    "?region= opens the dashboard filtered.",
  ],
  entry: "doGet",
  webQuery: "",
  functions: [
    { name: "doGet", label: "Open the dashboard (?region= to filter)", file: "Code.gs" },
    { name: "getDashboardData", label: "Called by the page: KPIs and charts", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupSales", label: "Create the Sales sheet", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Server side: reading, filtering and totals" },
    { name: "Dashboard.html", path: "solution/Dashboard.html", role: "The page: filters, tiles and chart areas" },
    { name: "DashboardJs.html", path: "solution/DashboardJs.html", role: "Browser side: draws tiles and bars" },
    { name: "DashboardCss.html", path: "solution/DashboardCss.html", role: "Browser side: responsive grid and bar styles" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for KPIs, groups and formatting" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates a Sales sheet with practice orders" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scope and web app settings", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Sales",
  outputSheet: "Sales",
  datasets: {
    sample: ds("Sample (10 orders, January to March)", { Sales: ROWS }),
    larger: ds("Larger (a row without a date, text revenue, an empty row, spaces, a blank region)", { Sales: LARGER }),
    invalid: ds("Invalid (the sheet is called Orders)", { Orders: ROWS }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "The dashboard (simulated web app)", dataset: "sample", run: "doGet", text: "Sales dashboard with filters, four tiles and three bar charts.", expect: [PAGE] },
    { label: "What the page receives from getDashboardData()", dataset: "sample", run: "getDashboardData", text: JSON.stringify(ALL), expect: [{ type: "return", value: ALL }] },
  ],
  uiJourneys: [
    { name: "tiles and bars load", run: "doGet", steps: [{ expect: ["#kpi-revenue", "$3,580"] }, { expect: ["#kpi-average", "$358"] }, { expectCount: ["#by-region .bar-row", 4] }, { expect: ["#by-region .bar-row", "North"] }, { expectCount: ["#by-product .bar-row", 3] }] },
    { name: "filtering by region", run: "doGet", steps: [{ expect: ["#kpi-orders", "10"] }, { select: ["#region", "North"] }, { expect: ["#kpi-revenue", "$1,450"] }, { expectCount: ["#by-region .bar-row", 1] }, { expectCount: ["#by-month .bar-row", 3] }] },
    { name: "?region=North opens filtered", run: "doGet", query: "region=North", steps: [{ expect: ["#kpi-revenue", "$1,450"] }, { expect: ["#kpi-orders", "4"] }] },
    { name: "filtering by month", run: "doGet", steps: [{ expect: ["#kpi-orders", "10"] }, { select: ["#month", "2026-02"] }, { expect: ["#kpi-revenue", "$1,650"] }, { expectCount: ["#by-month .bar-row", 1] }] },
    { name: "a missing sheet is reported", run: "doGet", dataset: "invalid", steps: [{ expect: ["#status.error", "Missing sheet Sales. Run setupSales() first."] }] },
  ],
  config: {
    sheets: ["Sales (Date, Region, Product, Units, Revenue)"],
    values: [{ key: "currency", value: "$", note: "DB: symbol in front of money values" }, { key: "monthFormat", value: "MMM yyyy", note: "DB: month labels" }, { key: "topProducts", value: "3", note: "DB: products in the third chart" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. HtmlService, SpreadsheetApp and Utilities are built-in services; the bars are HTML and CSS.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Read and clean", kind: "input", highlight: "h1", input: "Sales sheet", output: "Valid sale objects and a skipped count", methods: ["Range.getValues()"], text: "Bad rows are counted, not fatal.", errors: "Missing sheet Sales" },
      { id: "filter", label: "Filter on the server", kind: "process", highlight: "h2", input: "{ region, month }", output: "Matching rows", methods: ["Utilities.formatDate()"], text: "Any capitals.", errors: "" },
      { id: "kpis", label: "KPIs", kind: "process", highlight: "h3", input: "Rows", output: "Four formatted tiles", methods: ["Array.prototype.reduce()"], text: "No NaN for empty results.", errors: "" },
      { id: "groups", label: "Chart data", kind: "data", highlight: "h4", input: "Rows", output: "Bars with text and pct", methods: ["Math.max()"], text: "Largest = 100%.", errors: "" },
      { id: "draw", label: "Draw in the browser", kind: "output", highlight: "h5", input: "Plain values", output: "Tiles and bars", methods: ["google.script.run"], text: "No calculation in the page.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Read and skip bad rows", file: "Code.gs", start: "function readSales_() {", end: "  return { rows: rows, skipped: skipped };",
      explain: "Every non-empty row is checked: it needs a real Date and a numeric revenue. Good rows become small objects with trimmed names (a blank region becomes \"(none)\"); bad rows are counted so the page can say how many were skipped instead of the whole dashboard failing.",
      why: "One bad cell should not hide everyone's numbers.",
      input: "12 rows with 2 problems", output: "10 sales, skipped: 2",
      methods: ["Range.getValues()"], concepts: ["data cleaning"],
      risks: "Number(\"\") is 0, so an empty revenue is treated as invalid explicitly.",
      modify: "Also skip negative revenue." },
    { id: "h2", title: "Filters chosen in the browser, applied on the server", file: "Code.gs", start: "function getDashboardData(filters) {", end: "    (!month || monthKey(r.date, tz) === month));",
      explain: "The page sends { region, month }. Region is compared without capitals and month as a yyyy-MM key, so the filtering is the same whoever calls the function. Empty filters mean everything.",
      why: "Only the filtered totals travel to the browser.",
      input: "{ region: \"north\" }", output: "4 rows",
      methods: ["Utilities.formatDate()", "String.prototype.toLowerCase()"], concepts: ["filtering"],
      risks: "A case-sensitive comparison makes every region filter empty (investigation 3).",
      modify: "Add a product filter (exercise 5)." },
    { id: "h3", title: "KPIs without NaN", file: "Code.gs", start: "function summarize(rows) {", end: "    average: rows.length ? money(revenue / rows.length) : money(0),",
      explain: "Revenue and units are added with reduce(); the number of orders is the number of rows. The average is only calculated when there are rows, so a filter with no matches shows $0 instead of NaN. Money values are formatted on the server.",
      why: "The tiles always show something sensible.",
      input: "10 rows", output: "{ revenue: \"$3,580\", units: 90, orders: 10, average: \"$358\" }",
      methods: ["Array.prototype.reduce()"], concepts: ["aggregation"],
      risks: "0 / 0 is NaN and would appear on the page.",
      modify: "Add a median order tile." },
    { id: "h4", title: "Bars as percentages", file: "Code.gs", start: "function groupTotals(rows, keyFn, labelFn) {", end: "    pct: max ? Math.round(totals[k] / max * 100) : 0,",
      explain: "Revenue is added up per key (region, month or product). The largest total becomes 100% and the others are scaled against it, so the longest bar always fills its track. Each bar carries its formatted text so the browser does no maths.",
      why: "One function feeds all three charts.",
      input: "North 1450, West 870", output: "pct 100 and 60",
      methods: ["Math.max()", "Math.round()"], concepts: ["grouping", "scaling"],
      risks: "Scaling against the sum makes every bar short (investigation 1).",
      modify: "Return units as a second value." },
    { id: "h5", title: "The browser only draws", file: "DashboardJs.html", start: "  function bars(id, list) {", end: "  }",
      explain: "For each bar the browser creates a label, a track and a coloured span whose width is pct%, plus the formatted value. textContent keeps names from becoming HTML. The CSS grid makes the tiles and charts stack on phones and sit side by side on wide screens.",
      why: "Presentation in the browser, numbers from the server.",
      input: "{ label: \"North\", pct: 100, text: \"$1,450\" }", output: "A full-width bar",
      methods: ["document.createElement()", "element.style.width"], concepts: ["browser side", "responsive design"],
      risks: "innerHTML with region names from the sheet could inject markup.",
      modify: "Colour the selected region's bar differently." },
  ],
  buildSteps: [
    { title: "Look at the sales", action: "Open the Data tab and the Sales sheet. Open Dashboard.html in the Code tab.", control: "Data tab", data: "Ten orders.", expected: "Which region sold the most?", explain: "North, $1,450.", checkpoint: { label: "The sales are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Sales", rows: 11 }] } },
    { title: "KPIs", action: "Write summarize(). Click Check Step: it summarizes two orders and no orders.", control: "Check Step", code: STAGE2, expected: "$950 from 2 orders; zeros for none.", explain: "No NaN.", checkpoint: { label: "The tiles get the right numbers", cases: [{ dataset: "sample", run: "summarize", args: [[{ revenue: 500, units: 10 }, { revenue: 450, units: 5 }]], expect: [{ type: "return", value: { revenue: "$950", units: 15, orders: 2, average: "$475" } }] }, { dataset: "sample", run: "summarize", args: [[]], expect: [{ type: "return", value: { revenue: "$0", units: 0, orders: 0, average: "$0" } }] }] } },
    { title: "Chart data", action: "Write groupTotals(). Click Check Step: it runs Tests.gs, which checks bars and an empty list.", control: "Check Step", code: STAGE3, expected: "PASS group totals carry text and bar lengths.", explain: "Largest = 100%.", checkpoint: { label: "Bars are scaled correctly", cases: [{ dataset: "sample", run: "runAllTests", expect: [{ type: "log", includes: ["PASS group totals carry text and bar lengths", "PASS grouping no rows gives an empty list"] }] }] } },
    { title: "The dashboard data", action: "Write getDashboardData(). Click Check Step, then Run Application and use the filters.", control: "Check Step", code: "@solution", expected: "Everything for the page; North alone gives $1,450.", explain: "Filters on the server.", checkpoint: { label: "The page gets its data", cases: [{ dataset: "sample", run: "getDashboardData", client: true, expect: [{ type: "return", value: ALL }] }, { dataset: "sample", run: "getDashboardData", args: [{ region: "north" }], client: true, expect: [{ type: "returnIncludes", text: NORTH_KPIS }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "An eleventh order", start: "sample", predict: { question: "A new order is appended. How many orders does the tile show?", choices: ["11", "10"], answer: "11" }, change: "Append 2026-03-13, East, Widgets, 4, 200.", ops: [{ op: "appendRow", sheet: "Sales", row: ["2026-03-13", "East", "Widgets", 4, 200] }], run: "getDashboardData", expected: "\"orders\":11", expect: [{ type: "returnIncludes", text: "\"orders\":11" }], explain: "Always current." },
    { id: "e2", title: "Euros", start: "sample", predict: { question: "DB.currency becomes \"€\". How does revenue read?", choices: ["€3,580", "$3,580"], answer: "€3,580" }, change: "Set DB.currency to \"€\".", patches: [{ file: "Code.gs", find: "  currency: \"$\",", replace: "  currency: \"€\"," }], run: "getDashboardData", expected: "€3,580", expect: [{ type: "returnIncludes", text: "\"revenue\":\"€3,580\"" }], explain: "Formatting on the server." },
    { id: "e3", title: "Top two", start: "sample", predict: { question: "DB.topProducts becomes 2. Is Cables still in the products chart?", choices: ["No", "Yes"], answer: "No" }, change: "Set DB.topProducts to 2.", patches: [{ file: "Code.gs", find: "  topProducts: 3,", replace: "  topProducts: 2," }], run: "getDashboardData", expected: "Only Widgets and Gadgets.", expect: [{ type: "returnIncludes", text: "\"key\":\"Cables\"", not: true }], explain: "slice(0, topProducts)." },
    { id: "e4", title: "Full month names", start: "sample", predict: { question: "DB.monthFormat becomes \"MMMM\". What is January's label?", choices: ["January", "Jan 2026"], answer: "January" }, change: "Set DB.monthFormat to \"MMMM\".", patches: [{ file: "Code.gs", find: "  monthFormat: \"MMM yyyy\",", replace: "  monthFormat: \"MMMM\"," }], run: "getDashboardData", expected: "\"label\":\"January\"", expect: [{ type: "returnIncludes", text: "\"label\":\"January\"" }], explain: "Labels are text from the server." },
    { id: "e5", title: "A broken revenue cell", start: "sample", predict: { question: "One revenue cell becomes \"n/a\". What happens to the dashboard?", choices: ["It shows 9 orders and 1 skipped row", "It fails"], answer: "It shows 9 orders and 1 skipped row" }, change: "Set Sales!E2 to n/a.", ops: [{ op: "setCell", sheet: "Sales", a1: "E2", value: "n/a" }], run: "getDashboardData", expected: "\"skipped\":1", expect: [{ type: "returnIncludes", text: ["\"orders\":9", "\"skipped\":1"] }], explain: "Bad rows are counted, not fatal." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Who calculates?", objective: "Separate calculation from drawing.", instructions: "Read Code.gs and DashboardJs.html, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Where is reduce() used?", "What does pct mean?", "Which function does the page call?"], verify: { answers: [{ q: "Which server function does the page call for its data?", accept: ["getDashboardData", "getDashboardData()"] }, { q: "The largest bar has which pct?", accept: ["100", "100%"] }, { q: "Does the browser add up any revenue? (yes or no)", accept: ["no", "No"] }] }, solution: { text: "getDashboardData; 100; no." }, explanation: "The server calculates; the browser draws." },
    { id: "x2", kind: "modify", title: "Canadian dollars", objective: "Change the configuration.", instructions: "Show money as CA$3,580 by changing DB only.", starter: { dataset: "sample", code: "solution" }, expected: "CA$3,580.", hints: ["Look at the top of Code.gs.", "currency.", "\"CA$\"."], verify: { cases: [{ dataset: "sample", run: "getDashboardData", expect: [{ type: "returnIncludes", text: "\"revenue\":\"CA$3,580\"" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  currency: \"$\",", replace: "  currency: \"CA$\"," }] }, explanation: "One setting for every value." },
    { id: "x3", kind: "build", title: "The best region", objective: "Reuse the grouping for a headline.", instructions: "Add getBestRegion(): it returns \"North ($1,450)\" for the sample data, using readSales_() and groupTotals().", starter: { dataset: "sample", code: "solution" }, expected: "North ($1,450)", hints: ["groupTotals(readSales_().rows, r => r.region, k => k).", "Sort by value, largest first.", "Use label and text."], verify: { cases: [{ dataset: "sample", run: "getBestRegion", client: true, expect: [{ type: "return", value: "North ($1,450)" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Revenue, units, orders and the average order, formatted for the tiles. */", replace: BEST_FN + "\n\n/** Revenue, units, orders and the average order, formatted for the tiles. */" }] }, explanation: "Small helpers make new tiles easy." },
    { id: "x4", kind: "test", title: "Test the average's rounding", objective: "Protect summarize() with a test.", instructions: "Add a test: orders of 1 and 2 give an average of \"$2\" (1.5 rounds up). Verify runs your tests on the real code and on a version that rounds the average down.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["summarize([{ revenue: 1, units: 1 }, { revenue: 2, units: 1 }]).average.", "Expect \"$2\".", "Put it inside the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "money(revenue / rows.length)", replace: "money(Math.floor(revenue / rows.length))" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches rounding down" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"no rows gives zero KPIs, not NaN\"", replace: "    test_(\"the average rounds half up\", () => {\n      assertEqual_(summarize([{ revenue: 1, units: 1 }, { revenue: 2, units: 1 }]).average, \"$2\");\n    }),\n    test_(\"no rows gives zero KPIs, not NaN\"" }] }, explanation: "Rounding rules are easy to break silently." },
    { id: "x5", kind: "extend", title: "A product filter", objective: "Add a filter on the server.", instructions: "Let getDashboardData() accept filters.product (any capitals). { product: \"gadgets\" } gives 3 orders and $1,080.", starter: { dataset: "sample", code: "solution" }, expected: "3 orders for gadgets.", hints: ["Read f.product like f.region.", "Add one more condition to the filter.", "Compare lower-cased values."], verify: { cases: [
      { dataset: "sample", run: "getDashboardData", args: [{ product: "gadgets" }], client: true, expect: [{ type: "returnIncludes", text: "\"kpis\":{\"revenue\":\"$1,080\",\"units\":12,\"orders\":3" }] },
      { dataset: "sample", run: "getDashboardData", args: [{ product: "gadgets", region: "west" }], client: true, expect: [{ type: "returnIncludes", text: "\"orders\":1," }] },
    ] }, solution: { patches: [
      { file: "Code.gs", find: "  const month = String(f.month || \"\").trim();\n", replace: "  const month = String(f.month || \"\").trim();\n  const product = String(f.product || \"\").trim().toLowerCase();\n" },
      { file: "Code.gs", find: "    (!month || monthKey(r.date, tz) === month));", replace: "    (!month || monthKey(r.date, tz) === month) &&\n    (!product || r.product.toLowerCase() === product));" },
    ] }, explanation: "Every filter is one more condition on the server." },
  ],
  investigations: [
    { id: "d1", title: "Every bar is short", scenario: "After a change to groupTotals(), North's bar fills only about 40% of its track and no bar is ever full.", start: "sample", patches: [{ file: "Code.gs", find: "  const max = Math.max.apply(null, Object.keys(totals).map(k => totals[k]).concat([0]));", replace: "  const max = Object.keys(totals).reduce((s, k) => s + totals[k], 0);" }], run: "getDashboardData", expected: "North pct 100", actual: "North pct 41, West 24, South 21, East 14.", symptoms: ["The bars still have the right order", "No bar reaches the end", "Totals are right"], objective: "Find what the bars are scaled against.", hints: ["What is max now?", "Should the largest bar or the sum be 100%?", "Compare with the solution."], cause: { question: "What is the cause?", options: ["Bars are scaled against the sum of all totals instead of the largest total", "The totals are wrong", "The CSS width is wrong", "The month filter"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "getDashboardData", client: true, expect: [{ type: "returnIncludes", text: "\"text\":\"$1,450\",\"pct\":100" }] }] }, explanation: "For bar charts, scale against the largest value so the longest bar fills the track.", prevention: "Keep the test that expects pct 100 for the largest group." },
    { id: "d2", title: "The dashboard stays on Loading…", scenario: "After someone made the status line \"more precise\", the dashboard shows Loading… forever and the browser console says Cannot read properties of null.", start: "sample", patches: [{ file: "Code.gs", find: "    asOf: Utilities.formatDate(new Date(), tz, \"d MMM yyyy HH:mm\"),", replace: "    asOf: new Date()," }], run: "getDashboardData", expected: "An object with asOf as text", actual: "The function runs without an error in the editor, but the page's success handler receives null.", symptoms: ["Works in the editor", "null in the browser", "Only since the asOf change"], objective: "Find why the page receives null.", hints: ["What type is asOf now?", "What can google.script.run return?", "Project 52 had the same problem."], cause: { question: "What is the cause?", options: ["asOf is a Date object, so the whole returned value arrives as null in the browser", "The sheet is empty", "The filters are wrong", "The template failed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "getDashboardData", client: true, expect: [{ type: "returnIncludes", text: "\"asOf\":\"16 Mar 2026 09:00\"" }] }] }, explanation: "Format dates as text on the server before returning them.", prevention: "Never put a Date in a value returned to the page." },
    { id: "d3", title: "Every region is empty", scenario: "After a cleanup of the filter, choosing any region shows \"No sales match these filters.\" All regions together still work.", start: "sample", patches: [{ file: "Code.gs", find: "    (!region || r.region.toLowerCase() === region) &&", replace: "    (!region || r.region === region) &&" }], run: "getDashboardData", expected: "North: 4 orders", actual: "0 orders for every region.", symptoms: ["All regions works", "Any single region is empty", "No error"], objective: "Find why no region matches.", hints: ["What does the filter value look like after it is read?", "What does r.region look like?", "Compare capitals."], cause: { question: "What is the cause?", options: ["The filter value is lower-cased but the row's region is not, so \"north\" never equals \"North\"", "The regions list is wrong", "The month filter", "The sheet has no regions"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "getDashboardData", args: [{ region: "North" }], client: true, expect: [{ type: "returnIncludes", text: NORTH_KPIS }] }] }, explanation: "Normalize both sides of a comparison the same way.", prevention: "Add a test that filters with a capitalized region." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are totals calculated on the server instead of in the browser?", options: ["Only small, ready values travel; the raw sheet never reaches visitors; the rules are in one place", "Browsers cannot add numbers", "Apps Script requires it", "CSS needs it"], answer: 0, explain: "Calculation on the server, drawing in the browser.", misconception: "Sending all rows exposes data.", codeRef: "h5", concept: "Client and server" },
    { id: "q2", category: "concept", type: "mc", q: "Why are invalid rows counted instead of throwing an error?", options: ["One bad cell should not hide the whole dashboard, and the count tells someone to fix it", "Errors cannot reach the page", "To make the numbers bigger", "Apps Script ignores errors"], answer: 0, explain: "Graceful degradation.", misconception: "Skipped rows are reported, not hidden.", codeRef: "h1", concept: "Data quality" },
    { id: "q3", category: "method", type: "mc", q: "Which expression gives the yyyy-MM key of a sale's date?", options: ["Utilities.formatDate(r.date, tz, \"yyyy-MM\")", "r.date.getMonth()", "r.date.toString().slice(0, 7)", "String(r.date).substr(4, 7)"], answer: 0, explain: "formatDate in the script time zone.", misconception: "getMonth() is 0-based and has no year.", codeRef: "h2", concept: "Dates" },
    { id: "q4", category: "method", type: "mc", q: "How does the browser draw a bar of 60%?", options: ["Sets the inner span's style.width to \"60%\"", "Calls a chart service", "Draws on the server", "Uses a Google Sheets chart"], answer: 0, explain: "CSS widths.", misconception: "No library is needed for simple bars.", codeRef: "h5", concept: "Drawing" },
    { id: "q5", category: "prediction", type: "predict", q: "Totals are North 1450 and East 500. What pct does East get?", answer: "34", accept: ["34", "34%"], explain: "500 / 1450 = 34.5% rounds to 34.", misconception: "Not 25 (share of the sum).", codeRef: "h4", concept: "Scaling" },
    { id: "q6", category: "prediction", type: "predict", q: "A filter matches no rows. What does the Average order tile show?", answer: "$0", accept: ["$0", "0"], explain: "The average is only calculated when there are rows.", misconception: "Not NaN.", codeRef: "h3", concept: "Edge cases" },
    { id: "q7", category: "debugging", type: "mc", q: "The page receives null from getDashboardData(). What do you check first?", options: ["Whether the returned object contains a Date", "The CSS", "The sheet's sharing", "The deployment version"], answer: 0, explain: "Dates cannot be sent.", misconception: "The function did not fail.", codeRef: "h2", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does groupTotals() take keyFn and labelFn instead of a column number?", options: ["One function can group by region, by month (a calculated key) or by product", "Functions are faster", "Columns cannot be read", "To avoid loops"], answer: 0, explain: "Reusable grouping.", misconception: "Months are not a column.", codeRef: "h4", concept: "Design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line so the longest bar is 100%: pct: Math.round(totals[k] / ____ * 100)", answer: "max", accept: ["max"], explain: "The largest total.", misconception: "Not the sum.", codeRef: "h4", concept: "Scaling" },
    { id: "q10", category: "transfer", type: "short", q: "Which numbers in your work would make a good dashboard, and which filters would people use?", answer: "Donations by campaign and month; support tickets by team and status; hours by project.", rubric: ["Names the KPIs", "Names two groupings", "Names the filters"], explain: "Any repeated report.", misconception: "Dashboards are not only for sales.", codeRef: "h3", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "dashboard web app", focus: "which values are calculated on the server, how the bars are scaled, and what the browser does",
    planVars: { WHAT: "donations" },
    planTask: "I want a Google Apps Script dashboard web app for {{WHAT}} in a sheet: KPI tiles, bar charts by two or three groupings drawn with HTML and CSS, filters applied on the server, invalid rows counted, money formatted on the server, and only plain values (no Dates) returned to the page.",
    modifyVars: { FEATURES: "A product filter; a best-region headline; a units chart" },
    modifyTask: "Add these features: {{FEATURES}}. Keep all calculation on the server, reuse groupTotals(), and draw with textContent and CSS widths.",
    modifyTitle: "Grow the dashboard", modifyWhen: "When managers ask for another view.",
    symptom: "Choosing any region shows no sales",
    constraints: "Browser code only draws; server code reads, filters and totals; bars scaled to the largest value; no NaN; no Dates returned; access limited to the people who need the numbers",
  }),
  tests: [
    { id: "t1", name: "The dashboard opens", kind: "local", dataset: "sample", run: "doGet", expect: [PAGE], explain: "doGet and the template." },
    { id: "t2", name: "The page receives everything it draws", kind: "local", dataset: "sample", run: "getDashboardData", client: true, expect: [{ type: "return", value: ALL }], explain: "Plain values." },
    { id: "t3", name: "The region filter ignores capitals", kind: "local", dataset: "sample", run: "getDashboardData", args: [{ region: "NORTH" }], client: true, expect: [{ type: "returnIncludes", text: [NORTH_KPIS, "\"byRegion\":[{\"key\":\"North\",\"label\":\"North\",\"value\":1450,\"text\":\"$1,450\",\"pct\":100}]"] }], explain: "Server-side filter." },
    { id: "t4", name: "The month filter", kind: "local", dataset: "sample", run: "getDashboardData", args: [{ month: "2026-02" }], client: true, expect: [{ type: "returnIncludes", text: "\"kpis\":{\"revenue\":\"$1,650\",\"units\":45,\"orders\":4,\"average\":\"$413\"}" }], explain: "yyyy-MM keys." },
    { id: "t5", name: "No matches gives zeros and empty charts", kind: "local", dataset: "sample", run: "getDashboardData", args: [{ region: "Mars" }], client: true, expect: [{ type: "returnIncludes", text: "\"kpis\":{\"revenue\":\"$0\",\"units\":0,\"orders\":0,\"average\":\"$0\"},\"byRegion\":[],\"byMonth\":[],\"byProduct\":[]" }], explain: "No NaN." },
    { id: "t6", name: "Larger data: bad rows are skipped and counted", kind: "local", dataset: "larger", run: "getDashboardData", client: true, expect: [{ type: "returnIncludes", text: ["\"revenue\":\"$3,720\"", "\"orders\":12", "\"skipped\":2", "\"(none)\""] }], explain: "Graceful." },
    { id: "t7", name: "Larger data: trimmed region names merge", kind: "local", dataset: "larger", run: "getDashboardData", args: [{ region: "north" }], client: true, expect: [{ type: "returnIncludes", text: "\"orders\":5," }], explain: "\"North \" counts as North." },
    { id: "t8", name: "?region= is passed to the page", kind: "local", dataset: "sample", run: "doGet", query: "region=North", expect: [{ type: "html", kind: "webapp", includes: "data-initial=\"North\"" }], explain: "e.parameter." },
    { id: "t9", name: "A missing sheet gives a clear error", kind: "local", dataset: "invalid", run: "getDashboardData", client: true, expect: [{ type: "throws", message: "Missing sheet Sales. Run setupSales() first." }], explain: "The page shows it." },
    { id: "t10", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t11", name: "Setup creates the sales once", kind: "local", dataset: "empty", runs: ["setupSales", "setupSales"], expect: [{ type: "rowCount", sheet: "Sales", rows: 9 }], explain: "Idempotent setup." },
    { id: "t12", name: "Real deployment: phone and desktop", kind: "manual", manual: "Install the files, run setupSales, open Deploy → Test deployments → /dev on a computer and on a phone. Check the tiles stack on the phone, use both filters, and add a row to the sheet, then click Refresh.", explain: "Checked with a real deployment." },
  ],
  extension: {
    title: "Compare with last month",
    brief: "Add a change indicator to the Revenue tile: this month versus last month, as \"+12%\" or \"−5%\", calculated on the server.",
    requirements: ["Use the latest month in the data as \"this month\".", "Return the change as text.", "Show nothing when there is no previous month."],
    acceptance: ["The sample shows March versus February: −53%.", "One month of data shows no change.", "All existing tests pass."],
    hints: ["byMonth is already sorted.", "Round to a whole percent.", "Use the real minus sign or a hyphen consistently."],
  },
  reflection: ["Which report do you rebuild by hand every week?", "Which numbers matter most, and which filters would people use?", "Who should see the totals, and who the raw data?", "What should the dashboard do when data is wrong?", "How fresh must the numbers be?"],
  reliability: {
    runTwice: "Reading is safe to repeat; nothing is written.",
    missingData: "Rows without a date or with text revenue are skipped and counted; blank names become (none); no matches gives zeros instead of errors; a missing sheet gives a clear message.",
    serviceFails: "Errors reach the failure handler and replace the status line in red.",
    permissions: "Only the current spreadsheet. The web app runs as you; visitors see totals, never the spreadsheet.",
    resources: "Reads the Sales sheet only. Never writes.",
    recovery: "Fix the sheet and click Refresh.",
  },
  install: webInstall({
    files: ["Code.gs", "Dashboard.html", "DashboardJs.html", "DashboardCss.html", "Setup.gs", "Tests.gs (optional)", "appsscript.json (optional)"],
    data: "Run setupSales() once: it creates a Sales sheet with eight practice orders in the last three months.",
    run: "Deploy → Test deployments → Web app → open the /dev URL. Add ?region=North to open it filtered.",
    verify: "Four tiles and three bar charts appear; the filters change the numbers.",
    troubleshoot: [
      { problem: "The dashboard stays on Loading…", fix: "Open the browser console (F12): a Date in the returned value or a server error is the usual cause." },
      { problem: "N rows skipped", fix: "Those rows have no real date or a revenue that is not a number; fix them in the sheet." },
    ],
    reset: "Archive the deployment, then delete the Sales sheet if it only holds practice data.",
    webApp: { executeAs: "me", access: "Only myself while testing; then Anyone within your organization for the people who need the numbers.", notes: "getDashboardData() returns totals only, never rows, so visitors cannot see individual orders." },
    ui: false,
  }),
  recording: {
    hook: "In this lesson we'll build a live sales dashboard web app from a Google Sheet, with tiles, bar charts and filters.",
    objectives: ["Aggregate on the server", "Return chart-ready values", "Filter on the server", "Draw bars with CSS"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Weekly copy-and-paste reports.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The sales", show: "Data tab.", click: "Data tab → Sales", type: "", highlight: "", explain: "Ten orders.", expected: "The sheet.", action: { tab: "data" } },
      { title: "Open the dashboard", show: "Run tab.", click: "Run Application", type: "", highlight: "h5", explain: "Tiles and bars.", expected: "$3,580.", action: { tab: "run", run: "doGet", sheet: "Sales" } },
      { title: "Clean data", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Skip and count.", expected: "readSales_ highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Filters", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "On the server.", expected: "getDashboardData highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "KPIs", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "No NaN.", expected: "summarize highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Bars", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Largest = 100%.", expected: "groupTotals highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Filter live", show: "Run tab.", click: "Region → North", type: "", highlight: "h2", explain: "Only North.", expected: "$1,450.", action: { tab: "run", run: "doGet", sheet: "Sales" } },
      { title: "Debug", show: "Investigation 1.", click: "Debugging → Every bar is short", type: "", highlight: "h4", explain: "Scaling.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the dashboard", type: "", highlight: "", explain: "More filters.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a live dashboard. Next, we'll build a portal for finding approved documents.",
    optional: "Show the larger dataset: two skipped rows and a blank region.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs; add Dashboard, DashboardJs and DashboardCss as HTML files.", "Run setupSales.", "Deploy → Test deployments → open /dev.", "Use the filters.", "Open it on a phone.", "Deploy for your team."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Live Dashboard Web App from Google Sheets",
    alt: "KPI Tiles and Bar Charts with HTML Service and CSS",
    thumbnail: "A dashboard with four tiles and blue bars by region, text \"Live from Sheets\".",
    chapters: ["Weekly copy-and-paste", "Reading and cleaning", "Filters on the server", "KPI tiles", "Grouping and scaling", "Drawing bars with CSS", "Responsive layout", "Debug the short bars", "Extend with AI"],
  },
  officialReferences: [
    { label: "Web Apps (Apps Script guide)", url: "https://developers.google.com/apps-script/guides/web" },
    { label: "HTML Service: best practices (load data asynchronously)", url: "https://developers.google.com/apps-script/guides/html/best-practices#load_data_asynchronously_not_in_templates" },
    { label: "Class Utilities: formatDate()", url: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    { label: "HTML Service: communicate with server functions", url: "https://developers.google.com/apps-script/guides/html/communication" },
  ],
  glossary: [
    ["KPI", "Key performance indicator: one headline number such as total revenue."],
    ["Aggregation", "Combining many rows into totals, counts or averages."],
    ["Grouping", "Adding up values per category, such as per region."],
    ["Scaling", "Turning values into bar lengths relative to the largest one."],
    ["Responsive design", "A layout that adapts to the screen width."],
    ["Graceful degradation", "Continuing with what works when some data is bad."],
  ],
};
