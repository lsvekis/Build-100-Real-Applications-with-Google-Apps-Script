// Project 06 — Automated Inventory Monitor. Authored lesson content.
// Source code lives in collections/01-sheets-foundations/project-006-automated-inventory-monitor/.
import fs from "node:fs";
import { boundInstall, realSteps, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/01-sheets-foundations/project-006-automated-inventory-monitor/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p006 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const MAIN_TAIL = between(SRC, "  const result = calculateStock(products, movements);", "  console.log(JSON.stringify(result.stats));");
const ROWS = between(SRC, "  const stats = { products: info.length", "  return { rows, stats };");
const STATUS = between(SRC, "function statusFor(current, reorderPoint) {", "  return \"OK\";\n}");
// Step 4: calculations without writing
const STAGE4 = swap(SRC, MAIN_TAIL, "  const result = calculateStock(products, movements);\n  console.log(JSON.stringify(result.rows));");
// Step 3: stock levels only
const STAGE3 = swap(swap(swap(STAGE4, ROWS, "  const rows = info.map(p => [p.sku, stock.get(p.sku)]);\n  return { rows, stats: { skippedMovements } };"), STATUS, ""), "console.log(JSON.stringify(result.rows));", "console.log(JSON.stringify(result.rows) + \" skipped \" + result.stats.skippedMovements);");
// Step 2: read only
const STAGE2 = SRC.slice(0, SRC.indexOf("  const result = calculateStock(")) + "  console.log((products.length - 1) + \" products, \" + (movements.length - 1) + \" movements\");\n}\n\n" + SRC.slice(SRC.indexOf("function readTable_("));

const PRODUCTS = [["SKU", "Product", "Opening Stock", "Reorder Point", "Target Stock", "Avg Daily Usage"], ["P-100", "Printer Paper", 40, 20, 100, 5], ["P-200", "Toner", 6, 4, 12, 0.5], ["P-300", "Pens", 120, 50, 200, 10], ["P-400", "Staples", 10, 5, 30, 1]];
const MOVES = [["Date", "SKU", "Type", "Qty"], ["2026-03-09", "P-100", "OUT", 15], ["2026-03-10", "P-300", "OUT", 80], ["2026-03-11", "P-200", "OUT", 3], ["2026-03-12", "P-100", "IN", 10], ["2026-03-13", "P-400", "OUT", 10], ["2026-03-13", "P-999", "OUT", 2], ["2026-03-14", "P-300", "RETURN", 5]];
const STATUS_TABLE = [["SKU", "Product", "Current Stock", "Days of Cover", "Status", "Reorder Qty"], ["P-100", "Printer Paper", 35, 7, "OK", 0], ["P-200", "Toner", 3, 6, "Reorder", 9], ["P-300", "Pens", 40, 4, "Reorder", 160], ["P-400", "Staples", 0, 0, "Out of stock", 30]];
const LOG = '{"products":4,"reorder":2,"outOfStock":1,"skippedMovements":2}';
const LARGER_P = PRODUCTS.concat([["P-500", "Notebooks", 60, 25, 90, 3], ["P-600", "Folders", 15, 10, 40, 0], ["P-700", "Labels", 8, 10, 50, 2], ["P-800", "Markers", 30, 12, 60, 4]]);
const LARGER_M = MOVES.concat([["2026-03-14", "P-500", "OUT", 40], ["2026-03-15", "P-600", "in", 5], ["2026-03-15", "P-700", "OUT", 8], ["2026-03-15", "P-800", "OUT", 6], ["2026-03-16", "P-500", "IN", 20], ["2026-03-16", "P-800", "OUT", 20]]);
const REORDER_FN = `/** Writes only the products that need ordering, most urgent (lowest days of cover) first. */
function buildReorderList() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const products = readTable_(ss, INVENTORY_CONFIG.productsSheet);
  const movements = readTable_(ss, INVENTORY_CONFIG.movementsSheet);
  const needed = calculateStock(products, movements).rows
    .filter(row => row[4] !== "OK")
    .sort((a, b) => a[3] - b[3]);
  const output = [["SKU", "Product", "Reorder Qty"]].concat(needed.map(row => [row[0], row[1], row[5]]));
  const sheet = ss.getSheetByName("Reorder List") || ss.insertSheet("Reorder List");
  sheet.clearContents();
  sheet.getRange(1, 1, output.length, 3).setValues(output);
}

function statusFor(current, reorderPoint) {`;

export default {
  number: 6,
  difficulty: "Beginner",
  learningMinutes: 55,
  quickVideoMinutes: 7,
  completeVideoMinutes: 16,
  description: "Calculate current stock from opening stock plus IN and OUT movements, work out days of cover, flag products to reorder or that are out of stock, and write a color-coded Stock Status sheet with suggested reorder quantities.",
  problem: "Stock levels kept by hand drift from reality: someone forgets to subtract a delivery note, a product runs out before anyone notices, and the reorder list is rebuilt from memory every Friday.",
  audience: "Small business owners, office managers, warehouse and retail staff, school and lab coordinators.",
  value: "Stock is always calculated from the movement log, so it can be checked and corrected; low-stock products are flagged in color with a reorder quantity, and bad movement rows are counted instead of silently changing the numbers.",
  preview: "After updateStockStatus runs, Stock Status shows Printer Paper 35 (OK, green), Toner 3 (Reorder 9, yellow), Pens 40 (Reorder 160, yellow) and Staples 0 (Out of stock, reorder 30, red). The log shows 2 skipped movements: an unknown SKU and a RETURN type.",
  prerequisites: ["Projects 01 and 04 (Maps, validation) are helpful."],
  services: ["SpreadsheetApp"],
  learningObjectives: [
    "Read two related tables and join them by a key (SKU) with a Map.",
    "Apply a movement log (IN adds, OUT subtracts) to opening balances.",
    "Skip and count invalid movements: unknown SKUs, unknown types, non-positive or text quantities.",
    "Derive status, days of cover and reorder quantity from business rules.",
    "Color cells by status with one setBackgrounds() call.",
    "Clear values and formats before rewriting an output sheet so old colors never linger.",
  ],
  concepts: {
    js: [
      { name: "Joining tables with a Map", text: "stock maps each SKU to its running quantity, so a movement row can find its product in one lookup." },
      { name: "Destructuring in for...of", text: "for (const [date, sku, type, qty] of movements.slice(1)) names each column of the movement log." },
      { name: "Ternary operator", text: "kind === \"IN\" ? qty : -qty chooses the sign of the change." },
      { name: "Lookup objects", text: "STATUS_COLORS[\"Reorder\"] returns \"#fff2cc\"; adding a status means adding one entry." },
      { name: "Math.max and Math.round", text: "Reorder quantity never goes below 0; days of cover is rounded to one decimal." },
      { name: "Throwing on bad master data", text: "A duplicate SKU in Products makes every number untrustworthy, so it stops the run." },
    ],
    services: [{ name: "SpreadsheetApp", text: "Reads Products and Movements, writes and colors Stock Status." }],
    classes: [{ name: "Range", text: "setValues() writes the table; setBackgrounds() colors the Status column." }],
    methods: [
      { name: "Range.setBackgrounds(colors)", returns: "Range", params: "2D array of CSS colors (one per cell)", text: "Colors many cells in one call. The array must match the range size: here one column, so each row is [color].", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setBackgrounds(Object)" },
      { name: "Sheet.clear()", returns: "Sheet", params: "none", text: "Removes values and formatting, unlike clearContents() which keeps formatting.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#clear()" },
      { name: "Range.getValues()", returns: "Object[][]", params: "none", text: "Dates come back as Date objects and numbers as numbers; text typed with an apostrophe stays text.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
      { name: "Map.prototype.has / get / set", returns: "boolean / value / Map", params: "key", text: "Find a product by SKU and update its stock.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map" },
      { name: "Range.setValues(values)", returns: "Range", params: "2D array", text: "Writes the whole Stock Status table at once.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    ],
    mistakes: [
      "Editing stock numbers directly instead of logging movements: you lose the history needed to find mistakes.",
      "Passing a flat array [\"#fff\", …] to setBackgrounds(): it needs one inner array per row.",
      "Using clearContents() before recoloring: old backgrounds from a previous run stay behind.",
      "Comparing type with === \"IN\" without trimming or upper-casing: \"in\" and \"IN \" are skipped.",
      "Dividing by a daily usage of 0 and showing Infinity as days of cover.",
    ],
    limitations: [
      "Average daily usage is typed by hand; the extension calculates it from the movement history.",
      "Movements are applied regardless of date. A future-dated movement already counts.",
      "Stock can go negative if more goes OUT than is recorded IN; that shows as Out of stock and is worth investigating.",
    ],
  },
  requirements: [
    "Read Products (SKU, Product, Opening Stock, Reorder Point, Target Stock, Avg Daily Usage) and Movements (Date, SKU, Type, Qty).",
    "Current stock = opening stock + IN quantities − OUT quantities; type is case-insensitive.",
    "Skip and count movements with an unknown SKU, a type other than IN/OUT, or a quantity that is not a positive number.",
    "Status: Out of stock at 0 or below, Reorder at or below the reorder point, otherwise OK.",
    "Days of cover = current ÷ daily usage (1 decimal), blank when usage is 0; Reorder Qty = target − current when not OK, else 0.",
    "Write Stock Status, color the Status column (green, yellow, red) and log the counts; stop on a duplicate SKU or a missing sheet.",
  ],
  entry: "updateStockStatus",
  functions: [
    { name: "updateStockStatus", label: "Calculate stock and write Stock Status", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupInventory", label: "Create Products and Movements if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Configuration, colors, updateStockStatus() and the pure calculateStock()" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for the stock calculation and thresholds" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the two input sheets with sample data" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Movements",
  outputSheet: "Stock Status",
  datasets: {
    sample: { label: "Sample (4 products, 7 movements)", sheets: { Products: PRODUCTS, Movements: MOVES } },
    larger: { label: "Larger dataset (8 products, 13 movements)", sheets: { Products: LARGER_P, Movements: LARGER_M } },
    invalid: { label: "Duplicate SKU in Products", sheets: { Products: PRODUCTS.concat([["P-200", "Toner (old)", 2, 4, 12, 0.5]]), Movements: MOVES } },
    noMoves: { label: "No movements yet", sheets: { Products: PRODUCTS, Movements: [MOVES[0]] } },
    noProducts: { label: "Missing Products sheet", hidden: true, sheets: { Movements: MOVES } },
  },
  expectedOutputs: [
    { label: "Stock Status sheet", dataset: "sample", run: "updateStockStatus", table: STATUS_TABLE, expect: [{ type: "sheetValues", sheet: "Stock Status", values: STATUS_TABLE }] },
    { label: "Execution log", dataset: "sample", run: "updateStockStatus", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Products (master data)", "Movements (log of IN/OUT)", "Stock Status (generated)"],
    values: [{ key: "STATUS_COLORS.OK", value: "#d9ead3", note: "green" }, { key: "STATUS_COLORS.Reorder", value: "#fff2cc", note: "yellow" }, { key: "STATUS_COLORS[\"Out of stock\"]", value: "#f4cccc", note: "red" }],
    scriptProperties: [], folderIds: [], templateIds: [],
    api: "None. This project uses only the Spreadsheet service.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Read two tables", kind: "data", highlight: "h1", input: "Products, Movements", output: "Two 2D arrays", methods: ["getSheetByName()", "getValues()"], text: "readTable_ stops with a clear message if either sheet is missing.", errors: "Products sheet not found." },
      { id: "open", label: "Opening balances", kind: "process", highlight: "h2", input: "Products rows", output: "Map SKU → opening stock", methods: ["Map.set()"], text: "Each SKU gets its opening stock; duplicates stop the run.", errors: "Duplicate SKU in Products" },
      { id: "apply", label: "Apply movements", kind: "process", highlight: "h3", input: "Movements rows", output: "Map SKU → current stock; skipped 2", methods: ["Map.get()", "toUpperCase()"], text: "IN adds, OUT subtracts; invalid rows are counted and skipped.", errors: "Unknown SKU, RETURN type, text qty" },
      { id: "rules", label: "Business rules", kind: "validate", highlight: "h4", input: "Current stock + product settings", output: "Status, cover, reorder qty", methods: ["statusFor()", "Math.max()"], text: "Thresholds decide the status and the reorder quantity.", errors: "Usage 0 → blank cover" },
      { id: "output", label: "Colored Stock Status", kind: "output", highlight: "h5", input: "Rows", output: "Stock Status A1:F5 with colored Status", methods: ["clear()", "setValues()", "setBackgrounds()"], text: "One write for values, one for colors.", errors: "Flat color array → signature error" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Read the two tables", file: "Code.gs", start: "function readTable_(ss, name) {", end: "return sheet.getDataRange().getValues();",
      explain: "readTable_ is called twice, once for Products and once for Movements. It finds the sheet by name, throws \"Products sheet not found.\" (or Movements) if it is missing, and returns all values, header row included. calculateStock() receives both arrays and does not touch the spreadsheet at all.",
      why: "Reading in one place, with one error message pattern, keeps the main function short and the calculation testable.",
      input: "Sheet names from INVENTORY_CONFIG", output: "products (5 rows) and movements (8 rows)",
      methods: ["Spreadsheet.getSheetByName()", "Range.getValues()"], concepts: ["helper functions", "fail fast"],
      risks: "The header row is included; calculateStock must skip it with slice(1).",
      modify: "Read a third table (Suppliers) the same way for the extension." },
    { id: "h2", title: "Opening balances in a Map", file: "Code.gs", start: "for (const [sku, name, opening, reorderPoint, target, dailyUsage] of products.slice(1)) {", end: "info.push({ sku, name, reorderPoint, target, dailyUsage });",
      explain: "Each product row is destructured into named values. Rows without a SKU are skipped. If the SKU is already in the Map, the run stops: two rows for P-200 would make every number for P-200 ambiguous. Otherwise stock.set(sku, opening) records the opening balance and info keeps the settings needed later.",
      why: "The Map is the join between the two tables: movements will look products up by SKU.",
      input: "[\"P-100\", \"Printer Paper\", 40, 20, 100, 5]", output: "stock: P-100 → 40, P-200 → 6, P-300 → 120, P-400 → 10",
      methods: ["Map.prototype.has()", "Map.prototype.set()"], concepts: ["destructuring", "master data", "joins"],
      risks: "Number(opening) || 0 turns a blank opening stock into 0, which may hide a missing value.",
      modify: "Report products with a blank opening stock instead of treating them as 0." },
    { id: "h3", title: "Apply the movement log", file: "Code.gs", start: "for (const [date, sku, type, qty] of movements.slice(1)) {", end: "stock.set(sku, stock.get(sku) + (kind === \"IN\" ? qty : -qty));",
      explain: "The type is trimmed and upper-cased so in, IN and \"IN \" are treated the same. A movement is skipped (and counted) if its SKU is not a known product, its type is neither IN nor OUT, or its quantity is not a positive number. Otherwise the ternary chooses +qty or −qty and the Map is updated. P-100: 40 − 15 + 10 = 35.",
      why: "Bad movement rows are common. Counting them tells you to look, without letting them corrupt the stock.",
      input: "[\"2026-03-13\", \"P-999\", \"OUT\", 2]", output: "Skipped (unknown SKU); skippedMovements 1",
      methods: ["String.prototype.toUpperCase()", "Map.prototype.get()", "Map.prototype.set()"], concepts: ["event logs", "validation", "ternary operator"],
      risks: "A quantity typed as text ('15) is skipped, so the stock looks too high (investigation 1).",
      modify: "Treat RETURN as IN: (kind === \"IN\" || kind === \"RETURN\") ? qty : -qty, and allow RETURN in the check." },
    { id: "h4", title: "Status, days of cover and reorder quantity", file: "Code.gs", start: "const rows = info.map(p => {", end: "return [p.sku, p.name, current, cover, status, reorderQty];",
      explain: "For each product, statusFor() applies the thresholds: 0 or below is Out of stock, at or below the reorder point is Reorder, otherwise OK. Days of cover divides the current stock by the daily usage and rounds to one decimal (blank when usage is 0, to avoid Infinity). The reorder quantity tops the stock back up to the target, but only when the status is not OK, and never below 0. Toner: 3 left, reorder point 4 → Reorder, 3 ÷ 0.5 = 6 days, 12 − 3 = 9 to order.",
      why: "Turning numbers into decisions (what to order, how urgent) is what makes the sheet useful.",
      input: "P-200: current 3, reorder point 4, target 12, usage 0.5", output: "[\"P-200\", \"Toner\", 3, 6, \"Reorder\", 9]",
      methods: ["Array.prototype.map()", "Math.round()", "Math.max()"], concepts: ["business rules", "thresholds", "avoiding division by zero"],
      risks: "Target minus reorder point (instead of minus current) gives a plausible but wrong quantity (investigation 2).",
      modify: "Round reorder quantities up to a pack size of 10: Math.ceil(qty / 10) * 10." },
    { id: "h5", title: "Write and color the Stock Status sheet", file: "Code.gs", start: "const sheet = ss.getSheetByName(INVENTORY_CONFIG.outputSheet)", end: "sheet.getRange(2, 5, colors.length, 1).setBackgrounds(colors);",
      explain: "The output sheet is cleared with clear(), which removes values and colors, then the table is written in one setValues() call. For the colors, each row's status is looked up in STATUS_COLORS and wrapped in its own array ([color]) because setBackgrounds() needs a 2D array the same shape as the range: here 4 rows × 1 column starting at E2.",
      why: "Color makes the urgent rows visible at a glance; batching keeps it fast.",
      input: "4 rows with statuses OK, Reorder, Reorder, Out of stock", output: "E2 green, E3:E4 yellow, E5 red",
      methods: ["Sheet.clear()", "Range.setValues()", "Range.setBackgrounds()"], concepts: ["formatting", "2D arrays for formats", "batch operations"],
      risks: "A flat array [\"#d9ead3\", …] does not match the method signature and the run fails (investigation 3).",
      modify: "Color the whole row instead: getRange(2, 1, colors.length, 6) with [color, color, color, color, color, color] per row." },
  ],
  buildSteps: [
    { title: "Load the inventory", action: "Open the Data tab and click Load Sample Data.", control: "Load Sample Data", data: "Products (4) and Movements (7, including 2 invalid rows).", expected: "Two sheets: Products and Movements.", explain: "Find the two movements that should not count.", checkpoint: { label: "Both sheets are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Products", rows: 5 }, { type: "rowCount", sheet: "Movements", rows: 8 }] } },
    { title: "Read both tables", action: "Read Products and Movements with readTable_() and log their sizes. Click Check Step.", control: "Check Step", code: STAGE2, expected: "The log shows 4 products, 7 movements; without Products the run stops.", explain: "One helper, one clear error message.", checkpoint: { label: "Reads both tables", cases: [{ dataset: "sample", run: "updateStockStatus", expect: [{ type: "log", includes: "4 products, 7 movements" }] }, { dataset: "noProducts", run: "updateStockStatus", expect: [{ type: "throws", message: "Products sheet not found." }] }] } },
    { title: "Calculate current stock", action: "Put opening stock in a Map, apply IN/OUT movements and count skipped rows. Click Check Step.", control: "Check Step", code: STAGE3, expected: "[[\"P-100\",35],[\"P-200\",3],[\"P-300\",40],[\"P-400\",0]] skipped 2.", explain: "The movement log drives the numbers.", checkpoint: { label: "Stock levels are correct", cases: [{ dataset: "sample", run: "updateStockStatus", expect: [{ type: "log", includes: '[["P-100",35],["P-200",3],["P-300",40],["P-400",0]] skipped 2' }] }] } },
    { title: "Apply the business rules", action: "Add statusFor(), days of cover and the reorder quantity. Click Check Step.", control: "Check Step", code: STAGE4, expected: "Toner is Reorder 9, Pens Reorder 160, Staples Out of stock 30.", explain: "Thresholds turn numbers into decisions.", checkpoint: { label: "Statuses and quantities are correct", cases: [{ dataset: "sample", run: "updateStockStatus", expect: [{ type: "log", includes: '["P-200","Toner",3,6,"Reorder",9]' }, { type: "log", includes: '["P-400","Staples",0,0,"Out of stock",30]' }] }] } },
    { title: "Write and color the sheet", action: "Write Stock Status and color the Status column with setBackgrounds(). Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "The colored table, identical after a second run; inputs unchanged.", explain: "clear() removes old colors before each write.", checkpoint: { label: "Stock Status matches", cases: [{ dataset: "sample", runs: ["updateStockStatus", "updateStockStatus"], expect: [{ type: "sheetValues", sheet: "Stock Status", values: STATUS_TABLE }, { type: "format", sheet: "Stock Status", a1: "E5", key: "background", value: "#f4cccc" }, { type: "unchanged", sheet: "Movements" }] }] } },
  ],
  trace: `function trace(sheets) {
  const P = sheets.Products || [], M = sheets.Movements || [];
  const stock = new Map(); P.slice(1).forEach(r => { if (r[0]) stock.set(r[0], Number(r[2]) || 0); });
  const steps = [{ label: "Opening stock", detail: (P.length - 1) + " products", state: Array.from(stock).map(e => e[0] + " → " + e[1]).join(", ") }];
  let skipped = 0;
  M.slice(1).forEach((m, i) => {
    const [date, sku, type, qty] = m; const k = String(type).trim().toUpperCase();
    let detail;
    if (!stock.has(sku)) detail = "unknown SKU → skipped"; else if (k !== "IN" && k !== "OUT") detail = "type " + type + " → skipped"; else if (typeof qty !== "number" || qty <= 0) detail = "quantity " + JSON.stringify(qty) + " → skipped";
    if (detail) skipped++; else { stock.set(sku, stock.get(sku) + (k === "IN" ? qty : -qty)); detail = sku + (k === "IN" ? " + " : " − ") + qty + " = " + stock.get(sku); }
    steps.push({ label: "Movement " + (i + 2) + ": " + [sku, type, qty].join(" "), detail, state: Array.from(stock).map(e => e[0] + " → " + e[1]).join(", ") + " | skipped " + skipped });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Record a delivery", start: "sample", predict: { question: "10 Toner (P-200) arrive. Log an IN of 10. What is Toner's status?", choices: ["Reorder", "OK", "Out of stock"], answer: "OK" }, change: "Append 2026-03-15, P-200, IN, 10 to Movements.", ops: [{ op: "appendRow", sheet: "Movements", row: ["2026-03-15", "P-200", "IN", 10] }], run: "updateStockStatus", expected: "Toner 13, OK, reorder 0; only Pens still needs ordering.", expect: [{ type: "cell", sheet: "Stock Status", a1: "E3", value: "OK" }, { type: "log", equals: '{"products":4,"reorder":1,"outOfStock":1,"skippedMovements":2}' }], explain: "Stock is always recalculated from the log, so recording the delivery is all it takes." },
    { id: "e2", title: "Raise a reorder point", start: "sample", predict: { question: "Raise Printer Paper's reorder point from 20 to 40. What reorder quantity is suggested?", choices: ["0", "60", "65", "100"], answer: "65" }, change: "Set Products!D2 to 40.", ops: [{ op: "setCell", sheet: "Products", a1: "D2", value: 40 }], run: "updateStockStatus", expected: "Printer Paper: 35 ≤ 40 → Reorder, 100 − 35 = 65.", expect: [{ type: "cell", sheet: "Stock Status", a1: "E2", value: "Reorder" }, { type: "cell", sheet: "Stock Status", a1: "F2", value: 65 }], explain: "Thresholds are master data: change them in Products, not in code." },
    { id: "e3", title: "Correct an unknown SKU", start: "sample", predict: { question: "The P-999 movement was really P-100. Correct it. What is Printer Paper's stock?", choices: ["35", "33", "37", "40"], answer: "33" }, change: "Set Movements!B7 to P-100.", ops: [{ op: "setCell", sheet: "Movements", a1: "B7", value: "P-100" }], run: "updateStockStatus", expected: "Printer Paper 33; skipped movements 1.", expect: [{ type: "cell", sheet: "Stock Status", a1: "C2", value: 33 }, { type: "log", includes: '"skippedMovements":1' }], explain: "The skipped count is a to-do list: each fix makes the stock more accurate." },
    { id: "e4", title: "Change a status color", start: "sample", predict: { question: "Change the Reorder color to orange #fce5cd. Which cells change color?", choices: ["E3 and E4", "Only E3", "All Status cells", "None"], answer: "E3 and E4" }, change: "Edit STATUS_COLORS: \"Reorder\": \"#fce5cd\".", patches: [{ file: "Code.gs", find: '"Reorder": "#fff2cc",', replace: '"Reorder": "#fce5cd",' }], run: "updateStockStatus", expected: "E3 and E4 are orange.", expect: [{ type: "format", sheet: "Stock Status", a1: "E3", key: "background", value: "#fce5cd" }, { type: "format", sheet: "Stock Status", a1: "E4", key: "background", value: "#fce5cd" }], explain: "A lookup object keeps presentation in one place." },
    { id: "e5", title: "Change the logic: accept returns", start: "sample", predict: { question: "Treat RETURN like IN. What reorder quantity is suggested for Pens?", choices: ["160", "155", "165", "0"], answer: "155" }, change: "Edit calculateStock so RETURN adds stock.", patches: [{ file: "Code.gs", find: '(kind !== "IN" && kind !== "OUT")', replace: '(kind !== "IN" && kind !== "OUT" && kind !== "RETURN")' }, { file: "Code.gs", find: '(kind === "IN" ? qty : -qty)', replace: '(kind === "OUT" ? -qty : qty)' }], run: "updateStockStatus", expected: "Pens 45, reorder 155; 1 skipped movement.", expect: [{ type: "cell", sheet: "Stock Status", a1: "F4", value: 155 }, { type: "log", includes: '"skippedMovements":1' }], explain: "Two places change together: the validity check and the sign. Tests protect both." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the monitor", objective: "Follow the calculation for the sample data.", instructions: "Use the trace and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["120 − 80.", "Look at the P-999 movement.", "Which Range method takes a 2D array of colors?"], verify: { answers: [{ q: "What is the current stock of Pens (P-300)?", accept: ["40"] }, { q: "Why is the P-999 movement skipped?", accept: ["unknown sku", "unknown", "not in products", "sku not found", "no such product"] }, { q: "Which method colors the Status cells in one call?", accept: ["setBackgrounds", "setBackgrounds()"] }] }, solution: { text: "40; P-999 is not a known product SKU; setBackgrounds()." }, explanation: "The skipped count and the trace explain every number." },
    { id: "x2", kind: "modify", title: "Order in packs of 10", objective: "Change a business rule.", instructions: "Suppliers sell in packs of 10. Round every non-zero reorder quantity up to a multiple of 10.", starter: { dataset: "sample", code: "solution" }, expected: "Toner 10 (was 9), Pens 160, Staples 30.", hints: ["Find the reorderQty line.", "Math.ceil(x / 10) * 10 rounds up to the next 10.", "0 stays 0."], verify: { cases: [{ dataset: "sample", run: "updateStockStatus", expect: [{ type: "cell", sheet: "Stock Status", a1: "F3", value: 10 }, { type: "cell", sheet: "Stock Status", a1: "F4", value: 160 }, { type: "cell", sheet: "Stock Status", a1: "F2", value: 0 }] }] }, solution: { patches: [{ file: "Code.gs", find: "const reorderQty = status === \"OK\" ? 0 : Math.max(p.target - current, 0);", replace: "const reorderQty = status === \"OK\" ? 0 : Math.ceil(Math.max(p.target - current, 0) / 10) * 10;" }] }, explanation: "Business rules change; keeping each one on one line makes the change small and testable." },
    { id: "x3", kind: "build", title: "Count movements per product", objective: "Add a new output column.", instructions: "Add a Movements column (G) with the number of valid movements for each product. Keep a second Map of counts in calculateStock.", starter: { dataset: "sample", code: "solution" }, expected: "G1 Movements; Printer Paper 2, Toner 1, Pens 1, Staples 1.", hints: ["const counts = new Map(); next to stock.", "After stock.set(...) in the movement loop: counts.set(sku, (counts.get(sku) || 0) + 1);", "Return counts.get(p.sku) || 0 as a seventh value and add \"Movements\" to the header."], verify: { cases: [{ dataset: "sample", run: "updateStockStatus", expect: [{ type: "cell", sheet: "Stock Status", a1: "G1", value: "Movements" }, { type: "cell", sheet: "Stock Status", a1: "G2", value: 2 }, { type: "cell", sheet: "Stock Status", a1: "G5", value: 1 }, { type: "format", sheet: "Stock Status", a1: "E5", key: "background", value: "#f4cccc", label: "Colors still work" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "  const stock = new Map();\n", replace: "  const stock = new Map();\n  const counts = new Map();\n" },
      { file: "Code.gs", find: "    stock.set(sku, stock.get(sku) + (kind === \"IN\" ? qty : -qty));\n", replace: "    stock.set(sku, stock.get(sku) + (kind === \"IN\" ? qty : -qty));\n    counts.set(sku, (counts.get(sku) || 0) + 1);\n" },
      { file: "Code.gs", find: "    return [p.sku, p.name, current, cover, status, reorderQty];", replace: "    return [p.sku, p.name, current, cover, status, reorderQty, counts.get(p.sku) || 0];" },
      { file: "Code.gs", find: '"Status", "Reorder Qty"]]', replace: '"Status", "Reorder Qty", "Movements"]]' },
    ] }, explanation: "The color code uses column 5 explicitly, so adding a column at the end does not break it." },
    { id: "x4", kind: "test", title: "Test negative stock", objective: "Protect the Out of stock threshold.", instructions: "Add a test: statusFor(-3, 5) must be \"Out of stock\". Verify runs your tests on the real code and on a version that only treats exactly 0 as out of stock.", starter: { dataset: "sample", code: "solution" }, expected: "6 passed, 0 failed; the broken version fails.", hints: ["Copy the status thresholds test.", "assertEqual_(statusFor(-3, 5), \"Out of stock\");", "The broken version returns Reorder for −3."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 6 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (current <= 0) return \"Out of stock\";", replace: "  if (current === 0) return \"Out of stock\";" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the broken threshold" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: '    test_("reorder quantity tops up to the target"', replace: "    test_(\"negative stock is out of stock\", () => {\n      assertEqual_(statusFor(-3, 5), \"Out of stock\");\n    }),\n    test_(\"reorder quantity tops up to the target\"" }] }, explanation: "Negative stock happens when OUT movements exceed what was recorded. It must never look healthier than zero." },
    { id: "x5", kind: "extend", title: "Build a reorder list", objective: "Reuse calculateStock() for a purchasing view.", instructions: "Add buildReorderList(): write SKU | Product | Reorder Qty to a Reorder List sheet for products that are not OK, sorted by days of cover (most urgent first).", starter: { dataset: "sample", code: "solution" }, expected: "Staples 30, Pens 160, Toner 9.", hints: ["calculateStock(products, movements).rows gives the status rows.", "filter(row => row[4] !== \"OK\")", "sort((a, b) => a[3] - b[3]) sorts by days of cover."], verify: { cases: [{ dataset: "sample", run: "buildReorderList", expect: [{ type: "sheetValues", sheet: "Reorder List", values: [["SKU", "Product", "Reorder Qty"], ["P-400", "Staples", 30], ["P-300", "Pens", 160], ["P-200", "Toner", 9]] }] }] }, solution: { patches: [{ file: "Code.gs", find: "function statusFor(current, reorderPoint) {", replace: REORDER_FN }] }, explanation: "Because the calculation is pure, a second report costs a few lines and always agrees with Stock Status." },
  ],
  investigations: [
    { id: "d1", title: "Printer Paper looks too healthy", scenario: "The storeroom counted 35 reams of Printer Paper, but Stock Status says 50. Nobody changed the code.", start: "sample", ops: [{ op: "setCell", sheet: "Movements", a1: "D2", value: "'15" }], expected: "Printer Paper 35; 2 skipped movements.", actual: "Ran without an error, but Printer Paper shows 50 and the log says skippedMovements 3.", symptoms: ["Only Printer Paper is wrong.", "The skipped count went up by one.", "Movements!D2 looks like 15."], objective: "Find why one movement is ignored.", hints: ["Compare the skipped count with the expected 2.", "Which check could reject a 15?", "The cell holds the text '15, not the number 15."], cause: { question: "What is the cause?", options: ["OUT is not recognized", "The quantity in D2 is stored as text, so typeof qty !== \"number\" skips the movement", "P-100 is a duplicate", "Opening stock is 50"], answer: 1 }, verify: { note: "Retype 15 as a number in Movements!D2 (Data tab), then Verify Fix.", cases: [{ useCurrentState: true, run: "updateStockStatus", expect: [{ type: "cell", sheet: "Stock Status", a1: "C2", value: 35 }, { type: "log", includes: '"skippedMovements":2' }] }] }, fix: { ops: [{ op: "setCell", sheet: "Movements", a1: "D2", value: 15 }] }, explanation: "A leading apostrophe (or a pasted value) stores digits as text. The validator correctly refused to guess, and the skipped count was the clue.", prevention: "Watch skippedMovements, add data validation (number > 0) to the Qty column, or list skipped rows in a report." },
    { id: "d2", title: "Reorder quantities that do not add up", scenario: "Purchasing says the suggested quantities are wrong: ordering them does not bring stock back to target. The statuses look right.", start: "sample", patches: [{ file: "Code.gs", find: "Math.max(p.target - current, 0)", replace: "Math.max(p.target - p.reorderPoint, 0)" }], expected: "Toner 9, Pens 160, Staples 30.", actual: "Ran without an error, but Toner shows 8, Pens 150 and Staples 25.", symptoms: ["Statuses and stock levels are correct.", "Each quantity is target − reorder point.", "Staples has 0 in stock but only 25 is suggested for a target of 30."], objective: "Find the wrong formula.", hints: ["Recalculate Staples by hand: target 30, current 0.", "Which value should be subtracted from the target?", "The reorder point is a trigger, not the starting level."], cause: { question: "What is the cause?", options: ["Days of cover is wrong", "The quantity subtracts the reorder point instead of the current stock from the target", "Movements are skipped", "Math.max should be Math.min"], answer: 1 }, verify: { note: "Fix the reorderQty line in Code.gs, then Verify Fix.", cases: [{ dataset: "sample", run: "updateStockStatus", expect: [{ type: "sheetValues", sheet: "Stock Status", values: STATUS_TABLE }] }] }, fix: { solution: true }, explanation: "The bug produced plausible numbers, which is why it survived. A hand-checked expected table catches it immediately.", prevention: "Keep the reorder-quantity unit test and an expected output table for the sample data." },
    { id: "d3", title: "Coloring fails after a tidy-up", scenario: "Someone simplified the colors line. Now every run fails at the very end, after the values are written.", start: "sample", patches: [{ file: "Code.gs", find: "const colors = result.rows.map(row => [STATUS_COLORS[row[4]]]);", replace: "const colors = result.rows.map(row => STATUS_COLORS[row[4]]);" }], expected: "Colored Status cells.", actual: "Exception: The parameters (String[]) don't match the method signature for SpreadsheetApp.Range.setBackgrounds.", symptoms: ["The values in Stock Status are correct.", "No cell is colored.", "The error names setBackgrounds."], objective: "Find why the colors array is rejected.", hints: ["setBackgrounds takes the same shape as setValues.", "Print colors: is it [\"#…\", …] or [[\"#…\"], …]?", "Wrap each color in its own array."], cause: { question: "What is the cause?", options: ["The colors are not valid CSS", "colors is a flat array of strings, but setBackgrounds needs a 2D array (one array per row)", "The range starts at the wrong column", "clear() removed the range"], answer: 1 }, verify: { note: "Fix the colors line in Code.gs, then Verify Fix.", cases: [{ dataset: "sample", run: "updateStockStatus", expect: [{ type: "ok" }, { type: "format", sheet: "Stock Status", a1: "E3", key: "background", value: "#fff2cc" }] }] }, fix: { patches: [{ file: "Code.gs", find: "const colors = result.rows.map(row => STATUS_COLORS[row[4]]);", replace: "const colors = result.rows.map(row => [STATUS_COLORS[row[4]]]);" }] }, explanation: "Every batch Range method (setValues, setBackgrounds, setFontWeights…) takes rows of cells, even for a single column.", prevention: "Build format arrays with the same map(row => [ … ]) pattern as values, and test that a color is applied." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why is stock calculated from a movement log instead of typed in directly?", options: ["The log keeps history, so every number can be explained and mistakes found", "Apps Script cannot read stock numbers", "It uses fewer cells", "Typed numbers cannot be colored"], answer: 0, explain: "A log of IN and OUT is auditable; a single typed number is not.", misconception: "The opening stock is still typed once, as a starting point.", codeRef: "h3", concept: "Event logs" },
    { id: "q2", category: "concept", type: "mc", q: "What does the stock Map join?", options: ["Movements to products, by SKU", "Products to colors", "Dates to quantities", "Sheets to ranges"], answer: 0, explain: "Each movement finds its product's running total by SKU in one lookup.", misconception: "A Map is not stored in the sheet; it exists only during the run.", codeRef: "h2", concept: "Joins" },
    { id: "q3", category: "method", type: "mc", q: "What shape must the colors array have for getRange(2, 5, 4, 1).setBackgrounds(colors)?", options: ["4 rows of 1 color each: [[c],[c],[c],[c]]", "A flat list of 4 colors", "1 row of 4 colors", "Any shape"], answer: 0, explain: "Batch format methods use the same rows × columns shape as the range.", misconception: "A single column still needs one array per row.", codeRef: "h5", concept: "setBackgrounds" },
    { id: "q4", category: "method", type: "mc", q: "Why does the code call clear() instead of clearContents() before writing?", options: ["clear() also removes old background colors", "clear() is faster", "clearContents() deletes the sheet", "They are identical"], answer: 0, explain: "Without it, a product that went from Reorder to OK could keep its yellow cell.", misconception: "clearContents() keeps formatting on purpose.", codeRef: "h5", concept: "Clearing formats" },
    { id: "q5", category: "prediction", type: "predict", q: "Staples (P-400) starts at 10 and has one OUT of 10. What reorder quantity is suggested if the target is 30?", answer: "30", accept: ["30"], explain: "Current 0 → Out of stock → 30 − 0 = 30.", misconception: "Out of stock still gets a reorder quantity.", codeRef: "h4", concept: "Reorder rule" },
    { id: "q6", category: "prediction", type: "predict", q: "How many movements are skipped in the sample data?", answer: "2", accept: ["2", "two"], explain: "P-999 is unknown and RETURN is not IN or OUT.", misconception: "A lower-case \"in\" would not be skipped because the type is upper-cased first.", codeRef: "h3", concept: "Validation" },
    { id: "q7", category: "debugging", type: "error", q: "The run fails with \"The parameters (String[]) don't match the method signature for SpreadsheetApp.Range.setBackgrounds.\" What is wrong?", options: ["A flat array was passed instead of a 2D array", "A color is misspelled", "The sheet is protected", "The range is too large"], answer: 0, explain: "String[] means a one-dimensional array; the method needs String[][].", misconception: "Invalid color names do not cause this signature error.", codeRef: "h5", concept: "Method signatures" },
    { id: "q8", category: "architecture", type: "mc", q: "Why does a duplicate SKU in Products stop the run, while a bad movement is only skipped?", options: ["A duplicate product makes every number for that SKU ambiguous; a bad movement affects only itself and is counted", "Duplicates are rarer", "Movements cannot throw", "Products is larger"], answer: 0, explain: "Master-data errors invalidate the calculation; transaction errors can be isolated.", misconception: "Not every problem deserves the same response.", codeRef: "h2", concept: "Error severity" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line so Reorder cells are orange: STATUS_COLORS = { …, \"Reorder\": ____, … }", answer: "\"#fce5cd\"", accept: ["\"#fce5cd\"", "#fce5cd", "'#fce5cd'"], explain: "Any CSS hex color works.", misconception: "No other code changes are needed.", codeRef: "h5", concept: "Lookup objects" },
    { id: "q10", category: "transfer", type: "short", q: "What other process in your work could be modeled as opening balance + movements?", answer: "Anything with a running balance: a budget (allocation + spending), leave days (allowance − days taken), equipment loans (available − out + returned), event seats (capacity − bookings + cancellations).", rubric: ["Names a running-balance process", "Identifies the opening value", "Identifies what increases and decreases it"], explain: "The same Map + log pattern applies to any balance that changes through recorded events.", misconception: "The pattern is not specific to inventory.", codeRef: "h3", concept: "Pattern transfer" },
  ],
  prompts: prompts({
    app: "Inventory monitor", focus: "how the movement log updates the stock Map and how the reorder quantity is chosen",
    planVars: { TABLES: "Products (SKU, Opening Stock, Reorder Point, Target) and Movements (Date, SKU, Type, Qty)" },
    planTask: "I want a Google Apps Script that calculates current stock from {{TABLES}}, flags products to reorder and suggests a quantity, and colors the status. Invalid movements must be counted, not silently applied.",
    modifyVars: { FEATURES: "Average daily usage calculated from the last 14 days of OUT movements; supplier lead time in days; reorder when days of cover is below lead time" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "Smarter reorder rules", modifyWhen: "When fixed reorder points are not good enough.",
    symptom: "One product's stock is higher than the physical count",
    constraints: "Never change Products or Movements; the sample output must stay identical",
  }),
  tests: [
    { id: "t1", name: "Sample data produces the expected Stock Status", kind: "local", dataset: "sample", run: "updateStockStatus", expect: [{ type: "sheetValues", sheet: "Stock Status", values: STATUS_TABLE }], explain: "Stock, cover, status and reorder quantity." },
    { id: "t2", name: "Execution log counts statuses and skipped movements", kind: "local", dataset: "sample", run: "updateStockStatus", expect: [{ type: "log", equals: LOG }], explain: "Unknown SKU and RETURN are counted." },
    { id: "t3", name: "Status cells are colored", kind: "local", dataset: "sample", run: "updateStockStatus", expect: [{ type: "format", sheet: "Stock Status", a1: "E2", key: "background", value: "#d9ead3" }, { type: "format", sheet: "Stock Status", a1: "E3", key: "background", value: "#fff2cc" }, { type: "format", sheet: "Stock Status", a1: "E5", key: "background", value: "#f4cccc" }], explain: "Green, yellow and red." },
    { id: "t4", name: "A duplicate SKU stops the run", kind: "local", dataset: "invalid", run: "updateStockStatus", expect: [{ type: "throws", message: "Duplicate SKU in Products: P-200" }, { type: "sheetExists", sheet: "Stock Status", not: true }], explain: "Ambiguous master data is not guessed." },
    { id: "t5", name: "Missing Products sheet stops with a clear error", kind: "local", dataset: "noProducts", run: "updateStockStatus", expect: [{ type: "throws", message: "Products sheet not found." }], explain: "Missing input." },
    { id: "t6", name: "No movements: stock equals opening stock", kind: "local", dataset: "noMoves", run: "updateStockStatus", expect: [{ type: "sheetValues", sheet: "Stock Status", range: "C1:C5", values: [["Current Stock"], [40], [6], [120], [10]] }, { type: "log", equals: '{"products":4,"reorder":0,"outOfStock":0,"skippedMovements":0}' }], explain: "Boundary condition." },
    { id: "t7", name: "Running twice gives the same result and colors", kind: "local", dataset: "sample", runs: ["updateStockStatus", "updateStockStatus"], expect: [{ type: "rowCount", sheet: "Stock Status", rows: 5 }, { type: "format", sheet: "Stock Status", a1: "E4", key: "background", value: "#fff2cc" }], explain: "Repeated execution." },
    { id: "t8", name: "Larger dataset: lower-case types, zero usage, inputs unchanged", kind: "local", dataset: "larger", run: "updateStockStatus", expect: [{ type: "log", equals: '{"products":8,"reorder":3,"outOfStock":2,"skippedMovements":2}' }, { type: "sheetValues", sheet: "Stock Status", range: "C7:F7", values: [[20, "", "OK", 0]] }, { type: "unchanged", sheet: "Products" }, { type: "unchanged", sheet: "Movements" }], explain: "\"in\" is accepted; daily usage 0 gives a blank days of cover." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 5 }], explain: "Unit tests." },
    { id: "t10", name: "Old colors are removed when a status changes", kind: "local", dataset: "sample", runs: ["updateStockStatus", "updateStockStatus"], between: [{ op: "appendRow", sheet: "Movements", row: ["2026-03-15", "P-400", "IN", 25] }], expect: [{ type: "format", sheet: "Stock Status", a1: "E5", key: "background", value: "#d9ead3" }], explain: "Staples moves from red to green on the second run." },
    { id: "t11", name: "Setup does not overwrite existing sheets", kind: "local", dataset: "sample", run: "setupInventory", expect: [{ type: "return", value: "skipped" }, { type: "unchanged", sheet: "Products" }], explain: "Setup functions must detect existing resources." },
    { id: "t12", name: "Real Sheets: colors and number formats", kind: "manual", manual: "In a real Google Sheet, run updateStockStatus and confirm the Status colors. Type '15 (with an apostrophe) in a Qty cell and confirm it is skipped. Check that dates in Movements are recognized as dates (right-aligned).", explain: "Rendering and value parsing are platform behavior." },
  ],
  extension: {
    title: "Usage-based reordering",
    brief: "Calculate average daily usage from the last 14 days of OUT movements and add supplier lead time, so the reorder decision adapts to demand.",
    requirements: ["Average daily usage = OUT quantity in the 14 days before the simulated today ÷ 14.", "Add a Lead Time (days) column to Products.", "Status Reorder when days of cover is below lead time + 3 safety days.", "Keep the typed Avg Daily Usage as a fallback when there is no recent history."],
    acceptance: ["Pens' usage is calculated from its 80 OUT movement.", "A product with a 10-day lead time and 6 days of cover is flagged.", "All existing tests still pass or are updated with a reason."],
    hints: ["Movement dates are Date objects; compare getTime() values.", "new Date() is the current time (the simulator's clock is 16 March 2026).", "14 days in milliseconds: 14 * 24 * 60 * 60 * 1000."],
  },
  reflection: ["Which balance in your work is kept as a typed number but should be a log?", "What would you do with the skipped movements count each week?", "Which threshold (reorder point, target) would you review first, and with whom?", "Why might someone prefer colors on the whole row?", "What could go wrong if two people record the same delivery?"],
  reliability: {
    runTwice: "Stock Status is cleared (values and colors) and rebuilt from the inputs each run (tests t7 and t10).",
    missingData: "Missing sheets stop the run. No movements: stock = opening stock. Invalid movements are skipped and counted. Zero usage gives a blank days of cover.",
    serviceFails: "Inputs are never written. If the run fails between the value write and the color write, rerun it.",
    permissions: "Spreadsheet access for the bound file only (@OnlyCurrentDoc).",
    resources: "Creates or rewrites Stock Status (values and formats). Never changes Products or Movements.",
    recovery: "Fix the data (the skipped count tells you how many rows) and run again.",
  },
  install: boundInstall({
    files: ["Code.gs", "Tests.gs (optional)", "Setup.gs (optional)"],
    data: "Create Products and Movements sheets and paste the sample CSVs into A1, or run setupInventory from Setup.gs.",
    run: "updateStockStatus",
    verify: "Stock Status shows 35 OK (green), 3 Reorder 9 and 40 Reorder 160 (yellow), 0 Out of stock 30 (red). The log shows skippedMovements 2.",
    troubleshoot: [
      { problem: "Exception: Products sheet not found. (or Movements)", fix: "Name the tabs exactly Products and Movements." },
      { problem: "Exception: Duplicate SKU in Products: …", fix: "Each SKU must appear once in Products. Remove or rename the extra row." },
      { problem: "A stock level is too high", fix: "Look at skippedMovements: a Qty typed as text, an unknown SKU or a misspelled type is skipped." },
    ],
    reset: "Delete the Stock Status tab; it is rebuilt on the next run. Products and Movements are never changed.",
  }),
  recording: {
    hook: "In this lesson we'll build an inventory monitor in Google Apps Script that calculates current stock from a log of deliveries and usage, flags what needs reordering, suggests how much to order and color-codes the results.",
    objectives: ["Join two tables by SKU with a Map", "Apply a movement log to opening balances", "Turn thresholds into statuses and quantities", "Color cells with setBackgrounds"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Hand-kept stock levels drift and run out unnoticed.", expected: "The colored preview.", action: { tab: "overview" } },
      { title: "Show the two tables", show: "Products and Movements.", click: "Data tab → Products, then Movements", type: "", highlight: "", explain: "Master data and a log; spot the two bad movements.", expected: "4 products, 7 movements.", action: { tab: "data", sheet: "Movements" } },
      { title: "Opening balances", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "A Map from SKU to stock joins the tables.", expected: "Map code highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Apply movements", show: "Card 3 and the trace.", click: "Next card, Step Through Example", type: "", highlight: "h3", explain: "IN adds, OUT subtracts, bad rows are counted.", expected: "Running stock in the trace.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Predict", show: "Movements.", click: "", type: "", highlight: "", explain: "Ask: how much Toner is left, and should we order? (3, yes, 9)", expected: "Viewers predict.", action: { tab: "data", sheet: "Movements" } },
      { title: "Business rules", show: "Card 4.", click: "Next card", type: "", highlight: "h4", explain: "Status, days of cover, reorder quantity.", expected: "Rules highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Colors", show: "Card 5.", click: "Next card", type: "", highlight: "h5", explain: "One setBackgrounds call with a 2D array.", expected: "Write code highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Run the monitor", show: "Run tab.", click: "Run Application, Stock Status", type: "", highlight: "", explain: "Green, yellow, red.", expected: "35 OK, 3 Reorder 9, 40 Reorder 160, 0 Out of stock 30.", action: { tab: "run", run: "updateStockStatus", sheet: "Stock Status" } },
      { title: "Record a delivery", show: "Experiment 1.", click: "Experiments → Record a delivery", type: "", highlight: "", explain: "Log the delivery and Toner turns green.", expected: "Toner OK.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Smarter reorder rules", type: "", highlight: "", explain: "Ask for usage-based reordering and verify it.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built an inventory monitor that calculates stock from a movement log, flags what to reorder with a suggested quantity, colors the results and counts bad rows instead of hiding them. Try it with your own products, then add usage-based reordering.",
    optional: "Type '15 in a Qty cell and show the skipped count rising (investigation 1).",
    real: realSteps("Products", "updateStockStatus", "Also create the Movements tab. Inspect the colored Stock Status tab."),
  },
  publication: {
    title: "Google Apps Script Tutorial — Build an Automated Inventory Monitor with Reorder Alerts in Google Sheets",
    alt: "Low-Stock Alerts and Reorder Quantities with Apps Script",
    thumbnail: "A Stock Status table with green, yellow and red status cells and a Reorder Qty column, text \"Never run out\".",
    chapters: ["Stock that drifts", "Products and movements", "Join with a Map", "Apply the log", "Business rules", "Color with setBackgrounds", "Run the monitor", "Record a delivery", "Debug a text quantity", "Extend with AI"],
  },
  officialReferences: [
    { label: "Range.setBackgrounds()", url: "https://developers.google.com/apps-script/reference/spreadsheet/range#setBackgrounds(Object)" },
    { label: "Sheet.clear() and clearContents()", url: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#clear()" },
    { label: "Best practices: batch operations", url: "https://developers.google.com/apps-script/guides/support/best-practices" },
  ],
  glossary: [
    ["Opening stock", "The quantity on hand at the start of the movement log."],
    ["Movement", "A recorded change in stock: IN (received) or OUT (used or sold)."],
    ["Reorder point", "The stock level at or below which a product should be ordered."],
    ["Target stock", "The level an order should bring stock back up to."],
    ["Days of cover", "How many days the current stock lasts at the average daily usage."],
    ["Master data", "Reference records, such as products, that transactions refer to."],
    ["Join", "Combining two tables by a shared key, such as SKU."],
    ["Conditional coloring", "Setting cell colors based on values, here by status."],
  ],
};
