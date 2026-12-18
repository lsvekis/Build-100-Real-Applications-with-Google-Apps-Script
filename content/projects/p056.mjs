// Project 56 — Interactive Inventory Management Web Application. Authored lesson content.
// Source code lives in collections/06-web-applications/project-056-inventory-management-web-app/.
import fs from "node:fs";
import { webInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/06-web-applications/project-056-inventory-management-web-app/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s56.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { validateAdjustment: S.validateAdjustment, applyChange: S.applyChange });
const STAGE3 = stubFunctions(SRC, { applyChange: S.applyChange });

const H = ["SKU", "Name", "Category", "Qty", "Reorder at", "Location"];
const ITEMS = [H,
  ["CBL-101", "USB-C cable 1 m", "Cables", 42, 20, "A1"],
  ["HDM-120", "HDMI cable 2 m", "Cables", 18, 20, "A2"],
  ["KBD-210", "Wireless keyboard", "Peripherals", 6, 8, "B2"],
  ["MON-300", "27-inch monitor", "Displays", 12, 4, "C1"],
  ["MSE-115", "Optical mouse", "Peripherals", 3, 10, "B2"]];
const MOVES = [["Date", "SKU", "Change", "Reason", "By", "Balance"],
  ["2026-03-12", "CBL-101", 20, "Received", "ana@example.com", 42],
  ["2026-03-13", "MSE-115", -2, "Sold", "ben@example.com", 3]];
const LARGER = ITEMS.concat([
  ["  hdm-121 ", "HDMI cable 5 m", "Cables", "", 5, "A2"],
  ["", "", "", "", "", ""],
  ["PRN-400", "Label printer", "Peripherals", 2, 1, "D3"],
  ["SSD-500", "1 TB SSD", "Storage", 0, 2, "C3"]]);
const ds = (label, sheets) => ({ label, sheets });
const it = (sku, name, category, qty, reorder, location) => ({ sku, name, category, qty, reorder, location, low: qty <= reorder });
const ALL_ITEMS = [it("CBL-101", "USB-C cable 1 m", "Cables", 42, 20, "A1"), it("HDM-120", "HDMI cable 2 m", "Cables", 18, 20, "A2"), it("KBD-210", "Wireless keyboard", "Peripherals", 6, 8, "B2"), it("MON-300", "27-inch monitor", "Displays", 12, 4, "C1"), it("MSE-115", "Optical mouse", "Peripherals", 3, 10, "B2")];
const ALL = { items: ALL_ITEMS, shown: 5, total: 5, low: 3 };
const CABLES = { items: ALL_ITEMS.slice(0, 2), shown: 2, total: 5, low: 3 };
const RECEIVE = { sku: "kbd-210", reason: "Received", change: "10" };
const OVERSELL = { sku: "MSE-115", reason: "Sold", change: "5" };
const SELL = { sku: "MON-300", reason: "Sold", change: "2" };
const NEW = { sku: "tbl-050", name: "Tablet stand", category: "Accessories", location: "D1", qty: "8", reorder: "3" };
const item = (a1, value) => ({ type: "cell", sheet: "Items", a1, value });
const move = (a1, value) => ({ type: "cell", sheet: "Movements", a1, value });
const rows = (sheet, n) => ({ type: "rowCount", sheet, rows: n });
const PAGE = { type: "html", kind: "webapp", title: "Inventory", includes: ["<h1>Inventory</h1>", "<option>Received</option><option>Sold</option><option>Damaged</option><option>Count correction</option>", "id=\"move-form\"", "id=\"item-form\""] };
const LOW_FN = `/** Called from the page: one line per low-stock item, for a reorder list. */
function getLowStock() {
  return itemRows_().map(toItem).filter(it => it.low)
    .map(it => it.sku + " " + it.name + " (" + it.qty + "/" + it.reorder + ")");
}`;
const TRACE = JSON.stringify([
  ["Browser", "Opens the web app", "doGet() returns Inventory.html; the script calls searchItems(\"\", false)"],
  ["Server", "searchItems()", "5 items by SKU; HDM-120, KBD-210 and MSE-115 are at or below their reorder level"],
  ["Browser", "Move on KBD-210, Received 10", "adjustStock(form) under the script lock"],
  ["Server", "validateAdjustment() → applyChange(6, 10)", "Items!D4 = 16; Movements row 4: KBD-210, 10, Received, 16"],
  ["Browser", "Sold 5 of MSE-115", "applyChange(3, -5) throws: Only 3 in stock: cannot remove 5."],
  ["Browser", "Create TBL-050 with 8", "Items row 7 and a Received movement of 8"],
]);

