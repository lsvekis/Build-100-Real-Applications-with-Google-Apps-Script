// Project 01 — Automated Sales Dashboard. Authored lesson content.
// Source code lives in collections/01-sheets-foundations/project-001-automated-sales-dashboard/.

const STAGE2 = `/** @OnlyCurrentDoc */
function buildSalesDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const salesSheet = ss.getSheetByName("Sales");

  if (!salesSheet) {
    throw new Error("Sales sheet not found.");
  }
}
`;
const STAGE3 = `/** @OnlyCurrentDoc */
function buildSalesDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const salesSheet = ss.getSheetByName("Sales");

  if (!salesSheet) {
    throw new Error("Sales sheet not found.");
  }

  const rows = salesSheet.getDataRange().getValues();
  const records = rows.slice(1);
  console.log(records.length + " records");
}
`;
const STAGE4 = `/** @OnlyCurrentDoc */
function buildSalesDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const salesSheet = ss.getSheetByName("Sales");

  if (!salesSheet) {
    throw new Error("Sales sheet not found.");
  }

  const rows = salesSheet.getDataRange().getValues();
  const records = rows.slice(1);

  const totals = new Map();
  let grandTotal = 0;
  let processed = 0;

  for (const [product, region, amount] of records) {
    if (!product || !region || typeof amount !== "number" || !Number.isFinite(amount)) {
      continue;
    }
    totals.set(region, (totals.get(region) || 0) + amount);
    grandTotal += amount;
    processed++;
  }
  console.log(totals);
}
`;
const STAGE5 = `/** @OnlyCurrentDoc */
function buildSalesDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const salesSheet = ss.getSheetByName("Sales");

  if (!salesSheet) {
    throw new Error("Sales sheet not found.");
  }

  const rows = salesSheet.getDataRange().getValues();
  const records = rows.slice(1);

  const totals = new Map();
  let grandTotal = 0;
  let processed = 0;

  for (const [product, region, amount] of records) {
    if (!product || !region || typeof amount !== "number" || !Number.isFinite(amount)) {
      continue;
    }
    totals.set(region, (totals.get(region) || 0) + amount);
    grandTotal += amount;
    processed++;
  }

  const output = [
    ["Region", "Total Sales"],
    ...Array.from(totals.entries()),
    ["Grand Total", grandTotal]
  ];

  const dashboard = ss.getSheetByName("Dashboard") || ss.insertSheet("Dashboard");
  dashboard.clearContents();
  dashboard.getRange(1, 1, output.length, 2).setValues(output);
}
`;

const DASH = [["Region", "Total Sales"], ["East", 1350], ["West", 650], ["Grand Total", 2000]];

