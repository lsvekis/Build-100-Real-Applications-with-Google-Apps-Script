// Project 10 — Spreadsheet Operations Management Dashboard. Authored lesson content.
// Source code lives in collections/01-sheets-foundations/project-010-spreadsheet-operations-dashboard/.
import fs from "node:fs";
import { boundInstall, realSteps, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/01-sheets-foundations/project-010-spreadsheet-operations-dashboard/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p010 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const at = (a) => { const i = SRC.indexOf(a); if (i < 0) throw new Error("p010 anchor missing: " + a); return i; };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const WRITES = between(SRC, "    const refreshed = Utilities.formatDate(now, tz, \"yyyy-MM-dd HH:mm\");", "    console.log(JSON.stringify(result.stats));");
const TICKET_LOOP = between(SRC, "  for (let i = 1; i < tickets.length; i++) {", "    oldest = Math.max(oldest, Math.floor((now - opened) / DAY_MS));\n  }\n");
const DIALOGS = SRC.slice(at("/** Menu item: asks for a new monthly revenue target"), at("function writeDashboard_("));
// Step 5: everything except the two dialog functions
const STAGE5 = swap(SRC, DIALOGS, "");
// Step 4: metrics without writing
const STAGE4 = swap(STAGE5, WRITES, "    console.log(JSON.stringify(result.metrics) + \" \" + JSON.stringify(result.issues));");
// Step 3: order metrics only
const STAGE3 = swap(STAGE4, TICKET_LOOP, "  // Step 4: ticket metrics go here.\n");
// Step 2: menu and reading
const STAGE2 = SRC.slice(0, at("    const result = buildDashboard(")) + "    console.log((orders.length - 1) + \" orders, \" + (tickets.length - 1) + \" tickets, target \" + target);\n  } finally {\n    lock.releaseLock();\n  }\n}\n\n" + SRC.slice(at("function readTable_("));

const ORDERS = [["Order ID", "Date", "Customer", "Region", "Amount", "Status"], ["O-0999", "2026-02-27", "Birch Ltd", "West", 1800, "Shipped"], ["O-1001", "2026-03-02", "Acme Co", "East", 2400, "Shipped"], ["O-1002", "2026-03-04", "Birch Ltd", "West", 1250, "Shipped"], ["O-1003", "2026-03-05", "Cobalt Inc", "East", 980, "Cancelled"], ["O-1004", "2026-03-09", "Delta LLC", "North", 3100, "Processing"], ["O-1005", "2026-03-11", "Acme Co", "East", 1500, "Shipped"], ["O-1006", "2026-03-13", "Echo Group", "West", "", "Processing"], ["O-1007", "2026-03-14", "Fjord AS", "North", 760, "Shiped"]];
const TICKETS = [["Ticket ID", "Opened", "Customer", "Priority", "Status"], ["T-501", "2026-03-03", "Acme Co", "High", "Open"], ["T-502", "2026-03-08", "Birch Ltd", "Low", "Closed"], ["T-503", "2026-03-10", "Delta LLC", "Medium", "Open"], ["T-504", "2026-03-12", "Echo Group", "High", "In progress"], ["T-505", "2026-03-15", "Cobalt Inc", "Urgent", "Open"]];
const METRICS = [["Metric", "Value", "Status"], ["Revenue this month", 8250, "Behind"], ["Target", 10000, ""], ["% of target", 82.5, ""], ["Orders this month", 4, ""], ["Average order value", 2062.5, ""], ["Orders processing", 1, ""], ["Open tickets", 3, ""], ["High priority open", 2, "Attention"], ["Oldest open ticket (days)", 13, "Overdue"], ["Data issues", 3, "Review"]];
const REGIONS = [["Region", "Revenue"], ["East", 3900], ["North", 3100], ["West", 1250]];
const ISSUES = [["Sheet", "Row", "Problem"], ["Orders", 8, "Amount is not a positive number"], ["Orders", 9, "Unknown status: Shiped"], ["Tickets", 6, "Unknown priority: Urgent"]];
const LOG = '{"revenue":8250,"target":10000,"openTickets":3,"issues":3}';
const MENU = ["Refresh dashboard→refreshDashboard", "Set revenue target…→setRevenueTarget", "Show last refresh→showLastRefresh"];
const LARGER_O = ORDERS.concat([["O-1008", "2026-03-15", "Gamma Pty", "South", 2200, "Shipped"], ["O-1009", "2026-03-16", "Acme Co", "East", 640, "Processing"], ["", "", "", "", "", ""], ["O-1010", "2026-03-10", "Hotel SA", "West", -50, "Shipped"]]);
const LARGER_T = TICKETS.concat([["T-506", "2026-02-20", "Fjord AS", "Low", "Open"], ["T-507", "2026-03-16", "Gamma Pty", "Medium", "Open"]]);
const SNAPSHOT_FN = `/** Appends the key numbers of this moment to a History sheet (one row per run). */
function saveSnapshot() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const now = new Date();
  const target = Number(PropertiesService.getScriptProperties().getProperty(DASHBOARD_CONFIG.targetProperty)) || DASHBOARD_CONFIG.defaultTarget;
  const result = buildDashboard(readTable_(ss, DASHBOARD_CONFIG.ordersSheet), readTable_(ss, DASHBOARD_CONFIG.ticketsSheet), target, now, tz);
  let sheet = ss.getSheetByName("History");
  if (!sheet) {
    sheet = ss.insertSheet("History");
    sheet.appendRow(["Time", "Revenue", "Open tickets", "Data issues"]);
  }
  sheet.appendRow([Utilities.formatDate(now, tz, "yyyy-MM-dd HH:mm"), result.stats.revenue, result.stats.openTickets, result.stats.issues]);
}

/** Menu item: shows when the dashboard was last refreshed. */`;

export default {
  number: 10,
  difficulty: "Intermediate",
  learningMinutes: 80,
  quickVideoMinutes: 9,
  completeVideoMinutes: 22,
  description: "Bring everything from Collection 1 together: combine an Orders sheet and a Tickets sheet into one Dashboard with revenue against a target, order and ticket metrics, revenue by region, color-coded statuses and a Data Issues list, driven from a custom Operations menu with settings stored in Script Properties.",
  problem: "Operations data lives in separate sheets kept by different people. Every Monday someone copies numbers into a summary by hand, misses the cancelled orders, doesn't notice the oldest open ticket and never finds the typo in a status.",
  audience: "Operations, sales and support leads, small business owners and office managers who report on more than one list.",
  value: "One menu click rebuilds the whole dashboard from the source sheets, applies the same rules every time, shows which rows have problems and remembers the target and the last refresh without anyone editing code.",
  preview: "After Operations → Refresh dashboard, the Dashboard shows revenue 8,250 of a 10,000 target (82.5%, Behind), 4 orders, 3 open tickets of which 2 are high priority, the oldest open ticket at 13 days (Overdue), revenue by region (East 3,900, North 3,100, West 1,250) and 3 data issues listed on their own sheet.",
  prerequisites: ["Projects 01–09, or at least 01, 04, 06 and 09."],
  services: ["SpreadsheetApp", "PropertiesService", "LockService", "Utilities"],
  learningObjectives: [
    "Add a custom menu with onOpen() and connect menu items to functions.",
    "Store user settings and state in Script Properties instead of in code.",
    "Combine two datasets into one set of metrics with a pure function.",
    "Validate every source row and report problems with their sheet and row number.",
    "Lay out a dashboard in blocks and color its statuses.",
    "Prevent overlapping runs with LockService and release the lock in finally.",
    "Ask for and validate input with Ui.prompt() and Ui.alert().",
  ],
  concepts: {
    js: [
      { name: "Simple triggers", text: "A function named onOpen runs automatically when an editor opens the spreadsheet." },
      { name: "try…finally", text: "The lock is released in finally, so it is released even when the refresh fails." },
      { name: "for loop with continue", text: "Each source row is checked; problems are recorded and the loop continues with the next row." },
      { name: "Sheet row numbers", text: "Array index i of getValues() is sheet row i + 1, which makes issues easy to find." },
      { name: "Defaults with ||", text: "Number(property) || defaultTarget uses the default when the property is missing or not a number." },
      { name: "Number parsing", text: "Number(\"12,000\".replace(/[, ]/g, \"\")) turns typed input into 12000; anything else becomes NaN and is rejected." },
    ],
    services: [
      { name: "SpreadsheetApp", text: "Reads the sources, writes the Dashboard and Data Issues, shows the menu, dialogs and toast." },
      { name: "PropertiesService", text: "Script Properties keep REVENUE_TARGET and LAST_REFRESH between runs." },
      { name: "LockService", text: "getScriptLock() stops two refreshes from writing at the same time." },
      { name: "Utilities", text: "formatDate() for the month and the refresh time." },
    ],
    classes: [{ name: "Ui", text: "createMenu(), prompt() and alert(); only available when a person is using the spreadsheet." }, { name: "Properties", text: "getProperty() and setProperty() store strings." }],
    methods: [
      { name: "Ui.createMenu(caption)", returns: "Menu", params: "menu name", text: "Builds a custom menu; addItem(label, functionName) links an item to a function by name; addToUi() shows it.", context: "Bound scripts, while a user has the file open", doc: "https://developers.google.com/apps-script/reference/base/ui#createMenu(String)" },
      { name: "PropertiesService.getScriptProperties()", returns: "Properties", params: "none", text: "Key/value strings shared by every user of the script.", context: "Any", doc: "https://developers.google.com/apps-script/reference/properties/properties-service#getScriptProperties()" },
      { name: "LockService.getScriptLock()", returns: "Lock", params: "none", text: "tryLock(ms) waits up to ms and returns false if another run holds the lock; releaseLock() frees it.", context: "Any", doc: "https://developers.google.com/apps-script/reference/lock/lock-service#getScriptLock()" },
      { name: "Ui.prompt(title, prompt, buttons)", returns: "PromptResponse", params: "title, message, ButtonSet", text: "getResponseText() is the typed text; getSelectedButton() tells OK from Cancel.", context: "Only when a user is present", doc: "https://developers.google.com/apps-script/reference/base/ui#prompt(String,String,ButtonSet)" },
      { name: "Spreadsheet.toast(msg, title)", returns: "void", params: "message, title", text: "Shows a small pop-up in the corner of the spreadsheet.", context: "When the spreadsheet is open", doc: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet#toast(String,String)" },
    ],
    mistakes: [
      "Misspelling the function name in addItem(): the menu appears, but clicking it fails with \"Script function not found\".",
      "Storing the target as a constant in code: changing it means editing code.",
      "Forgetting finally: a failed refresh keeps the lock until it expires.",
      "Counting cancelled orders as revenue.",
      "Skipping bad rows without listing them: the dashboard looks fine while the data is not.",
      "Calling Ui methods from a time-driven trigger: there is no user, so they fail.",
    ],
    limitations: [
      "Simple onOpen triggers run only for users with edit access, and the menu is simulated here.",
      "Script Properties hold strings up to 9 KB each; larger settings belong in a sheet.",
      "Revenue is for the current calendar month only; a month setting is an extension (see Project 09).",
    ],
  },
  requirements: [
    "onOpen() adds an Operations menu: Refresh dashboard, Set revenue target…, Show last refresh.",
    "refreshDashboard() takes the script lock, reads Orders and Tickets and the target (REVENUE_TARGET, default 10,000).",
    "Orders: count this month's Shipped and Processing orders as revenue (never Cancelled); revenue by region; orders processing.",
    "Tickets: open (not Closed) tickets, high priority open, age of the oldest open ticket in days (Overdue after 7).",
    "Rows with a non-date date, a non-positive amount, an unknown status or priority are listed on Data Issues with sheet and row number.",
    "Write the Dashboard (title, metrics with colored statuses, regions), save LAST_REFRESH, show a toast; setRevenueTarget() accepts only a positive number.",
  ],
  entry: "refreshDashboard",
  functions: [
    { name: "refreshDashboard", label: "Refresh the dashboard", file: "Code.gs" },
    { name: "onOpen", label: "Add the Operations menu (runs on open)", file: "Code.gs" },
    { name: "setRevenueTarget", label: "Set the revenue target (asks for a number)", file: "Code.gs", prompt: { message: "Monthly revenue target (a positive number):", value: "12000" } },
    { name: "showLastRefresh", label: "Show when the dashboard was last refreshed", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupOperations", label: "Create Orders and Tickets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Configuration, menu, refresh, the pure buildDashboard(), dialogs and writers" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for revenue, tickets and data issues" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the two source sheets with sample data" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Orders",
  outputSheet: "Dashboard",
  datasets: {
    sample: { label: "Sample (8 orders, 5 tickets)", sheets: { Orders: ORDERS, Tickets: TICKETS } },
    larger: { label: "Larger dataset (12 order rows, 7 tickets)", sheets: { Orders: LARGER_O, Tickets: LARGER_T } },
    invalid: { label: "Rows with problems only", sheets: { Orders: [ORDERS[0], ["O-2001", "soon", "Iris", "East", 100, "Shipped"], ["O-2002", "2026-03-03", "Jade", "East", 0, "Shipped"], ["O-2003", "2026-03-04", "Kilo", "West", 300, "Returned"]], Tickets: [TICKETS[0], ["T-601", "yesterday", "Iris", "High", "Open"]] } },
    noTickets: { label: "No tickets yet", sheets: { Orders: ORDERS, Tickets: [TICKETS[0]] } },
    noOrders: { label: "Missing Orders sheet", hidden: true, sheets: { Tickets: TICKETS } },
  },
  expectedOutputs: [
    { label: "Dashboard metrics (A3:C13)", dataset: "sample", run: "refreshDashboard", table: METRICS, expect: [{ type: "sheetValues", sheet: "Dashboard", range: "A3:C13", values: METRICS }] },
    { label: "Revenue by region (E3:F6)", dataset: "sample", run: "refreshDashboard", table: REGIONS, expect: [{ type: "sheetValues", sheet: "Dashboard", range: "E3:F6", values: REGIONS }] },
    { label: "Data Issues sheet", dataset: "sample", run: "refreshDashboard", table: ISSUES, expect: [{ type: "sheetValues", sheet: "Data Issues", values: ISSUES }] },
    { label: "Execution log", dataset: "sample", run: "refreshDashboard", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Orders (source)", "Tickets (source)", "Dashboard (generated)", "Data Issues (generated)"],
    values: [{ key: "DASHBOARD_CONFIG.defaultTarget", value: "10000", note: "used when REVENUE_TARGET is not set" }, { key: "DASHBOARD_CONFIG.maxTicketAgeDays", value: "7", note: "Overdue after this many days" }, { key: "DASHBOARD_CONFIG.orderStatuses / priorities", value: "Shipped, Processing, Cancelled / Low, Medium, High", note: "anything else is a data issue" }],
    scriptProperties: [{ key: "REVENUE_TARGET", value: "set with Operations → Set revenue target…", note: "optional" }, { key: "LAST_REFRESH", value: "written by refreshDashboard", note: "automatic" }],
    folderIds: [], templateIds: [],
    api: "None. Spreadsheet, Properties, Lock and Utilities services only.",
  },
  architecture: {
    stages: [
      { id: "menu", label: "Menu and settings", kind: "trigger", highlight: "h1", input: "Spreadsheet opened", output: "Operations menu", methods: ["onOpen()", "Ui.createMenu()"], text: "Menu items call functions by name.", errors: "Script function not found" },
      { id: "read", label: "Lock and read", kind: "data", highlight: "h2", input: "Orders, Tickets, Script Properties", output: "Two tables and a target", methods: ["LockService.tryLock()", "getProperty()"], text: "One refresh at a time; target from properties.", errors: "Orders sheet not found." },
      { id: "combine", label: "Validate and combine", kind: "process", highlight: "h3", input: "Order and ticket rows", output: "Metrics, regions, issues", methods: ["for…continue", "includes()"], text: "Every bad row becomes an issue with its row number.", errors: "Unknown status: Shiped" },
      { id: "write", label: "Dashboard blocks", kind: "output", highlight: "h4", input: "Metrics and regions", output: "Dashboard with colored statuses", methods: ["clear()", "setValues()", "setBackgrounds()"], text: "Three blocks written separately.", errors: "" },
      { id: "settings", label: "Settings dialog", kind: "validate", highlight: "h5", input: "Typed target", output: "REVENUE_TARGET property", methods: ["Ui.prompt()", "setProperty()"], text: "Only a positive number is saved.", errors: "Please enter a positive number" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "A custom menu with onOpen()", file: "Code.gs", start: "function onOpen() {", end: "    .addToUi();",
      explain: "onOpen is a simple trigger: Apps Script runs it automatically when someone with edit access opens the spreadsheet. It builds a menu called Operations. Each addItem() takes the label people see and the name of the function to run, as a string. addSeparator() draws a line, and addToUi() puts the menu on the menu bar. In the simulator, run onOpen once and the menu appears above the virtual sheet.",
      why: "A menu turns script functions into buttons that non-programmers can find and use.",
      input: "Spreadsheet opened", output: "Operations ▸ Refresh dashboard, Set revenue target…, Show last refresh",
      methods: ["SpreadsheetApp.getUi()", "Ui.createMenu()", "Menu.addItem()", "Menu.addToUi()"], concepts: ["simple triggers", "menus", "functions by name"],
      risks: "The function name is a plain string: a typo is not caught until someone clicks the item (investigation 3).",
      modify: "Add a fourth item, Save snapshot, that calls saveSnapshot() from exercise 5." },
    { id: "h2", title: "Lock, read and find the target", file: "Code.gs", start: "  const lock = LockService.getScriptLock();", end: "    const target = Number(props.getProperty(DASHBOARD_CONFIG.targetProperty)) || DASHBOARD_CONFIG.defaultTarget;",
      explain: "getScriptLock() returns one lock shared by every run of the script. tryLock(10000) waits up to 10 seconds; if someone else is refreshing, it returns false and the run stops with a clear message. The rest of the work is inside try { … } finally { lock.releaseLock(); }, so the lock is always released. The target comes from Script Properties: getProperty returns a string or null, Number() converts it, and || falls back to 10,000 when it is missing.",
      why: "Two refreshes writing the same sheet at once can interleave and leave a mixed result. Properties let people change the target without editing code.",
      input: "REVENUE_TARGET not set", output: "target 10000",
      methods: ["LockService.getScriptLock()", "Lock.tryLock()", "Properties.getProperty()"], concepts: ["concurrency", "try…finally", "defaults"],
      risks: "Number(\"10,000\") is NaN, so a target saved with a comma would silently use the default. setRevenueTarget strips commas before saving.",
      modify: "Read maxTicketAgeDays from a property too, with the config value as the default." },
    { id: "h3", title: "Validate and combine order rows", file: "Code.gs", start: "  for (let i = 1; i < orders.length; i++) {", end: "    byRegion.set(region, round2_((byRegion.get(region) || 0) + amount));",
      explain: "The loop starts at 1 to skip the header; i + 1 is the row number in the sheet. Blank rows are skipped. A row with a date that is not a Date, an amount that is not a positive number or a status not in the configured list becomes an issue such as [\"Orders\", 9, \"Unknown status: Shiped\"], and continue moves to the next row. Valid rows that are cancelled or from another month are ignored. Everything left counts as revenue, per order and per region.",
      why: "The dashboard must never hide bad data. Listing each problem with its row turns \"the numbers look odd\" into a short to-do list.",
      input: "[\"O-1007\", 2026-03-14, \"Fjord AS\", \"North\", 760, \"Shiped\"]", output: "issue: Orders row 9, Unknown status: Shiped",
      methods: ["Array.prototype.includes()", "Utilities.formatDate()", "Map.prototype.set()"], concepts: ["validation", "continue", "row numbers"],
      risks: "Removing the Cancelled check inflates revenue by every cancelled order (investigation 2).",
      modify: "Count Processing orders separately as pipeline instead of revenue." },
    { id: "h4", title: "Write the dashboard in blocks", file: "Code.gs", start: "function writeDashboard_(ss, result, refreshed) {", end: "  sheet.getRange(4, 3, colors.length, 1).setBackgrounds(colors);",
      explain: "sheet.clear() removes old values and colors. The title and refresh time go in A1:B1, the metrics table (Metric | Value | Status) starts at A3, and the region table starts at E3, each with its own setValues() call because the blocks have different sizes. The Status column is colored with one setBackgrounds() call: each status is looked up in STATUS_COLORS, and a blank status gets null (no color).",
      why: "Blocks keep the layout readable and let each table grow without overlapping the other.",
      input: "10 metrics, 3 regions", output: "Dashboard A1:F13 with colored statuses",
      methods: ["Sheet.clear()", "Range.setValues()", "Range.setBackgrounds()", "Range.setFontWeight()"], concepts: ["layout", "conditional colors", "batch writes"],
      risks: "If more regions than metrics appeared, the region block would still fit because it is in its own columns.",
      modify: "Add a third block at H3 with the five most recent orders." },
    { id: "h5", title: "Ask for a target and validate it", file: "Code.gs", start: "function setRevenueTarget() {", end: "  PropertiesService.getScriptProperties().setProperty(DASHBOARD_CONFIG.targetProperty, String(value));",
      explain: "ui.prompt shows a dialog with OK and Cancel. If the user cancels, nothing changes. Otherwise commas and spaces are removed and the text is converted with Number(): \"12,000\" becomes 12000, \"abc\" becomes NaN. !(value > 0) rejects NaN, zero and negatives with an alert. A valid number is saved as a string in Script Properties and confirmed with another alert. In the simulator, a small in-page dialog answers the prompt.",
      why: "Settings typed by people need the same validation as data typed by people.",
      input: "\"12,000\"", output: "REVENUE_TARGET = \"12000\"",
      methods: ["Ui.prompt()", "PromptResponse.getSelectedButton()", "Properties.setProperty()", "Ui.alert()"], concepts: ["dialogs", "input validation", "persistent settings"],
      risks: "Prompts need a person: calling setRevenueTarget from a time-driven trigger would fail.",
      modify: "Also ask for the overdue limit in days and save it as a second property." },
  ],
  buildSteps: [
    { title: "Load the two sources", action: "Open the Data tab and click Load Sample Data.", control: "Load Sample Data", data: "8 orders (one cancelled, one from February, two with problems) and 5 tickets (one Urgent).", expected: "Orders and Tickets sheets.", explain: "Spot the problems before the code does.", checkpoint: { label: "Both sheets are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Orders", rows: 9 }, { type: "rowCount", sheet: "Tickets", rows: 6 }] } },
    { title: "Menu, lock and inputs", action: "Write onOpen() and the start of refreshDashboard(): lock, read both sheets and the target. Run onOpen, then Check Step.", control: "Check Step", code: STAGE2, expected: "An Operations menu; 8 orders, 5 tickets, target 10000 (8000 when the property is set).", explain: "Settings come from Script Properties.", checkpoint: { label: "Menu and inputs work", cases: [{ dataset: "sample", run: "onOpen", expect: [{ type: "menu", name: "Operations", items: MENU }] }, { dataset: "sample", run: "refreshDashboard", expect: [{ type: "log", includes: "8 orders, 5 tickets, target 10000" }] }, { dataset: "sample", ops: [{ op: "setProp", key: "REVENUE_TARGET", value: "8000" }], run: "refreshDashboard", expect: [{ type: "log", includes: "target 8000" }] }] } },
    { title: "Order metrics", action: "In buildDashboard(), validate each order and calculate revenue, orders and regions. Click Check Step.", control: "Check Step", code: STAGE3, expected: "Revenue 8250 (Behind), 4 orders, 1 processing; two order issues.", explain: "Bad rows become issues with their row number.", checkpoint: { label: "Order metrics are correct", cases: [{ dataset: "sample", run: "refreshDashboard", expect: [{ type: "log", includes: '["Revenue this month",8250,"Behind"]' }, { type: "log", includes: '["Orders processing",1,""]' }, { type: "log", includes: '["Orders",9,"Unknown status: Shiped"]' }] }] } },
    { title: "Ticket metrics", action: "Add the ticket loop: open, high priority, oldest age. Click Check Step.", control: "Check Step", code: STAGE4, expected: "3 open, 2 high priority, oldest 13 days (Overdue); 3 issues.", explain: "Whole days between Opened and now.", checkpoint: { label: "Ticket metrics are correct", cases: [{ dataset: "sample", run: "refreshDashboard", expect: [{ type: "log", includes: '["Oldest open ticket (days)",13,"Overdue"]' }, { type: "log", includes: '["Tickets",6,"Unknown priority: Urgent"]' }] }] } },
    { title: "Write the dashboard", action: "Write the Dashboard blocks and Data Issues, save LAST_REFRESH and show a toast. Click Check Step (it runs twice).", control: "Check Step", code: STAGE5, expected: "Dashboard, regions and issues match; LAST_REFRESH is 2026-03-16 09:00.", explain: "Each block has its own range.", checkpoint: { label: "Dashboard matches", cases: [{ dataset: "sample", runs: ["refreshDashboard", "refreshDashboard"], expect: [{ type: "sheetValues", sheet: "Dashboard", range: "A3:C13", values: METRICS }, { type: "sheetValues", sheet: "Dashboard", range: "E3:F6", values: REGIONS }, { type: "sheetValues", sheet: "Data Issues", values: ISSUES }, { type: "prop", key: "LAST_REFRESH", value: "2026-03-16 09:00" }, { type: "format", sheet: "Dashboard", a1: "C12", key: "background", value: "#f4cccc" }, { type: "unchanged", sheet: "Orders" }] }] } },
    { title: "Settings dialogs", action: "Add setRevenueTarget() and showLastRefresh(). Click Check Step (it answers the prompt with 12,000, then abc).", control: "Check Step", code: "@solution", expected: "12,000 is saved as 12000; abc is rejected with an alert.", explain: "Validate typed settings too.", checkpoint: { label: "Dialogs work", cases: [{ dataset: "sample", run: "setRevenueTarget", prompts: ["12,000"], expect: [{ type: "prop", key: "REVENUE_TARGET", value: "12000" }, { type: "alert", includes: "now 12000" }] }, { dataset: "sample", run: "setRevenueTarget", prompts: ["abc"], expect: [{ type: "alert", includes: "Please enter a positive number" }, { type: "return", value: "invalid" }] }, { dataset: "sample", run: "showLastRefresh", expect: [{ type: "alert", includes: "has not been refreshed yet" }] }] } },
  ],
  trace: `function trace(sheets) {
  const O = sheets.Orders || [], T = sheets.Tickets || [];
  const iso = v => typeof v === "string" ? v : (v && v.getTime ? new Date(v.getTime() - 5 * 3600000).toISOString().slice(0, 10) : String(v));
  const ok = v => /^\\d{4}-\\d{2}-\\d{2}/.test(iso(v));
  const steps = []; let revenue = 0, issues = 0;
  O.slice(1).forEach((r, i) => {
    const [id, date, cust, region, amount, status] = r; if (!id) return;
    let d;
    if (!ok(date)) { issues++; d = "issue: date"; }
    else if (typeof amount !== "number" || amount <= 0) { issues++; d = "issue: amount " + JSON.stringify(amount); }
    else if (!["Shipped", "Processing", "Cancelled"].includes(status)) { issues++; d = "issue: status " + status; }
    else if (status === "Cancelled") d = "cancelled → ignored";
    else if (iso(date).slice(0, 7) !== "2026-03") d = "other month → ignored";
    else { revenue += amount; d = "+" + amount + " (" + region + ")"; }
    steps.push({ label: "Orders row " + (i + 2) + ": " + id, detail: d, state: "revenue " + revenue + ", issues " + issues });
  });
  let open = 0;
  T.slice(1).forEach((r, i) => {
    const [id, opened, cust, pr, status] = r; if (!id) return;
    let d;
    if (!ok(opened)) { issues++; d = "issue: opened"; }
    else if (!["Low", "Medium", "High"].includes(pr)) { issues++; d = "issue: priority " + pr; }
    else if (status === "Closed") d = "closed → ignored";
    else { open++; d = "open, " + pr + ", opened " + iso(opened); }
    steps.push({ label: "Tickets row " + (i + 2) + ": " + id, detail: d, state: "open " + open + ", issues " + issues });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Lower the target", start: "sample", predict: { question: "Set the REVENUE_TARGET property to 8000. What does the revenue status say?", choices: ["Behind", "On target", "Overdue"], answer: "On target" }, change: "Set Script Property REVENUE_TARGET = 8000.", ops: [{ op: "setProp", key: "REVENUE_TARGET", value: "8000" }], run: "refreshDashboard", expected: "103.1% of target, On target (green).", expect: [{ type: "cell", sheet: "Dashboard", a1: "C4", value: "On target" }, { type: "cell", sheet: "Dashboard", a1: "B6", value: 103.1 }], explain: "Settings in Script Properties change the result without touching code." },
    { id: "e2", title: "Fix a typo in the data", start: "sample", predict: { question: "Correct Shiped to Shipped in Orders!F9. What is the revenue?", choices: ["8250", "9010", "8490", "10810"], answer: "9010" }, change: "Set Orders!F9 to Shipped.", ops: [{ op: "setCell", sheet: "Orders", a1: "F9", value: "Shipped" }], run: "refreshDashboard", expected: "Revenue 9010, North 3860, 2 data issues.", expect: [{ type: "cell", sheet: "Dashboard", a1: "B4", value: 9010 }, { type: "cell", sheet: "Dashboard", a1: "B13", value: 2 }], explain: "The Data Issues list is a to-do list: each fix makes the dashboard more accurate." },
    { id: "e3", title: "Close the oldest ticket", start: "sample", predict: { question: "Close T-501 (opened 3 March). How old is the oldest open ticket now?", choices: ["13", "6", "4", "0"], answer: "6" }, change: "Set Tickets!E2 to Closed.", ops: [{ op: "setCell", sheet: "Tickets", a1: "E2", value: "Closed" }], run: "refreshDashboard", expected: "Oldest open ticket 6 days, OK; 2 open, 1 high priority.", expect: [{ type: "sheetValues", sheet: "Dashboard", range: "B12:C12", values: [[6, "OK"]] }, { type: "cell", sheet: "Dashboard", a1: "B10", value: 2 }], explain: "Ages are recalculated from Opened and the current time on every refresh." },
    { id: "e4", title: "Relax the overdue limit", start: "sample", predict: { question: "Change maxTicketAgeDays to 14. What status does the 13-day ticket get?", choices: ["Overdue", "OK", "Attention"], answer: "OK" }, change: "Edit DASHBOARD_CONFIG.maxTicketAgeDays.", patches: [{ file: "Code.gs", find: "maxTicketAgeDays: 7,", replace: "maxTicketAgeDays: 14," }], run: "refreshDashboard", expected: "Oldest open ticket 13 days, OK (green).", expect: [{ type: "cell", sheet: "Dashboard", a1: "C12", value: "OK" }, { type: "format", sheet: "Dashboard", a1: "C12", key: "background", value: "#d9ead3" }], explain: "Service levels are configuration, not logic." },
    { id: "e5", title: "Accept a new priority", start: "sample", predict: { question: "Add Urgent to the allowed priorities. How many open tickets are there?", choices: ["3", "4", "5"], answer: "4" }, change: "Edit DASHBOARD_CONFIG.priorities.", patches: [{ file: "Code.gs", find: "priorities: [\"Low\", \"Medium\", \"High\"],", replace: "priorities: [\"Low\", \"Medium\", \"High\", \"Urgent\"]," }], run: "refreshDashboard", expected: "4 open tickets; 2 data issues.", expect: [{ type: "cell", sheet: "Dashboard", a1: "B10", value: 4 }, { type: "log", includes: '"issues":2' }], explain: "Whether Urgent is a typo or a new priority is a business decision; the config records it." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the dashboard", objective: "Follow the numbers for the sample data.", instructions: "Use the trace and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["2400 + 1250 + 3100 + 1500.", "Look at O-1003's status.", "Which service keeps values between runs?"], verify: { answers: [{ q: "What is the revenue this month?", accept: ["8250", "8,250"] }, { q: "Why is O-1003 not counted?", accept: ["cancelled", "it is cancelled", "status cancelled", "canceled"] }, { q: "Where is the revenue target stored?", accept: ["script properties", "PropertiesService", "properties", "REVENUE_TARGET", "script property"] }] }, solution: { text: "8250; it is Cancelled; in Script Properties (REVENUE_TARGET)." }, explanation: "The trace shows why each row counts, is ignored or is an issue." },
    { id: "x2", kind: "modify", title: "Add a Close status", objective: "Change a status rule.", instructions: "Revenue status: On target from 100%, Close from 80%, otherwise Behind.", starter: { dataset: "sample", code: "solution" }, expected: "82.5% shows Close; with a target of 20000 it shows Behind.", hints: ["Find percent >= 100 ? … in buildDashboard.", "Chain a second ternary: percent >= 80 ? \"Close\" : \"Behind\".", "STATUS_COLORS can get a Close color too (optional)."], verify: { cases: [{ dataset: "sample", run: "refreshDashboard", expect: [{ type: "cell", sheet: "Dashboard", a1: "C4", value: "Close" }] }, { dataset: "sample", ops: [{ op: "setProp", key: "REVENUE_TARGET", value: "20000" }], run: "refreshDashboard", expect: [{ type: "cell", sheet: "Dashboard", a1: "C4", value: "Behind" }] }] }, solution: { patches: [{ file: "Code.gs", find: "percent >= 100 ? \"On target\" : \"Behind\"", replace: "percent >= 100 ? \"On target\" : percent >= 80 ? \"Close\" : \"Behind\"" }] }, explanation: "Status rules are one line; tests with two targets check both branches." },
    { id: "x3", kind: "build", title: "Count customers", objective: "Add a metric.", instructions: "Add a Customers this month metric (distinct customers among counted orders) right after Orders this month.", starter: { dataset: "sample", code: "solution" }, expected: "Customers this month 3 (Acme Co ordered twice); Data issues moves to row 14.", hints: ["const customers = new Set(); next to byRegion.", "customers.add(customer) where orderCount++ is.", "Insert [\"Customers this month\", customers.size, \"\"] after the Orders this month row."], verify: { cases: [{ dataset: "sample", run: "refreshDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", range: "A8:B8", values: [["Customers this month", 3]] }, { type: "cell", sheet: "Dashboard", a1: "A14", value: "Data issues" }, { type: "format", sheet: "Dashboard", a1: "C14", key: "background", value: "#f4cccc", label: "Colors follow the rows" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "  const byRegion = new Map();\n", replace: "  const byRegion = new Map();\n  const customers = new Set();\n" },
      { file: "Code.gs", find: "    orderCount++;\n", replace: "    orderCount++;\n    customers.add(customer);\n" },
      { file: "Code.gs", find: "    [\"Orders this month\", orderCount, \"\"],\n", replace: "    [\"Orders this month\", orderCount, \"\"],\n    [\"Customers this month\", customers.size, \"\"],\n" },
    ] }, explanation: "Because colors are built from the metrics array, the new row is colored correctly without other changes." },
    { id: "x4", kind: "test", title: "Test In progress tickets", objective: "Protect the open-ticket rule.", instructions: "Add a test: a High ticket with status In progress counts as open. Verify runs your tests on the real code and on a version that only counts status Open.", starter: { dataset: "sample", code: "solution" }, expected: "7 passed, 0 failed; the broken version fails.", hints: ["Copy the closed tickets test.", "buildDashboard([O_HEAD], [T_HEAD, [\"T1\", d(12), \"A\", \"High\", \"In progress\"]], 1000, NOW, TZ)", "Expect r.stats.openTickets to be 1."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "    if (status === \"Closed\") continue;", replace: "    if (status !== \"Open\") continue;" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the broken rule" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: '    test_("ticket age is in whole days"', replace: "    test_(\"in progress tickets are open\", () => {\n      const r = buildDashboard([O_HEAD], [T_HEAD, [\"T1\", d(12), \"A\", \"High\", \"In progress\"]], 1000, NOW, TZ);\n      assertEqual_(r.stats.openTickets, 1);\n    }),\n    test_(\"ticket age is in whole days\"" }] }, explanation: "\"Open\" means \"not closed\". The test documents that definition." },
    { id: "x5", kind: "extend", title: "Keep a history", objective: "Reuse buildDashboard() to track numbers over time.", instructions: "Add saveSnapshot(): append Time | Revenue | Open tickets | Data issues to a History sheet (create it with a header the first time). Verify runs it twice.", starter: { dataset: "sample", code: "solution" }, expected: "History has a header and two rows: 2026-03-16 09:00, 8250, 3, 3.", hints: ["Calculate with buildDashboard(readTable_(…), readTable_(…), target, now, tz).", "Create the sheet and appendRow() the header only if it does not exist.", "appendRow() adds one row at the bottom each run."], verify: { cases: [{ dataset: "sample", runs: ["saveSnapshot", "saveSnapshot"], expect: [{ type: "rowCount", sheet: "History", rows: 3 }, { type: "sheetValues", sheet: "History", range: "A1:D2", values: [["Time", "Revenue", "Open tickets", "Data issues"], ["2026-03-16 09:00", 8250, 3, 3]] }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Menu item: shows when the dashboard was last refreshed. */", replace: SNAPSHOT_FN }] }, explanation: "History is the one sheet that is appended to instead of rebuilt; a time-driven trigger could call saveSnapshot daily." },
  ],
  investigations: [
    { id: "d1", title: "Revenue dropped by 2,400", scenario: "Monday's dashboard shows revenue of 5,850, but Acme's 2,400 order on 2 March definitely shipped.", start: "sample", ops: [{ op: "setCell", sheet: "Orders", a1: "F3", value: "shipped" }], expected: "Revenue 8250; 3 data issues.", actual: "Ran without an error, but revenue is 5850 and Data issues shows 4.", symptoms: ["Data Issues has a new row: Orders 3, Unknown status: shipped.", "East revenue dropped to 1500.", "The order looks correct at a glance."], objective: "Find why one order is not counted.", hints: ["Open the Data Issues sheet.", "Compare shipped with the allowed statuses.", "includes() is case-sensitive."], cause: { question: "What is the cause?", options: ["The order is from February", "The status is typed in lower case, which is not an allowed status, so the row is reported as an issue", "The amount is text", "The target changed"], answer: 1 }, verify: { note: "Retype the status in Orders!F3 as Shipped (Data tab), then Verify Fix.", cases: [{ useCurrentState: true, run: "refreshDashboard", expect: [{ type: "cell", sheet: "Dashboard", a1: "B4", value: 8250 }, { type: "log", equals: LOG }] }] }, fix: { ops: [{ op: "setCell", sheet: "Orders", a1: "F3", value: "Shipped" }] }, explanation: "The dashboard did not hide the problem: it listed it with its row number.", prevention: "Add a drop-down (data validation list) to the Status column, or compare statuses case-insensitively on purpose." },
    { id: "d2", title: "Revenue is too high", scenario: "Finance says the dashboard's revenue of 9,230 is 980 more than what was actually sold this month.", start: "sample", patches: [{ file: "Code.gs", find: "    if (status === \"Cancelled\" || Utilities.formatDate(date, tz, \"yyyy-MM\") !== month) continue;", replace: "    if (Utilities.formatDate(date, tz, \"yyyy-MM\") !== month) continue;" }], expected: "Revenue 8250.", actual: "Ran without an error, but revenue is 9230 and East shows 4880.", symptoms: ["980 is exactly the cancelled Cobalt order.", "Orders this month is 5 instead of 4.", "No data issue is reported."], objective: "Find which rule went missing.", hints: ["Which order is worth 980?", "What is its status?", "Where should cancelled orders be skipped?"], cause: { question: "What is the cause?", options: ["The February order is counted", "The Cancelled check was removed, so cancelled orders count as revenue", "Processing orders are double counted", "The target is wrong"], answer: 1 }, verify: { note: "Restore the Cancelled check in buildDashboard(), then Verify Fix.", cases: [{ dataset: "sample", run: "refreshDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", range: "A3:C13", values: METRICS }, { type: "log", equals: LOG }] }] }, fix: { solution: true }, explanation: "A business rule lived in one condition; a tidy-up removed it without any error.", prevention: "Keep the \"revenue excludes cancelled orders\" unit test, and compare the dashboard with an expected table after changes." },
    { id: "d3", title: "The menu item does nothing", scenario: "After someone edited onOpen(), Operations → Refresh dashboard shows an error instead of refreshing.", start: "sample", patches: [{ file: "Code.gs", find: ".addItem(\"Refresh dashboard\", \"refreshDashboard\")", replace: ".addItem(\"Refresh dashboard\", \"refreshDashbord\")" }], run: "onOpen", expected: "Refresh dashboard → refreshDashboard.", actual: "The menu appears, but clicking Refresh dashboard fails: Script function not found: refreshDashbord.", symptoms: ["onOpen runs without an error.", "The other two menu items work.", "Running refreshDashboard from the function list works."], objective: "Find why the menu cannot find the function.", hints: ["Compare the second argument of addItem with the function name.", "Function names in menus are plain strings.", "Look closely at the spelling."], cause: { question: "What is the cause?", options: ["onOpen did not run", "The function name in addItem() is misspelled (refreshDashbord), and strings are not checked until the item is clicked", "Menus need a separator", "The lock is held"], answer: 1 }, verify: { note: "Fix the function name in onOpen(), then Verify Fix (it runs onOpen and checks the menu).", cases: [{ dataset: "sample", run: "onOpen", expect: [{ type: "menu", name: "Operations", items: MENU }] }] }, fix: { patches: [{ file: "Code.gs", find: ".addItem(\"Refresh dashboard\", \"refreshDashbord\")", replace: ".addItem(\"Refresh dashboard\", \"refreshDashboard\")" }] }, explanation: "Menus refer to functions by name. A typo is only discovered when someone clicks.", prevention: "Click every menu item after changing onOpen(), or test the menu as this investigation does." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is the revenue target stored in Script Properties instead of in DASHBOARD_CONFIG?", options: ["People can change it from the menu without editing code", "Properties are faster", "Constants cannot hold numbers", "It is required for menus"], answer: 0, explain: "The config holds the default; the property holds the current value chosen by a person.", misconception: "Properties store strings, so the value is converted with Number().", codeRef: "h2", concept: "Persistent settings" },
    { id: "q2", category: "concept", type: "mc", q: "Why are bad rows listed on Data Issues instead of simply skipped?", options: ["So people can see and fix them; skipped rows would make the dashboard look right when it is not", "To make the dashboard longer", "Because Apps Script cannot skip rows", "To slow down the refresh"], answer: 0, explain: "Every issue has a sheet and row number, which makes it a to-do item.", misconception: "Skipping bad data silently is not the same as handling it.", codeRef: "h3", concept: "Data quality" },
    { id: "q3", category: "method", type: "mc", q: "What does lock.tryLock(10000) return if another refresh is still running after 10 seconds?", options: ["false", "true", "It throws immediately", "null"], answer: 0, explain: "tryLock returns false; waitLock would throw instead.", misconception: "tryLock does not stop the other run; it only waits for it.", codeRef: "h2", concept: "LockService" },
    { id: "q4", category: "method", type: "mc", q: "In addItem(\"Refresh dashboard\", \"refreshDashboard\"), what is the second argument?", options: ["The name of the function to run, as a string", "The function itself", "The menu's name", "A keyboard shortcut"], answer: 0, explain: "Menus store the name and look the function up when clicked.", misconception: "Passing the function itself (without quotes) does not work.", codeRef: "h1", concept: "Menus" },
    { id: "q5", category: "prediction", type: "predict", q: "If O-1004 (3,100, Processing) changes to Cancelled, what is the revenue?", answer: "5150", accept: ["5150", "5,150"], explain: "8250 − 3100.", misconception: "Processing orders count as revenue in this dashboard; cancelled ones do not.", codeRef: "h3", concept: "Revenue rules" },
    { id: "q6", category: "prediction", type: "predict", q: "T-503 was opened on 10 March. How many whole days old is it at 09:00 on 16 March?", answer: "6", accept: ["6", "six"], explain: "6 days and 9 hours, rounded down by Math.floor.", misconception: "Partial days are not rounded up.", codeRef: "h3", concept: "Date arithmetic" },
    { id: "q7", category: "debugging", type: "error", q: "Running refreshDashboard from a time-driven trigger works, but setRevenueTarget from a trigger fails. Why?", options: ["Ui.prompt needs a person using the spreadsheet; triggers have no user interface", "Properties cannot be written by triggers", "The lock is held", "Menus are missing"], answer: 0, explain: "Ui methods only work when someone has the file open.", misconception: "refreshDashboard uses toast(), which is simply ignored without a user; prompts cannot be.", codeRef: "h5", concept: "UI context" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does buildDashboard() receive now and tz as parameters?", options: ["Tests can use a fixed moment and time zone, so results never depend on when they run", "new Date() is unavailable inside it", "It saves memory", "Apps Script requires it"], answer: 0, explain: "Tests.gs passes NOW = 16 March 2026 09:00.", misconception: "Hidden inputs like the current time make tests flaky.", codeRef: "h3", concept: "Pure functions" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the menu line to add a snapshot item: .addItem(\"Save snapshot\", ____)", answer: "\"saveSnapshot\"", accept: ["\"saveSnapshot\"", "'saveSnapshot'", "saveSnapshot"], explain: "The function name as a string.", misconception: "The label and the function name are different things.", codeRef: "h1", concept: "Menus" },
    { id: "q10", category: "transfer", type: "short", q: "Which two or three lists in your work would you combine into one dashboard, and which metric would go first?", answer: "For example: projects and timesheets (hours vs budget), donations and events (revenue by campaign), enrollments and attendance (at-risk students), purchase orders and invoices (unpaid amounts).", rubric: ["Names at least two related data sources", "Names a headline metric and its target", "Says which data problems should be listed"], explain: "The same structure (sources → validated metrics → issues → dashboard) applies to any operational reporting.", misconception: "A dashboard is more than a chart: rules and data quality come first.", codeRef: "h3", concept: "Pattern transfer" },
  ],
  prompts: prompts({
    app: "Operations dashboard", focus: "how the two datasets are validated and combined, and how settings are stored",
    planVars: { SOURCES: "Orders (Order ID, Date, Customer, Region, Amount, Status) and Tickets (Ticket ID, Opened, Customer, Priority, Status)" },
    planTask: "I want a Google Apps Script dashboard that combines {{SOURCES}} into revenue against a target, order and ticket metrics and a list of data problems, with a custom menu and settings in Script Properties.",
    modifyVars: { FEATURES: "A daily snapshot to a History sheet from a time-driven trigger; a month selector; a chart of revenue by region" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "History, months and charts", modifyWhen: "When the dashboard should show trends, not just today.",
    symptom: "The dashboard's revenue is higher than finance's number",
    constraints: "Never change Orders or Tickets; keep the lock; Ui calls only in menu functions; the sample dashboard must stay identical",
  }),
  tests: [
    { id: "t1", name: "Sample data produces the expected metrics", kind: "local", dataset: "sample", run: "refreshDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", range: "A3:C13", values: METRICS }], explain: "Revenue, orders, tickets, issues." },
    { id: "t2", name: "Regions, data issues and log", kind: "local", dataset: "sample", run: "refreshDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", range: "E3:F6", values: REGIONS }, { type: "sheetValues", sheet: "Data Issues", values: ISSUES }, { type: "log", equals: LOG }], explain: "Second block and the issue list." },
    { id: "t3", name: "onOpen adds the Operations menu", kind: "local", dataset: "sample", run: "onOpen", expect: [{ type: "menu", name: "Operations", items: MENU }], explain: "Menu items point at real function names." },
    { id: "t4", name: "Refresh saves LAST_REFRESH, colors statuses and shows a toast", kind: "local", dataset: "sample", run: "refreshDashboard", expect: [{ type: "prop", key: "LAST_REFRESH", value: "2026-03-16 09:00" }, { type: "toast", includes: "Revenue 8250 of 10000" }, { type: "format", sheet: "Dashboard", a1: "C4", key: "background", value: "#fff2cc" }], explain: "State and feedback." },
    { id: "t5", name: "The target property is used", kind: "local", dataset: "sample", ops: [{ op: "setProp", key: "REVENUE_TARGET", value: "8000" }], run: "refreshDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", range: "B4:C6", values: [[8250, "On target"], [8000, ""], [103.1, ""]] }], explain: "Settings without code changes." },
    { id: "t6", name: "setRevenueTarget validates input", kind: "local", dataset: "sample", run: "setRevenueTarget", prompts: ["-5"], expect: [{ type: "return", value: "invalid" }, { type: "alert", includes: "Please enter a positive number" }], explain: "Negative numbers are rejected; nothing is saved." },
    { id: "t7", name: "Cancel leaves the target unchanged", kind: "local", dataset: "sample", run: "setRevenueTarget", prompts: [null], expect: [{ type: "return", value: "cancelled" }], explain: "Cancel is not an error." },
    { id: "t8", name: "Invalid rows only: every row is an issue", kind: "local", dataset: "invalid", run: "refreshDashboard", expect: [{ type: "sheetValues", sheet: "Data Issues", values: [["Sheet", "Row", "Problem"], ["Orders", 2, "Date is not a date"], ["Orders", 3, "Amount is not a positive number"], ["Orders", 4, "Unknown status: Returned"], ["Tickets", 2, "Opened is not a date"]] }, { type: "sheetValues", sheet: "Dashboard", range: "E3:F4", values: [["Region", "Revenue"], ["(none)", 0]] }], explain: "No revenue, no division by zero, every problem listed." },
    { id: "t9", name: "Missing Orders sheet stops with a clear error and releases the lock", kind: "local", dataset: "noOrders", run: "refreshDashboard", expect: [{ type: "throws", message: "Orders sheet not found." }, { type: "sheetExists", sheet: "Dashboard", not: true }], explain: "finally releases the lock even on failure." },
    { id: "t10", name: "Larger dataset and repeated runs", kind: "local", dataset: "larger", runs: ["refreshDashboard", "refreshDashboard"], expect: [{ type: "log", equals: '{"revenue":11090,"target":10000,"openTickets":5,"issues":4}' }, { type: "sheetValues", sheet: "Dashboard", range: "B12:C12", values: [[24, "Overdue"]] }, { type: "unchanged", sheet: "Orders" }, { type: "unchanged", sheet: "Tickets" }], explain: "More regions, a February ticket, a negative amount." },
    { id: "t11", name: "No tickets: zero open, oldest 0", kind: "local", dataset: "noTickets", run: "refreshDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", range: "B10:C12", values: [[0, ""], [0, "OK"], [0, "OK"]] }], explain: "Boundary condition." },
    { id: "t12", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 6 }], explain: "Unit tests." },
    { id: "t13", name: "Setup does not overwrite existing sheets", kind: "local", dataset: "sample", run: "setupOperations", expect: [{ type: "return", value: "skipped" }, { type: "unchanged", sheet: "Orders" }], explain: "Setup functions must detect existing resources." },
    { id: "t14", name: "Real Sheets: menu, dialogs and properties", kind: "manual", manual: "In a real Google Sheet, reload the spreadsheet and confirm the Operations menu appears (after the first authorization). Use Set revenue target… with 12,000, then Refresh dashboard and check the target. Open Project Settings → Script Properties and confirm REVENUE_TARGET and LAST_REFRESH.", explain: "Menus, dialogs, authorization and properties are platform behavior." },
  ],
  extension: {
    title: "Daily history and a revenue chart",
    brief: "Record a snapshot every morning with a time-driven trigger, and add a chart of revenue by region to the Dashboard.",
    requirements: ["saveSnapshot() appends Time, Revenue, Open tickets and Data issues to History.", "installDailyTrigger() creates one time-driven trigger at 7:00 and never a duplicate.", "A column chart of the region block is created once and updated on refresh.", "The menu gets Save snapshot and Install daily snapshot items."],
    acceptance: ["Running installDailyTrigger twice leaves one trigger.", "History grows by one row per snapshot and is never cleared.", "The chart shows the same numbers as E3:F6."],
    hints: ["ScriptApp.getProjectTriggers() lists existing triggers; check getHandlerFunction().", "ScriptApp.newTrigger(\"saveSnapshot\").timeBased().everyDays(1).atHour(7).create().", "sheet.newChart().asColumnChart().addRange(…).setPosition(…).build(), then insertChart or updateChart."],
  },
  reflection: ["Which metric on your own dashboard would people look at first?", "Who should be allowed to change the target?", "What should happen when Data issues is not zero?", "Which other settings would you move into Script Properties?", "What would you add to make the dashboard trustworthy for your manager?"],
  reliability: {
    runTwice: "Dashboard and Data Issues are cleared and rebuilt each run (tests t10 and t4).",
    missingData: "Missing sheets stop the run (and the lock is released). Bad rows are listed on Data Issues. No orders gives zero revenue and a blank average; no tickets gives zeros.",
    serviceFails: "Sources are never written. The lock prevents overlapping refreshes; if a run fails half-way, run it again.",
    permissions: "Spreadsheet access for the bound file only (@OnlyCurrentDoc). Properties and locks need no extra scopes.",
    resources: "Creates or rewrites Dashboard and Data Issues; writes REVENUE_TARGET (when set) and LAST_REFRESH to Script Properties.",
    recovery: "Fix the rows listed on Data Issues and refresh. Delete the properties to return to the default target.",
  },
  install: boundInstall({
    files: ["Code.gs", "Tests.gs (optional)", "Setup.gs (optional)"],
    data: "Create Orders and Tickets sheets and paste the sample CSVs into A1, or run setupOperations from Setup.gs. Change the dates to the current month in a real spreadsheet.",
    run: "onOpen",
    verify: "Reload the spreadsheet: the Operations menu appears. Choose Operations → Refresh dashboard; the Dashboard and Data Issues sheets appear and a toast confirms the refresh.",
    troubleshoot: [
      { problem: "No Operations menu", fix: "Reload the spreadsheet, or run onOpen once from the editor. Simple triggers do not run for view-only users." },
      { problem: "Script function not found: …", fix: "The second argument of addItem() must match a function name exactly." },
      { problem: "Revenue is 0 in a real spreadsheet", fix: "The sample dates are March 2026. Change them to the current month." },
    ],
    scriptProperties: "Optional. REVENUE_TARGET is set from Operations → Set revenue target… (default 10000); LAST_REFRESH is written by each refresh. Both appear in Project Settings → Script Properties.",
    reset: "Delete Dashboard and Data Issues, and remove REVENUE_TARGET and LAST_REFRESH in Project Settings → Script Properties. Orders and Tickets are never changed.",
  }),
  recording: {
    hook: "In this lesson we'll build a complete operations dashboard in Google Apps Script: a custom menu, settings in Script Properties, metrics from two datasets, color-coded statuses and a list of every data problem.",
    objectives: ["Add a custom menu with onOpen", "Store settings in Script Properties", "Combine and validate two datasets", "Write a dashboard in blocks", "Use a lock and a validated prompt"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Monday-morning numbers copied by hand.", expected: "The dashboard preview.", action: { tab: "overview" } },
      { title: "Two sources", show: "Orders and Tickets.", click: "Data tab → Orders", type: "", highlight: "", explain: "Spot the typo, the blank amount and Urgent.", expected: "8 orders.", action: { tab: "data", sheet: "Orders" } },
      { title: "The menu", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "onOpen and functions by name.", expected: "onOpen highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Lock and settings", show: "Card 2.", click: "Card 2", type: "", highlight: "h2", explain: "One refresh at a time; target from properties.", expected: "Lock highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "Orders.", click: "", type: "", highlight: "", explain: "Ask: what is this month's revenue? (8,250)", expected: "Viewers predict.", action: { tab: "data", sheet: "Orders" } },
      { title: "Validate and combine", show: "Card 3 and the trace.", click: "Card 3, Step Through Example", type: "", highlight: "h3", explain: "Counted, ignored or an issue.", expected: "Row-by-row decisions.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Refresh", show: "Run tab.", click: "Run Application, Dashboard", type: "", highlight: "", explain: "Metrics, statuses, regions.", expected: "8,250 Behind; 13 days Overdue.", action: { tab: "run", run: "refreshDashboard", sheet: "Dashboard" } },
      { title: "Data issues", show: "Data Issues sheet.", click: "Data Issues tab of the virtual sheet", type: "", highlight: "", explain: "Every problem with its row.", expected: "3 issues.", action: { tab: "run", sheet: "Data Issues" } },
      { title: "Change the target", show: "Experiment 1.", click: "Experiments → Lower the target", type: "", highlight: "", explain: "Settings without code.", expected: "On target.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → History, months and charts", type: "", highlight: "", explain: "Ask for history and a chart, then verify.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a complete operations dashboard: a custom menu, settings in Script Properties, two validated datasets combined into metrics with colored statuses, a Data Issues list and a lock that keeps refreshes safe. That completes Collection 1. Try it with your own lists.",
    optional: "Misspell the function name in onOpen and show the menu error (investigation 3).",
    real: realSteps("Orders", "onOpen", "Also create Tickets. Reload the spreadsheet, then use Operations → Refresh dashboard and Set revenue target…."),
  },
  publication: {
    title: "Google Apps Script Tutorial — Build an Operations Dashboard with a Custom Menu, Settings and Data Checks in Google Sheets",
    alt: "Combine Orders and Tickets into a Dashboard with Apps Script",
    thumbnail: "A dashboard with colored statuses, a revenue by region block and an Operations menu, text \"One click Monday report\".",
    chapters: ["Monday reporting", "Two sources", "A custom menu", "Settings in Script Properties", "Lock the refresh", "Validate and combine", "Dashboard blocks", "Data issues", "Settings dialog", "Debug a menu typo", "Extend with AI"],
  },
  officialReferences: [
    { label: "Custom menus in Google Workspace", url: "https://developers.google.com/apps-script/guides/menus" },
    { label: "Simple triggers (onOpen)", url: "https://developers.google.com/apps-script/guides/triggers" },
    { label: "Properties service", url: "https://developers.google.com/apps-script/guides/properties" },
    { label: "LockService", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
    { label: "Dialogs and sidebars (Ui.prompt)", url: "https://developers.google.com/apps-script/guides/dialogs" },
  ],
  glossary: [
    ["Dashboard", "A sheet that summarizes key metrics from several sources in one place."],
    ["Simple trigger", "A function with a reserved name, such as onOpen, that runs automatically on an event."],
    ["Custom menu", "A menu added to the spreadsheet by a script, whose items run functions."],
    ["Script Properties", "Key/value strings stored with the script and shared by all its users."],
    ["Lock", "A mechanism that lets only one execution run a section of code at a time."],
    ["Data issue", "A source row that fails validation, listed with its sheet and row."],
    ["Metric", "A single number that measures something, such as revenue this month."],
    ["Toast", "A small, temporary message in the corner of the spreadsheet."],
  ],
};