export default {
  number: 56,
  difficulty: "Intermediate",
  learningMinutes: 75,
  quickVideoMinutes: 12,
  completeVideoMinutes: 28,
  description: "An inventory web app for an Items sheet with a Movements log. People search items, filter to low stock, create items and record stock movements with a reason. Received always adds, Sold and Damaged always remove, Count correction can go either way, and stock can never go below zero. Every change is written to Movements with who made it and the new balance, under a script lock.",
  problem: "Stock levels are typed over directly in a sheet. Nobody knows why a number changed, sold items are sometimes added instead of removed, quantities go negative and low stock is noticed only when a customer asks.",
  audience: "Small shops, offices, labs, schools and clubs that keep equipment or stock in a sheet.",
  value: "Quantities that only change through recorded movements, clear low-stock flags and a log that explains every number.",
  preview: "With the sample data the Items sheet has five items and three are at or below their reorder level, shown in red with a \"3 low\" badge. Recording Received 10 for KBD-210 sets its quantity to 16 and adds a movement row. Trying to sell 5 of MSE-115 is refused: \"Only 3 in stock: cannot remove 5.\" Creating TBL-050 Tablet stand with 8 in stock adds an item and its opening movement.",
  prerequisites: ["Project 55 (a web app that searches and saves with a lock).", "Basic HTML tables."],
  services: ["HtmlService", "SpreadsheetApp", "LockService", "Session", "google.script.run (browser side)"],
  learningObjectives: [
    "Model stock as a quantity that only changes through validated movements.",
    "Log every change with who, why and the resulting balance.",
    "Enforce business rules on the server: signs by reason, limits and no negative stock.",
    "Show and filter low-stock items in a responsive table.",
    "Reuse one lock helper for every write.",
    "Use one browser-side submit helper for two forms that call different server functions.",
  ],
  concepts: {
    js: [
      { name: "Number.isInteger()", text: "Whole quantities only." },
      { name: "Math.abs()", text: "Signs come from the reason, not from what was typed." },
      { name: "Higher-order functions", text: "withLock_(fn) runs any write under the lock." },
      { name: "Bracket notation (browser side)", text: "google.script.run…[fn](form) calls the function named in fn." },
      { name: "Throwing for rule violations", text: "applyChange() refuses negative stock." },
    ],
    services: [
      { name: "LockService.getScriptLock()", text: "Two movements for the same item never interleave." },
      { name: "Sheet.appendRow()", text: "Adds items and movement rows." },
      { name: "Range.setValue()", text: "Writes the new quantity." },
      { name: "Session.getActiveUser()", text: "Who recorded the movement." },
    ],
    classes: [
      { name: "Item", text: "SKU, Name, Category, Qty, Reorder at, Location." },
      { name: "Movement", text: "Date, SKU, Change, Reason, By, Balance." },
    ],
    methods: [
      { name: "Lock.waitLock(timeoutInMillis)", returns: "void", params: "Integer", text: "Waits for the lock.", context: "Any", doc: "https://developers.google.com/apps-script/reference/lock/lock#waitLock(Integer)" },
      { name: "Sheet.appendRow(rowContents)", returns: "Sheet", params: "Object[]", text: "Adds one row at the bottom.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
      { name: "Range.setValue(value)", returns: "Range", params: "Object", text: "Writes one cell.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValue(Object)" },
      { name: "Session.getActiveUser()", returns: "User", params: "", text: "The person using the app, when available.", context: "Any", doc: "https://developers.google.com/apps-script/reference/base/session#getActiveUser()" },
      { name: "HtmlService.createTemplateFromFile(filename)", returns: "HtmlTemplate", params: "String", text: "The page template.", context: "Any", doc: "https://developers.google.com/apps-script/reference/html/html-service#createTemplateFromFile(String)" },
    ],
    mistakes: [
      "Letting people type the quantity directly, so changes have no reason or history.",
      "Trusting the sign typed for a sale.",
      "Checking stock before taking the lock, so two sales can both pass.",
      "Using < instead of <= for the reorder level.",
      "Comparing SKUs without upper-casing them.",
    ],
    limitations: [
      "The Movements log grows forever; archive old rows once a year.",
      "The page does not update when someone else records a movement until it reloads its list.",
      "In the simulator the lock always succeeds immediately because there is only one user.",
    ],
  },
  requirements: [
    "Items sheet: SKU, Name, Category, Qty, Reorder at, Location. Movements sheet: Date, SKU, Change, Reason, By, Balance.",
    "searchItems(query, lowOnly): matching items by SKU with shown, total and low counts.",
    "validateAdjustment(form): SKU, a reason from the list, a whole number other than 0 and at most maxChange; the sign follows the reason.",
    "applyChange(qty, change): never below zero.",
    "adjustStock(form) and createItem(form): validate, lock, write and log.",
    "Inventory.html: search, low-stock filter, Move buttons, a movement form and a new-item form.",
  ],
  entry: "doGet",
  webQuery: "",
  functions: [
    { name: "doGet", label: "Open the web app (?low=1 for low stock)", file: "Code.gs" },
    { name: "searchItems", label: "Called by the page: search items", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupInventory", label: "Create the Items and Movements sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Server side: search, rules, lock and log" },
    { name: "Inventory.html", path: "solution/Inventory.html", role: "The page: table, filters and two forms" },
    { name: "InventoryJs.html", path: "solution/InventoryJs.html", role: "Browser side: loading, rendering and submitting" },
    { name: "InventoryCss.html", path: "solution/InventoryCss.html", role: "Browser side: styles, low stock in red" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for the stock rules" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Items and Movements with practice data" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes and web app settings", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Items",
  outputSheet: "Movements",
  datasets: {
    sample: ds("Sample (5 items, 3 low, 2 movements)", { Items: ITEMS, Movements: MOVES }),
    larger: ds("Larger (a lower-case SKU with spaces, an empty quantity, an empty row, zero stock)", { Items: LARGER, Movements: MOVES }),
    invalid: ds("Invalid (no Movements sheet)", { Items: ITEMS }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "The app (simulated web app)", dataset: "sample", run: "doGet", text: "Inventory with the table, the low-stock filter, the movement form and the new-item form.", expect: [PAGE] },
    { label: "What the page receives from searchItems()", dataset: "sample", run: "searchItems", text: JSON.stringify(ALL), expect: [{ type: "return", value: ALL }] },
  ],
  uiJourneys: [
    { name: "the table loads with low stock marked", run: "doGet", steps: [{ expect: ["#count", "Showing 5 of 5 items"] }, { expect: ["#low-badge", "3 low"] }, { expectCount: ["#rows tr.low", 3] }] },
    { name: "the low-stock filter", run: "doGet", steps: [{ expectCount: ["#rows tr", 5] }, { check: "#low-only" }, { expect: ["#count", "Showing 3 of 5 items"] }, { expectCount: ["#rows tr", 3] }] },
    { name: "?low=1 opens with the filter on", run: "doGet", query: "low=1", steps: [{ expect: ["#count", "Showing 3 of 5 items"] }] },
    { name: "receiving stock clears a low flag", run: "doGet", steps: [{ expectCount: ["#rows tr", 5] }, { click: "#rows button[data-sku='KBD-210']" }, { select: ["#m-reason", "Received"] }, { fill: ["#m-change", "10"] }, { click: "#move-btn" }, { expect: ["#msg.ok", "KBD-210 is now 16"] }, { expectCell: ["Items", "D4", "16"] }, { expectCell: ["Movements", "D4", "Received"] }, { expect: ["#low-badge", "2 low"] }] },
    { name: "selling more than is in stock is refused", run: "doGet", steps: [{ expectCount: ["#rows tr", 5] }, { fill: ["#m-sku", "MSE-115"] }, { select: ["#m-reason", "Sold"] }, { fill: ["#m-change", "5"] }, { click: "#move-btn" }, { expect: ["#msg.error", "Only 3 in stock: cannot remove 5."] }, { expectCell: ["Items", "D6", "3"] }, { expectCell: ["Movements", "A4", ""] }] },
    { name: "creating an item logs its opening stock", run: "doGet", steps: [{ expectCount: ["#rows tr", 5] }, { fill: ["#i-sku", "tbl-050"] }, { fill: ["#i-name", "Tablet stand"] }, { fill: ["#i-qty", "8"] }, { fill: ["#i-reorder", "3"] }, { click: "#item-btn" }, { expect: ["#msg.ok", "Created TBL-050: Tablet stand (8 in stock)"] }, { expectCell: ["Items", "A7", "TBL-050"] }, { expectCell: ["Movements", "C4", "8"] }, { expectCount: ["#rows tr", 6] }] },
  ],
  config: {
    sheets: ["Items (SKU, Name, Category, Qty, Reorder at, Location)", "Movements (Date, SKU, Change, Reason, By, Balance)"],
    values: [{ key: "reasons", value: "Received, Sold, Damaged, Count correction", note: "INV: the reasons a quantity may change" }, { key: "maxChange", value: "1000", note: "INV: largest single movement" }, { key: "lockMs", value: "10000", note: "INV: how long a write waits for the lock" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. HtmlService, SpreadsheetApp, LockService and Session are built-in services.",
  },
  architecture: {
    stages: [
      { id: "page", label: "Serve the page", kind: "input", highlight: "h1", input: "A visit, maybe ?low=1", output: "Inventory.html", methods: ["doGet(e)"], text: "The page loads items afterwards.", errors: "" },
      { id: "search", label: "Search and flag low stock", kind: "data", highlight: "h2", input: "Items sheet", output: "Items with low flags and counts", methods: ["Range.getValues()"], text: "qty <= reorder level.", errors: "Missing sheet Items" },
      { id: "rules", label: "Movement rules", kind: "process", highlight: "h3", input: "SKU, reason, quantity", output: "A signed change", methods: ["Number.isInteger()", "Math.abs()"], text: "The reason decides the sign.", errors: "Choose a reason from the list." },
      { id: "lock", label: "Lock and apply", kind: "process", highlight: "h4", input: "The change", output: "A new balance", methods: ["LockService.getScriptLock()"], text: "Never below zero.", errors: "Only 3 in stock: cannot remove 5." },
      { id: "log", label: "Write and log", kind: "output", highlight: "h5", input: "The balance", output: "Items updated, a Movements row", methods: ["Range.setValue()", "Sheet.appendRow()"], text: "Every number is explained.", errors: "Missing sheet Movements" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "One submit helper, two server functions", file: "InventoryJs.html", start: "  function submit(formId, buttonId, fn) {", end: "        .withFailureHandler(function (err) { button.disabled = false; say(err.message, true); })[fn](form);",
      explain: "Both forms behave the same way in the browser: stop the normal submit, disable the button, send the form and show the answer. Only the server function differs, so its name is passed in and called with bracket notation: google.script.run…[\"adjustStock\"](form).",
      why: "One tested pattern for every form on the page.",
      input: "submit(\"move-form\", \"move-btn\", \"adjustStock\")", output: "A message and a reloaded table",
      methods: ["google.script.run.withSuccessHandler()", "google.script.run.withFailureHandler()"], concepts: ["browser side", "reuse"],
      risks: "A typo in the function name only fails when the button is clicked: Script function not found.",
      modify: "Keep the SKU after a movement so several can be recorded quickly." },
    { id: "h2", title: "Search and low-stock counts", file: "Code.gs", start: "function searchItems(query, lowOnly) {", end: "  return { items: items, shown: items.length, total: all.length, low: all.filter(it => it.low).length };",
      explain: "Every row with a SKU becomes a plain item with a low flag (quantity at or below the reorder level). The search needs every word somewhere in SKU, name, category or location; the low-stock filter is a second filter; the low count is always over all items, so the badge does not change while searching.",
      why: "The table, the filter and the badge come from one call.",
      input: "\"cables\", false", output: "CBL-101 and HDM-120; low 3",
      methods: ["Range.getValues()", "Array.prototype.filter()"], concepts: ["search", "derived values"],
      risks: "< instead of <= misses items exactly at their level (investigation 3).",
      modify: "Sort low items first." },
    { id: "h3", title: "The reason decides the sign", file: "Code.gs", start: "function validateAdjustment(form) {", end: "  return { errors: errors, value: { sku: sku, change: change, reason: reason } };",
      explain: "The reason must come from INV.reasons, and the quantity must be a whole number other than 0, no larger than maxChange. Then the server sets the sign itself: Sold and Damaged always remove, Received always adds, and only a Count correction keeps the sign that was typed.",
      why: "Typing 5 or -5 for a sale gives the same, correct result.",
      input: "{ reason: \"Sold\", change: \"5\" }", output: "change: -5",
      methods: ["Number.isInteger()", "Math.abs()"], concepts: ["business rules", "validation"],
      risks: "Forgetting Sold in the rule adds stock on every sale (investigation 2).",
      modify: "Add a Returned reason that adds stock." },
    { id: "h4", title: "Lock, then apply the change", file: "Code.gs", start: "function adjustStock(form) {", end: "    return { sku: v.sku, qty: balance, low: low, message: v.sku + \" is now \" + balance + (low ? \" (low stock)\" : \"\") };",
      explain: "Inside withLock_() the sheet is read fresh, the SKU is found, applyChange() computes the new balance or refuses it, the quantity is written and the movement is logged with the balance. Because the read and the write happen under one lock, two sales at the same moment cannot both use the same stock.",
      why: "The check and the write must be one step for everyone.",
      input: "KBD-210, +10", output: "Items!D4 = 16 and a Movements row",
      methods: ["LockService.getScriptLock()", "Range.setValue()"], concepts: ["concurrency", "transactions"],
      risks: "Reading the quantity before taking the lock lets two sales oversell.",
      modify: "Return the item's new low status to colour the row without reloading." },
    { id: "h5", title: "Never below zero", file: "Code.gs", start: "function applyChange(qty, change) {", end: "  return balance;",
      explain: "applyChange() is a small pure function: it adds the change and throws a clear message if the result would be negative. Because it is pure it is easy to test, and because it throws, nothing is written or logged when the rule is broken.",
      why: "The most important rule lives in one tested place.",
      input: "3, -5", output: "Error: Only 3 in stock: cannot remove 5.",
      methods: ["throw new Error()"], concepts: ["pure functions", "invariants"],
      risks: "Clamping to zero instead of refusing hides real mistakes (investigation 1).",
      modify: "Allow negative stock for back-orders only when a setting is on." },
  ],
  buildSteps: [
    { title: "Look at the inventory", action: "Open the Data tab: Items and Movements. Open Inventory.html in the Code tab.", control: "Data tab", data: "Five items, two movements.", expected: "Which items are at or below their reorder level?", explain: "HDM-120, KBD-210 and MSE-115.", checkpoint: { label: "The inventory is loaded", noCode: true, expect: [rows("Items", 6), rows("Movements", 3)] } },
    { title: "Search items", action: "Write searchItems(). Click Check Step: it lists everything, then searches for cables.", control: "Check Step", code: STAGE2, expected: "5 items with 3 low; 2 cables.", explain: "Low flags and counts.", checkpoint: { label: "The page gets the right items", cases: [{ dataset: "sample", run: "searchItems", client: true, expect: [{ type: "return", value: ALL }] }, { dataset: "sample", run: "searchItems", args: ["cables"], client: true, expect: [{ type: "return", value: CABLES }] }] } },
    { title: "Movement rules", action: "Write validateAdjustment(). Click Check Step: it receives 10 keyboards and sells 2 monitors typed as a positive number.", control: "Check Step", code: STAGE3, expected: "KBD-210 is 16; MON-300 is 10.", explain: "The reason decides the sign.", checkpoint: { label: "Movements change stock the right way", cases: [{ dataset: "sample", run: "adjustStock", args: [RECEIVE], client: true, expect: [item("D4", 16), move("B4", "KBD-210"), move("C4", 10), move("F4", 16), { type: "return", value: { sku: "KBD-210", qty: 16, low: false, message: "KBD-210 is now 16" } }] }, { dataset: "sample", run: "adjustStock", args: [SELL], client: true, expect: [item("D5", 10), move("C4", -2)] }] } },
    { title: "Never below zero", action: "Write applyChange(). Click Check Step, then Run Application and record movements in the simulated web app.", control: "Check Step", code: "@solution", expected: "Selling 5 of 3 mice is refused and nothing is logged.", explain: "A pure, tested rule.", checkpoint: { label: "Stock cannot go negative", cases: [{ dataset: "sample", run: "adjustStock", args: [OVERSELL], client: true, expect: [{ type: "throws", message: "Only 3 in stock: cannot remove 5." }, item("D6", 3), rows("Movements", 3)] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "Monitors run low", start: "sample", predict: { question: "MON-300's quantity becomes 4, its reorder level. How many items are low?", choices: ["4", "3"], answer: "4" }, change: "Set Items!D5 to 4.", ops: [{ op: "setCell", sheet: "Items", a1: "D5", value: 4 }], run: "searchItems", expected: "\"low\":4", expect: [{ type: "returnIncludes", text: "\"low\":4" }], explain: "At the level counts as low." },
    { id: "e2", title: "A higher reorder level", start: "sample", predict: { question: "CBL-101's reorder level becomes 50. Is it low?", choices: ["Yes", "No"], answer: "Yes" }, change: "Set Items!E2 to 50.", ops: [{ op: "setCell", sheet: "Items", a1: "E2", value: 50 }], run: "searchItems", expected: "CBL-101 is flagged.", expect: [{ type: "returnIncludes", text: "\"reorder\":50,\"location\":\"A1\",\"low\":true" }], explain: "Levels live in the sheet." },
    { id: "e3", title: "A Returned reason", start: "sample", predict: { question: "\"Returned\" is added to INV.reasons. Where does it appear?", choices: ["In the Reason list", "Nowhere until the HTML changes"], answer: "In the Reason list" }, change: "Add \"Returned\" to INV.reasons.", patches: [{ file: "Code.gs", find: "  reasons: [\"Received\", \"Sold\", \"Damaged\", \"Count correction\"],", replace: "  reasons: [\"Received\", \"Sold\", \"Damaged\", \"Count correction\", \"Returned\"]," }], run: "doGet", expected: "<option>Returned</option>", expect: [{ type: "html", kind: "webapp", includes: "<option>Returned</option>" }], explain: "The template loops over INV.reasons." },
    { id: "e4", title: "Another title", start: "sample", predict: { question: "INV.title becomes \"Stock room\". What is the tab title?", choices: ["Stock room", "Inventory"], answer: "Stock room" }, change: "Set INV.title to \"Stock room\".", patches: [{ file: "Code.gs", find: "  title: \"Inventory\",", replace: "  title: \"Stock room\"," }], run: "doGet", expected: "Stock room.", expect: [{ type: "html", kind: "webapp", title: "Stock room", includes: "<h1>Stock room</h1>" }], explain: "Template values." },
    { id: "e5", title: "A sixth item", start: "sample", predict: { question: "A new item row is added in the sheet. What is the total?", choices: ["6", "5"], answer: "6" }, change: "Append WEB-010 Webcam to Items.", ops: [{ op: "appendRow", sheet: "Items", row: ["WEB-010", "Webcam", "Peripherals", 9, 3, "B3"] }], run: "searchItems", expected: "\"total\":6", expect: [{ type: "returnIncludes", text: "\"shown\":6,\"total\":6" }], explain: "The sheet is the source of truth." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Where the rules live", objective: "Explain how stock changes.", instructions: "Read Code.gs and InventoryJs.html, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Which function computes the balance?", "Which sheet explains every number?", "What decides the sign of a movement?"], verify: { answers: [{ q: "Which function refuses negative stock?", accept: ["applyChange", "applyChange()"] }, { q: "Which sheet records every change?", accept: ["Movements"] }, { q: "What decides whether a movement adds or removes stock? (one word)", accept: ["reason", "the reason", "Reason"] }] }, solution: { text: "applyChange; Movements; the reason." }, explanation: "Rules on the server, history in a log." },
    { id: "x2", kind: "modify", title: "Smaller movements", objective: "Change a limit through configuration.", instructions: "Allow at most 500 per movement by changing INV only.", starter: { dataset: "sample", code: "solution" }, expected: "Receiving 600 is refused.", hints: ["Look at the top of Code.gs.", "maxChange.", "500."], verify: { cases: [{ dataset: "sample", run: "adjustStock", args: [{ sku: "CBL-101", reason: "Received", change: "600" }], client: true, expect: [{ type: "throws", message: "Change must be at most 500 at a time." }] }] }, solution: { patches: [{ file: "Code.gs", find: "  maxChange: 1000,", replace: "  maxChange: 500," }] }, explanation: "Limits catch typing mistakes such as an extra zero." },
    { id: "x3", kind: "build", title: "A reorder list", objective: "Write a server function for the page.", instructions: "Add getLowStock(): one line per low item, \"SKU Name (qty/reorder)\". The sample gives three lines starting with HDM-120 HDMI cable 2 m (18/20).", starter: { dataset: "sample", code: "solution" }, expected: "Three lines.", hints: ["itemRows_().map(toItem).", "Filter on it.low.", "Build each string."], verify: { cases: [{ dataset: "sample", run: "getLowStock", client: true, expect: [{ type: "return", value: ["HDM-120 HDMI cable 2 m (18/20)", "KBD-210 Wireless keyboard (6/8)", "MSE-115 Optical mouse (3/10)"] }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Called from the page: creates a new item with its opening stock. */", replace: LOW_FN + "\n\n/** Called from the page: creates a new item with its opening stock. */" }] }, explanation: "Small server functions feed small page features." },
    { id: "x4", kind: "test", title: "Test negative corrections", objective: "Protect the limit with a test.", instructions: "Add a test: a Count correction of -1001 is refused with \"Change must be at most 1000 at a time.\" Verify runs your tests on the real code and on a version that only checks positive numbers.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["validateAdjustment({ sku: \"x\", reason: \"Count correction\", change: \"-1001\" }).errors.", "Use INV.maxChange in the text.", "Put it inside the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  else if (Math.abs(n) > INV.maxChange)", replace: "  else if (n > INV.maxChange)" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches large negative corrections" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"stock never goes below zero\"", replace: "    test_(\"large negative corrections are refused\", () => {\n      assertEqual_(validateAdjustment({ sku: \"x\", reason: \"Count correction\", change: \"-1001\" }).errors, [\"Change must be at most \" + INV.maxChange + \" at a time.\"]);\n    }),\n    test_(\"stock never goes below zero\"" }] }, explanation: "Test both directions of a limit." },
    { id: "x5", kind: "extend", title: "Filter by category", objective: "Add a parameter to a server function.", instructions: "Give searchItems() a third parameter category: when it is set, only items in that category (any capitals) are shown. peripherals gives KBD-210 and MSE-115.", starter: { dataset: "sample", code: "solution" }, expected: "shown 2 for peripherals.", hints: ["function searchItems(query, lowOnly, category).", "Add one more .filter().", "Compare lower-cased values."], verify: { cases: [
      { dataset: "sample", run: "searchItems", args: ["", false, "peripherals"], client: true, expect: [{ type: "returnIncludes", text: ["\"shown\":2,\"total\":5", "KBD-210", "MSE-115"] }] },
      { dataset: "sample", run: "searchItems", args: ["", true, "Cables"], client: true, expect: [{ type: "returnIncludes", text: "\"shown\":1" }] },
    ] }, solution: { patches: [
      { file: "Code.gs", find: "function searchItems(query, lowOnly) {", replace: "function searchItems(query, lowOnly, category) {" },
      { file: "Code.gs", find: "    .filter(it => !lowOnly || it.low)\n", replace: "    .filter(it => !lowOnly || it.low)\n    .filter(it => !category || it.category.toLowerCase() === String(category).trim().toLowerCase())\n" },
    ] }, explanation: "Filters combine: search, low stock and category." },
  ],
  investigations: [
    { id: "d1", title: "Minus two mice", scenario: "After a \"tidy-up\" of applyChange(), MSE-115 shows -2 after someone sold 5. The Movements log says Balance -2.", start: "sample", patches: [{ file: "Code.gs", find: "  if (balance < 0) throw new Error(\"Only \" + qty + \" in stock: cannot remove \" + Math.abs(change) + \".\");\n", replace: "" }], run: "searchItems", expected: "Only 3 in stock: cannot remove 5.", actual: "The sale is saved and MSE-115 is now -2.", symptoms: ["Negative quantities", "Only for large sales", "No error"], objective: "Find where the rule disappeared.", hints: ["Which function computes the balance?", "Compare it with the solution.", "What should happen when the balance would be negative?"], cause: { question: "What is the cause?", options: ["applyChange() no longer throws when the balance would be negative", "The lock was skipped", "Sold adds stock", "The SKU is wrong"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "adjustStock", args: [OVERSELL], client: true, expect: [{ type: "throws", message: "Only 3 in stock: cannot remove 5." }] }] }, explanation: "Invariants such as \"never below zero\" belong in one function that throws before anything is written.", prevention: "Keep the test \"stock never goes below zero\"." },
    { id: "d2", title: "Sales add stock", scenario: "Since a change to validateAdjustment(), selling 2 monitors raised MON-300 from 12 to 14. Damaged items still go down.", start: "sample", patches: [{ file: "Code.gs", find: "  if (reason === \"Sold\" || reason === \"Damaged\") change = -Math.abs(n);", replace: "  if (reason === \"Damaged\") change = -Math.abs(n);" }], run: "searchItems", expected: "MON-300 is now 10", actual: "MON-300 is now 14 when 2 are sold.", symptoms: ["Only Sold", "Damaged works", "No error"], objective: "Find how the sign is chosen.", hints: ["Which reasons should remove stock?", "Look at the lines after the checks.", "What sign does the typed 2 have?"], cause: { question: "What is the cause?", options: ["Sold is missing from the rule that makes the change negative, so the typed positive number is added", "applyChange() is wrong", "The movement log is wrong", "The reorder level"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "adjustStock", args: [SELL], client: true, expect: [item("D5", 10)] }] }, explanation: "The server, not the person typing, decides whether a reason adds or removes.", prevention: "Keep the test for Sold, Damaged and Received signs." },
    { id: "d3", title: "The HDMI cables are not low", scenario: "HDM-120 has exactly 20 in stock and a reorder level of 20, but it is not red and the badge says 2 low.", start: "sample", ops: [{ op: "setCell", sheet: "Items", a1: "D3", value: 20 }], patches: [{ file: "Code.gs", find: "    low: qty <= reorder,", replace: "    low: qty < reorder," }], run: "searchItems", expected: "\"low\":3", actual: "\"low\":2 — the item exactly at its level is not flagged.", symptoms: ["Only items exactly at the level", "Items below are flagged", "No error"], objective: "Find how low is decided.", hints: ["What does \"reorder at 20\" mean?", "Compare < and <=.", "Look at toItem()."], cause: { question: "What is the cause?", options: ["< excludes items exactly at the reorder level; it must be <=", "The quantity is text", "The sheet is sorted", "The badge counts only shown items"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", useCurrentState: true, run: "searchItems", client: true, expect: [{ type: "returnIncludes", text: "\"low\":3" }] }] }, explanation: "\"Reorder at 20\" includes 20. Boundaries need their own test.", prevention: "Keep the test \"an item at its reorder level is low\"." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why are quantities changed only through movements instead of typing the number?", options: ["Each change then has a reason, a person and a resulting balance in the log", "Sheets cannot store numbers", "It is faster", "Web apps cannot write numbers"], answer: 0, explain: "An audit trail.", misconception: "The log explains every number.", codeRef: "h4", concept: "Audit" },
    { id: "q2", category: "concept", type: "mc", q: "Why does the server decide the sign for Sold and Received?", options: ["People type 5 or -5 inconsistently; the reason already says the direction", "Negative numbers cannot be sent", "The browser cannot subtract", "Locks need positive numbers"], answer: 0, explain: "Meaning from the reason.", misconception: "Do not trust the typed sign.", codeRef: "h3", concept: "Business rules" },
    { id: "q3", category: "method", type: "mc", q: "What must happen inside the lock?", options: ["Reading the current quantity, checking it and writing the new one", "Only the write", "Only logging", "Rendering the page"], answer: 0, explain: "Read, check and write together.", misconception: "A read outside the lock can be stale.", codeRef: "h4", concept: "Locks" },
    { id: "q4", category: "method", type: "mc", q: "How does the browser call the function named in fn?", options: ["google.script.run.withSuccessHandler(ok).withFailureHandler(fail)[fn](form)", "google.script.run.call(fn, form)", "google.script.run(fn)", "window[fn](form)"], answer: 0, explain: "Bracket notation on the runner.", misconception: "window[fn] would look for a browser function.", codeRef: "h1", concept: "google.script.run" },
    { id: "q5", category: "prediction", type: "predict", q: "A Damaged movement is typed as -2 for MON-300 (12). What is the new quantity?", answer: "10", accept: ["10"], explain: "Damaged always removes 2.", misconception: "Not 14.", codeRef: "h3", concept: "Business rules" },
    { id: "q6", category: "prediction", type: "predict", q: "KBD-210 has 6 and a reorder level of 8. 2 are received. Is it still low?", answer: "Yes", accept: ["Yes", "yes"], explain: "8 is at the level.", misconception: "At the level counts.", codeRef: "h2", concept: "Low stock" },
    { id: "q7", category: "debugging", type: "mc", q: "A quantity became negative. What do you check first?", options: ["Whether applyChange() still throws when the balance would be negative", "The CSS", "The search", "The sheet's sharing"], answer: 0, explain: "The invariant.", misconception: "The page cannot cause it on its own.", codeRef: "h5", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is applyChange() a separate pure function?", options: ["The key rule can be tested without a sheet and reused by every write", "Apps Script requires it", "It runs faster in the browser", "Locks need it"], answer: 0, explain: "Testable rules.", misconception: "Pure means no sheet access.", codeRef: "h5", concept: "Design" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the rule so Received always adds: if (reason === \"Received\") change = Math.____(n);", answer: "abs", accept: ["abs"], explain: "The absolute value.", misconception: "Not round().", codeRef: "h3", concept: "Business rules" },
    { id: "q10", category: "transfer", type: "short", q: "What else could you track with quantities and a movement log?", answer: "Library books, lab supplies, event tickets, loan equipment, vacation days.", rubric: ["Names the item", "Names the reasons", "Names a rule like never below zero"], explain: "Any counted resource.", misconception: "Not only shop stock.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "inventory web app", focus: "how movements, the sign rules, the lock and the log keep quantities correct, and which code runs in the browser",
    planVars: { WHAT: "lab supplies" },
    planTask: "I want a Google Apps Script web app to manage {{WHAT}}: search and low-stock filtering, items that change only through movements with a reason, signs decided on the server, no negative stock, a movement log with who and the balance, and LockService around every write.",
    modifyVars: { FEATURES: "A reorder list; a category filter; a Returned reason" },
    modifyTask: "Add these features: {{FEATURES}}. Keep every quantity change inside adjustStock() under the lock, log every movement and keep applyChange() pure.",
    modifyTitle: "Grow the inventory app", modifyWhen: "When the stock room asks for more.",
    symptom: "Selling items increases the quantity",
    constraints: "Browser code in InventoryJs.html; server code in Code.gs; movements only; reasons from a list; signs by reason; never below zero; LockService; private helpers end in _",
  }),
  tests: [
    { id: "t1", name: "The app opens", kind: "local", dataset: "sample", run: "doGet", expect: [PAGE], explain: "doGet and the template." },
    { id: "t2", name: "The page receives every item with low flags", kind: "local", dataset: "sample", run: "searchItems", client: true, expect: [{ type: "return", value: ALL }], explain: "Plain items." },
    { id: "t3", name: "Receiving stock updates and logs", kind: "local", dataset: "sample", run: "adjustStock", args: [RECEIVE], client: true, expect: [item("D4", 16), move("B4", "KBD-210"), move("C4", 10), move("D4", "Received"), move("E4", "learner@example.com"), move("F4", 16)], explain: "Quantity and log." },
    { id: "t4", name: "A positive sale still removes stock", kind: "local", dataset: "sample", run: "adjustStock", args: [SELL], client: true, expect: [item("D5", 10), move("C4", -2)], explain: "The reason decides." },
    { id: "t5", name: "Overselling is refused and nothing is logged", kind: "local", dataset: "sample", run: "adjustStock", args: [OVERSELL], client: true, expect: [{ type: "throws", message: "Only 3 in stock: cannot remove 5." }, rows("Movements", 3)], explain: "Never below zero." },
    { id: "t6", name: "New items log their opening stock; duplicates are refused", kind: "local", dataset: "sample", runs: ["createItem"], args: [NEW], client: true, expect: [item("A7", "TBL-050"), item("D7", 8), move("C4", 8), move("D4", "Received")], explain: "Created and logged." },
    { id: "t7", name: "An existing SKU in other capitals is refused", kind: "local", dataset: "sample", run: "createItem", args: [{ sku: "cbl-101", name: "Copy" }], client: true, expect: [{ type: "throws", message: "SKU CBL-101 already exists." }, rows("Items", 6)], explain: "Unique SKUs." },
    { id: "t8", name: "Larger data: tidy SKUs, empty quantities and zero stock", kind: "local", dataset: "larger", run: "searchItems", args: ["", true], client: true, expect: [{ type: "returnIncludes", text: ["\"shown\":5,\"total\":8,\"low\":5", "\"sku\":\"HDM-121\",\"name\":\"HDMI cable 5 m\",\"category\":\"Cables\",\"qty\":0", "SSD-500"] }], explain: "Trimmed, upper case, empty = 0." },
    { id: "t9", name: "A missing Movements sheet stops before writing", kind: "local", dataset: "invalid", run: "adjustStock", args: [RECEIVE], client: true, expect: [{ type: "throws", message: "Missing sheet Movements. Run setupInventory() first." }], explain: "Clear error." },
    { id: "t10", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t11", name: "Setup creates the sheets once", kind: "local", dataset: "empty", runs: ["setupInventory", "setupInventory"], expect: [rows("Items", 5), rows("Movements", 1)], explain: "Idempotent setup." },
    { id: "t12", name: "Real deployment: movements and the log", kind: "manual", manual: "Install the files, run setupInventory, open Deploy → Test deployments → /dev. Receive, sell and damage items, try to oversell, create an item, and check Items and Movements after each step.", explain: "Checked with a real deployment." },
  ],
  extension: {
    title: "Stock history for one item",
    brief: "Add a History button per row: getHistory(sku) returns the last 10 movements for that SKU as text values, shown in a panel.",
    requirements: ["Dates formatted as text on the server.", "Newest first.", "Unknown SKUs give an empty list."],
    acceptance: ["CBL-101 shows the Received 20 movement.", "No Date objects reach the browser.", "All existing tests pass."],
    hints: ["Read Movements, filter by SKU.", "Utilities.formatDate().", "slice(0, 10) after sorting."],
  },
  reflection: ["Which numbers in your sheets change without anyone knowing why?", "Which reasons should be allowed to change them?", "What must never happen, whatever is typed?", "Who should be able to record movements?", "How long should the log be kept?"],
  reliability: {
    runTwice: "Recording the same movement twice changes the stock twice and logs two rows, as it should; creating the same SKU twice is refused.",
    missingData: "Missing SKUs, unknown reasons, zero or fractional quantities and invalid new items are refused with messages; empty quantities count as 0.",
    serviceFails: "If the lock cannot be taken in 10 seconds nothing is written and the page shows the error.",
    permissions: "The current spreadsheet and your email address (userinfo.email, for the By column). The web app runs as you; visitors never get access to the spreadsheet.",
    resources: "Updates quantities in Items, appends items and appends Movements rows. Never deletes rows.",
    recovery: "Record a Count correction to fix a wrong quantity; the log keeps both rows.",
  },
  install: webInstall({
    files: ["Code.gs", "Inventory.html", "InventoryJs.html", "InventoryCss.html", "Setup.gs", "Tests.gs (optional)", "appsscript.json (optional)"],
    data: "Run setupInventory() once: it creates Items with four practice items and an empty Movements log.",
    run: "Deploy → Test deployments → Web app → open the /dev URL. Add ?low=1 to start with low stock only.",
    verify: "The practice items are listed with low stock in red; movements change Items and add rows to Movements.",
    troubleshoot: [
      { problem: "Only N in stock: cannot remove …", fix: "That is the rule working. Record a Count correction if the sheet was wrong." },
      { problem: "By is empty in Movements", fix: "Session.getActiveUser() is empty for visitors outside your organization when the app runs as you." },
    ],
    reset: "Archive the deployment, then delete the Items and Movements sheets if they only hold practice data.",
    webApp: { executeAs: "me", access: "Only myself while testing; then Anyone within your organization for the stock-room team.", notes: "adjustStock() and createItem() change data, so everyone with access can change stock; keep access to the people who handle it." },
    ui: false,
    email: true,
  }),
  recording: {
    hook: "In this lesson we'll build an inventory web app where stock only changes through logged movements.",
    objectives: ["Search and flag low stock", "Decide signs by reason", "Never go below zero", "Log every change"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Numbers without reasons.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The sheets", show: "Data tab.", click: "Data tab → Items", type: "", highlight: "", explain: "Items and Movements.", expected: "The sheet.", action: { tab: "data" } },
      { title: "Open the app", show: "Run tab.", click: "Run Application", type: "", highlight: "h2", explain: "Three low items.", expected: "3 low.", action: { tab: "run", run: "doGet", sheet: "Items" } },
      { title: "Forms", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "One submit helper.", expected: "submit() highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Search", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Low flags and counts.", expected: "searchItems highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Rules", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "The reason decides the sign.", expected: "validateAdjustment highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Lock", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Read, check, write, log.", expected: "adjustStock highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Record movements", show: "Run tab.", click: "Receive 10 keyboards, try to sell 5 mice", type: "10 · 5", highlight: "h5", explain: "Never below zero.", expected: "KBD-210 is 16; the sale is refused.", action: { tab: "run", run: "doGet", sheet: "Movements" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Sales add stock", type: "", highlight: "h3", explain: "The missing reason.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the inventory app", type: "", highlight: "", explain: "A reorder list.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an inventory app with a movement log. Next, we'll build a dashboard from spreadsheet data.",
    optional: "Show the larger dataset: a lower-case SKU and zero stock.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs; add Inventory, InventoryJs and InventoryCss as HTML files.", "Run setupInventory.", "Deploy → Test deployments → open /dev.", "Record movements and create an item.", "Check the Movements log.", "Deploy for your team."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build an Inventory Management Web App with a Stock Log",
    alt: "Stock Movements, Low-Stock Alerts and Locks in Apps Script",
    thumbnail: "An inventory table with three red rows and a \"3 low\" badge, text \"Never below zero\".",
    chapters: ["Numbers without reasons", "Items and movements", "Search and low stock", "One submit helper", "Signs by reason", "Locks", "Never below zero", "The movement log", "Extend with AI"],
  },
  officialReferences: [
    { label: "Lock Service", url: "https://developers.google.com/apps-script/reference/lock/lock-service" },
    { label: "Web Apps (Apps Script guide)", url: "https://developers.google.com/apps-script/guides/web" },
    { label: "HTML Service: communicate with server functions", url: "https://developers.google.com/apps-script/guides/html/communication" },
    { label: "Class Sheet: appendRow()", url: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
  ],
  glossary: [
    ["SKU", "Stock keeping unit: the unique code of an item."],
    ["Movement", "One recorded change of stock with a reason."],
    ["Reorder level", "The quantity at which an item should be ordered again."],
    ["Audit trail", "A log that explains every change: who, when, why and the result."],
    ["Invariant", "A rule that must always hold, such as stock never below zero."],
    ["Pure function", "A function whose result depends only on its arguments and that changes nothing else."],
  ],
};
