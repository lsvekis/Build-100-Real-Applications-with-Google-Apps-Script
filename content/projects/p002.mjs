// Project 02 — Smart Spreadsheet Data Cleaner. Authored lesson content.
// Source code lives in collections/01-sheets-foundations/project-002-smart-spreadsheet-data-cleaner/.
import fs from "node:fs";
import { boundInstall, realSteps, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/01-sheets-foundations/project-002-smart-spreadsheet-data-cleaner/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, find, repl) => { if (!s.includes(find)) throw new Error("p002 stage anchor missing: " + find.slice(0, 40)); return s.replace(find, repl); };
const WRITE = SRC.slice(SRC.indexOf("  writeSheet_(ss, CLEAN_CONFIG.outputSheet"), SRC.indexOf("  console.log(JSON.stringify(result.stats));") + "  console.log(JSON.stringify(result.stats));".length);
const MISSING = `    const missing = headers.filter((header, i) => config.required.includes(header) && clean[i] === "");
    if (missing.length) stats.missingRows++;
    rows.push(clean.concat(missing.join(", ")));`;
const MAP = SRC.slice(SRC.indexOf("    const clean = record.map("), SRC.indexOf("    const missing = headers.filter("));
const STAGE5 = swap(SRC, WRITE, "  console.log(JSON.stringify(result.rows[2]));");
const STAGE4 = swap(swap(STAGE5, MISSING, "    rows.push(clean);"), "result.rows[2]", "result.rows[0]");
const STAGE3 = swap(swap(STAGE4, MAP + "    rows.push(clean);", "    rows.push(record);\n"), "  console.log(JSON.stringify(result.rows[0]));", '  console.log(result.rows.length + " rows kept");');
const STAGE2 = swap(STAGE3, SRC.slice(SRC.indexOf("  const rows = source.getDataRange()"), SRC.indexOf("  const result = cleanRows(")) + "  const result = cleanRows(headers, rows.slice(1), CLEAN_CONFIG);\n\n" + '  console.log(result.rows.length + " rows kept");', '  console.log("Connected to " + source.getName());');

const RAW = [["Name", "Email", "City", "Phone"], ["  ada lovelace ", "ADA@Example.com ", "london", "555-0101"], ["Grace  Hopper", "grace@example.com", " new york", "555-0102"], ["", "", "", ""], ["linus torvalds", "", "HELSINKI", "555-0103"], ["Margaret Hamilton", "margaret@example.com", "Boston", ""]];
const CLEAN = [["Name", "Email", "City", "Phone", "Missing"], ["Ada Lovelace", "ada@example.com", "London", "555-0101", ""], ["Grace Hopper", "grace@example.com", "New York", "555-0102", ""], ["Linus Torvalds", "", "Helsinki", "555-0103", "Email"], ["Margaret Hamilton", "margaret@example.com", "Boston", "", ""]];
const REPORT = [["Metric", "Count"], ["Rows read", 5], ["Blank rows removed", 1], ["Cells trimmed", 4], ["Cells re-cased", 6], ["Rows with missing values", 1], ["Rows written", 4]];
const STATS = '{"rowsRead":5,"blankRows":1,"trimmed":4,"recased":6,"missingRows":1}';
const LARGER = RAW.concat([["alan turing", "Alan@Example.com", "LONDON ", "555-0104"], ["katherine johnson", "katherine@example.com", "new york", "555-0105"], ["  ", "", "", ""], ["Tim Berners-Lee", "TIM@EXAMPLE.COM", "London", "555-0106"], ["barbara liskov", "barbara@example.com", "boston", "555-0107"], ["Ken  Thompson", "", "new  york", ""], ["dennis ritchie", "dennis@example.com", "", "555-0108"]]);
const COUNTS_FN = `function countByCity() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const source = ss.getSheetByName(CLEAN_CONFIG.sourceSheet);
  if (!source) {
    throw new Error("Raw Data sheet not found.");
  }
  const rows = source.getDataRange().getValues();
  const headers = rows[0].map(h => String(h).trim());
  const cityIndex = headers.indexOf("City");
  const counts = new Map();
  for (const row of cleanRows(headers, rows.slice(1), CLEAN_CONFIG).rows) {
    const city = row[cityIndex] || "(no city)";
    counts.set(city, (counts.get(city) || 0) + 1);
  }
  writeSheet_(ss, "City Counts", [["City", "Contacts"], ...counts]);
}

function toTitleCase(text) {`;