export default {
  number: 1,
  difficulty: "Beginner",
  learningMinutes: 45,
  quickVideoMinutes: 6,
  completeVideoMinutes: 14,
  description: "Turn a sheet of sales transactions into a Dashboard sheet that totals sales by region, skips invalid rows and reports how many records it processed.",
  problem: "A small team logs every sale in a spreadsheet. Each Monday someone copies the rows into a calculator, adds up the East and West regions by hand and pastes the totals into a summary. It takes time, and one mistyped amount or blank row silently breaks the totals.",
  audience: "Sales coordinators, small business owners, team leads and anyone who summarizes a list of transactions every week.",
  value: "One click rebuilds the summary from the current data, invalid rows are skipped instead of corrupting totals, and the same pattern (read, validate, group, write) powers most spreadsheet reports.",
  preview: "After you run buildSalesDashboard, a Dashboard sheet shows Region | Total Sales with East 1350, West 650 and Grand Total 2000, and the execution log shows {\"processed\":4,\"grandTotal\":2000}.",
  prerequisites: ["No Apps Script experience needed.", "Helpful: knowing what a spreadsheet row and column are.", "Optional for the real install: a Google account."],
  services: ["SpreadsheetApp"],
  learningObjectives: [
    "Open a sheet by name with SpreadsheetApp.getActiveSpreadsheet() and getSheetByName(), and stop with a clear error when it is missing.",
    "Retrieve every value in a sheet as a two-dimensional array with getDataRange().getValues().",
    "Separate the header row from the data rows with slice(1).",
    "Skip rows whose product, region or amount is missing or not a finite number.",
    "Group amounts by region with a Map and keep a running grand total.",
    "Write a rectangular result array to a sheet with a single setValues() call.",
    "Verify the dashboard against known expected values using the provided test cases.",
  ],
  concepts: {
    js: [
      { name: "Two-dimensional arrays", text: "getValues() returns an array of rows, and each row is an array of cell values: rows[0][2] is row 1, column C." },
      { name: "Array destructuring", text: "for (const [product, region, amount] of records) names the first three values of each row so the code reads like the spreadsheet." },
      { name: "for...of loops", text: "Visit every record in order. continue skips to the next record without stopping the loop." },
      { name: "Map", text: "A Map stores key → value pairs. Here the key is the region name and the value is that region's running total. Maps remember insertion order." },
      { name: "Spread syntax", text: "...Array.from(totals.entries()) expands the Map's [region, total] pairs into the output array between the header and the grand total row." },
      { name: "Number.isFinite", text: "Rejects NaN and Infinity, so only real numbers reach the totals." },
    ],
    services: [
      { name: "SpreadsheetApp", text: "The entry point to Google Sheets in Apps Script. Bound scripts use getActiveSpreadsheet() to reach the spreadsheet they belong to." },
    ],
    classes: [
      { name: "Spreadsheet", text: "The whole file. It contains sheets and can create new ones." },
      { name: "Sheet", text: "One tab in the spreadsheet, such as Sales or Dashboard." },
      { name: "Range", text: "A rectangle of cells. You read and write values through ranges." },
    ],
    methods: [
      { name: "SpreadsheetApp.getActiveSpreadsheet()", returns: "Spreadsheet", params: "none", text: "Returns the spreadsheet the script is bound to (or the one the user has open). A standalone script has no active spreadsheet and must use SpreadsheetApp.openById().", context: "Container-bound scripts, custom menus, triggers", doc: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet-app#getActiveSpreadsheet()" },
      { name: "Spreadsheet.getSheetByName(name)", returns: "Sheet or null", params: "name: the exact tab name (case-sensitive)", text: "Returns null, not an error, when no tab has that name, so check the result before using it.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet#getSheetByName(String)" },
      { name: "Sheet.getDataRange()", returns: "Range", params: "none", text: "The rectangle from A1 to the last row and column that contain data.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#getDataRange()" },
      { name: "Range.getValues()", returns: "Object[][]", params: "none", text: "Reads every cell in one call. Numbers come back as numbers, dates as Date objects, empty cells as empty strings.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
      { name: "Spreadsheet.insertSheet(name)", returns: "Sheet", params: "name: the new tab name", text: "Creates a tab. Throws if a tab with that name already exists, which is why the code looks it up first.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet#insertSheet(String)" },
      { name: "Sheet.clearContents()", returns: "Sheet", params: "none", text: "Removes every value and formula on the whole sheet but keeps formatting. Only use it on a sheet your script owns.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#clearContents()" },
      { name: "Sheet.getRange(row, column, numRows, numColumns)", returns: "Range", params: "1-based row and column, then the size", text: "Selects a rectangle by numbers. The size must match the data you write.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#getRange(Integer,Integer,Integer,Integer)" },
      { name: "Range.setValues(values)", returns: "Range", params: "values: a 2D array with exactly numRows rows of numColumns values", text: "Writes many cells in one service call. Throws when the array and the range have different dimensions.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    ],
    mistakes: [
      "Using getSheetByName(\"sales\") when the tab is called Sales: names are case-sensitive and the call returns null.",
      "Forgetting slice(1), so the header row \"Sales\" is treated as an amount (it is skipped here, but in other code it breaks totals).",
      "Writing an output array whose rows have different lengths: setValues() needs a rectangle.",
      "Calling setValue() once per cell inside the loop instead of one setValues() at the end.",
      "Running clearContents() on a sheet that holds other people's data.",
    ],
    limitations: [
      "A cell that looks like a number but is stored as text (for example '1200 with an apostrophe, or \"1,200\" pasted as text) is skipped by the typeof check.",
      "clearContents() wipes the whole Dashboard sheet, so notes typed there are lost on each run. The production variation clears only the cells it wrote.",
      "Simple executions are limited to 6 minutes; one getValues() call keeps even large sheets fast.",
    ],
  },
  requirements: [
    "Read the Sales sheet: Product (A), Region (B), Sales (C), header in row 1.",
    "Skip any row with a missing product, missing region or a non-numeric amount.",
    "Total valid amounts per region and overall.",
    "Write Region | Total Sales rows plus a Grand Total row to a Dashboard sheet, creating it if needed.",
    "Log the number of processed records and the grand total.",
    "Stop with the message \"Sales sheet not found.\" if the Sales sheet is missing.",
  ],
  entry: "buildSalesDashboard",
  functions: [
    { name: "buildSalesDashboard", label: "Build the dashboard (lesson version)", file: "Code.gs" },
    { name: "buildSalesDashboardSafe", label: "Build the dashboard (production variation)", file: "SafeDashboard.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupSalesSheet", label: "Create the Sales sheet if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Lesson application: buildSalesDashboard()" },
    { name: "SafeDashboard.gs", path: "solution/SafeDashboard.gs", role: "Production variation with a pure summarizeSales() function and a managed output range" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for summarizeSales() and toDashboardRows(); run runAllTests" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Sales sheet with sample data if it does not exist" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Sales",
  outputSheet: "Dashboard",
  datasets: {
    sample: { label: "Sample data (4 sales)", sheets: { Sales: [["Product", "Region", "Sales"], ["Laptop", "East", 1200], ["Monitor", "West", 450], ["Keyboard", "East", 150], ["Headset", "West", 200]] } },
    larger: { label: "Larger dataset (16 sales, 4 regions)", sheets: { Sales: [["Product", "Region", "Sales"], ["Laptop", "East", 1200], ["Monitor", "West", 450], ["Keyboard", "East", 150], ["Headset", "West", 200], ["Laptop", "North", 1150], ["Webcam", "North", 90], ["Dock", "South", 260], ["Monitor", "South", 480], ["Mouse", "East", 45], ["Chair", "West", 320], ["Desk", "North", 610], ["Tablet", "South", 540], ["Printer", "East", 300], ["Speaker", "West", 130], ["Router", "North", 210], ["Cable", "South", 25]] } },
    invalid: { label: "Invalid data (text, blanks, missing region)", sheets: { Sales: [["Product", "Region", "Sales"], ["Laptop", "East", 1200], ["Monitor", "West", "Unknown"], ["Keyboard", "East", 150], ["", "West", 75], ["Headset", "", 200], ["Mouse", "East", ""], ["Dock", "West", 260]] } },
    noSales: { label: "Missing Sales sheet", hidden: true, sheets: { Orders: [["Product", "Region", "Sales"], ["Laptop", "East", 1200]] } },
    headersOnly: { label: "Headers only", hidden: true, sheets: { Sales: [["Product", "Region", "Sales"]] } },
    userDashboard: { label: "Existing Dashboard with notes", hidden: true, sheets: { Sales: [["Product", "Region", "Sales"], ["Laptop", "East", 1200], ["Monitor", "West", 450], ["Keyboard", "East", 150], ["Headset", "West", 200]], "Sales Dashboard": [["My notes"], ["Call the West team"]] } },
  },
  expectedOutputs: [
    { label: "Dashboard sheet from the sample data", dataset: "sample", run: "buildSalesDashboard", table: DASH, expect: [{ type: "sheetValues", sheet: "Dashboard", values: DASH }] },
    { label: "Execution log", dataset: "sample", run: "buildSalesDashboard", text: '{"processed":4,"grandTotal":2000}', expect: [{ type: "log", equals: '{"processed":4,"grandTotal":2000}' }] },
  ],
  config: {
    sheets: ["Sales (input)", "Dashboard (generated by buildSalesDashboard)", "Sales Dashboard (generated by buildSalesDashboardSafe)"],
    values: [{ key: "SALES_CONFIG.sourceSheet", value: "Sales", note: "Input sheet name, SafeDashboard.gs" }, { key: "SALES_CONFIG.outputSheet", value: "Sales Dashboard", note: "Sheet the production variation owns" }],
    scriptProperties: [],
    folderIds: [],
    templateIds: [],
    api: "None. This project uses only the Spreadsheet service.",
  },
  architecture: {
    stages: [
      { id: "input", label: "Sales sheet", kind: "data", highlight: "h1", input: "Rows of Product, Region, Sales", output: "Sheet object", methods: ["SpreadsheetApp.getActiveSpreadsheet()", "getSheetByName()"], text: "The script finds the Sales tab in the spreadsheet it is bound to.", errors: "Missing tab → Error: Sales sheet not found." },
      { id: "read", label: "Read values", kind: "script", highlight: "h2", input: "Sheet", output: "records: 4 rows × 3 values", methods: ["getDataRange()", "getValues()", "slice(1)"], text: "One call reads the whole table; slice(1) drops the header row.", errors: "Empty sheet → records is []" },
      { id: "validate", label: "Validate", kind: "validate", highlight: "h3", input: "Each record", output: "Only complete rows with numeric amounts", methods: ["typeof", "Number.isFinite()"], text: "Rows with a missing product, region or non-numeric amount are skipped with continue.", errors: "Text amounts are skipped, not counted" },
      { id: "aggregate", label: "Group by region", kind: "process", highlight: "h4", input: "Valid records", output: "Map { East → 1350, West → 650 }, grandTotal 2000", methods: ["Map.get()", "Map.set()"], text: "Each amount is added to its region's running total and to the grand total.", errors: "Region spelled differently (east vs East) becomes a separate key" },
      { id: "output", label: "Dashboard sheet", kind: "output", highlight: "h5", input: "Output array 4 × 2", output: "Dashboard!A1:B4 and the execution log", methods: ["insertSheet()", "clearContents()", "getRange().setValues()", "console.log()"], text: "The result is written in one batch call and a summary is logged.", errors: "Ragged rows → setValues() dimension error" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Connect to Google Sheets", file: "Code.gs", start: "const ss = SpreadsheetApp.getActiveSpreadsheet();", end: "throw new Error(\"Sales sheet not found.\");",
      explain: "SpreadsheetApp is the Apps Script service for Google Sheets. getActiveSpreadsheet() returns the spreadsheet this script is bound to, and getSheetByName(\"Sales\") returns the tab called exactly Sales. If no tab has that name it returns null, so the if statement stops the program with a clear message instead of failing later with a confusing \"Cannot read properties of null\" error.",
      why: "Every later step needs the Sales sheet. Failing early with a readable message is what a user can act on.",
      input: "The bound spreadsheet with tabs Sales (and maybe Dashboard).", output: "salesSheet: a Sheet object, or an Error \"Sales sheet not found.\"",
      methods: ["SpreadsheetApp.getActiveSpreadsheet()", "Spreadsheet.getSheetByName(name)"], concepts: ["const", "null checks", "throw"],
      risks: "The name is case-sensitive: a tab called \"sales\" or \"Sales \" (trailing space) is not found.",
      modify: "Read the sheet name from a constant at the top of the file so it can be changed in one place: const SOURCE_SHEET = \"Sales\";" },
    { id: "h2", title: "Retrieve spreadsheet data", file: "Code.gs", start: "const rows = salesSheet.getDataRange().getValues();", end: "const records = rows.slice(1);",
      explain: "getDataRange() selects the rectangle from A1 to the last cell with data, and getValues() returns it as a two-dimensional array: one inner array per row. With the sample data rows is [[\"Product\",\"Region\",\"Sales\"],[\"Laptop\",\"East\",1200],[\"Monitor\",\"West\",450],[\"Keyboard\",\"East\",150],[\"Headset\",\"West\",200]]. slice(1) returns a new array that starts at index 1, which removes the header row.",
      why: "Reading everything in one call is much faster than reading cell by cell, and arrays are easy to process with JavaScript.",
      input: "salesSheet (Sales!A1:C5)", output: "records: 4 rows, e.g. [\"Laptop\",\"East\",1200]",
      methods: ["Sheet.getDataRange()", "Range.getValues()", "Array.prototype.slice()"], concepts: ["two-dimensional arrays", "header rows", "array slicing"],
      risks: "If someone types a note far below the table, getDataRange() grows to include the blank rows in between; the validation step skips them.",
      modify: "Use rows.slice(2) if your sheet has a title row above the headers." },
    { id: "h3", title: "Validate and process records", file: "Code.gs", start: "for (const [product, region, amount] of records) {", end: "continue;",
      explain: "for...of visits each record, and the destructuring pattern [product, region, amount] names the three columns. The if statement skips a record when the product or region is empty or the amount is not a finite number. typeof amount !== \"number\" catches text such as \"Unknown\" and empty cells (\"\"), and Number.isFinite rejects NaN and Infinity. continue jumps to the next record.",
      why: "One bad row should not ruin every total. Skipping invalid rows keeps the dashboard correct for the valid data.",
      input: "One record, e.g. [\"Monitor\",\"West\",\"Unknown\"]", output: "Either the loop continues to aggregation or the record is skipped",
      methods: ["typeof", "Number.isFinite()"], concepts: ["array destructuring", "for...of", "data validation", "logical OR"],
      risks: "Silently skipping hides problems. The production variation counts skipped rows so you can report them.",
      modify: "Also skip negative amounts by adding || amount < 0 to the condition." },
    { id: "h4", title: "Aggregate sales", file: "Code.gs", start: "totals.set(", end: "processed++;",
      explain: "totals is a Map from region to running total. totals.get(region) returns the current total, or undefined the first time a region appears, so (totals.get(region) || 0) starts new regions at zero. The new total is stored back with totals.set(). grandTotal and processed track the overall sum and the number of valid rows. After the sample data the Map is East → 1350, West → 650.",
      why: "Grouping is the heart of most reports: total by region, by product, by month. A Map makes the grouping key explicit.",
      input: "A valid record such as [\"Keyboard\",\"East\",150] and the current Map", output: "Map East → 1350, grandTotal 2000, processed 4 (after all records)",
      methods: ["Map.prototype.get()", "Map.prototype.set()"], concepts: ["Map", "key-value pairs", "running totals", "grouping"],
      risks: "Keys must match exactly: \"East\" and \"east\" become two regions. Normalize text first if your data is inconsistent.",
      modify: "Group by product instead: change totals.set(region, ...) to use product, and rename the header to Product." },
    { id: "h5", title: "Write results", file: "Code.gs", start: "const output = [", end: "});",
      explain: "output is a rectangular array: a header row, one [region, total] row per Map entry, and a Grand Total row, all with two columns. The Dashboard sheet is reused if it exists or created with insertSheet(). clearContents() removes the previous run's values, then getRange(1, 1, output.length, 2) selects exactly as many rows and columns as the array has, and setValues() writes everything in one call. console.log writes {processed, grandTotal} to the execution log.",
      why: "One batch write is fast and keeps the sheet consistent. Logging gives a quick check without opening the sheet.",
      input: "totals Map and grandTotal", output: "Dashboard!A1:B4 = Region | Total Sales, East 1350, West 650, Grand Total 2000; log {\"processed\":4,\"grandTotal\":2000}",
      methods: ["Spreadsheet.insertSheet()", "Sheet.clearContents()", "Sheet.getRange(row, column, numRows, numColumns)", "Range.setValues()", "console.log()"], concepts: ["rectangular arrays", "output dimensions", "batch writing", "execution logs"],
      risks: "clearContents() wipes the entire Dashboard sheet, including anything a person typed there. Only use it on a sheet the script owns; see SafeDashboard.gs for a managed range.",
      modify: "Add an Average row: [\"Average Sale\", processed ? grandTotal / processed : 0] before the Grand Total row." },
  ],
  buildSteps: [
    { title: "Load the sample data", action: "Open the Data tab and click Load Sample Data.", control: "Load Sample Data", data: "Product,Region,Sales / Laptop,East,1200 / Monitor,West,450 / Keyboard,East,150 / Headset,West,200", expected: "The Sales sheet shows 4 records under a header row.", explain: "Every build step runs against this data, so you can compare your result with the expected values.", checkpoint: { label: "Sales sheet has a header and 4 records", noCode: true, expect: [{ type: "rowCount", sheet: "Sales", rows: 5 }] } },
    { title: "Connect to the Sales sheet", action: "In the Build tab editor, replace the Step 2 TODO with the connection code, then click Check Step.", control: "Check Step", code: STAGE2, expected: "The function runs without an error. With the Sales sheet missing it stops with \"Sales sheet not found.\"", explain: "getSheetByName returns null for a missing tab, so the guard turns a confusing failure into a clear message.", checkpoint: { label: "Finds Sales and rejects a missing sheet", cases: [{ dataset: "sample", run: "buildSalesDashboard", expect: [{ type: "ok" }] }, { dataset: "noSales", run: "buildSalesDashboard", expect: [{ type: "throws", message: "Sales sheet not found." }] }] } },
    { title: "Read the rows", action: "Add the getDataRange().getValues() and slice(1) lines and log the record count. Click Check Step.", control: "Check Step", code: STAGE3, expected: "The execution log shows 4 records.", explain: "rows has 5 rows including the header; records has 4.", checkpoint: { label: "Logs 4 records", cases: [{ dataset: "sample", run: "buildSalesDashboard", expect: [{ type: "log", includes: "4 records" }] }] } },
    { title: "Validate and total by region", action: "Add the Map, the for...of loop with the validation condition and the totals.set line. Log the Map. Click Check Step.", control: "Check Step", code: STAGE4, expected: "The log shows Map(2) [[\"East\",1350],[\"West\",650]].", explain: "The Map keeps one running total per region in the order regions first appear.", checkpoint: { label: "Map holds East 1350 and West 650", cases: [{ dataset: "sample", run: "buildSalesDashboard", expect: [{ type: "log", includes: '[["East",1350],["West",650]]' }] }] } },
    { title: "Write the Dashboard sheet", action: "Build the output array, get or create the Dashboard sheet, clear it and write with setValues(). Click Check Step.", control: "Check Step", code: STAGE5, expected: "A Dashboard sheet appears with East 1350, West 650 and Grand Total 2000.", explain: "The range size comes from output.length and 2 columns, so it always matches the array.", checkpoint: { label: "Dashboard matches the expected table", cases: [{ dataset: "sample", run: "buildSalesDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", values: DASH }] }] } },
    { title: "Log the summary and run twice", action: "Add the console.log({ processed, grandTotal }) call. Click Check Step, which runs the function twice.", control: "Check Step", code: "@solution", expected: "The log shows {\"processed\":4,\"grandTotal\":2000} and the second run leaves the same 4-row Dashboard.", explain: "Because the dashboard is cleared before each write, running twice never duplicates rows.", checkpoint: { label: "Logs the summary and is safe to run twice", cases: [{ dataset: "sample", runs: ["buildSalesDashboard", "buildSalesDashboard"], expect: [{ type: "log", equals: '{"processed":4,"grandTotal":2000}' }, { type: "rowCount", sheet: "Dashboard", rows: 4 }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = (sheets.Sales || []);
  const steps = [{ label: "Read Sales", detail: "getValues() returned " + rows.length + " rows; slice(1) leaves " + Math.max(rows.length - 1, 0) + " records.", state: "rows = " + JSON.stringify(rows) }];
  const totals = new Map(); let grand = 0, processed = 0;
  rows.slice(1).forEach((r, i) => {
    const [product, region, amount] = r;
    const ok = product && region && typeof amount === "number" && Number.isFinite(amount);
    if (!ok) { steps.push({ label: "Record " + (i + 1) + ": " + r.join(", "), detail: "Skipped: " + (!product ? "product is empty" : !region ? "region is empty" : "amount " + JSON.stringify(amount) + " is not a number"), state: "Map: " + Array.from(totals).map(e => e[0] + " → " + e[1]).join(", ") }); return; }
    totals.set(region, (totals.get(region) || 0) + amount); grand += amount; processed++;
    steps.push({ label: "Record " + (i + 1) + ": " + r.join(", "), detail: "totals.set(\\"" + region + "\\", " + totals.get(region) + ")", state: "Map: " + Array.from(totals).map(e => e[0] + " → " + e[1]).join(", ") + " | grandTotal " + grand + " | processed " + processed });
  });
  steps.push({ label: "Write Dashboard", detail: "output has " + (totals.size + 2) + " rows × 2 columns", state: JSON.stringify([["Region", "Total Sales"], ...totals, ["Grand Total", grand]]) });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Change a sales value", start: "sample", predict: { question: "Laptop changes from 1200 to 1500. What is the new grand total?", choices: ["2000", "2300", "2500", "1500"], answer: "2300" }, change: "Set Sales!C2 (Laptop) to 1500.", ops: [{ op: "setCell", sheet: "Sales", a1: "C2", value: 1500 }], run: "buildSalesDashboard", expected: "East 1650, West 650, Grand Total 2300.", expect: [{ type: "cell", sheet: "Dashboard", a1: "B4", value: 2300 }, { type: "cell", sheet: "Dashboard", a1: "B2", value: 1650 }], explain: "The application reads the current data every time it runs, so a changed input changes the output. Nothing is hardcoded." },
    { id: "e2", title: "Add a new record", start: "sample", predict: { question: "Add Mouse, East, 100. What are the new East total and grand total?", choices: ["East 1350, total 2000", "East 1450, total 2100", "East 1450, total 2000", "East 1100, total 2100"], answer: "East 1450, total 2100" }, change: "Append the row Mouse,East,100 to the Sales sheet.", ops: [{ op: "appendRow", sheet: "Sales", row: ["Mouse", "East", 100] }], run: "buildSalesDashboard", expected: "East 1450, Grand Total 2100.", expect: [{ type: "cell", sheet: "Dashboard", a1: "B2", value: 1450 }, { type: "cell", sheet: "Dashboard", a1: "B4", value: 2100 }], explain: "getDataRange() grows automatically to include the new row, and the existing East key in the Map receives the extra 100." },
    { id: "e3", title: "Introduce an invalid value", start: "sample", predict: { question: "Monitor's sales become the text Unknown. How many records are processed and what is the grand total?", choices: ["4 records, 2000", "3 records, 1550", "3 records, 2000", "An error stops the script"], answer: "3 records, 1550" }, change: "Set Sales!C3 (Monitor) to Unknown.", ops: [{ op: "setCell", sheet: "Sales", a1: "C3", value: "Unknown" }], run: "buildSalesDashboard", expected: "processed 3, Grand Total 1550, West 200.", expect: [{ type: "log", equals: '{"processed":3,"grandTotal":1550}' }, { type: "cell", sheet: "Dashboard", a1: "B3", value: 200 }], explain: "typeof \"Unknown\" is \"string\", so the validation condition is true and continue skips the record. The other three records are still totalled." },
    { id: "e4", title: "Add a new region", start: "sample", predict: { question: "Add Printer, North, 300. What appears on the Dashboard?", choices: ["North is ignored", "A North row with 300 and Grand Total 2300", "North is added to East", "An error"], answer: "A North row with 300 and Grand Total 2300" }, change: "Append the row Printer,North,300.", ops: [{ op: "appendRow", sheet: "Sales", row: ["Printer", "North", 300] }], run: "buildSalesDashboard", expected: "A third region row North 300; Grand Total 2300; the Dashboard now has 5 rows.", expect: [{ type: "sheetValues", sheet: "Dashboard", values: [["Region", "Total Sales"], ["East", 1350], ["West", 650], ["North", 300], ["Grand Total", 2300]] }], explain: "The Map creates a key the first time it sees North, and output.length grows to 5, so the write range grows with it." },
    { id: "e5", title: "Change the application logic: average sale", start: "sample", predict: { question: "If the application also logs the average of valid sales, what is it for the sample data?", choices: ["500", "1000", "666.67", "2000"], answer: "500" }, change: "Edit Code.gs: log average: grandTotal / processed alongside processed and grandTotal.", patches: [{ file: "Code.gs", find: "  console.log({\n    processed,\n    grandTotal\n  });", replace: "  const average = processed ? grandTotal / processed : 0;\n  console.log({\n    processed,\n    grandTotal,\n    average\n  });" }], run: "buildSalesDashboard", expected: "The log shows \"average\":500.", expect: [{ type: "log", includes: '"average":500' }], explain: "The average divides by processed, the number of VALID records, not rows.length. Dividing by 5 (including the header) or by records that were skipped would give a wrong answer, and the processed ? ... : 0 guard avoids dividing by zero on an empty sheet." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the code", objective: "Identify the important variables and methods and what they hold for the sample data.", instructions: "Use the Code tab and the Step Through Example inspector to answer each question, then click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Run Step Through Example and look at the first step.", "rows includes the header row; records does not.", "Look at which variable is passed to setValues()."], verify: { answers: [{ q: "How many rows does rows contain for the sample data (including the header)?", accept: ["5", "five"] }, { q: "Which variable holds the Map of region totals?", accept: ["totals"] }, { q: "Which method writes the dashboard in one call?", accept: ["setValues", "setValues()", "range.setvalues", "setvalues()"] }] }, solution: { text: "rows has 5 rows (1 header + 4 records). totals holds the Map. setValues() writes the dashboard." }, explanation: "Knowing what each variable holds at each stage is the first step to changing the code safely." },
    { id: "x2", kind: "modify", title: "Rename the output sheet", objective: "Change a requirement: write the results to a sheet called Regional Summary instead of Dashboard.", instructions: "Edit Code.gs so both getSheetByName and insertSheet use \"Regional Summary\". Run the application, then click Verify.", starter: { dataset: "sample", code: "solution" }, expected: "A Regional Summary sheet with the same 4 rows; no Dashboard sheet is created.", hints: ["The name appears twice in the same statement.", "Search the Code tab for \"Dashboard\".", "ss.getSheetByName(\"Regional Summary\") || ss.insertSheet(\"Regional Summary\")"], verify: { cases: [{ dataset: "sample", run: "buildSalesDashboard", expect: [{ type: "sheetValues", sheet: "Regional Summary", values: DASH }, { type: "sheetExists", sheet: "Dashboard", not: true }] }] }, solution: { patches: [{ file: "Code.gs", find: 'ss.getSheetByName("Dashboard") ||\n    ss.insertSheet("Dashboard");', replace: 'ss.getSheetByName("Regional Summary") ||\n    ss.insertSheet("Regional Summary");' }] }, explanation: "Sheet names are plain strings. Putting them in a constant would make this change a one-line edit." },
    { id: "x3", kind: "build", title: "Add a transaction count column", objective: "Implement a new component: show how many valid sales each region had.", instructions: "Keep a second Map called counts. Write three columns: Region | Total Sales | Transactions, with the Grand Total row showing processed. Update the getRange width to 3.", starter: { dataset: "sample", code: "solution" }, expected: "Region | Total Sales | Transactions; East 1350 2; West 650 2; Grand Total 2000 4.", hints: ["Create const counts = new Map(); next to totals.", "Inside the loop: counts.set(region, (counts.get(region) || 0) + 1);", "Build rows with Array.from(totals.keys()).map(r => [r, totals.get(r), counts.get(r)]) and use 3 columns in getRange."], verify: { cases: [{ dataset: "sample", run: "buildSalesDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", values: [["Region", "Total Sales", "Transactions"], ["East", 1350, 2], ["West", 650, 2], ["Grand Total", 2000, 4]] }] }, { dataset: "larger", run: "buildSalesDashboard", expect: [{ type: "cell", sheet: "Dashboard", a1: "C6", value: 16 }] }] }, solution: { patches: [
      { file: "Code.gs", find: "  const totals = new Map();", replace: "  const totals = new Map();\n  const counts = new Map();" },
      { file: "Code.gs", find: "    grandTotal += amount;", replace: "    counts.set(region, (counts.get(region) || 0) + 1);\n    grandTotal += amount;" },
      { file: "Code.gs", find: '    ["Region", "Total Sales"],\n    ...Array.from(totals.entries()),\n    ["Grand Total", grandTotal]', replace: '    ["Region", "Total Sales", "Transactions"],\n    ...Array.from(totals.keys()).map(r => [r, totals.get(r), counts.get(r)]),\n    ["Grand Total", grandTotal, processed]' },
      { file: "Code.gs", find: ".getRange(1, 1, output.length, 2)", replace: ".getRange(1, 1, output.length, 3)" },
    ] }, explanation: "Every output row must have the same number of columns as the range. Adding a column means changing the header, the data rows, the total row and the getRange width together." },
    { id: "x4", kind: "test", title: "Write a test that catches a bug", objective: "Create a meaningful test case in Tests.gs.", instructions: "Add a fifth test to runAllTests that checks text numbers are skipped: summarizeSales([[\"A\", \"East\", 10], [\"B\", \"East\", \"10\"]]) must give grandTotal 10 and skipped 1 (the text \"10\" is not a number). Click Verify: your tests must pass on the real code AND fail on a broken version that accepts text numbers.", starter: { dataset: "sample", code: "solution" }, expected: "runAllTests logs 5 passed, 0 failed; against the broken version at least one test fails.", hints: ["Copy an existing test_(...) block and change its name and data.", "assertEqual_(s.grandTotal, 10); assertEqual_(s.skipped, 1);", "Put a comma after the previous test_() call in the results array."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 5 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "SafeDashboard.gs", find: 'const valid = product && region && typeof amount === "number" && Number.isFinite(amount);', replace: 'amount = Number(amount);\n    const valid = product && region && Number.isFinite(amount);' }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch the broken version" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"dashboard rows are rectangular", replace: "    test_(\"text numbers are skipped, not converted\", () => {\n      const s = summarizeSales([[\"A\", \"East\", 10], [\"B\", \"East\", \"10\"]]);\n      assertEqual_(s.grandTotal, 10);\n      assertEqual_(s.skipped, 1);\n    }),\n    test_(\"dashboard rows are rectangular" }] }, explanation: "A good test fails when the behavior it protects is broken. Running your test against a deliberately broken version proves it is meaningful." },
    { id: "x5", kind: "extend", title: "Totals by product", objective: "Apply the pattern to a new scenario: a product summary.", instructions: "Add a new function buildProductSummary() to Code.gs that writes Product | Total Sales rows (in first-seen order) and a Grand Total row to a sheet named Product Summary. Reuse the same validation.", starter: { dataset: "larger", code: "solution" }, expected: "With the larger dataset, Laptop totals 2350, Monitor 930 and the Grand Total is 6160.", hints: ["Copy buildSalesDashboard and rename it.", "Use product as the Map key instead of region.", "Change the sheet name and the header row."], verify: { cases: [{ dataset: "larger", run: "buildProductSummary", expect: [{ type: "cell", sheet: "Product Summary", a1: "A1", value: "Product" }, { type: "cell", sheet: "Product Summary", a1: "B2", value: 2350 }, { type: "cell", sheet: "Product Summary", a1: "B3", value: 930 }, { type: "js", expr: "(() => { const v = vals('Product Summary'); return v[v.length - 1][0] === 'Grand Total' && v[v.length - 1][1] === 6160; })()", expected: "last row is Grand Total 6160" }] }, { dataset: "sample", run: "buildSalesDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", values: DASH, label: "The original dashboard still works" }] }] }, solution: { patches: [{ file: "Code.gs", append: "function buildProductSummary() {\n  const ss = SpreadsheetApp.getActiveSpreadsheet();\n  const salesSheet = ss.getSheetByName(\"Sales\");\n  if (!salesSheet) {\n    throw new Error(\"Sales sheet not found.\");\n  }\n  const records = salesSheet.getDataRange().getValues().slice(1);\n  const totals = new Map();\n  let grandTotal = 0;\n  for (const [product, region, amount] of records) {\n    if (!product || !region || typeof amount !== \"number\" || !Number.isFinite(amount)) continue;\n    totals.set(product, (totals.get(product) || 0) + amount);\n    grandTotal += amount;\n  }\n  const output = [[\"Product\", \"Total Sales\"], ...Array.from(totals.entries()), [\"Grand Total\", grandTotal]];\n  const sheet = ss.getSheetByName(\"Product Summary\") || ss.insertSheet(\"Product Summary\");\n  sheet.clearContents();\n  sheet.getRange(1, 1, output.length, 2).setValues(output);\n}" }] }, explanation: "The read → validate → group → write pattern is reusable: only the grouping key, header and destination change." },
  ],
  investigations: [
    { id: "d1", title: "The dashboard that cannot find its data", scenario: "A colleague renamed the input tab to \"sales\" while tidying the spreadsheet. Now the dashboard will not build.", start: "sample", ops: [{ op: "renameSheet", sheet: "Sales", to: "sales" }], expected: "Dashboard with East 1350, West 650, Grand Total 2000.", actual: "Exception: Sales sheet not found.", symptoms: ["The run stops on the first lines.", "No Dashboard sheet is created.", "The sheet tab clearly contains the sales data."], objective: "Find why getSheetByName returns null even though the data is there, and fix it without changing the data's meaning.", hints: ["Compare the tab name with the string in getSheetByName character by character.", "getSheetByName is case-sensitive.", "Either rename the tab back to Sales or change the string in the code to match."], cause: { question: "What causes the error?", options: ["getValues() failed because the sheet is empty", "getSheetByName is case-sensitive, and the tab is now named sales", "The Dashboard sheet is missing", "The script lacks permission to read the sheet"], answer: 1 }, verify: { note: "Fix it in the Data tab (rename back) or in Code.gs, then click Verify Fix.", cases: [{ useCurrentState: true, run: "buildSalesDashboard", expect: [{ type: "ok" }, { type: "cell", sheet: "Dashboard", a1: "B4", value: 2000 }] }] }, fix: { ops: [{ op: "renameSheet", sheet: "sales", to: "Sales" }] }, explanation: "getSheetByName(\"Sales\") compares names exactly. The tab \"sales\" does not match, so it returned null and the guard threw the error. The guard did its job: it reported the real problem immediately.", prevention: "Keep sheet names in one constant, document them in the README, and consider protecting the input tab name. The production variation reads the name from SALES_CONFIG." },
    { id: "d2", title: "The grand total that ignores half the data", scenario: "After an edit, the dashboard runs without errors but every total is lower than expected.", start: "sample", patches: [{ file: "Code.gs", find: "const records = rows.slice(1);", replace: "const records = rows.slice(3);" }], expected: "processed 4, Grand Total 2000.", actual: "processed 2, Grand Total 350 (East 150, West 200).", symptoms: ["No error is shown.", "The log says processed 2 instead of 4.", "Laptop and Monitor are missing from the totals."], objective: "Find which line drops records and why.", hints: ["Compare processed with the number of data rows.", "Which two records are missing? They are the first two after the header.", "Check the argument to slice()."], cause: { question: "What causes the low totals?", options: ["The validation skips Laptop and Monitor", "slice(3) removes the header and the first two records", "The Map overwrites totals instead of adding", "getDataRange() misses the first rows"], answer: 1 }, verify: { note: "Correct Code.gs, then click Verify Fix.", cases: [{ dataset: "sample", run: "buildSalesDashboard", expect: [{ type: "log", equals: '{"processed":4,"grandTotal":2000}' }] }] }, fix: { solution: true }, explanation: "slice(n) starts at index n. Index 0 is the header, so slice(1) is correct; slice(3) also skipped Laptop (index 1) and Monitor (index 2).", prevention: "Check processed against the expected number of rows in a test, and log it on every run, as this application does." },
    { id: "d3", title: "The dashboard that refuses to write", scenario: "Someone tried to add a blank spacer row between the regions and the grand total, and now the run fails at the very end.", start: "sample", patches: [{ file: "Code.gs", find: '    ...Array.from(totals.entries()),\n', replace: '    ...Array.from(totals.entries()),\n    [""],\n' }], expected: "A 4-row Dashboard (or 5 rows with a blank spacer).", actual: "Exception: The number of columns in the data does not match the number of columns in the range. The data has 1 but the range has 2.", symptoms: ["The error appears at setValues().", "The totals were calculated correctly (the Map is fine).", "The Dashboard sheet was cleared but is still empty."], objective: "Explain why setValues() rejects the array and fix it so the spacer row works.", hints: ["Look at the length of each row in output.", "Every row of a setValues() array must have the same number of values as the range has columns.", "The spacer must be [\"\", \"\"], not [\"\"]."], cause: { question: "Why does setValues() throw?", options: ["The range is too small for the number of rows", "One row has 1 value while the range has 2 columns, so the array is not rectangular", "Empty strings cannot be written to a sheet", "clearContents() locked the sheet"], answer: 1 }, verify: { note: "Make the spacer row two values wide (or remove it), then click Verify Fix.", cases: [{ dataset: "sample", run: "buildSalesDashboard", expect: [{ type: "ok" }, { type: "js", expr: "(() => { const v = vals('Dashboard'); return v[0][0] === 'Region' && v.some(r => r[0] === 'East' && r[1] === 1350) && v[v.length - 1][0] === 'Grand Total' && v[v.length - 1][1] === 2000; })()", expected: "Dashboard has East 1350 and ends with Grand Total 2000" }] }] }, fix: { patches: [{ file: "Code.gs", find: '    [""],\n', replace: '    ["", ""],\n' }] }, explanation: "setValues() needs a rectangular array whose size matches the range exactly. [\"\"] has one value, the range has two columns, so the whole write fails. Note the side effect: clearContents() already ran, so the sheet is empty.", prevention: "Build output rows with the same helper or check output.every(r => r.length === 2) before writing. Writing before clearing (or clearing only the managed range, as SafeDashboard.gs does) avoids leaving an empty sheet." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "What does SpreadsheetApp.getActiveSpreadsheet() return?", options: ["The active spreadsheet object for the current execution context", "An array of all spreadsheets in Drive", "The currently selected cell", "The Sales sheet"], answer: 0, explain: "It returns a Spreadsheet object giving access to its sheets and operations. A standalone script, a web app or a trigger in another file may have no active spreadsheet and must open one explicitly with SpreadsheetApp.openById().", misconception: "It is not a sheet (tab). You still need getSheetByName() to reach Sales.", codeRef: "h1", concept: "SpreadsheetApp" },
    { id: "q2", category: "concept", type: "mc", q: "Why does getValues() return a two-dimensional array?", options: ["Because ranges contain rows and columns", "Because Apps Script cannot return flat arrays", "To include formatting", "Because the first dimension is the sheet"], answer: 0, explain: "The outer array represents rows and each inner array holds the values of that row's cells. rows[1][2] is the Laptop amount (row 2, column C).", misconception: "Indexes start at 0 in JavaScript but rows start at 1 in Sheets: rows[1] is spreadsheet row 2.", codeRef: "h2", concept: "Two-dimensional arrays" },
    { id: "q3", category: "method", type: "mc", q: "What does getSheetByName(\"Sales\") return when no tab is named Sales?", options: ["null", "An empty sheet", "It throws \"Sales sheet not found.\"", "undefined"], answer: 0, explain: "The method returns null. The error message comes from the script's own if (!salesSheet) guard.", misconception: "The built-in method does not throw; your code must check.", codeRef: "h1", concept: "getSheetByName" },
    { id: "q4", category: "method", type: "multi", q: "Which statements about setValues() are true? Select all that apply.", options: ["The array must have the same number of rows as the range", "Each row must have the same number of values as the range has columns", "It writes all cells in a single service call", "It appends rows below existing data automatically"], answer: [0, 1, 2], explain: "setValues() requires an exact rectangular match and writes the whole block at once. It writes to the range you select; it does not append.", misconception: "appendRow() appends; setValues() overwrites the selected range.", codeRef: "h5", concept: "Batch writing" },
    { id: "q5", category: "prediction", type: "predict", q: "With the original sample data, what is the East region total?", answer: "1350", accept: ["1350", "1,350"], explain: "East has Laptop 1200 and Keyboard 150: 1200 + 150 = 1350.", misconception: "Adding every amount gives 2000, the grand total.", codeRef: "h4", concept: "Grouping" },
    { id: "q6", category: "prediction", type: "predict", q: "Monitor's amount is changed to the text \"Unknown\". What does the log show for processed?", answer: "3", accept: ["3", "three"], explain: "The validation skips the Monitor record because typeof \"Unknown\" is \"string\", so 3 of 4 records are processed.", misconception: "The script does not stop with an error; it skips the record.", codeRef: "h3", concept: "Data validation" },
    { id: "q7", category: "debugging", type: "error", q: "The Sales tab is deleted and the script runs. What happens?", options: ["It throws an error with the message \"Sales sheet not found.\"", "It writes an empty Dashboard", "It creates a new Sales sheet", "It logs processed 0"], answer: 0, explain: "getSheetByName returns null and the guard throws Error(\"Sales sheet not found.\"), so nothing is written.", misconception: "Without the guard, the next line would fail with a less helpful TypeError.", codeRef: "h1", concept: "Error handling" },
    { id: "q8", category: "architecture", type: "mc", q: "Why must the output array have consistent row lengths?", options: ["setValues() requires a rectangular array matching the destination range", "Maps require equal-length entries", "Sheets cannot store blank cells", "console.log cannot print ragged arrays"], answer: 0, explain: "The range is output.length rows by 2 columns. Every row must have exactly 2 values or setValues() throws a dimension error.", misconception: "Blank cells are fine; missing values in a row are not. Use \"\" as a placeholder.", codeRef: "h5", concept: "Output dimensions" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line so the application groups by product instead of region: totals.set(____, (totals.get(____) || 0) + amount);", answer: "product", accept: ["product"], explain: "Use the product value as the Map key in both places and rename the header to Product.", misconception: "Changing only one of the two places mixes keys and gives wrong totals.", codeRef: "h4", concept: "Map keys" },
    { id: "q10", category: "transfer", type: "short", q: "Why is one setValues() call generally preferable to calling setValue() for each cell in a loop?", answer: "It reduces calls to the Spreadsheet service, which are slow compared with JavaScript in memory, so the script runs faster and is less likely to hit execution time limits.", rubric: ["Mentions fewer service calls (batching)", "Connects it to speed or quotas/time limits", "Recognizes the data is prepared in memory first"], explain: "Each service call has overhead. Preparing the whole array in JavaScript and writing once is the standard Apps Script best practice for performance.", misconception: "The result in the sheet is the same; the difference is speed and reliability.", codeRef: "h5", concept: "Batch operations" },
  ],
  prompts: [
    { kind: "plan", title: "Plan a sales dashboard for your data", objective: "Turn a vague reporting need into requirements and acceptance criteria before any code is written.", when: "Before you build a similar report for your own spreadsheet.", vars: { COLUMNS: "Product, Region, Sales", GROUP_BY: "Region", OUTPUT_SHEET: "Dashboard" }, task: "I want a Google Apps Script that summarizes a sheet with the columns {{COLUMNS}} by {{GROUP_BY}} and writes the result to a sheet called {{OUTPUT_SHEET}}.\n\nBefore writing any code, help me plan it:\n1. List the requirements, including how invalid rows (blank cells, text amounts) should be handled.\n2. Describe the inputs and outputs, with a small example table for each.\n3. Name the Apps Script services and methods needed, and explain why each is needed.\n4. Describe the processing stages (read, validate, group, write).\n5. Write 5 acceptance criteria I can check by hand.", deliverables: ["Requirements list", "Input and output example tables", "Services and methods with reasons", "Processing stages", "Five acceptance criteria"], verify: ["Every method named exists in the official Apps Script reference.", "The plan says what happens to invalid rows and when the input sheet is missing.", "The example output totals add up."], followUp: "Turn acceptance criteria 1–5 into test cases with input rows and expected output rows." },
    { kind: "understand", title: "Explain the dashboard code line by line", objective: "Get a beginner-friendly explanation of the actual source, checked against the lesson's walkthrough.", when: "When a line of buildSalesDashboard() is unclear.", vars: { FOCUS: "the for...of loop and the Map" }, task: "Explain this Google Apps Script to a beginner. Focus on {{FOCUS}}.\n\n[CURRENT SOURCE CODE]\n\nFor each section explain: what it does, what data goes in, what comes out, and which Apps Script or JavaScript feature it uses. Use this sample data to show the actual values at each step:\n\n[CURRENT DATASET]", deliverables: ["Section-by-section explanation", "Actual values for the sample data at each step"], verify: ["The explanation says East totals 1350 and West 650 for the sample data.", "It says getSheetByName returns null (not an error) for a missing sheet.", "Compare with the Code tab walkthrough cards."], followUp: "Now quiz me with three questions about this code and tell me if my answers are right." },
    { kind: "modify", title: "Extend the dashboard with more metrics", objective: "Direct AI to implement a new requirement while preserving existing behavior.", when: "When you want averages, counts or product totals.", vars: { METRICS: "Total sales; Number of valid transactions; Average sale; Highest sale; Total sales by product; Total sales by region" }, task: "Act as a professional Google Apps Script developer. Review this sales dashboard application:\n\n[CURRENT SOURCE CODE]\n\nSample spreadsheet data:\n\n[CURRENT DATASET]\n\nThe application currently calculates total sales by region. Extend it to calculate: {{METRICS}}.\n\nBefore writing code:\n1. Explain the required changes.\n2. Identify the affected functions.\n3. Define the expected output worksheets.\n4. Explain how invalid data should be handled.\n5. Create acceptance criteria.\n\nThen provide complete Apps Script source code, an explanation of each modification, sample data, expected results, at least five test cases, installation instructions and performance considerations. Use documented Apps Script methods, avoid unnecessary service calls, preserve unrelated spreadsheet data and do not invent API methods.", deliverables: ["Change plan", "Complete source", "Expected results for the sample data", "Five or more test cases"], verify: ["For the sample data: total 2000, 4 transactions, average 500, highest 1200.", "Run it in the Laboratory and compare with these values before trusting it.", "Check every method name in the official reference."], followUp: "One of your test cases failed with this output: [TEST RESULTS]. Explain the cause and fix only that part." },
    { kind: "debug", title: "Debug and test the dashboard", objective: "Investigate an error or wrong total with evidence instead of guessing.", when: "When the dashboard throws or the totals look wrong.", vars: { SYMPTOM: "The grand total is lower than expected" }, task: "My Google Apps Script sales dashboard has a problem: {{SYMPTOM}}.\n\nCode:\n[CURRENT SOURCE CODE]\n\nData:\n[CURRENT DATASET]\n\nExecution errors and log:\n[EXECUTION ERRORS]\n\nDo not rewrite the whole program. First list the possible causes ranked by likelihood and the evidence for each, then tell me exactly what to log or check to confirm the cause. Then propose the smallest fix and a test case that would have caught it.", deliverables: ["Ranked possible causes with evidence", "What to check to confirm", "Minimal fix", "A regression test case"], verify: ["The proposed fix changes as few lines as possible.", "The new test fails on the broken code and passes on the fixed code.", "processed matches the number of valid rows."], followUp: "Write that regression test in the style of Tests.gs (test_ and assertEqual_)." },
    { kind: "refactor", title: "Refactor for production", objective: "Improve maintainability, safety and testability without changing results.", when: "Before you use the dashboard on a shared, real spreadsheet.", vars: { CONSTRAINTS: "Do not clear cells the script did not write; keep results identical for the sample data" }, task: "Refactor this Apps Script for production use.\n\n[CURRENT SOURCE CODE]\n\nConstraints: {{CONSTRAINTS}}.\n\nGoals: move configuration (sheet names, columns) into a constant object; separate the pure calculation from spreadsheet reads and writes so it can be unit tested; report skipped rows; avoid clearContents() on the whole sheet; keep one getValues() and one setValues() call. Explain each change and its benefit, and list anything that changes behavior.\n\nCurrent test results:\n[TEST RESULTS]", deliverables: ["Refactored source", "List of changes and benefits", "Behavior changes, if any", "Unit tests for the pure function"], verify: ["Results for the sample data are unchanged (East 1350, West 650, total 2000).", "Compare with SafeDashboard.gs in this lesson.", "Run the provided tests after refactoring."], followUp: "Compare your refactor with SafeDashboard.gs from the lesson and list the differences." },
  ],
  tests: [
    { id: "t1", name: "Sample data produces the expected Dashboard", kind: "local", dataset: "sample", run: "buildSalesDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", values: DASH }], explain: "Normal input: totals by region and a grand total." },
    { id: "t2", name: "Execution log reports processed and grandTotal", kind: "local", dataset: "sample", run: "buildSalesDashboard", expect: [{ type: "log", equals: '{"processed":4,"grandTotal":2000}' }], explain: "The log is how you verify a run without opening the sheet." },
    { id: "t3", name: "Invalid rows are skipped", kind: "local", dataset: "invalid", run: "buildSalesDashboard", expect: [{ type: "log", equals: '{"processed":3,"grandTotal":1610}' }, { type: "sheetValues", sheet: "Dashboard", values: [["Region", "Total Sales"], ["East", 1350], ["West", 260], ["Grand Total", 1610]] }], explain: "Text amounts, blank products, blank regions and blank amounts must not affect totals." },
    { id: "t4", name: "Missing Sales sheet stops with a clear error", kind: "local", dataset: "noSales", run: "buildSalesDashboard", expect: [{ type: "throws", message: "Sales sheet not found." }, { type: "sheetExists", sheet: "Dashboard", not: true }], explain: "Missing configuration must fail early and change nothing." },
    { id: "t5", name: "Empty input gives a zero Grand Total", kind: "local", dataset: "headersOnly", run: "buildSalesDashboard", expect: [{ type: "sheetValues", sheet: "Dashboard", values: [["Region", "Total Sales"], ["Grand Total", 0]] }], explain: "Boundary condition: a header with no records." },
    { id: "t6", name: "Running twice does not duplicate rows", kind: "local", dataset: "sample", runs: ["buildSalesDashboard", "buildSalesDashboard"], expect: [{ type: "rowCount", sheet: "Dashboard", rows: 4 }], explain: "Repeated execution: clearContents() makes the run idempotent." },
    { id: "t7", name: "The Sales sheet is never modified", kind: "local", dataset: "larger", run: "buildSalesDashboard", expect: [{ type: "unchanged", sheet: "Sales" }, { type: "cell", sheet: "Dashboard", a1: "B6", value: 6160 }], explain: "The source data must be preserved; the larger dataset totals 6160." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 4 }], explain: "Unit tests for the pure summarizeSales() function." },
    { id: "t9", name: "Production variation refuses a sheet it did not create", kind: "local", dataset: "userDashboard", run: "buildSalesDashboardSafe", expect: [{ type: "throws", message: "was not created by this application" }, { type: "cell", sheet: "Sales Dashboard", a1: "A2", value: "Call the West team" }], explain: "Safe resource updates: the managed variant never overwrites a person's sheet." },
    { id: "t10", name: "Production variation only clears its own columns", kind: "local", dataset: "sample", runs: ["buildSalesDashboardSafe", "buildSalesDashboardSafe"], between: [{ op: "setCell", sheet: "Sales Dashboard", a1: "D1", value: "Reviewer note" }], expect: [{ type: "cell", sheet: "Sales Dashboard", a1: "D1", value: "Reviewer note" }, { type: "sheetValues", sheet: "Sales Dashboard", range: "A1:B4", values: [["Region", "Total Sales"], ["East", 1350], ["West", 650], ["Grand Total", 2000]] }], explain: "Failure recovery and repeat runs: notes outside A:B survive." },
    { id: "t11", name: "Setup does not overwrite an existing Sales sheet", kind: "local", dataset: "larger", run: "setupSalesSheet", expect: [{ type: "return", value: "skipped" }, { type: "unchanged", sheet: "Sales" }], explain: "Setup functions must detect existing resources." },
    { id: "t12", name: "Real Apps Script: authorization prompt and Dashboard creation", kind: "manual", manual: "In a real Google Sheet, run buildSalesDashboard once, accept the authorization prompt (it asks only for this spreadsheet because of @OnlyCurrentDoc) and confirm the Dashboard sheet matches the expected table.", explain: "Platform behavior that the simulator cannot verify." },
  ],
  extension: {
    title: "Monthly regional dashboard",
    brief: "Add a Date column to the Sales sheet and build a second dashboard that totals sales by region for each month, with months as columns.",
    requirements: ["Add Date as column A (move the other columns right) or column D, and update the destructuring to match.", "Group by region and by month (yyyy-MM) using Utilities.formatDate with the spreadsheet time zone.", "Write a table with one row per region, one column per month and a total column.", "Skip rows without a valid date and count them.", "Keep the original buildSalesDashboard working."],
    acceptance: ["A Monthly Dashboard sheet with a header row Region | 2026-01 | 2026-02 | ... | Total.", "Every row has the same number of columns.", "Row totals equal the regional totals from the original Dashboard.", "Rows without dates are reported in the log."],
    hints: ["A Map of Maps works: region → (month → total).", "Collect all months in a Set, then sort them.", "Use ss.getSpreadsheetTimeZone() as the time zone."],
  },
  reflection: ["Which line would break first if your real spreadsheet had a title row above the headers, and how would you change it?", "Why is skipping invalid rows sometimes dangerous, and what would you add so skipped rows are not forgotten?", "What did the Map make easier compared with separate variables like eastTotal and westTotal?", "Where in your own work do you total a list by category every week?", "What would you check before running this on a spreadsheet shared with your team?"],
  reliability: {
    runTwice: "buildSalesDashboard clears and rewrites the Dashboard, so running it twice gives the same 4 rows (test t6). The production variation clears only its own range.",
    missingData: "A missing Sales sheet stops with \"Sales sheet not found.\" and writes nothing. A sheet with only headers produces a Dashboard with Grand Total 0. Invalid rows are skipped.",
    serviceFails: "If the Spreadsheet service fails mid-run, an exception stops the script. Because clearContents() runs before setValues(), a failure at setValues() can leave the Dashboard empty; rerunning rebuilds it from the unchanged Sales data.",
    permissions: "Spreadsheet access for the bound file only (@OnlyCurrentDoc → scope spreadsheets.currentonly).",
    resources: "Creates or rewrites the Dashboard sheet. Never changes Sales. The production variation creates or rewrites Sales Dashboard columns A:B and a note in A1.",
    recovery: "Fix the data or sheet name and run again. Delete the Dashboard sheet to start fresh; it is rebuilt on the next run.",
  },
  install: {
    projectType: "Container-bound script (created from the Google Sheet with Extensions → Apps Script).",
    files: ["Code.gs", "SafeDashboard.gs (optional)", "Tests.gs (optional)", "Setup.gs (optional)"],
    data: "Create a sheet named Sales and paste the CSV from the Data tab into A1 (File → Import → Upload → Replace current sheet also works), or run setupSalesSheet from Setup.gs.",
    resourceIds: "None. The script uses the spreadsheet it is bound to.",
    scriptProperties: "None.",
    advancedServices: "None.",
    run: "buildSalesDashboard",
    permissions: ["View and manage spreadsheets that this application has been installed in (https://www.googleapis.com/auth/spreadsheets.currentonly), because of the @OnlyCurrentDoc annotation."],
    authorization: "The first run opens an Authorization required dialog. Choose Review permissions, pick your account and allow access. Personal accounts may show \"Google hasn't verified this app\"; choose Advanced, then Go to (your project name) because you are the developer of this script.",
    verify: "Return to the spreadsheet: a Dashboard tab shows East 1350, West 650 and Grand Total 2000. In the editor, open Execution log to see {processed=4.0, grandTotal=2000.0} (the real log prints numbers with .0 and = signs).",
    troubleshoot: [
      { problem: "Exception: Sales sheet not found.", fix: "Rename the input tab to exactly Sales (capital S, no spaces)." },
      { problem: "The Dashboard shows fewer regions than expected", fix: "Check that the Sales column holds numbers, not text. Text values (left-aligned, or with an apostrophe) are skipped." },
      { problem: "The number of columns in the data does not match the number of columns in the range", fix: "Every row in output must have exactly 2 values." },
      { problem: "Script function not found: buildSalesDashboard", fix: "Save the project (Ctrl+S / Cmd+S) and choose buildSalesDashboard in the function menu before clicking Run." },
    ],
    reset: "Delete the Dashboard (and Sales Dashboard) tabs. They are recreated on the next run. To remove the script, delete the Apps Script project from script.google.com or remove the code from Extensions → Apps Script.",
  },
  recording: {
    hook: "In this lesson, we're going to use Google Apps Script to transform a simple spreadsheet containing sales records into an automated sales dashboard. We'll read the spreadsheet data, calculate totals by region and generate a new worksheet containing the results. You'll also see how JavaScript arrays and Maps can make spreadsheet automation much easier.",
    objectives: ["Read a whole sheet into a 2D array with getValues()", "Skip invalid rows with a clear validation rule", "Group totals by region with a Map", "Write results in one setValues() call"],
    quick: [
      { title: "Introduce the application", show: "The Overview tab with the final Dashboard preview.", click: "Overview tab", type: "", highlight: "", explain: "Automating a repetitive weekly report: turning raw rows into a summary.", expected: "The preview table East 1350, West 650, Grand Total 2000.", action: { tab: "overview" } },
      { title: "Show the sample spreadsheet", show: "The Sales sheet in the virtual Sheets preview.", click: "Data tab → Sales sheet tab", type: "", highlight: "", explain: "Product, Region and Sales columns; each row is one transaction.", expected: "4 records under a header row.", action: { tab: "data", sheet: "Sales" } },
      { title: "Predict the result", show: "The Sales sheet.", click: "", type: "", highlight: "", explain: "Ask viewers to calculate the East and West totals before running anything. Do not reveal them yet.", expected: "Viewers pause and add up the numbers.", action: { tab: "data", sheet: "Sales" } },
      { title: "Open the source code", show: "Code.gs in the Code tab.", click: "Code tab → card 1 Connect to Google Sheets", type: "", highlight: "h1", explain: "SpreadsheetApp.getActiveSpreadsheet() and getSheetByName() connect the script to the Sales tab; the guard stops with a clear error.", expected: "Lines highlighted, the rest dimmed.", action: { tab: "code", highlight: "h1" } },
      { title: "Explain data retrieval", show: "Card 2 and the Inspector.", click: "Next card, then Step Through Example", type: "", highlight: "h2", explain: "getDataRange().getValues() returns a 2D array; slice(1) removes the header row.", expected: "The inspector shows rows with 5 entries and 4 records.", action: { tab: "code", highlight: "h2" } },
      { title: "Explain the processing loop", show: "Card 3.", click: "Next card", type: "", highlight: "h3", explain: "for...of with destructuring; invalid rows are skipped with continue.", expected: "The loop and validation condition highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Explain the Map", show: "Card 4 and the trace.", click: "Next card", type: "", highlight: "h4", explain: "Show totals accumulating: East → 1200, then West → 450, East → 1350, West → 650.", expected: "The Map state after each record.", action: { tab: "code", highlight: "h4", trace: true } },
      { title: "Run the application", show: "The Run tab.", click: "Run Application, then the Dashboard sheet tab", type: "", highlight: "h5", explain: "Batch write with setValues() and the execution log.", expected: "East 1350, West 650, Grand Total 2000; log {\"processed\":4,\"grandTotal\":2000}.", action: { tab: "run", run: "buildSalesDashboard", sheet: "Dashboard" } },
      { title: "Modify the data", show: "The Sales sheet.", click: "Change cell C2 to 1500, then Run Application", type: "1500", highlight: "", explain: "The application processes the current data rather than relying on hardcoded totals.", expected: "East 1650, Grand Total 2300.", action: { tab: "run", experiment: "e1", run: "buildSalesDashboard", sheet: "Dashboard" } },
      { title: "Show the independent extension", show: "The AI Prompts tab, prompt 3.", click: "AI Prompts tab → Extend the dashboard with more metrics", type: "", highlight: "", explain: "AI can add average sales and product summaries; test what it gives you against known values.", expected: "The prompt with your current code and data included.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've created a reusable Google Apps Script application that reads spreadsheet data, validates records, calculates totals and automatically generates a dashboard. Try adding more products or regions, and then extend the application to calculate additional business metrics.",
    optional: "Show the production variation: run buildSalesDashboardSafe twice with a note in column D of Sales Dashboard and show that the note survives.",
    real: ["Create a Google Sheet.", "Paste the provided CSV data into a tab named Sales.", "Open Extensions → Apps Script.", "Paste the complete Code.gs source.", "Save the project.", "Select buildSalesDashboard in the function menu.", "Click Run.", "Complete the required authorization.", "Return to Google Sheets.", "Inspect the generated Dashboard worksheet."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build an Automated Sales Dashboard in Google Sheets",
    alt: "Apps Script Sales Dashboard in 6 Minutes",
    thumbnail: "Split screen: a messy Sales sheet on the left, a clean Dashboard with East 1350 / West 650 / 2000 on the right, the text \"Automate it\" and the Apps Script logo.",
    chapters: ["The problem", "The Sales data", "Connect to the sheet", "Read values as a 2D array", "Validate records", "Group with a Map", "Write with setValues", "Run and change the data", "Extend with AI"],
  },
  officialReferences: [
    { label: "Spreadsheet service overview", url: "https://developers.google.com/apps-script/reference/spreadsheet" },
    { label: "Range.getValues() / setValues()", url: "https://developers.google.com/apps-script/reference/spreadsheet/range" },
    { label: "Best practices: use batch operations", url: "https://developers.google.com/apps-script/guides/support/best-practices" },
    { label: "Authorization scopes and @OnlyCurrentDoc", url: "https://developers.google.com/apps-script/guides/services/authorization" },
  ],
  glossary: [
    ["Container-bound script", "An Apps Script project attached to one Google Sheet, Doc, Slides or Form, created from that file's Extensions menu."],
    ["Two-dimensional array", "An array of arrays. getValues() returns one inner array per spreadsheet row."],
    ["Header row", "The first row of a table that holds column names rather than data."],
    ["Map", "A JavaScript object that stores key → value pairs and remembers insertion order."],
    ["Batch operation", "Reading or writing many cells in one service call, such as getValues() or setValues()."],
    ["Execution log", "The output of console.log() and Logger.log() for a run, shown in the Apps Script editor."],
    ["@OnlyCurrentDoc", "A JSDoc annotation that limits a script's spreadsheet or document access to the file it is bound to."],
    ["Destructuring", "Syntax that unpacks array items or object properties into variables, such as const [a, b] = row."],
  ],
};
