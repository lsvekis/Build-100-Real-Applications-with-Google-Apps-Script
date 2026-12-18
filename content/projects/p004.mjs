// Project 04 — Spreadsheet Data Validation System. Authored lesson content.
// Source code lives in collections/01-sheets-foundations/project-004-spreadsheet-data-validation-system/.
import fs from "node:fs";
import { boundInstall, realSteps, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/01-sheets-foundations/project-004-spreadsheet-data-validation-system/solution/Code.gs", import.meta.url), "utf8");
const block = (from, to) => { const i = SRC.indexOf(from), j = SRC.indexOf(to, i); if (i < 0 || j < 0) throw new Error("p004 block missing: " + from); return SRC.slice(i, j); };
const drop = (s, part) => { if (!s.includes(part)) throw new Error("p004 drop missing"); return s.replace(part, ""); };
const DUP = block("    // Duplicate IDs", "  });\n\n  return issues;");
const CAT = block("    // Categories", "    // Duplicate IDs");
const NUM = block("    // Email format", "    // Categories");
const STAGE5 = drop(SRC, DUP);
const STAGE4 = drop(STAGE5, CAT);
const STAGE3 = drop(STAGE4, NUM);
const STAGE2 = STAGE3.replace(block("  const records = rows.slice(1);", "/**\n * Pure validation"), '  console.log("Columns OK: " + headers.join(", "));\n}\n\n');

const CUSTOMERS = [["ID", "Name", "Email", "Amount", "Category"], ["C001", "Ada Lovelace", "ada@example.com", 1200, "Retail"], ["C002", "Grace Hopper", "grace@example", 450, "wholesale"], ["C003", "", "linus@example.com", "n/a", "Online"], ["C001", "Margaret Hamilton", "margaret@example.com", -50, "Retail"], ["C005", "Alan Turing", "alan@example.com", 300, "Partner"]];
const REPORT = [["Row", "Field", "Value", "Problem"], [3, "Email", "grace@example", "Not a valid email address"], [3, "Category", "wholesale", "Inconsistent category: use Wholesale"], [4, "Name", "", "Required value is missing"], [4, "Amount", "n/a", "Not a number"], [5, "Amount", -50, "Below minimum 0"], [5, "ID", "C001", "Duplicate of row 2"], [6, "Category", "Partner", "Unknown category"]];
const LOG = '{"checked":5,"validRows":1,"issues":7}';
const LARGER = CUSTOMERS.concat([["C006", "Katherine Johnson", "katherine@example.com", 880, "Online"], ["C007", "Tim Berners-Lee", "tim@example .com", 95, "Retail"], ["C008", "Barbara Liskov", "barbara@example.com", "", ""], ["C009", "Ken Thompson", "ken@example.com", 410, " Online "], ["C006", "Dennis Ritchie", "dennis@example.com", 150, "ONLINE"], ["C011", "Frances Allen", "", 720, "Wholesale"], ["C012", "John Backus", "john@example.com", 60, "Retail"]]);
const SUMMARY_CODE = `  output.getRange(1, 1, report.length, 4).setValues(report);

  const byField = new Map();
  issues.forEach(i => byField.set(i.field, (byField.get(i.field) || 0) + 1));
  const summaryRows = [["Field", "Issues"], ...byField];
  const summary = ss.getSheetByName("Validation Summary") || ss.insertSheet("Validation Summary");
  summary.clearContents();
  summary.getRange(1, 1, summaryRows.length, 2).setValues(summaryRows);`;
const HIGHLIGHT_FN = `/**
 * Colors every problem cell in the Customers sheet light red and clears the color elsewhere.
 * Only backgrounds change; values are never modified.
 */
function highlightIssues() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(VALIDATION_RULES.sheet);
  if (!sheet) {
    throw new Error("Customers sheet not found.");
  }
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0].map(h => String(h).trim());
  const records = rows.slice(1);
  const colors = records.map(record => record.map(() => null));
  findIssues(headers, records, VALIDATION_RULES).forEach(issue => {
    colors[issue.row - 2][headers.indexOf(issue.field)] = "#f4cccc";
  });
  sheet.getRange(2, 1, colors.length, headers.length).setBackgrounds(colors);
}

/**
 * Pure validation`;

export default {
  number: 4,
  difficulty: "Beginner",
  learningMinutes: 50,
  quickVideoMinutes: 7,
  completeVideoMinutes: 15,
  description: "Check a customer list against clear rules (required fields, email format, valid numbers, allowed categories and unique IDs) and write one row per problem to a Validation Report that says exactly where each problem is.",
  problem: "Data entered by many people drifts: missing names, emails without a domain, \"n/a\" in a number column, \"wholesale\" next to \"Wholesale\", the same customer ID twice. These errors surface later as broken reports and failed imports, and finding them by eye in hundreds of rows is unreliable.",
  audience: "Data owners, administrators, finance and CRM teams, and anyone who must hand a clean list to another system.",
  value: "A rule-based check that runs in seconds, points to the exact row, field and value, and can be rerun after every fix until the report is empty.",
  preview: "After validateData runs, the Validation Report lists 7 problems: an invalid email and an inconsistent category on row 3, a missing name and a non-numeric amount on row 4, a negative amount and a duplicate ID on row 5, and an unknown category on row 6. The log shows {\"checked\":5,\"validRows\":1,\"issues\":7}.",
  prerequisites: ["Projects 01–02 (reading rows, headers and Maps) are helpful."],
  services: ["SpreadsheetApp"],
  learningObjectives: [
    "Express validation rules as a configuration object.",
    "Stop early with a clear message when a required column is missing.",
    "Detect missing values, invalid emails with a regular expression and non-numeric or out-of-range numbers.",
    "Distinguish an inconsistent value (wrong case) from an unknown one.",
    "Find duplicate IDs with a Map that remembers the first row each ID appeared on.",
    "Report problems as row, field, value and message instead of changing the data.",
    "Unit test the pure validation function with small, targeted cases.",
  ],
  concepts: {
    js: [
      { name: "Regular expression test()", text: "EMAIL_PATTERN.test(email) returns true or false. ^ and $ anchor the pattern to the whole string." },
      { name: "Map for first occurrences", text: "seen.set(id, row) remembers where an ID first appeared; seen.has(id) detects a repeat." },
      { name: "Set for counting distinct values", text: "new Set(issues.map(i => i.row)).size counts rows with at least one problem." },
      { name: "Closures", text: "const add = (field, problem) => issues.push({ row, field, … }) captures the current row so each check is one short line." },
      { name: "Array.find()", text: "Finds the allowed category that matches ignoring case, to suggest the right spelling." },
      { name: "typeof", text: "typeof value !== \"number\" catches text like \"n/a\" in a number column." },
    ],
    services: [{ name: "SpreadsheetApp", text: "Reads Customers and writes the Validation Report." }],
    classes: [{ name: "Sheet", text: "Customers is read-only for this script; Validation Report is owned by it." }],
    methods: [
      { name: "RegExp.prototype.test(text)", returns: "boolean", params: "text", text: "Checks whether the pattern matches.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test" },
      { name: "Map.prototype.has / get / set", returns: "boolean / value / Map", params: "key (and value)", text: "Remember and look up values by key.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map" },
      { name: "Array.prototype.includes(value)", returns: "boolean", params: "value", text: "Exact, case-sensitive membership test used for headers and categories.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes" },
      { name: "Range.getValues()", returns: "Object[][]", params: "none", text: "Reads the whole customer table in one call.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
      { name: "Range.setValues(values)", returns: "Range", params: "2D array", text: "Writes the report in one call.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
      { name: "Range.setBackgrounds(colors)", returns: "Range", params: "2D array of CSS colors or null", text: "Used in exercise 5 to highlight problem cells; null resets a cell.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setBackgrounds(Object)" },
    ],
    mistakes: [
      "An email regex without ^ and $: it then matches any text that merely contains something email-like.",
      "Using includes() for categories and forgetting it is case-sensitive, or making it case-insensitive and losing the inconsistency warning.",
      "Treating 0 as missing with if (!value): zero is a valid amount.",
      "Reporting a duplicate on both rows instead of pointing the second to the first.",
      "\"Fixing\" data automatically inside a validator, which hides the problem from the people who own the data.",
    ],
    limitations: [
      "The email pattern checks shape only (something@something.something). It cannot know whether the mailbox exists.",
      "Numbers stored as text (\"450\" with an apostrophe) are reported as Not a number; that is deliberate, because they break sums.",
      "Duplicate detection is exact after trimming: \"c001\" and \"C001\" are different IDs.",
    ],
  },
  requirements: [
    "Read Customers: ID, Name, Email, Amount, Category with headers in row 1.",
    "Stop with \"Missing columns: …\" if a required column header is absent, and \"Customers sheet not found.\" if the tab is missing.",
    "Report missing ID, Name or Email; emails that do not match the pattern; Amount that is not a number or is below 0.",
    "Report categories that differ only in case as inconsistent (with the correct spelling) and others as unknown.",
    "Report each repeated ID as a duplicate of the row where it first appeared.",
    "Write Row | Field | Value | Problem to Validation Report and log { checked, validRows, issues }; never change Customers.",
  ],
  entry: "validateData",
  functions: [
    { name: "validateData", label: "Validate the Customers sheet", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupCustomersSheet", label: "Create the Customers sheet if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "VALIDATION_RULES, EMAIL_PATTERN, validateData() and the pure findIssues()" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for findIssues() and the email pattern" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates Customers with deliberate problems" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Customers",
  outputSheet: "Validation Report",
  datasets: {
    sample: { label: "Sample customers (5 rows, 7 problems)", sheets: { Customers: CUSTOMERS } },
    larger: { label: "Larger dataset (12 rows)", sheets: { Customers: LARGER } },
    clean: { label: "All valid records", sheets: { Customers: [CUSTOMERS[0], ["C001", "Ada Lovelace", "ada@example.com", 1200, "Retail"], ["C002", "Grace Hopper", "grace@example.com", 450, "Wholesale"], ["C003", "Linus Torvalds", "linus@example.com", 0, "Online"]] } },
    invalid: { label: "Missing Email column", sheets: { Customers: [["ID", "Name", "E-mail", "Amount", "Category"], ["C001", "Ada Lovelace", "ada@example.com", 1200, "Retail"]] } },
    noSheet: { label: "Missing Customers sheet", hidden: true, sheets: { Clients: [["ID"], ["C001"]] } },
  },
  expectedOutputs: [
    { label: "Validation Report", dataset: "sample", run: "validateData", table: REPORT, expect: [{ type: "sheetValues", sheet: "Validation Report", values: REPORT }] },
    { label: "Execution log", dataset: "sample", run: "validateData", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Customers (input, never changed)", "Validation Report (generated)"],
    values: [
      { key: "VALIDATION_RULES.required", value: "ID, Name, Email", note: "Missing values are reported" },
      { key: "VALIDATION_RULES.numberFields", value: "Amount ≥ 0", note: "Text and values below min are reported" },
      { key: "VALIDATION_RULES.categories", value: "Retail, Wholesale, Online", note: "Exact spelling expected" },
      { key: "VALIDATION_RULES.uniqueField", value: "ID", note: "Repeats are reported as duplicates" },
    ],
    scriptProperties: [], folderIds: [], templateIds: [],
    api: "None. This project uses only the Spreadsheet service.",
  },
  architecture: {
    stages: [
      { id: "rules", label: "Rules", kind: "data", highlight: "h1", input: "VALIDATION_RULES, EMAIL_PATTERN", output: "Checks to apply", methods: ["const object", "RegExp"], text: "Every rule is data at the top of the file.", errors: "Wrong header name in a rule → the rule never runs" },
      { id: "read", label: "Read and check columns", kind: "script", highlight: "h2", input: "Customers sheet", output: "headers + 5 records", methods: ["getSheetByName()", "getValues()", "filter()"], text: "Missing required columns stop the run before any row is checked.", errors: "Error: Missing columns: Email" },
      { id: "fields", label: "Field checks", kind: "validate", highlight: "h3", input: "Each record", output: "Issues for required, email, number", methods: ["trim()", "RegExp.test()", "typeof"], text: "Each check adds { row, field, value, problem }.", errors: "0 is valid; \"\" is skipped for numbers" },
      { id: "category", label: "Category check", kind: "validate", highlight: "h4", input: "Category value", output: "Inconsistent or Unknown", methods: ["includes()", "find()"], text: "Case-only differences get a spelling suggestion.", errors: "Extra spaces are trimmed first" },
      { id: "dupes", label: "Duplicate IDs", kind: "process", highlight: "h5", input: "ID column", output: "Duplicate of row 2", methods: ["Map.has()", "Map.set()"], text: "The first row an ID appears on is remembered.", errors: "Different case = different ID" },
      { id: "report", label: "Validation Report", kind: "output", highlight: "h6", input: "issues", output: "Report 8×4 and the log", methods: ["setValues()", "Set"], text: "One row per problem; the source is untouched.", errors: "Empty report = all valid" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Rules as data", file: "Code.gs", start: "const VALIDATION_RULES = {", end: "const EMAIL_PATTERN",
      explain: "VALIDATION_RULES lists which columns are required, which column holds the email, which numeric columns have a minimum, the allowed categories and which column must be unique. EMAIL_PATTERN is a regular expression: ^ start, [^\\s@]+ one or more characters that are not spaces or @, then @, more characters, a dot and more characters, $ end. So ada@example.com passes and grace@example fails (no dot after the @).",
      why: "Rules change more often than code. Keeping them together makes the validator easy to review and adapt.",
      input: "None (runs at load)", output: "Rules available to findIssues()",
      methods: ["const", "RegExp literal"], concepts: ["configuration", "regular expressions", "anchors"],
      risks: "A rule that names a header not in the sheet silently checks nothing; validateData guards the required columns only.",
      modify: "Allow a new category: categories: [\"Retail\", \"Wholesale\", \"Online\", \"Partner\"]." },
    { id: "h2", title: "Read and check the columns first", file: "Code.gs", start: "const rows = sheet.getDataRange().getValues();", end: "throw new Error(\"Missing columns: \"",
      explain: "After reading the table, headers is the trimmed first row. filter() keeps each required column name that headers does not include. If any are missing (for example the Email column was renamed E-mail), the script throws \"Missing columns: Email\" before checking a single row.",
      why: "Without the column, every email check would read undefined and produce misleading results. A structural problem deserves a clear stop, not 500 bogus issues.",
      input: "Customers!A1:E6", output: "headers [\"ID\",\"Name\",\"Email\",\"Amount\",\"Category\"] or an Error",
      methods: ["Range.getValues()", "Array.prototype.filter()", "Array.prototype.includes()"], concepts: ["structural validation", "fail fast"],
      risks: "includes() is exact: \"email\" (lower case) would count as missing.",
      modify: "Also require Amount and Category columns by checking their names the same way." },
    { id: "h3", title: "Required values, email format and numbers", file: "Code.gs", start: "// Required values", end: "else if (value < rules.numberFields[field].min)",
      explain: "add() records an issue for the current row. Required fields are missing when their trimmed text is empty (row 4 has no Name). A non-empty email must pass EMAIL_PATTERN (row 3's grace@example fails). For each numeric field, blanks are skipped, text such as \"n/a\" is Not a number, and numbers under the minimum are reported (row 5's −50).",
      why: "Each check is one rule, one message, one place, which makes reports clear and rules easy to add.",
      input: "[\"C003\", \"\", \"linus@example.com\", \"n/a\", \"Online\"]", output: "Issues: Name Required value is missing; Amount Not a number",
      methods: ["String.prototype.trim()", "RegExp.prototype.test()", "typeof", "Object.keys()"], concepts: ["closures", "guard clauses", "type checks"],
      risks: "if (!value) would wrongly treat 0 as missing; the code compares with \"\" instead.",
      modify: "Add a maximum: numberFields: { Amount: { min: 0, max: 10000 } } and an else-if for value > max." },
    { id: "h4", title: "Inconsistent versus unknown categories", file: "Code.gs", start: "const category = String(record[col(rules.categoryField)]).trim();", end: "add(rules.categoryField, match ?",
      explain: "A category is fine if the allowed list includes it exactly. Otherwise find() looks for an allowed category that matches ignoring case. \"wholesale\" matches Wholesale, so the issue says Inconsistent category: use Wholesale. \"Partner\" matches nothing and is an Unknown category.",
      why: "The two problems need different fixes: a spelling correction versus a business decision.",
      input: "\"wholesale\" / \"Partner\"", output: "Inconsistent category: use Wholesale / Unknown category",
      methods: ["Array.prototype.includes()", "Array.prototype.find()", "String.prototype.toLowerCase()"], concepts: ["normalized comparison", "helpful messages"],
      risks: "Making the includes() check case-insensitive would hide inconsistent values (see investigation 2).",
      modify: "Also accept common abbreviations by adding a synonyms map: { Whsl: \"Wholesale\" }." },
    { id: "h5", title: "Find duplicate IDs", file: "Code.gs", start: "const id = String(record[col(rules.uniqueField)]).trim();", end: "else seen.set(id, row);",
      explain: "seen is a Map from ID to the row it first appeared on. For each non-empty ID: if the Map already has it, the row is reported as Duplicate of row (first row); otherwise the ID and row are stored. C001 is stored at row 2, so row 5's C001 is reported as Duplicate of row 2.",
      why: "Pointing to the first occurrence tells the reviewer exactly which two rows to compare.",
      input: "IDs C001, C002, C003, C001, C005", output: "Row 5: Duplicate of row 2",
      methods: ["Map.prototype.has()", "Map.prototype.get()", "Map.prototype.set()"], concepts: ["first-occurrence tracking", "Map"],
      risks: "Setting the ID before checking would make every row a duplicate of itself (see investigation 3).",
      modify: "Make IDs case-insensitive: const id = String(…).trim().toUpperCase();" },
    { id: "h6", title: "Write the report and the summary", file: "Code.gs", start: "const report = [[\"Row\", \"Field\", \"Value\", \"Problem\"]]", end: "console.log(JSON.stringify({ checked",
      explain: "Each issue becomes a [row, field, value, problem] row under a header. The report sheet is reused or created, cleared and written in one call. new Set(issues.map(i => i.row)).size counts distinct rows with problems (4), so validRows is 5 − 4 = 1, and the log shows {\"checked\":5,\"validRows\":1,\"issues\":7}.",
      why: "A report people can sort and filter is more useful than colored cells alone, and the source data stays exactly as entered.",
      input: "7 issues", output: "Validation Report A1:D8; log {\"checked\":5,\"validRows\":1,\"issues\":7}",
      methods: ["Array.prototype.map()", "Range.setValues()", "Set", "JSON.stringify()"], concepts: ["reporting", "distinct counts"],
      risks: "The report sheet is fully cleared each run; do not add notes to it.",
      modify: "Sort the report by field: issues.sort((a, b) => a.field.localeCompare(b.field) || a.row - b.row)." },
  ],
  buildSteps: [
    { title: "Load the customers", action: "Open the Data tab and click Load Sample Data.", control: "Load Sample Data", data: "Customers with 5 rows and 7 deliberate problems.", expected: "Customers shows a header and 5 rows.", explain: "Each problem is there on purpose; the report should find all of them.", checkpoint: { label: "Customers has 5 records", noCode: true, expect: [{ type: "rowCount", sheet: "Customers", rows: 6 }] } },
    { title: "Read and check the columns", action: "Get the sheet, trim the headers and throw \"Missing columns: …\" if a required column is absent. Click Check Step.", control: "Check Step", code: STAGE2, expected: "The log shows Columns OK; the Missing Email column dataset stops with Missing columns: Email.", explain: "Structural problems stop the run before row checks.", checkpoint: { label: "Columns are checked", cases: [{ dataset: "sample", run: "validateData", expect: [{ type: "log", includes: "Columns OK" }] }, { dataset: "invalid", run: "validateData", expect: [{ type: "throws", message: "Missing columns: Email" }] }] } },
    { title: "Report missing required values", action: "Call findIssues(), add the required-value check, write the report and log the summary. Click Check Step.", control: "Check Step", code: STAGE3, expected: "1 issue: row 4 is missing a Name.", explain: "add() captures the row so each check is one line.", checkpoint: { label: "Finds the missing name", cases: [{ dataset: "sample", run: "validateData", expect: [{ type: "log", equals: '{"checked":5,"validRows":4,"issues":1}' }] }] } },
    { title: "Check emails and numbers", action: "Add the EMAIL_PATTERN test and the number checks. Click Check Step.", control: "Check Step", code: STAGE4, expected: "4 issues on 3 rows.", explain: "grace@example, n/a and −50 are now caught.", checkpoint: { label: "4 issues", cases: [{ dataset: "sample", run: "validateData", expect: [{ type: "log", equals: '{"checked":5,"validRows":2,"issues":4}' }] }] } },
    { title: "Check categories", action: "Add the inconsistent/unknown category check. Click Check Step.", control: "Check Step", code: STAGE5, expected: "6 issues; wholesale and Partner are reported.", explain: "Case-only differences get a suggested spelling.", checkpoint: { label: "6 issues", cases: [{ dataset: "sample", run: "validateData", expect: [{ type: "log", equals: '{"checked":5,"validRows":1,"issues":6}' }] }] } },
    { title: "Find duplicate IDs", action: "Add the Map of seen IDs. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "The full 7-issue report, unchanged by a second run, with Customers untouched.", explain: "The duplicate points back to row 2.", checkpoint: { label: "Report matches", cases: [{ dataset: "sample", runs: ["validateData", "validateData"], expect: [{ type: "sheetValues", sheet: "Validation Report", values: REPORT }, { type: "unchanged", sheet: "Customers" }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = sheets.Customers || [];
  const headers = (rows[0] || []).map(h => String(h).trim());
  const col = n => headers.indexOf(n);
  const re = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/; const cats = ["Retail", "Wholesale", "Online"];
  const seen = new Map(); let total = 0;
  const steps = [{ label: "Read Customers", detail: headers.join(" | "), state: (rows.length - 1) + " records" }];
  rows.slice(1).forEach((r, i) => {
    const row = i + 2; const found = [];
    ["ID", "Name", "Email"].forEach(f => { if (String(r[col(f)]).trim() === "") found.push(f + " missing"); });
    const e = String(r[col("Email")]).trim(); if (e && !re.test(e)) found.push("Email invalid");
    const a = r[col("Amount")]; if (a !== "") { if (typeof a !== "number") found.push("Amount not a number"); else if (a < 0) found.push("Amount below 0"); }
    const c = String(r[col("Category")]).trim(); if (c && !cats.includes(c)) found.push(cats.find(x => x.toLowerCase() === c.toLowerCase()) ? "Category inconsistent" : "Category unknown");
    const id = String(r[col("ID")]).trim(); if (id) { if (seen.has(id)) found.push("Duplicate of row " + seen.get(id)); else seen.set(id, row); }
    total += found.length;
    steps.push({ label: "Row " + row + ": " + r.join(", "), detail: found.length ? found.join("; ") : "valid", state: "issues so far " + total + " · seen IDs " + Array.from(seen.keys()).join(", ") });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Fix an email", start: "sample", predict: { question: "Change grace@example to grace@example.com. How many issues remain?", choices: ["7", "6", "5", "1"], answer: "6" }, change: "Set Customers!C3 to grace@example.com.", ops: [{ op: "setCell", sheet: "Customers", a1: "C3", value: "grace@example.com" }], run: "validateData", expected: "6 issues; row 3 still has its category problem.", expect: [{ type: "log", equals: '{"checked":5,"validRows":1,"issues":6}' }], explain: "Rows with any problem count as invalid, so validRows stays 1 until both row 3 problems are fixed." },
    { id: "e2", title: "Allow a new category", start: "sample", predict: { question: "Add Partner to the allowed categories. How many valid rows are there now?", choices: ["1", "2", "3", "5"], answer: "2" }, change: "Edit Code.gs: categories: [\"Retail\", \"Wholesale\", \"Online\", \"Partner\"].", patches: [{ file: "Code.gs", find: 'categories: ["Retail", "Wholesale", "Online"],', replace: 'categories: ["Retail", "Wholesale", "Online", "Partner"],' }], run: "validateData", expected: "6 issues, 2 valid rows (Ada and Alan).", expect: [{ type: "log", equals: '{"checked":5,"validRows":2,"issues":6}' }], explain: "A business decision becomes a one-line rule change." },
    { id: "e3", title: "Add a row with several problems", start: "sample", predict: { question: "Append C006, (blank name), bad, (blank amount), retail. How many issues does that row add?", choices: ["1", "2", "3", "4"], answer: "3" }, change: "Append [\"C006\", \"\", \"bad\", \"\", \"retail\"].", ops: [{ op: "appendRow", sheet: "Customers", row: ["C006", "", "bad", "", "retail"] }], run: "validateData", expected: "10 issues: missing name, invalid email and inconsistent category for row 7. The blank amount is not an issue.", expect: [{ type: "log", equals: '{"checked":6,"validRows":1,"issues":10}' }], explain: "Amount is not required, so a blank amount is skipped; only filled-in amounts must be valid numbers." },
    { id: "e4", title: "Raise the minimum amount", start: "sample", predict: { question: "Set the Amount minimum to 500. How many issues are there?", choices: ["7", "8", "9", "10"], answer: "9" }, change: "Edit Code.gs: numberFields: { Amount: { min: 500 } }.", patches: [{ file: "Code.gs", find: "numberFields: { Amount: { min: 0 } },", replace: "numberFields: { Amount: { min: 500 } }," }], run: "validateData", expected: "9 issues: Grace (450) and Alan (300) are now below the minimum.", expect: [{ type: "log", equals: '{"checked":5,"validRows":1,"issues":9}' }], explain: "Both rows already had other problems, so the number of valid rows does not change." },
    { id: "e5", title: "Change the logic: sort the report by field", start: "sample", predict: { question: "Sort issues by field, then row. Which field is listed first?", choices: ["Email", "Amount", "Category", "ID"], answer: "Amount" }, change: "Edit Code.gs: after findIssues(), add issues.sort((a, b) => a.field.localeCompare(b.field) || a.row - b.row);", patches: [{ file: "Code.gs", find: "  const issues = findIssues(headers, records, VALIDATION_RULES);\n", replace: "  const issues = findIssues(headers, records, VALIDATION_RULES);\n  issues.sort((a, b) => a.field.localeCompare(b.field) || a.row - b.row);\n" }], run: "validateData", expected: "The report starts with Amount (row 4), then Amount (row 5), then Category…", expect: [{ type: "cell", sheet: "Validation Report", a1: "B2", value: "Amount" }, { type: "cell", sheet: "Validation Report", a1: "A2", value: 4 }], explain: "localeCompare orders text alphabetically; || a.row − b.row breaks ties by row." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the validator", objective: "Identify the key values and structures.", instructions: "Use the Code tab and Step Through Example, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count the report rows below the header.", "Which variable remembers IDs already seen?", "Look at the constant above validateData."], verify: { answers: [{ q: "How many issues does the sample data produce?", accept: ["7", "seven"] }, { q: "Which variable holds the Map of IDs already seen?", accept: ["seen"] }, { q: "What is the name of the email regular expression constant?", accept: ["EMAIL_PATTERN"] }] }, solution: { text: "7 issues; seen; EMAIL_PATTERN." }, explanation: "Knowing where each rule lives tells you where to change it." },
    { id: "x2", kind: "modify", title: "List the allowed categories", objective: "Improve a message for the people who fix the data.", instructions: "Change the Unknown category message to include the allowed values: Unknown category (allowed: Retail, Wholesale, Online). Build it from rules.categories so it stays correct.", starter: { dataset: "sample", code: "solution" }, expected: "Row 6's problem reads Unknown category (allowed: Retail, Wholesale, Online).", hints: ["Find the \"Unknown category\" string.", "rules.categories.join(\", \") gives the list.", "\"Unknown category (allowed: \" + rules.categories.join(\", \") + \")\""], verify: { cases: [{ dataset: "sample", run: "validateData", expect: [{ type: "cell", sheet: "Validation Report", a1: "D8", value: "Unknown category (allowed: Retail, Wholesale, Online)" }] }] }, solution: { patches: [{ file: "Code.gs", find: ': "Unknown category");', replace: ': "Unknown category (allowed: " + rules.categories.join(", ") + ")");' }] }, explanation: "A message that says how to fix the problem saves a round trip to the developer." },
    { id: "x3", kind: "build", title: "Add a Validation Summary sheet", objective: "Aggregate the issues by field.", instructions: "After writing the report, count issues per field with a Map (first-seen order) and write Field | Issues to a sheet named Validation Summary.", starter: { dataset: "sample", code: "solution" }, expected: "Email 1, Category 2, Name 1, Amount 2, ID 1.", hints: ["const byField = new Map();", "issues.forEach(i => byField.set(i.field, (byField.get(i.field) || 0) + 1));", "Write [[\"Field\", \"Issues\"], ...byField] with setValues()."], verify: { cases: [{ dataset: "sample", run: "validateData", expect: [{ type: "sheetValues", sheet: "Validation Summary", values: [["Field", "Issues"], ["Email", 1], ["Category", 2], ["Name", 1], ["Amount", 2], ["ID", 1]] }, { type: "sheetValues", sheet: "Validation Report", values: REPORT, label: "The report is unchanged" }] }] }, solution: { patches: [{ file: "Code.gs", find: "  output.getRange(1, 1, report.length, 4).setValues(report);", replace: SUMMARY_CODE }] }, explanation: "The same grouping pattern as Project 01, applied to issues: it shows which rule fails most." },
    { id: "x4", kind: "test", title: "Test duplicates with stray spaces", objective: "Protect the trimming in the duplicate check.", instructions: "Add a test: IDs \"C1\" and \" C1 \" must be reported as a duplicate (Duplicate of row 2). Verify runs your tests on the real code and on a version that does not trim IDs.", starter: { dataset: "sample", code: "solution" }, expected: "7 passed, 0 failed; the broken version fails at least one test.", hints: ["Copy the duplicate IDs test.", "Use \" C1 \" for the second record's ID.", "assertEqual_(issues.map(i => i.problem), [\"Duplicate of row 2\"]);"], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "const id = String(record[col(rules.uniqueField)]).trim();", replace: "const id = String(record[col(rules.uniqueField)]);" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the missing trim" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: '    test_("duplicate IDs point to the first row"', replace: "    test_(\"duplicate IDs ignore surrounding spaces\", () => {\n      const issues = findIssues(TEST_HEADERS, [[\"C1\", \"A\", \"a@b.co\", 1, \"Retail\"], [\" C1 \", \"B\", \"b@b.co\", 1, \"Retail\"]], VALIDATION_RULES);\n      assertEqual_(issues.map(i => i.problem), [\"Duplicate of row 2\"]);\n    }),\n    test_(\"duplicate IDs point to the first row\"" }] }, explanation: "Invisible whitespace is the most common reason two \"identical\" IDs do not match." },
    { id: "x5", kind: "extend", title: "Highlight problem cells", objective: "Apply the validator to formatting: color each problem cell.", instructions: "Add highlightIssues(): reuse findIssues() and color each problem cell #f4cccc with one setBackgrounds() call over the data area (null for cells without problems). Do not change any values.", starter: { dataset: "sample", code: "solution" }, expected: "Customers C3, E3, B4, D4, D5, A5 and E6 are light red; other cells have no color; values unchanged.", hints: ["Build a 2D array of nulls the same size as the records.", "For each issue: colors[issue.row - 2][headers.indexOf(issue.field)] = \"#f4cccc\";", "sheet.getRange(2, 1, colors.length, headers.length).setBackgrounds(colors);"], verify: { cases: [{ dataset: "sample", run: "highlightIssues", expect: [{ type: "format", sheet: "Customers", a1: "C3", key: "background", value: "#f4cccc" }, { type: "format", sheet: "Customers", a1: "A5", key: "background", value: "#f4cccc" }, { type: "format", sheet: "Customers", a1: "A2", key: "background", value: null }, { type: "unchanged", sheet: "Customers" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/**\n * Pure validation", replace: HIGHLIGHT_FN }] }, explanation: "Reusing the pure findIssues() means the colors and the report can never disagree. One setBackgrounds() call is the batch equivalent of setValues()." },
  ],
  investigations: [
    { id: "d1", title: "Missing columns, but the data is there", scenario: "Someone renamed the Email header to Email Address to make it clearer. Now validation stops immediately.", start: "sample", ops: [{ op: "setCell", sheet: "Customers", a1: "C1", value: "Email Address" }], expected: "The 7-issue report.", actual: "Exception: Missing columns: Email", symptoms: ["Nothing is checked.", "The email values are still in column C.", "The message names Email."], objective: "Find why the column is considered missing.", hints: ["The script looks columns up by header text.", "Compare C1 with VALIDATION_RULES.required.", "Rename the header back (or update the rules)."], cause: { question: "What is the cause?", options: ["Column C is empty", "The header Email Address does not match the required name Email", "The regex rejects all emails", "The sheet is protected"], answer: 1 }, verify: { note: "Fix the header in the Data tab, then Verify Fix.", cases: [{ useCurrentState: true, run: "validateData", expect: [{ type: "log", equals: LOG }] }] }, fix: { ops: [{ op: "setCell", sheet: "Customers", a1: "C1", value: "Email" }] }, explanation: "The structural check did its job: without it, every email check would read the wrong column and report nonsense.", prevention: "Agree on header names, protect the header row, or support aliases in the rules." },
    { id: "d2", title: "The inconsistency nobody sees", scenario: "To \"reduce noise\", someone made the category check ignore case. The report is shorter, but the export to the accounting system still rejects row 3.", start: "sample", patches: [{ file: "Code.gs", find: "if (category && !rules.categories.includes(category)) {", replace: "if (category && !rules.categories.map(c => c.toLowerCase()).includes(category.toLowerCase())) {" }], expected: "Row 3: Inconsistent category: use Wholesale.", actual: "Ran without an error, but the report has 6 issues and row 3's wholesale is not reported.", symptoms: ["No error.", "Unknown categories are still reported.", "The log shows issues 6."], objective: "Find why case differences are no longer reported.", hints: ["Which rows changed compared with the expected report?", "What does lower-casing both sides do to \"wholesale\"?", "The exact check must come first; case-insensitive matching is only for the suggestion."], cause: { question: "What is the cause?", options: ["find() was removed", "Comparing in lower case makes \"wholesale\" look allowed, so the inconsistency branch never runs", "Trim removes the category", "The categories array is empty"], answer: 1 }, verify: { note: "Restore the exact comparison in Code.gs, then Verify Fix.", cases: [{ dataset: "sample", run: "validateData", expect: [{ type: "cell", sheet: "Validation Report", a1: "D3", value: "Inconsistent category: use Wholesale" }, { type: "log", equals: LOG }] }] }, fix: { solution: true }, explanation: "Downstream systems compare exactly. A validator that is more forgiving than the system it protects lets bad data through.", prevention: "Keep a unit test for the inconsistent case (Tests.gs has one) and run it after changing rules." },
    { id: "d3", title: "Every customer is a duplicate", scenario: "After a refactor of the duplicate check, every row is reported as a duplicate of itself.", start: "sample", patches: [{ file: "Code.gs", find: "      if (seen.has(id)) add(rules.uniqueField, \"Duplicate of row \" + seen.get(id));\n      else seen.set(id, row);", replace: "      seen.set(id, row);\n      if (seen.has(id)) add(rules.uniqueField, \"Duplicate of row \" + seen.get(id));" }], expected: "One duplicate: row 5 is a duplicate of row 2.", actual: "Ran without an error, but every row has Duplicate of row (its own row number), 11 issues in total.", symptoms: ["Row 2 says Duplicate of row 2.", "The issue count jumped from 7 to 11.", "Row 5 says Duplicate of row 5, not row 2."], objective: "Find the ordering bug.", hints: ["Read the two lines in order: what does the Map contain when has() runs?", "set() happens before has().", "Check first, then remember."], cause: { question: "What is the cause?", options: ["Map keys are case-insensitive", "The ID is stored before checking, so has() always finds the ID that was just added", "trim() duplicates IDs", "row starts at 2"], answer: 1 }, verify: { note: "Fix the order in Code.gs, then Verify Fix.", cases: [{ dataset: "sample", run: "validateData", expect: [{ type: "log", equals: LOG }, { type: "cell", sheet: "Validation Report", a1: "D7", value: "Duplicate of row 2" }] }] }, fix: { patches: [{ file: "Code.gs", find: "      seen.set(id, row);\n      if (seen.has(id)) add(rules.uniqueField, \"Duplicate of row \" + seen.get(id));", replace: "      if (seen.has(id)) add(rules.uniqueField, \"Duplicate of row \" + seen.get(id));\n      else seen.set(id, row);" }] }, explanation: "Order matters with stateful checks: look up, then record. set() also overwrote the first row number.", prevention: "Unit test the first and second occurrence separately (Tests.gs: duplicate IDs point to the first row)." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the validator write a report instead of fixing values automatically?", options: ["The people who own the data must decide the correct value; automatic fixes hide problems", "Apps Script cannot change values", "Reports are faster than setValues", "Fixes require authorization"], answer: 0, explain: "A missing name or a duplicate ID needs a human decision; the report says exactly where.", misconception: "Cleaning (Project 02) and validating are different jobs.", codeRef: "h6", concept: "Reporting vs fixing" },
    { id: "q2", category: "concept", type: "mc", q: "What is the difference between an inconsistent and an unknown category here?", options: ["Inconsistent differs only in case from an allowed value; unknown matches none", "Inconsistent is blank; unknown is text", "They are the same", "Unknown categories are allowed"], answer: 0, explain: "\"wholesale\" vs Wholesale is a spelling fix; \"Partner\" needs a decision.", misconception: "Both are reported; only the message differs.", codeRef: "h4", concept: "Categories" },
    { id: "q3", category: "method", type: "mc", q: "What does EMAIL_PATTERN.test(\"grace@example\") return?", options: ["false", "true", "\"grace\"", "It throws"], answer: 0, explain: "The pattern requires a dot and more characters after the @.", misconception: "test() returns a boolean, never the match.", codeRef: "h1", concept: "RegExp.test" },
    { id: "q4", category: "method", type: "mc", q: "How does seen help find duplicates?", options: ["It maps each ID to the row where it first appeared", "It stores every issue", "It counts rows", "It sorts IDs"], answer: 0, explain: "has() detects a repeat; get() gives the first row for the message.", misconception: "A Set could detect repeats but could not say which row came first.", codeRef: "h5", concept: "Map" },
    { id: "q5", category: "prediction", type: "predict", q: "How many rows in the sample are completely valid?", answer: "1", accept: ["1", "one"], explain: "Only row 2 (Ada Lovelace) has no problems; rows 3–6 each have at least one.", misconception: "Row 2's ID is fine; the duplicate is reported on row 5.", codeRef: "h6", concept: "Valid rows" },
    { id: "q6", category: "prediction", type: "predict", q: "An Amount cell contains 0. Is that reported?", answer: "No", accept: ["no", "No", "not reported", "no issue"], explain: "0 is a number and not below the minimum of 0.", misconception: "if (!value) would wrongly flag it.", codeRef: "h3", concept: "Zero values" },
    { id: "q7", category: "debugging", type: "error", q: "validateData stops with \"Missing columns: Email\" although column C holds emails. Why?", options: ["The header in row 1 is not exactly Email", "An email is invalid", "Column C is hidden", "The report sheet is missing"], answer: 0, explain: "Columns are found by header text; a renamed header is a missing column.", misconception: "Values are not checked until the structure is valid.", codeRef: "h2", concept: "Structural checks" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is findIssues() separate from validateData()?", options: ["It is pure (arrays in, issues out), so it can be tested and reused, for example by highlightIssues()", "Apps Script needs two functions", "To use less memory", "Because Maps cannot be used in validateData"], answer: 0, explain: "Tests.gs calls it directly and exercise 5 reuses it for colors.", misconception: "Separation does not change the result, only how easy it is to test.", codeRef: "h6", concept: "Pure functions" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the rule so amounts must be at least 100: numberFields: { Amount: { min: ____ } }", answer: "100", accept: ["100"], explain: "The message Below minimum 100 is built from the rule.", misconception: "No other code changes are needed.", codeRef: "h3", concept: "Rule configuration" },
    { id: "q10", category: "transfer", type: "short", q: "Your team imports this list into another system every week. How would you use the validator in that process?", answer: "Run it before every import, fix every reported issue at the source, and only import when the report is empty; add rules whenever the target system rejects something new.", rubric: ["Runs validation before the import", "Fixes issues at the source rather than in the export", "Adds rules from real rejections or keeps rules in sync with the target"], explain: "Validation is most valuable as a gate in a repeatable process.", misconception: "One clean run does not mean future data will be clean.", codeRef: "h1", concept: "Process" },
  ],
  prompts: prompts({
    app: "Validation system", focus: "the add() closure and the Map used for duplicate IDs",
    planVars: { COLUMNS: "ID, Name, Email, Amount, Category", RULES: "required ID/Name/Email, valid email, Amount ≥ 0, Category in Retail/Wholesale/Online, unique ID" },
    planTask: "I want a Google Apps Script that validates a sheet with the columns {{COLUMNS}} using these rules: {{RULES}}, and writes a report with row, field, value and problem. It must never change the data.",
    modifyVars: { RULES: "Phone must be 10 digits when present; Signup Date must be a real date not in the future; Email must be unique too" },
    modifyTask: "Add these validation rules: {{RULES}}. Each rule needs a clear message that tells the person how to fix the value.",
    modifyTitle: "Add new validation rules", modifyWhen: "When your data has more rules than the sample.",
    symptom: "The report says every row is a duplicate",
    constraints: "Never change the Customers sheet; the report for the sample data must stay identical",
  }),
  tests: [
    { id: "t1", name: "Sample data produces the expected report", kind: "local", dataset: "sample", run: "validateData", expect: [{ type: "sheetValues", sheet: "Validation Report", values: REPORT }], explain: "All seven problems are found, in row order." },
    { id: "t2", name: "Log summarizes checked, valid and issues", kind: "local", dataset: "sample", run: "validateData", expect: [{ type: "log", equals: LOG }], explain: "Distinct rows with problems are counted once." },
    { id: "t3", name: "Valid data produces an empty report", kind: "local", dataset: "clean", run: "validateData", expect: [{ type: "sheetValues", sheet: "Validation Report", values: [["Row", "Field", "Value", "Problem"]] }, { type: "log", equals: '{"checked":3,"validRows":3,"issues":0}' }], explain: "No false positives, including an Amount of 0." },
    { id: "t4", name: "Missing Email column stops with a clear error", kind: "local", dataset: "invalid", run: "validateData", expect: [{ type: "throws", message: "Missing columns: Email" }, { type: "sheetExists", sheet: "Validation Report", not: true }], explain: "Structural problems fail early." },
    { id: "t5", name: "Missing Customers sheet stops with a clear error", kind: "local", dataset: "noSheet", run: "validateData", expect: [{ type: "throws", message: "Customers sheet not found." }], explain: "Missing input." },
    { id: "t6", name: "Running twice gives the same report", kind: "local", dataset: "sample", runs: ["validateData", "validateData"], expect: [{ type: "rowCount", sheet: "Validation Report", rows: 8 }], explain: "Repeated execution." },
    { id: "t7", name: "Larger dataset: 11 issues and Customers unchanged", kind: "local", dataset: "larger", run: "validateData", expect: [{ type: "log", equals: '{"checked":12,"validRows":5,"issues":11}' }, { type: "unchanged", sheet: "Customers" }, { type: "cell", sheet: "Validation Report", a1: "D11", value: "Duplicate of row 7" }], explain: "Spaces around Online are trimmed, ONLINE is inconsistent, a second duplicate is found." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 6 }], explain: "Unit tests for findIssues()." },
    { id: "t9", name: "Validation never changes the Customers sheet", kind: "local", dataset: "sample", run: "validateData", expect: [{ type: "unchanged", sheet: "Customers" }], explain: "Safe resource handling." },
    { id: "t10", name: "Setup does not overwrite an existing Customers sheet", kind: "local", dataset: "sample", run: "setupCustomersSheet", expect: [{ type: "return", value: "skipped" }, { type: "unchanged", sheet: "Customers" }], explain: "Setup functions must detect existing resources." },
    { id: "t11", name: "Setup then validate produces the expected report", kind: "local", dataset: "noSheet", runs: ["setupCustomersSheet", "validateData"], expect: [{ type: "sheetValues", sheet: "Validation Report", values: REPORT }], explain: "The setup data contains the same seven problems." },
    { id: "t12", name: "Real Sheets: number and text cells", kind: "manual", manual: "In a real Google Sheet, paste the sample, type 450 with a leading apostrophe ('450) in one Amount cell, run validateData and confirm it is reported as Not a number. Confirm -50 pasted as a number is reported as Below minimum 0.", explain: "How Sheets stores typed and pasted values is platform behavior." },
  ],
  extension: {
    title: "Validation with data validation rules",
    brief: "Prevent new bad data at entry time by adding Sheets data validation rules that match the script's rules.",
    requirements: ["Add a function applyEntryRules() that uses SpreadsheetApp.newDataValidation() to require Category from the allowed list and Amount ≥ 0.", "Apply the rules only to the data columns from row 2 down.", "Keep validateData() as the check for existing data.", "Document which rules can be enforced at entry and which (duplicates, email format) still need the script."],
    acceptance: ["Typing Partner in Category shows Sheets' invalid-data warning.", "validateData() still reports existing problems.", "Rules are built from VALIDATION_RULES, not duplicated by hand."],
    hints: ["requireValueInList(VALIDATION_RULES.categories, true) adds a dropdown.", "requireNumberGreaterThanOrEqualTo(0) for Amount.", "range.setDataValidation(rule) applies it. (The simulator does not implement newDataValidation; test this in a real sheet.)"],
  },
  reflection: ["Which of your data sources would benefit from a weekly validation report?", "Which rules here would you make warnings rather than errors, and why?", "Why does pointing to the first duplicate help more than just saying \"duplicate\"?", "What is the risk of a validator that is more forgiving than the system it protects?", "Who should receive this report in your organization?"],
  reliability: {
    runTwice: "Each run rewrites the report from the current data, so repeated runs give the same result (test t6).",
    missingData: "Missing sheet or columns stop the run with a clear message. Blank optional values are skipped; blank required values are reported.",
    serviceFails: "An exception stops the run before or during the report write; Customers is never written, so rerunning is always safe.",
    permissions: "Spreadsheet access for the bound file only (@OnlyCurrentDoc).",
    resources: "Creates or rewrites Validation Report. Never changes Customers (exercise 5's highlightIssues changes backgrounds only).",
    recovery: "Fix the data and run again until the report is empty. Delete the report sheet at any time; it is rebuilt.",
  },
  install: boundInstall({
    files: ["Code.gs", "Tests.gs (optional)", "Setup.gs (optional)"],
    data: "Create a sheet named Customers and paste the sample CSV into A1, or run setupCustomersSheet from Setup.gs.",
    run: "validateData",
    verify: "Validation Report lists 7 problems on rows 3–6. The execution log shows {\"checked\":5,\"validRows\":1,\"issues\":7}.",
    troubleshoot: [
      { problem: "Exception: Missing columns: …", fix: "Make the header row match ID, Name, Email exactly (or update VALIDATION_RULES)." },
      { problem: "Exception: Customers sheet not found.", fix: "Name the tab exactly Customers." },
      { problem: "Numbers are reported as Not a number", fix: "The cells contain text. Remove leading apostrophes or use Format → Number, then retype." },
    ],
    reset: "Delete the Validation Report tab; it is recreated on the next run. Customers is never changed.",
  }),
  recording: {
    hook: "In this lesson we'll build a data validation system in Google Apps Script that checks a customer list against clear rules (missing values, invalid emails, bad numbers, inconsistent categories and duplicate IDs) and produces a report that says exactly what to fix and where.",
    objectives: ["Express validation rules as data", "Check emails with a regular expression", "Find duplicates with a Map", "Report problems without changing the data"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Bad data breaks imports and reports later.", expected: "The 7-problem preview.", action: { tab: "overview" } },
      { title: "Show the customers", show: "Customers sheet.", click: "Data tab → Customers", type: "", highlight: "", explain: "Ask viewers to spot the problems before running anything.", expected: "5 rows.", action: { tab: "data", sheet: "Customers" } },
      { title: "The rules", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "Rules as data and the email pattern explained.", expected: "Rules highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Check the columns first", show: "Card 2.", click: "Next card", type: "", highlight: "h2", explain: "A missing column stops the run with a clear message.", expected: "Header check highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Field checks", show: "Card 3 and the trace.", click: "Next card, Step Through Example", type: "", highlight: "h3", explain: "Required, email and number checks, one line each.", expected: "Row-by-row problems in the trace.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Categories", show: "Card 4.", click: "Next card", type: "", highlight: "h4", explain: "Inconsistent versus unknown.", expected: "wholesale → use Wholesale.", action: { tab: "code", highlight: "h4" } },
      { title: "Duplicates", show: "Card 5.", click: "Next card", type: "", highlight: "h5", explain: "The Map remembers the first row of each ID.", expected: "Row 5 → duplicate of row 2.", action: { tab: "code", highlight: "h5" } },
      { title: "Run the validator", show: "Run tab.", click: "Run Application, Validation Report", type: "", highlight: "h6", explain: "One row per problem; Customers unchanged.", expected: "7 issues; log checked 5, valid 1.", action: { tab: "run", run: "validateData", sheet: "Validation Report" } },
      { title: "Fix and rerun", show: "Experiment 1.", click: "Experiments → Fix an email", type: "grace@example.com", highlight: "", explain: "Fix at the source, rerun, watch the count drop.", expected: "6 issues.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Add new validation rules", type: "", highlight: "", explain: "Ask for more rules, then test them against known bad data.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a rule-based validator that finds missing values, invalid emails, bad numbers, inconsistent categories and duplicates, and reports exactly where they are without changing the data. Add the rules your own data needs and run it before every import.",
    optional: "Run the larger dataset and show the trimmed \" Online \" passing while ONLINE is reported.",
    real: realSteps("Customers", "validateData", "Inspect the Validation Report tab."),
  },
  publication: {
    title: "Google Apps Script Tutorial — Validate Spreadsheet Data (Emails, Numbers, Categories, Duplicates)",
    alt: "Find Bad Data in Google Sheets Automatically",
    thumbnail: "A customer sheet with problem cells circled and a Validation Report listing Row | Field | Problem, text \"Find every error\".",
    chapters: ["Why validate", "The customer data", "Rules as data", "Check columns first", "Required, email, numbers", "Categories", "Duplicates", "Run the report", "Fix and rerun", "Extend with AI"],
  },
  officialReferences: [
    { label: "Spreadsheet service: Range", url: "https://developers.google.com/apps-script/reference/spreadsheet/range" },
    { label: "Data validation builder (for the extension)", url: "https://developers.google.com/apps-script/reference/spreadsheet/data-validation-builder" },
    { label: "MDN: Regular expressions", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions" },
    { label: "MDN: Map", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map" },
  ],
  glossary: [
    ["Data validation", "Checking data against rules and reporting the values that break them."],
    ["Validation rule", "One condition a value must meet, such as required, numeric or from an allowed list."],
    ["Structural validation", "Checking that the expected sheets and columns exist before checking values."],
    ["Anchor (regex)", "^ and $ in a regular expression, matching the start and end of the text."],
    ["Duplicate", "A record whose unique key (such as an ID) appears more than once."],
    ["Inconsistent value", "A value that means the same as an allowed value but is written differently, such as wholesale vs Wholesale."],
    ["False positive", "A valid value that a rule wrongly reports as a problem."],
    ["Validation report", "A list of problems, each with its row, field, value and message."],
  ],
};