export default {
  number: 2,
  difficulty: "Beginner",
  learningMinutes: 50,
  quickVideoMinutes: 7,
  completeVideoMinutes: 15,
  description: "Clean a messy contact list: trim stray spaces, normalize capitalization, drop blank rows and flag missing required values, writing a Clean Data sheet and a Cleaning Report while the original sheet stays untouched.",
  problem: "Contact lists collected from forms, exports and copy-paste are full of leading spaces, double spaces, ALL CAPS cities, mixed-case emails and empty rows. Lookups and duplicate checks fail on them, and cleaning by hand is slow and easy to get wrong.",
  audience: "Office administrators, event organizers, sales and support staff, and anyone who receives spreadsheet data from other people.",
  value: "One run produces a consistent copy of the data and a report of exactly what changed, so the cleaning is repeatable and auditable and the original stays available for comparison.",
  preview: "After cleanData runs, Clean Data shows Ada Lovelace, ada@example.com, London… with the blank row removed and Linus Torvalds flagged as missing Email. The Cleaning Report counts 5 rows read, 1 blank row removed, 4 cells trimmed, 6 re-cased and 1 row with missing values.",
  prerequisites: ["Project 01 (reading values with getValues and writing with setValues) is helpful.", "No other experience needed."],
  services: ["SpreadsheetApp"],
  learningObjectives: [
    "Keep cleaning rules in a configuration object instead of scattering column names through the code.",
    "Use rows[0] as headers so rules follow column names, not fixed column positions.",
    "Detect and remove rows where every cell is blank with Array.every().",
    "Trim and collapse whitespace with trim() and a regular expression, and normalize case.",
    "Count every change so a report can show exactly what the cleaner did.",
    "Flag missing required values instead of silently dropping the row.",
    "Write cleaned data to a new sheet and never modify the source sheet.",
  ],
  concepts: {
    js: [
      { name: "Configuration objects", text: "CLEAN_CONFIG lists the sheet names and which columns are required, lower-cased or title-cased. Changing a rule means changing one line." },
      { name: "String.prototype.trim()", text: "Removes spaces, tabs and line breaks from both ends of a string. It does not touch spaces in the middle." },
      { name: "Regular expressions", text: "/\\s+/g matches one or more whitespace characters anywhere in the text; replace(/\\s+/g, \" \") collapses \"Grace  Hopper\" to \"Grace Hopper\"." },
      { name: "Array.every()", text: "Returns true only if the test is true for every item. record.every(v => String(v).trim() === \"\") is true for a row with nothing in it." },
      { name: "Array.map() with an index", text: "record.map((value, i) => ...) transforms each cell and knows its column, so headers[i] tells it which rule applies." },
      { name: "Array.filter()", text: "headers.filter(...) keeps only the required headers whose cleaned value is empty, giving the list of missing fields." },
      { name: "Pure functions", text: "cleanRows() takes arrays and returns arrays without touching the spreadsheet, so Tests.gs can test it directly." },
    ],
    services: [{ name: "SpreadsheetApp", text: "Reads the Raw Data sheet and creates or rewrites the Clean Data and Cleaning Report sheets." }],
    classes: [{ name: "Sheet", text: "Raw Data is only read; Clean Data and Cleaning Report are owned by the script." }, { name: "Range", text: "One getValues() and one setValues() per sheet." }],
    methods: [
      { name: "Spreadsheet.getSheetByName(name)", returns: "Sheet or null", params: "name: exact tab name", text: "Returns null when the tab is missing, which the guard turns into a clear error.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet#getSheetByName(String)" },
      { name: "Range.getValues()", returns: "Object[][]", params: "none", text: "Text cells come back as strings with their spaces intact, numbers as numbers, empty cells as \"\".", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
      { name: "String.prototype.trim()", returns: "string", params: "none", text: "Standard JavaScript. Removes whitespace from both ends.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim" },
      { name: "String.prototype.replace(regex, text)", returns: "string", params: "a regular expression and the replacement", text: "With the g flag it replaces every match, not just the first.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace" },
      { name: "Spreadsheet.insertSheet(name)", returns: "Sheet", params: "name", text: "Creates the output tab the first time; later runs reuse it.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet#insertSheet(String)" },
      { name: "Range.setValues(values)", returns: "Range", params: "a rectangular 2D array", text: "Every row must have the same number of columns as the range, including the extra Missing column.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    ],
    mistakes: [
      "Cleaning the source sheet in place: if a rule is wrong, the original data is gone.",
      "Using trim() and expecting it to fix double spaces inside the text.",
      "Using replace(\" \", \"\") without a regular expression: it only replaces the first match.",
      "Calling toLowerCase() on a number or a Date: only strings have string methods, so check typeof first.",
      "Dropping rows with missing values instead of flagging them, which hides data quality problems.",
    ],
    limitations: [
      "toTitleCase() lower-cases the rest of each word, so \"McDonald\" becomes \"Mcdonald\" and \"USA\" becomes \"Usa\". Use title case only on columns where that is acceptable.",
      "Cells formatted as Plain text that contain digits stay strings; numeric cells stay numbers. The cleaner does not convert between them.",
      "A row with only spaces counts as blank and is removed; a row with a single real value is kept.",
    ],
  },
  requirements: [
    "Read Raw Data: Name, Email, City, Phone with headers in row 1.",
    "Trim both ends of every text cell and collapse internal runs of whitespace to one space.",
    "Lower-case Email and title-case Name and City.",
    "Remove rows where every cell is blank.",
    "Add a Missing column listing required fields (Name, Email) that are empty after cleaning.",
    "Write Clean Data and a Cleaning Report with counts; never modify Raw Data.",
    "Stop with \"Raw Data sheet not found.\" if the input tab is missing.",
  ],
  entry: "cleanData",
  functions: [
    { name: "cleanData", label: "Clean the data and write the report", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupRawData", label: "Create the Raw Data sheet if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Application: CLEAN_CONFIG, cleanData(), the pure cleanRows() and helpers" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for cleanRows(); run runAllTests" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Raw Data with the messy sample if it does not exist" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Raw Data",
  outputSheet: "Clean Data",
  datasets: {
    sample: { label: "Sample data (5 messy rows)", sheets: { "Raw Data": RAW } },
    larger: { label: "Larger dataset (12 rows, 2 blank)", sheets: { "Raw Data": LARGER } },
    invalid: { label: "Unexpected values (numbers, spaces-only cells, padded headers)", sheets: { "Raw Data": [[" Name ", "Email", "City", "Phone"], [12345, "x@y.com", "paris", ""], ["   ", "   ", "", ""], ["bob", "   ", "rome", ""], ["Cy  Young", "CY@EXAMPLE.COM", "", 5550199]] } },
    noRaw: { label: "Missing Raw Data sheet", hidden: true, sheets: { Contacts: [["Name", "Email"], ["Ada", "ada@example.com"]] } },
    headersOnly: { label: "Headers only", hidden: true, sheets: { "Raw Data": [["Name", "Email", "City", "Phone"]] } },
  },
  expectedOutputs: [
    { label: "Clean Data sheet", dataset: "sample", run: "cleanData", table: CLEAN, expect: [{ type: "sheetValues", sheet: "Clean Data", values: CLEAN }] },
    { label: "Cleaning Report sheet", dataset: "sample", run: "cleanData", table: REPORT, expect: [{ type: "sheetValues", sheet: "Cleaning Report", values: REPORT }] },
    { label: "Execution log", dataset: "sample", run: "cleanData", text: STATS, expect: [{ type: "log", equals: STATS }] },
  ],
  config: {
    sheets: ["Raw Data (input, never changed)", "Clean Data (generated)", "Cleaning Report (generated)"],
    values: [
      { key: "CLEAN_CONFIG.required", value: "Name, Email", note: "Empty values are listed in the Missing column" },
      { key: "CLEAN_CONFIG.titleCase", value: "Name, City", note: "Columns converted to Title Case" },
      { key: "CLEAN_CONFIG.lowerCase", value: "Email", note: "Columns converted to lower case" },
    ],
    scriptProperties: [], folderIds: [], templateIds: [],
    api: "None. This project uses only the Spreadsheet service.",
  },
  architecture: {
    stages: [
      { id: "config", label: "Cleaning rules", kind: "data", highlight: "h1", input: "CLEAN_CONFIG", output: "Sheet names and column rules", methods: ["const object"], text: "All rules live in one object at the top of the file.", errors: "A column name typo means the rule silently does not apply" },
      { id: "read", label: "Read Raw Data", kind: "script", highlight: "h2", input: "Raw Data sheet", output: "headers + 5 records", methods: ["getSheetByName()", "getValues()", "slice(1)"], text: "Headers are trimmed so \" Name \" still matches the Name rule.", errors: "Missing tab → Error: Raw Data sheet not found." },
      { id: "blank", label: "Remove blank rows", kind: "validate", highlight: "h3", input: "Each record", output: "4 non-blank records, blankRows 1", methods: ["Array.every()"], text: "Rows with nothing but empty or whitespace cells are skipped and counted.", errors: "A row with one stray character is kept" },
      { id: "normalize", label: "Normalize text", kind: "process", highlight: "h4", input: "Non-blank records", output: "Trimmed, collapsed, re-cased values", methods: ["trim()", "replace(/\\s+/g)", "toLowerCase()", "toTitleCase()"], text: "Each text cell is trimmed and re-cased according to its column.", errors: "Numbers and dates pass through unchanged" },
      { id: "flag", label: "Flag missing values", kind: "validate", highlight: "h5", input: "Cleaned records", output: "Missing column: \"Email\" for Linus Torvalds", methods: ["Array.filter()", "join()"], text: "Required columns that are empty after cleaning are listed.", errors: "A value of only spaces becomes \"\" and is flagged" },
      { id: "output", label: "Clean Data and report", kind: "output", highlight: "h6", input: "rows and stats", output: "Clean Data 5×5, Cleaning Report 7×2, log", methods: ["insertSheet()", "clearContents()", "setValues()"], text: "Two owned output sheets are rewritten; Raw Data is untouched.", errors: "Header and rows with different widths → setValues() error" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Keep cleaning rules in one place", file: "Code.gs", start: "const CLEAN_CONFIG = {", end: "};",
      explain: "CLEAN_CONFIG is a plain object holding the sheet names and three lists of column headers: which columns are required, which become lower case and which become Title Case. The rest of the code never hard-codes \"Email\" or \"City\"; it looks the rules up here. Because the rules are keyed by header text, moving the City column from C to D needs no code change.",
      why: "Cleaning rules change often. One object makes every rule visible and changeable without hunting through the logic.",
      input: "Nothing: this runs when the script loads.", output: "CLEAN_CONFIG available to every function",
      methods: ["const", "object literals", "arrays"], concepts: ["configuration objects", "separation of rules and logic"],
      risks: "A header typo here (\"E-mail\" vs \"Email\") does not cause an error: the rule simply never matches. Check the report counts after changing rules.",
      modify: "Add \"Phone\" to required to flag contacts without a phone number." },
    { id: "h2", title: "Read the data and its headers", file: "Code.gs", start: "const rows = source.getDataRange().getValues();", end: "const result = cleanRows(",
      explain: "getValues() returns all 6 rows of Raw Data. rows[0] is the header row; map(h => String(h).trim()) converts each header to a trimmed string so a header typed as \" Name \" still matches the rule for Name. rows.slice(1) passes the 5 data rows to cleanRows() with the headers and the config.",
      why: "Matching rules to header names makes the cleaner work on any column order.",
      input: "Raw Data!A1:D6", output: "headers [\"Name\",\"Email\",\"City\",\"Phone\"] and 5 records",
      methods: ["Range.getValues()", "Array.prototype.map()", "String()", "Array.prototype.slice()"], concepts: ["header rows", "two-dimensional arrays"],
      risks: "If row 1 is a title rather than headers, no rules match and nothing is re-cased.",
      modify: "If your sheet has a title row, use rows[1] as headers and rows.slice(2) as records." },
    { id: "h3", title: "Remove blank rows", file: "Code.gs", start: "if (record.every(", end: "continue;",
      explain: "Array.every() asks: is this true for every cell? String(value).trim() === \"\" is true for an empty cell and for a cell containing only spaces. When every cell in the row passes, the row is blank: blankRows goes up by one and continue skips to the next record, so the row never reaches the output.",
      why: "Blank rows break counts, lookups and charts. Removing them is the most common cleaning step.",
      input: "[\"\", \"\", \"\", \"\"] (row 4 of the sample)", output: "Skipped, blankRows = 1",
      methods: ["Array.prototype.every()", "String.prototype.trim()"], concepts: ["predicates", "continue"],
      risks: "String(value) turns 0 into \"0\", which is not blank, so a row with a zero is kept. That is usually what you want.",
      modify: "Also skip rows whose Name and Email are both empty, even if other cells have values." },
    { id: "h4", title: "Normalize every text cell", file: "Code.gs", start: "const clean = record.map(", end: "return cased;",
      explain: "map() builds a new row from the old one. Non-strings (numbers, dates) are returned unchanged. For text, trim() removes the ends and replace(/\\s+/g, \" \") collapses internal runs of whitespace; if that changed anything, trimmed is counted. Then headers[i] picks the rule: Email is lower-cased, Name and City are title-cased, and any change is counted as recased. \"  ada lovelace \" becomes \"Ada Lovelace\" (1 trim, 1 re-case).",
      why: "Consistent text is what makes later lookups, duplicate checks and grouping reliable.",
      input: "[\"  ada lovelace \", \"ADA@Example.com \", \"london\", \"555-0101\"]", output: "[\"Ada Lovelace\", \"ada@example.com\", \"London\", \"555-0101\"]",
      methods: ["Array.prototype.map()", "String.prototype.trim()", "String.prototype.replace()", "String.prototype.toLowerCase()"], concepts: ["typeof checks", "regular expressions", "counting changes"],
      risks: "Title case changes names like \"McDonald\" and acronyms like \"USA\". Apply it only where that is acceptable.",
      modify: "Strip everything except digits from Phone: if (headers[i] === \"Phone\") return text.replace(/\\D/g, \"\");" },
    { id: "h5", title: "Flag missing required values", file: "Code.gs", start: "const missing = headers.filter(", end: "rows.push(clean.concat(",
      explain: "filter() keeps the headers that are required and whose cleaned value is an empty string. For Linus Torvalds that is [\"Email\"]. If anything is missing, missingRows is counted. The row is still kept: join(\", \") turns the list into text for an extra Missing column at the end of the row (\"\" when nothing is missing).",
      why: "Flagging keeps the record visible so a person can fix it. Deleting it would hide the problem.",
      input: "clean = [\"Linus Torvalds\", \"\", \"Helsinki\", \"555-0103\"]", output: "[\"Linus Torvalds\", \"\", \"Helsinki\", \"555-0103\", \"Email\"]",
      methods: ["Array.prototype.filter()", "Array.prototype.includes()", "Array.prototype.join()", "Array.prototype.concat()"], concepts: ["validation", "derived columns"],
      risks: "Every output row gains one column, so the header row must gain one too (\"Missing\"), or setValues() fails.",
      modify: "Add Phone to CLEAN_CONFIG.required and Margaret Hamilton is flagged as missing Phone." },
    { id: "h6", title: "Write Clean Data and the report", file: "Code.gs", start: "writeSheet_(ss, CLEAN_CONFIG.outputSheet", end: "console.log(JSON.stringify(result.stats));",
      explain: "writeSheet_() gets or creates a sheet, clears it and writes a rectangular array in one setValues() call. Clean Data gets the headers plus \"Missing\" and the 4 cleaned rows. The Cleaning Report gets a Metric | Count table built from stats. The stats object is also logged as JSON. Raw Data is never written to.",
      why: "A separate output and a report make the cleaning reviewable and repeatable, and the original stays available for comparison.",
      input: "result.rows and result.stats", output: "Clean Data A1:E5, Cleaning Report A1:B7, log " + STATS,
      methods: ["Spreadsheet.insertSheet()", "Sheet.clearContents()", "Range.setValues()", "JSON.stringify()"], concepts: ["non-destructive processing", "audit reports"],
      risks: "clearContents() wipes the whole output sheet. Do not type notes into Clean Data; they are replaced on the next run.",
      modify: "Add a [\"Run at\", new Date()] row to the report to record when it was cleaned." },
  ],
  buildSteps: [
    { title: "Load the messy sample", action: "Open the Data tab and click Load Sample Data.", control: "Load Sample Data", data: "Raw Data with 5 rows including a blank row and inconsistent spacing and case.", expected: "Raw Data shows a header row and 5 data rows.", explain: "You will compare every step against this data.", checkpoint: { label: "Raw Data has a header and 5 rows", noCode: true, expect: [{ type: "rowCount", sheet: "Raw Data", rows: 6 }] } },
    { title: "Connect to Raw Data", action: "Get the Raw Data sheet and throw a clear error if it is missing. Click Check Step.", control: "Check Step", code: STAGE2, expected: "The log shows Connected to Raw Data; without the sheet the run stops with \"Raw Data sheet not found.\"", explain: "Fail early with a message the user can act on.", checkpoint: { label: "Connects and rejects a missing sheet", cases: [{ dataset: "sample", run: "cleanData", expect: [{ type: "log", includes: "Connected to Raw Data" }] }, { dataset: "noRaw", run: "cleanData", expect: [{ type: "throws", message: "Raw Data sheet not found." }] }] } },
    { title: "Read rows and drop blank ones", action: "Read the values, pass headers and records to cleanRows(), and in cleanRows skip rows where every cell is blank. Click Check Step.", control: "Check Step", code: STAGE3, expected: "The log shows 4 rows kept.", explain: "5 records minus 1 blank row.", checkpoint: { label: "Keeps 4 of 5 rows", cases: [{ dataset: "sample", run: "cleanData", expect: [{ type: "log", includes: "4 rows kept" }] }] } },
    { title: "Normalize the text", action: "Map each record: trim, collapse spaces, lower-case Email and title-case Name and City, counting changes. Click Check Step.", control: "Check Step", code: STAGE4, expected: "The first cleaned row is [\"Ada Lovelace\",\"ada@example.com\",\"London\",\"555-0101\"].", explain: "Rules are chosen by header name.", checkpoint: { label: "First row is normalized", cases: [{ dataset: "sample", run: "cleanData", expect: [{ type: "log", includes: '["Ada Lovelace","ada@example.com","London","555-0101"]' }] }] } },
    { title: "Flag missing values", action: "Add the Missing column with the empty required fields. Click Check Step.", control: "Check Step", code: STAGE5, expected: "The third cleaned row ends with \"Email\".", explain: "Linus Torvalds has no email address.", checkpoint: { label: "Linus Torvalds is flagged", cases: [{ dataset: "sample", run: "cleanData", expect: [{ type: "log", includes: '["Linus Torvalds","","Helsinki","555-0103","Email"]' }] }] } },
    { title: "Write the outputs and run twice", action: "Write Clean Data and the Cleaning Report with writeSheet_() and log the stats. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Clean Data and the Cleaning Report match the expected tables, and a second run gives the same result.", explain: "Each run rebuilds the outputs from the untouched source.", checkpoint: { label: "Outputs match and Raw Data is unchanged", cases: [{ dataset: "sample", runs: ["cleanData", "cleanData"], expect: [{ type: "sheetValues", sheet: "Clean Data", values: CLEAN }, { type: "sheetValues", sheet: "Cleaning Report", values: REPORT }, { type: "unchanged", sheet: "Raw Data" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = sheets["Raw Data"] || [];
  const headers = (rows[0] || []).map(h => String(h).trim());
  const steps = [{ label: "Read Raw Data", detail: rows.length + " rows; headers " + JSON.stringify(headers), state: "records = " + Math.max(rows.length - 1, 0) }];
  const st = { blank: 0, trimmed: 0, recased: 0, missing: 0 };
  const title = t => t.toLowerCase().replace(/\\b[a-z]/g, c => c.toUpperCase());
  rows.slice(1).forEach((r, n) => {
    if (r.every(v => String(v).trim() === "")) { st.blank++; steps.push({ label: "Row " + (n + 2) + ": blank", detail: "every cell is empty → skipped", state: JSON.stringify(st) }); return; }
    const clean = r.map((v, i) => { if (typeof v !== "string") return v; const t = v.trim().replace(/\\s+/g, " "); if (t !== v) st.trimmed++; let c = t; if (headers[i] === "Email") c = t.toLowerCase(); if (headers[i] === "Name" || headers[i] === "City") c = title(t); if (c !== t) st.recased++; return c; });
    const miss = headers.filter((h, i) => (h === "Name" || h === "Email") && clean[i] === "");
    if (miss.length) st.missing++;
    steps.push({ label: "Row " + (n + 2) + ": " + JSON.stringify(r), detail: "→ " + JSON.stringify(clean) + (miss.length ? " · missing " + miss.join(", ") : ""), state: JSON.stringify(st) });
  });
  steps.push({ label: "Write outputs", detail: "Clean Data and Cleaning Report", state: JSON.stringify(st) });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Add a messy record", start: "sample", predict: { question: "Append \"  alan turing \", \" ALAN@EXAMPLE.COM\", \"manchester\", \"555-0104\". What is the cleaned name?", choices: ["alan turing", "Alan Turing", "ALAN TURING", "  alan turing "], answer: "Alan Turing" }, change: "Append a messy row to Raw Data.", ops: [{ op: "appendRow", sheet: "Raw Data", row: ["  alan turing ", " ALAN@EXAMPLE.COM", "manchester", "555-0104"] }], run: "cleanData", expected: "Clean Data row 6: Alan Turing, alan@example.com, Manchester.", expect: [{ type: "cell", sheet: "Clean Data", a1: "A6", value: "Alan Turing" }, { type: "cell", sheet: "Clean Data", a1: "B6", value: "alan@example.com" }, { type: "cell", sheet: "Clean Data", a1: "C6", value: "Manchester" }], explain: "The same rules apply to every new row, which is the point of automating the cleaning." },
    { id: "e2", title: "Fix the missing email", start: "sample", predict: { question: "Type linus@example.com into Linus Torvalds' Email cell. What does \"Rows with missing values\" become?", choices: ["0", "1", "2", "4"], answer: "0" }, change: "Set Raw Data!B5 to linus@example.com.", ops: [{ op: "setCell", sheet: "Raw Data", a1: "B5", value: "linus@example.com" }], run: "cleanData", expected: "Rows with missing values 0; Linus' Missing cell is empty.", expect: [{ type: "cell", sheet: "Cleaning Report", a1: "B6", value: 0 }, { type: "cell", sheet: "Clean Data", a1: "E4", value: "" }], explain: "The Missing column is recalculated from the data on each run; fixing the source fixes the report." },
    { id: "e3", title: "Make Phone a required field", start: "sample", predict: { question: "Add \"Phone\" to CLEAN_CONFIG.required. How many rows have missing values now?", choices: ["1", "2", "3", "0"], answer: "2" }, change: "Edit Code.gs: required: [\"Name\", \"Email\", \"Phone\"].", patches: [{ file: "Code.gs", find: 'required: ["Name", "Email"],', replace: 'required: ["Name", "Email", "Phone"],' }], run: "cleanData", expected: "2 rows with missing values; Margaret Hamilton's Missing cell says Phone.", expect: [{ type: "cell", sheet: "Cleaning Report", a1: "B6", value: 2 }, { type: "cell", sheet: "Clean Data", a1: "E5", value: "Phone" }], explain: "Rules live in the config, so a new requirement is a one-line change." },
    { id: "e4", title: "Stop title-casing cities", start: "sample", predict: { question: "Remove \"City\" from titleCase. How many cells are re-cased now (it was 6)?", choices: ["6", "5", "3", "0"], answer: "3" }, change: "Edit Code.gs: titleCase: [\"Name\"].", patches: [{ file: "Code.gs", find: 'titleCase: ["Name", "City"],', replace: 'titleCase: ["Name"],' }], run: "cleanData", expected: "Cells re-cased 3; London stays london.", expect: [{ type: "cell", sheet: "Cleaning Report", a1: "B5", value: 3 }, { type: "cell", sheet: "Clean Data", a1: "C2", value: "london" }], explain: "Ada's and Linus' names and Ada's email are still re-cased (3); the three cities are only trimmed." },
    { id: "e5", title: "Change the logic: digits-only phone numbers", start: "sample", predict: { question: "Add a rule that keeps only digits in Phone. What does 555-0101 become?", choices: ["555-0101", "5550101", "555 0101", "0101"], answer: "5550101" }, change: "Edit Code.gs: after the text line, add if (headers[i] === \"Phone\") return text.replace(/\\D/g, \"\");", patches: [{ file: "Code.gs", find: '      if (text !== value) stats.trimmed++;\n', replace: '      if (text !== value) stats.trimmed++;\n      if (headers[i] === "Phone") return text.replace(/\\D/g, "");\n' }], run: "cleanData", expected: "Clean Data D2 is 5550101.", expect: [{ type: "display", sheet: "Clean Data", a1: "D2", value: "5550101" }], explain: "\\D matches any character that is not a digit; with the g flag every one is removed." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the cleaner", objective: "Identify the important values and functions for the sample data.", instructions: "Use the Code tab and Step Through Example, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count Raw Data rows including the header.", "Look for the function with no SpreadsheetApp calls.", "Linus Torvalds has an empty cell in a required column."], verify: { answers: [{ q: "How many rows does getValues() return for Raw Data (including the header)?", accept: ["6", "six"] }, { q: "Which function makes no spreadsheet calls and can be unit tested?", accept: ["cleanRows", "cleanRows()"] }, { q: "What does the Missing column say for Linus Torvalds?", accept: ["Email", "email"] }] }, solution: { text: "getValues() returns 6 rows. cleanRows() is the pure function. Linus Torvalds is missing Email." }, explanation: "Knowing which function is pure tells you where to add tests." },
    { id: "x2", kind: "modify", title: "Rename the output sheet", objective: "Change a requirement through configuration.", instructions: "Make the cleaner write to a sheet called Cleaned Contacts instead of Clean Data. Change only CLEAN_CONFIG. Run, then click Verify.", starter: { dataset: "sample", code: "solution" }, expected: "A Cleaned Contacts sheet with the 5-row clean table; no Clean Data sheet.", hints: ["The sheet names are in CLEAN_CONFIG.", "outputSheet is the one to change.", "outputSheet: \"Cleaned Contacts\""], verify: { cases: [{ dataset: "sample", run: "cleanData", expect: [{ type: "sheetValues", sheet: "Cleaned Contacts", values: CLEAN }, { type: "sheetExists", sheet: "Clean Data", not: true }] }] }, solution: { patches: [{ file: "Code.gs", find: 'outputSheet: "Clean Data",', replace: 'outputSheet: "Cleaned Contacts",' }] }, explanation: "Because the name is only in the config, one edit changes every place that uses it." },
    { id: "x3", kind: "build", title: "Add a Source Row column", objective: "Implement traceability: show which Raw Data row each clean row came from.", instructions: "Add a Source Row column after Missing that holds the original sheet row number (header is row 1, so the first record is row 2). Loop with for (const [index, record] of records.entries()) and append index + 2.", starter: { dataset: "sample", code: "solution" }, expected: "Clean Data F1 is Source Row; Linus Torvalds (F4) is 5 and Margaret Hamilton (F5) is 6.", hints: ["records.entries() gives [index, record] pairs.", "The blank row is skipped but still uses up a row number, which is why Linus is 5.", "Add \"Source Row\" to the header row too: headers.concat(\"Missing\", \"Source Row\")."], verify: { cases: [{ dataset: "sample", run: "cleanData", expect: [{ type: "cell", sheet: "Clean Data", a1: "F1", value: "Source Row" }, { type: "cell", sheet: "Clean Data", a1: "F2", value: 2 }, { type: "cell", sheet: "Clean Data", a1: "F4", value: 5 }, { type: "cell", sheet: "Clean Data", a1: "F5", value: 6 }] }, { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 5, label: "Existing tests still pass" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "  for (const record of records) {", replace: "  for (const [index, record] of records.entries()) {" },
      { file: "Code.gs", find: '    rows.push(clean.concat(missing.join(", ")));', replace: '    rows.push(clean.concat(missing.join(", "), index + 2));' },
      { file: "Code.gs", find: '[headers.concat("Missing")]', replace: '[headers.concat("Missing", "Source Row")]' },
    ] }, explanation: "Traceability lets a reviewer jump from a clean row back to the original. Appending the column at the end keeps every existing index (and test) valid." },
    { id: "x4", kind: "test", title: "Test hyphenated and apostrophe names", objective: "Write a test that would catch a weaker title-case function.", instructions: "Add a test to runAllTests: cleanRows([\"Name\"], [[\"mary-jane o'neil\"]], CLEAN_CONFIG).rows[0][0] must be \"Mary-Jane O'Neil\". Verify runs your tests on the real code and on a broken toTitleCase that only capitalizes the first letter of each space-separated word.", starter: { dataset: "sample", code: "solution" }, expected: "6 passed, 0 failed on the real code; at least one failure on the broken version.", hints: ["Copy an existing test_(...) block.", "assertEqual_(r.rows[0][0], \"Mary-Jane O'Neil\");", "The broken version gives \"Mary-jane O'neil\"."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 6 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  return text.toLowerCase().replace(/\\b[a-z]/g, letter => letter.toUpperCase());", replace: '  return text.toLowerCase().split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");' }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the broken version" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: '    test_("leaves numbers unchanged"', replace: "    test_(\"title-cases hyphenated and apostrophe names\", () => {\n      const r = cleanRows([\"Name\"], [[\"mary-jane o'neil\"]], CLEAN_CONFIG);\n      assertEqual_(r.rows[0][0], \"Mary-Jane O'Neil\");\n    }),\n    test_(\"leaves numbers unchanged\"" }] }, explanation: "\\b matches at every word boundary, including after - and ', so each part is capitalized. A test with realistic names protects that behavior." },
    { id: "x5", kind: "extend", title: "Count contacts by city", objective: "Reuse the pure cleaner in a new feature.", instructions: "Add countByCity() to Code.gs: clean the Raw Data rows with cleanRows(), count contacts per cleaned City (use \"(no city)\" for blanks) in first-seen order and write City | Contacts to a sheet named City Counts.", starter: { dataset: "larger", code: "solution" }, expected: "With the larger dataset: London 3, New York 3, Helsinki 1, Boston 2, (no city) 1.", hints: ["Copy the first lines of cleanData() to read headers and records.", "headers.indexOf(\"City\") gives the column index.", "A Map keeps first-seen order: writeSheet_(ss, \"City Counts\", [[\"City\", \"Contacts\"], ...counts])."], verify: { cases: [{ dataset: "larger", run: "countByCity", expect: [{ type: "sheetValues", sheet: "City Counts", values: [["City", "Contacts"], ["London", 3], ["New York", 3], ["Helsinki", 1], ["Boston", 2], ["(no city)", 1]] }] }, { dataset: "sample", run: "cleanData", expect: [{ type: "sheetValues", sheet: "Clean Data", values: CLEAN, label: "cleanData still works" }] }] }, solution: { patches: [{ file: "Code.gs", find: "function toTitleCase(text) {", replace: COUNTS_FN }] }, explanation: "Without cleaning, \"LONDON \", \"london\" and \"London\" would be three cities. Cleaning first is what makes grouping correct." },
  ],
  investigations: [
    { id: "d1", title: "Emails that will not lower-case", scenario: "Someone renamed the Email header to E-mail. The cleaner runs, but emails keep their capitals and nobody is flagged as missing an email.", start: "sample", ops: [{ op: "setCell", sheet: "Raw Data", a1: "B1", value: "E-mail" }], expected: "ada@example.com in lower case and Linus Torvalds flagged as missing Email.", actual: "Ran without an error, but Clean Data B2 is ADA@Example.com and Linus Torvalds' Missing cell is empty.", symptoms: ["No error.", "Trimming still works.", "Lower-casing and missing-value flags stopped working for one column only."], objective: "Find why the Email rules no longer apply.", hints: ["Rules are matched by header text.", "Compare Raw Data!B1 with CLEAN_CONFIG.lowerCase.", "Rename the header back to Email (or add \"E-mail\" to the config)."], cause: { question: "Why do the Email rules not apply?", options: ["toLowerCase() fails on email addresses", "The header no longer matches \"Email\" in CLEAN_CONFIG, so no rule matches that column", "The Missing column is too narrow", "Trim removes the @"], answer: 1 }, verify: { note: "Fix the header in the Data tab (or the config), then Verify Fix.", cases: [{ useCurrentState: true, run: "cleanData", expect: [{ type: "cell", sheet: "Clean Data", a1: "B2", value: "ada@example.com" }, { type: "cell", sheet: "Clean Data", a1: "E4", value: "Email" }] }] }, fix: { ops: [{ op: "setCell", sheet: "Raw Data", a1: "B1", value: "Email" }] }, explanation: "Header-based rules are flexible about column order but strict about names. \"E-mail\" is not \"Email\", so the column was treated as an ordinary text column.", prevention: "Log or report headers that match no rule, protect the header row, or list accepted aliases in the config." },
    { id: "d2", title: "Double spaces that survive", scenario: "After a \"small tidy-up\" of the regular expression, Grace Hopper still has two spaces in her name and the report shows one fewer trimmed cell.", start: "sample", patches: [{ file: "Code.gs", find: "value.trim().replace(/\\s+/g, \" \")", replace: "value.trim().replace(/\\s/g, \" \")" }], expected: "Grace Hopper (one space) and Cells trimmed 4.", actual: "Ran without an error, but Clean Data A3 is \"Grace  Hopper\" and Cells trimmed is 3.", symptoms: ["No error.", "Leading and trailing spaces are still removed.", "Only internal double spaces remain."], objective: "Find the one-character change that broke space collapsing.", hints: ["Compare the regular expression with the walkthrough card.", "\\s matches one whitespace character; \\s+ matches a run of them.", "Replacing each space with a space changes nothing."], cause: { question: "What is the cause?", options: ["trim() no longer runs", "/\\s/g replaces each single space with a space, so a run of two stays two; it needs \\s+", "Title case adds a space", "The g flag is missing"], answer: 1 }, verify: { note: "Fix the regular expression in Code.gs, then Verify Fix.", cases: [{ run: "cleanData", dataset: "sample", expect: [{ type: "cell", sheet: "Clean Data", a1: "A3", value: "Grace Hopper" }, { type: "cell", sheet: "Cleaning Report", a1: "B4", value: 4 }] }] }, fix: { solution: true }, explanation: "+ means one or more. Without it, each whitespace character is replaced individually with a single space, which leaves runs of spaces unchanged.", prevention: "Keep a unit test with a double space (Tests.gs has one) and run the tests after every regex edit." },
    { id: "d3", title: "The write that fails at the end", scenario: "A tidy-up removed what looked like a redundant concat on the header row. Now every run fails after all the cleaning is done.", start: "sample", patches: [{ file: "Code.gs", find: '[headers.concat("Missing")]', replace: "[headers]" }], expected: "Clean Data with 5 columns including Missing.", actual: "Exception: The number of columns in the data does not match the number of columns in the range. The data has 5 but the range has 4.", symptoms: ["The error appears at setValues() in writeSheet_.", "cleanRows() worked: the stats are correct.", "The header row has 4 values, data rows have 5."], objective: "Find why the output is not rectangular.", hints: ["writeSheet_ sizes the range from values[0].length.", "Count the values in the header row and in a data row.", "Every data row has a Missing value appended."], cause: { question: "What is the cause?", options: ["The Clean Data sheet is protected", "The header row has 4 columns but each data row has 5 (with Missing), so the array is not rectangular", "getValues() returned too many rows", "clearContents() removed the range"], answer: 1 }, verify: { note: "Fix the header row in Code.gs, then Verify Fix.", cases: [{ run: "cleanData", dataset: "sample", expect: [{ type: "ok" }, { type: "sheetValues", sheet: "Clean Data", values: CLEAN }] }] }, fix: { patches: [{ file: "Code.gs", find: "CLEAN_CONFIG.outputSheet, [headers].concat", replace: 'CLEAN_CONFIG.outputSheet, [headers.concat("Missing")].concat' }] }, explanation: "The range width comes from the first row. With 4 headers the range is 4 columns wide, and the first 5-value data row is rejected.", prevention: "Build the header and the rows from the same column list, and test that every row has the same length (see Project 01's rectangular test)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the cleaner write to Clean Data instead of fixing Raw Data in place?", options: ["So the original data is preserved and the cleaning can be reviewed and repeated", "Because Apps Script cannot write to the sheet it reads from", "Because setValues() only works on new sheets", "To save quota"], answer: 0, explain: "Non-destructive processing means a wrong rule never destroys data: fix the rule and run again.", misconception: "Apps Script can write to any sheet; keeping the source untouched is a design choice.", codeRef: "h6", concept: "Non-destructive processing" },
    { id: "q2", category: "concept", type: "mc", q: "What is the advantage of CLEAN_CONFIG listing rules by header name?", options: ["Rules keep working if columns are reordered", "It makes the script run faster", "Headers become required", "It prevents blank rows"], answer: 0, explain: "headers[i] is matched against the rule lists, so the rule follows the column wherever it is.", misconception: "The trade-off: a renamed header silently stops matching (see investigation 1).", codeRef: "h1", concept: "Configuration objects" },
    { id: "q3", category: "method", type: "mc", q: "What does \"  Grace  Hopper \".trim() return?", options: ["\"Grace  Hopper\"", "\"Grace Hopper\"", "\"GraceHopper\"", "\"  Grace  Hopper\""], answer: 0, explain: "trim() removes whitespace at both ends only; the double space in the middle remains until replace(/\\s+/g, \" \") runs.", misconception: "trim() does not touch internal spaces.", codeRef: "h4", concept: "trim()" },
    { id: "q4", category: "method", type: "mc", q: "When does record.every(v => String(v).trim() === \"\") return true?", options: ["When every cell in the row is empty or only whitespace", "When at least one cell is empty", "When the first cell is empty", "Never for numbers"], answer: 0, explain: "every() is true only if the test passes for all items.", misconception: "some() would be true if any one cell were empty, which would delete partly filled rows.", codeRef: "h3", concept: "Array.every()" },
    { id: "q5", category: "prediction", type: "predict", q: "With the sample data, how many rows does Clean Data have including its header?", answer: "5", accept: ["5", "five"], explain: "5 records minus 1 blank row = 4 clean rows, plus the header row.", misconception: "Rows with missing values are flagged, not removed.", codeRef: "h3", concept: "Blank rows" },
    { id: "q6", category: "prediction", type: "predict", q: "What does the cleaner produce for the City value \" new york\"?", answer: "New York", accept: ["New York", "new york → New York"], explain: "trim() removes the leading space and toTitleCase capitalizes each word.", misconception: "Lower-casing applies only to Email.", codeRef: "h4", concept: "Normalization" },
    { id: "q7", category: "debugging", type: "error", q: "A data row gets an extra value but the header row does not. What happens at setValues()?", options: ["An error that the number of columns does not match the range", "The extra value is dropped silently", "A new column is added automatically", "The header is padded with blanks"], answer: 0, explain: "setValues() requires every row to match the range width, which comes from the header row here.", misconception: "Sheets never pads or trims arrays for you.", codeRef: "h6", concept: "Rectangular arrays" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is cleanRows() kept free of SpreadsheetApp calls?", options: ["So it can be unit tested with plain arrays and reused by other functions", "Because SpreadsheetApp is slow inside map()", "Because pure functions run on the server", "It is required by the V8 runtime"], answer: 0, explain: "Tests.gs calls cleanRows() directly, and countByCity() in exercise 5 reuses it.", misconception: "It still runs in Apps Script; it just does not depend on a spreadsheet.", codeRef: "h5", concept: "Pure functions" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the config so Phone is also required: required: [\"Name\", \"Email\", ____],", answer: "\"Phone\"", accept: ["\"Phone\"", "Phone", "'Phone'"], explain: "Adding the header to the required list is all it takes; the Missing column picks it up.", misconception: "No change to cleanRows() is needed.", codeRef: "h1", concept: "Configuration" },
    { id: "q10", category: "transfer", type: "short", q: "Why should a cleaning script report what it changed rather than just produce clean output?", answer: "A report makes the cleaning auditable: you can see how many rows were removed or flagged, spot a rule that changed far too much, and explain the result to others.", rubric: ["Mentions checking or auditing the changes", "Mentions catching a wrong rule or unexpected volume", "Mentions trust or explaining to others"], explain: "Counts are a cheap sanity check: if Cells re-cased jumps from 6 to 600, a rule is probably wrong.", misconception: "Clean-looking output is not proof that the cleaning was correct.", codeRef: "h6", concept: "Audit reports" },
  ],
  prompts: prompts({
    app: "Data cleaner", focus: "the map() that normalizes each cell and the Missing column",
    planVars: { COLUMNS: "Name, Email, City, Phone", RULES: "trim, lower-case Email, title-case Name and City, flag missing Name or Email" },
    planTask: "I want a Google Apps Script that cleans a sheet with the columns {{COLUMNS}} using these rules: {{RULES}}. It must never change the original sheet and must write a report of what it changed.",
    modifyVars: { RULES: "Remove duplicate rows by Email (keep the first); format Phone as digits only; report how many duplicates were removed" },
    modifyTask: "Add these cleaning rules: {{RULES}}.",
    modifyTitle: "Add new cleaning rules", modifyWhen: "When your data needs extra rules such as duplicate removal.",
    symptom: "Some emails still have capital letters after cleaning",
    constraints: "Never modify the Raw Data sheet; keep the Cleaning Report counts identical for the sample data",
  }),
  tests: [
    { id: "t1", name: "Sample data produces the expected Clean Data", kind: "local", dataset: "sample", run: "cleanData", expect: [{ type: "sheetValues", sheet: "Clean Data", values: CLEAN }], explain: "Normal input: trimming, casing, blank row removal and the Missing flag." },
    { id: "t2", name: "Cleaning Report counts every change", kind: "local", dataset: "sample", run: "cleanData", expect: [{ type: "sheetValues", sheet: "Cleaning Report", values: REPORT }], explain: "The report must match what the cleaner actually did." },
    { id: "t3", name: "Execution log contains the stats", kind: "local", dataset: "sample", run: "cleanData", expect: [{ type: "log", equals: STATS }], explain: "A quick check without opening the sheets." },
    { id: "t4", name: "Unexpected values: numbers, spaces-only cells and padded headers", kind: "local", dataset: "invalid", run: "cleanData", expect: [{ type: "sheetValues", sheet: "Clean Data", values: [["Name", "Email", "City", "Phone", "Missing"], [12345, "x@y.com", "Paris", "", ""], ["Bob", "", "Rome", "", "Email"], ["Cy Young", "cy@example.com", "", 5550199, ""]] }, { type: "log", equals: '{"rowsRead":4,"blankRows":1,"trimmed":2,"recased":4,"missingRows":1}' }], explain: "Numbers pass through, a spaces-only email becomes empty and is flagged, a padded header still matches." },
    { id: "t5", name: "Missing Raw Data sheet stops with a clear error", kind: "local", dataset: "noRaw", run: "cleanData", expect: [{ type: "throws", message: "Raw Data sheet not found." }, { type: "sheetExists", sheet: "Clean Data", not: true }], explain: "Missing input must fail early and create nothing." },
    { id: "t6", name: "Headers only gives an empty clean table", kind: "local", dataset: "headersOnly", run: "cleanData", expect: [{ type: "sheetValues", sheet: "Clean Data", values: [["Name", "Email", "City", "Phone", "Missing"]] }, { type: "cell", sheet: "Cleaning Report", a1: "B2", value: 0 }], explain: "Boundary condition: no records." },
    { id: "t7", name: "Raw Data is never modified (larger dataset)", kind: "local", dataset: "larger", run: "cleanData", expect: [{ type: "unchanged", sheet: "Raw Data" }, { type: "cell", sheet: "Cleaning Report", a1: "B3", value: 2 }, { type: "cell", sheet: "Cleaning Report", a1: "B7", value: 10 }], explain: "12 rows, 2 blank, 10 written; the source is preserved." },
    { id: "t8", name: "Running twice gives the same output", kind: "local", dataset: "sample", runs: ["cleanData", "cleanData"], expect: [{ type: "rowCount", sheet: "Clean Data", rows: 5 }, { type: "sheetValues", sheet: "Cleaning Report", values: REPORT }], explain: "Repeated execution is safe." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 5 }], explain: "Unit tests for cleanRows()." },
    { id: "t10", name: "Setup does not overwrite an existing Raw Data sheet", kind: "local", dataset: "sample", run: "setupRawData", expect: [{ type: "return", value: "skipped" }, { type: "unchanged", sheet: "Raw Data" }], explain: "Setup functions must detect existing resources." },
    { id: "t11", name: "Setup then clean produces the expected result", kind: "local", dataset: "noRaw", runs: ["setupRawData", "cleanData"], expect: [{ type: "sheetValues", sheet: "Clean Data", values: CLEAN }], explain: "The setup data is the same messy sample." },
    { id: "t12", name: "Real Apps Script: authorization and outputs", kind: "manual", manual: "In a real Google Sheet, paste the sample CSV into Raw Data (or run setupRawData), run cleanData, accept the authorization prompt and confirm Clean Data and the Cleaning Report match the expected tables. Check that pasted cells such as 555-0101 were not converted to dates or numbers by Sheets.", explain: "Platform behavior, including how Sheets parses pasted text, cannot be verified by the simulator." },
  ],
  extension: {
    title: "Configurable cleaning rules sheet",
    brief: "Move the rules out of code into a Rules sheet so a non-developer can change them.",
    requirements: ["Read a Rules sheet with columns Column | Required | Case (lower, title or none).", "Build the config object from that sheet at the start of cleanData().", "Report rules that name a column not present in Raw Data.", "Keep CLEAN_CONFIG as the fallback when the Rules sheet is missing."],
    acceptance: ["Changing Case for City to none in the Rules sheet stops title-casing cities without a code change.", "A rule for a missing column appears in the Cleaning Report as a warning.", "All existing tests still pass."],
    hints: ["Read the Rules sheet with getValues() and loop over its rows.", "Collect names into arrays: required.push(column) when Required is TRUE.", "Checkboxes come back from getValues() as true/false booleans."],
  },
  reflection: ["Which of your own spreadsheets would benefit most from a repeatable cleaning step?", "Which rule here could damage real data (think about names), and how would you limit it?", "Why is flagging a missing value better than deleting the row?", "What would you add to the Cleaning Report to make a reviewer trust it?", "How would you explain to a colleague why the original sheet is never changed?"],
  reliability: {
    runTwice: "Each run rebuilds Clean Data and the Cleaning Report from the untouched Raw Data, so repeated runs give the same result (test t8).",
    missingData: "A missing Raw Data sheet stops with \"Raw Data sheet not found.\" and creates nothing. Headers only gives an empty clean table and zero counts. Missing values are flagged, never invented.",
    serviceFails: "An exception stops the run. Raw Data is never written, so nothing is lost; rerun after fixing the cause.",
    permissions: "Spreadsheet access for the bound file only (@OnlyCurrentDoc).",
    resources: "Creates or rewrites Clean Data and Cleaning Report. Never changes Raw Data.",
    recovery: "Delete the two output sheets and run again; they are rebuilt from Raw Data.",
  },
  install: boundInstall({
    files: ["Code.gs", "Tests.gs (optional)", "Setup.gs (optional)"],
    data: "Create a sheet named Raw Data and paste the sample CSV into A1, or run setupRawData from Setup.gs (it formats the cells as plain text so phone numbers stay as typed).",
    run: "cleanData",
    verify: "Clean Data shows Ada Lovelace, ada@example.com, London… with no blank row and Linus Torvalds flagged in the Missing column. The Cleaning Report shows 5, 1, 4, 6, 1, 4. The execution log shows the stats JSON.",
    troubleshoot: [
      { problem: "Exception: Raw Data sheet not found.", fix: "Name the input tab exactly Raw Data (capital R and D, one space)." },
      { problem: "Phone numbers became dates or lost their dashes", fix: "Sheets parsed the pasted text. Format the column as Plain text (Format → Number → Plain text) before pasting, or use setupRawData." },
      { problem: "A rule does not seem to apply to a column", fix: "Check that the header in row 1 matches the name in CLEAN_CONFIG exactly." },
    ],
    reset: "Delete the Clean Data and Cleaning Report tabs; they are recreated on the next run. Raw Data is never changed by the script.",
  }),
  recording: {
    hook: "In this lesson we'll build a Google Apps Script data cleaner that takes a messy contact list, with stray spaces, random capital letters and empty rows, and produces a clean copy plus a report of exactly what it changed, without ever touching the original.",
    objectives: ["Keep cleaning rules in a configuration object", "Trim, collapse and re-case text with string methods and a regular expression", "Remove blank rows and flag missing values", "Write a clean copy and an audit report"],
    quick: [
      { title: "Introduce the problem", show: "The Overview tab and its preview.", click: "Overview tab", type: "", highlight: "", explain: "Messy data from forms and exports breaks lookups and duplicate checks.", expected: "The Clean Data preview and report counts.", action: { tab: "overview" } },
      { title: "Show the messy sample", show: "Raw Data in the virtual sheet.", click: "Data tab → Raw Data", type: "", highlight: "", explain: "Point out the leading spaces, the double space in Grace  Hopper, HELSINKI, the blank row and the missing email.", expected: "5 messy rows.", action: { tab: "data", sheet: "Raw Data" } },
      { title: "Show the rules", show: "Card 1: CLEAN_CONFIG.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "All rules in one object, keyed by header name.", expected: "The config highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Read the headers", show: "Card 2.", click: "Next card", type: "", highlight: "h2", explain: "rows[0] are headers, trimmed so rules match.", expected: "The read lines highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Remove blank rows", show: "Card 3.", click: "Next card", type: "", highlight: "h3", explain: "every() is true only when every cell is blank.", expected: "The every() check highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Normalize the text", show: "Card 4 and the trace.", click: "Next card, Step Through Example", type: "", highlight: "h4", explain: "trim, collapse spaces with \\s+, then re-case by column.", expected: "\"  ada lovelace \" → \"Ada Lovelace\".", action: { tab: "code", highlight: "h4", trace: true } },
      { title: "Flag missing values", show: "Card 5.", click: "Next card", type: "", highlight: "h5", explain: "Required fields that are empty are listed, the row is kept.", expected: "Linus Torvalds → Email.", action: { tab: "code", highlight: "h5" } },
      { title: "Run the cleaner", show: "Run tab.", click: "Run Application, then Clean Data and Cleaning Report", type: "", highlight: "h6", explain: "Two outputs, original untouched.", expected: "Clean Data 4 rows; report 5, 1, 4, 6, 1, 4.", action: { tab: "run", run: "cleanData", sheet: "Clean Data" } },
      { title: "Change a rule", show: "Experiment 3.", click: "Experiments tab → Make Phone a required field", type: "", highlight: "", explain: "A one-line config change adds a requirement.", expected: "2 rows with missing values.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Add new cleaning rules", type: "", highlight: "", explain: "Ask AI for duplicate removal, then verify it against the tests.", expected: "The prompt with your current code and data.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a repeatable, auditable data cleaner: the rules are in one place, every change is counted, missing values are flagged and the original data is never touched. Try adding your own rules, then use the same pattern on your real data.",
    optional: "Run the larger dataset and show that LONDON , london and London all become London, which Project 05's duplicate detection will rely on.",
    real: realSteps("Raw Data", "cleanData", "Inspect the Clean Data and Cleaning Report tabs."),
  },
  publication: {
    title: "Google Apps Script Tutorial — Clean Messy Spreadsheet Data Automatically (Trim, Case, Blanks)",
    alt: "Clean Messy Google Sheets Data with Apps Script",
    thumbnail: "Before/after: a messy contact list with stray spaces and CAPS on the left, a tidy Clean Data sheet and a report on the right, text \"Clean it in one click\".",
    chapters: ["Messy data problems", "The sample data", "Rules in a config object", "Read headers", "Remove blank rows", "Trim and re-case", "Flag missing values", "Write the outputs", "Change a rule", "Extend with AI"],
  },
  officialReferences: [
    { label: "Spreadsheet service: Range.getValues / setValues", url: "https://developers.google.com/apps-script/reference/spreadsheet/range" },
    { label: "Best practices: batch operations", url: "https://developers.google.com/apps-script/guides/support/best-practices" },
    { label: "MDN: String.prototype.trim()", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim" },
    { label: "MDN: Regular expressions", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions" },
  ],
  glossary: [
    ["Data cleaning", "Making data consistent and usable: removing stray whitespace, normalizing case and formats, and handling blank or missing values."],
    ["Normalization", "Converting values to one standard form, such as lower-case emails, so equal values compare as equal."],
    ["Whitespace", "Spaces, tabs and line breaks. trim() removes it from the ends; \\s matches it in a regular expression."],
    ["Regular expression", "A pattern for matching text, such as /\\s+/g for any run of whitespace."],
    ["Title case", "Capitalizing the first letter of each word: \"new york\" → \"New York\"."],
    ["Non-destructive processing", "Writing results to a new place and leaving the source data unchanged."],
    ["Required field", "A column that must have a value for a record to be complete."],
    ["Configuration object", "A constant object that holds settings and rules so code does not hard-code them."],
  ],
};
