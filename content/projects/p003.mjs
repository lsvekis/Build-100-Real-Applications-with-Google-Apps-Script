// Project 03 — Custom Spreadsheet Function Toolkit. Authored lesson content.
// Source code lives in collections/01-sheets-foundations/project-003-custom-spreadsheet-function-toolkit/.
import { boundInstall, realSteps, prompts } from "../kit/common.mjs";

const HEAD = "/** @OnlyCurrentDoc */\n";
const STAGE2 = HEAD + `/**
 * @customfunction
 */
function LINE_TOTAL(qty, price, discount) {
  const pct = discount || 0;
  return Math.round(qty * price * (1 - pct / 100) * 100) / 100;
}
`;
const LT = `/**
 * @customfunction
 */
function LINE_TOTAL(qty, price, discount) {
  return lineTotal_(qty, price, discount);
}

function lineTotal_(qty, price, discount) {
  const pct = discount === "" || discount === undefined ? 0 : discount;
  if (typeof qty !== "number" || typeof price !== "number" || typeof pct !== "number") {
    throw new Error("LINE_TOTAL needs numbers for quantity, price and discount.");
  }
  if (pct < 0 || pct > 100) {
    throw new Error("Discount must be between 0 and 100.");
  }
  return Math.round(qty * price * (1 - pct / 100) * 100) / 100;
}
`;
const STAGE3 = HEAD + LT;
const LT_RANGE = LT.replace("  return lineTotal_(qty, price, discount);\n", "  if (Array.isArray(qty)) {\n    return qty.map((row, i) => [lineTotal_(row[0], price[i][0], Array.isArray(discount) ? discount[i][0] : discount)]);\n  }\n  return lineTotal_(qty, price, discount);\n");
const STAGE4 = HEAD + LT_RANGE;
const STAGE5 = STAGE4 + `
/**
 * @customfunction
 */
function PROPER_NAME(text) {
  if (Array.isArray(text)) {
    return text.map(row => row.map(cell => properName_(cell)));
  }
  return properName_(text);
}

function properName_(value) {
  return String(value).trim().replace(/\\s+/g, " ").toLowerCase().replace(/\\b[a-z]/g, c => c.toUpperCase());
}

/**
 * @customfunction
 */
function INITIALS(name) {
  return String(name).trim().split(/\\s+/).filter(Boolean).map(word => word[0].toUpperCase()).join("");
}
`;

const ORDERS = [["Item", "Qty", "Unit Price", "Discount %", "Customer"], ["Laptop", 2, 1200, 10, "  ada   lovelace "], ["Monitor", 3, 450, 0, "GRACE HOPPER"], ["Keyboard", 5, 30, 20, "linus torvalds"], ["Headset", 1, 199.99, 5, "margaret hamilton"]];
const withFormulas = rows => rows.map((r, i) => i === 0 ? r.concat("Line Total", "", "All totals") : r.concat("=LINE_TOTAL(B" + (i + 1) + ", C" + (i + 1) + ", D" + (i + 1) + ")", "", i === 1 ? "=LINE_TOTAL(B2:B5, C2:C5, D2:D5)" : ""));
const TOOLKIT = [["Example", "Result", "", "Line totals (spill)"], ["Line total for Laptop", 2160, "", 2160], ["Customer name cleaned", "Ada Lovelace", "", 1350], ["Customer initials", "GH", "", 120], ["Orders with Qty above 2", 2, "", 189.99], ["Average price weighted by Qty", 372.73, "", ""]];
const TOTALS = [["Line Total"], [2160], [1350], [120], [189.99]];
const TAX_FN = `/**
 * Tax on an amount at a percentage rate, rounded to cents. Works on ranges.
 *
 * @param {number|number[][]} amount An amount or a range of amounts.
 * @param {number} rate Tax rate in percent, e.g. 13.
 * @return {number|number[][]} The tax.
 * @customfunction
 */
function TAX(amount, rate) {
  if (Array.isArray(amount)) {
    return amount.map(row => [TAX(row[0], rate)]);
  }
  if (typeof amount !== "number" || typeof rate !== "number") {
    throw new Error("TAX needs numbers.");
  }
  return Math.round(amount * rate) / 100;
}

/**
 * Writes example formulas`;
const TOP_FN = `/**
 * Returns the item with the largest total.
 *
 * @param {string[][]} items A range of item names.
 * @param {number[][]} totals A range of totals, same size.
 * @return {string} The item with the largest total.
 * @customfunction
 */
function TOP_ITEM(items, totals) {
  let best = "";
  let bestTotal = -Infinity;
  items.forEach((row, i) => {
    const total = totals[i][0];
    if (typeof total === "number" && total > bestTotal) {
      bestTotal = total;
      best = row[0];
    }
  });
  return best;
}

/**
 * Writes example formulas`;

export default {
  number: 3,
  difficulty: "Beginner",
  learningMinutes: 50,
  quickVideoMinutes: 7,
  completeVideoMinutes: 16,
  description: "Build five custom spreadsheet functions you can type into any cell (LINE_TOTAL, PROPER_NAME, INITIALS, COUNT_ABOVE and WEIGHTED_AVERAGE) with input validation, range support and JSDoc so they show up in autocomplete.",
  problem: "The same long formulas get copied across sheets: quantity times price minus a discount, names tidied with nested TRIM and PROPER, counts with complicated conditions. They are hard to read, easy to break and impossible to fix in one place.",
  audience: "Spreadsheet power users, analysts, finance and operations staff who want readable, reusable formulas.",
  value: "A named function replaces a long formula, validates its input with a clear message, works on a whole column at once and is fixed in one place for every sheet that uses it.",
  preview: "Typing =LINE_TOTAL(B2, C2, D2) shows 2160 for the Laptop order; =LINE_TOTAL(B2:B5, C2:C5, D2:D5) fills four rows (2160, 1350, 120, 189.99); =INITIALS(E3) shows GH. insertToolkitExamples writes all five examples to a Toolkit sheet.",
  prerequisites: ["Project 01 or basic familiarity with functions and arrays.", "Knowing how to type a formula in a spreadsheet cell."],
  services: ["SpreadsheetApp (only in insertToolkitExamples)"],
  learningObjectives: [
    "Write a custom function that a spreadsheet cell can call with arguments.",
    "Document functions with JSDoc and @customfunction so they appear in formula autocomplete.",
    "Validate arguments and throw errors that the cell shows as #ERROR! with a readable message.",
    "Accept a range argument (a 2D array) and return a 2D array that spills into neighboring cells.",
    "Keep helpers private by ending their names with an underscore.",
    "Explain the custom function restrictions: read-only, no authorization, recalculated automatically.",
    "Test custom functions by calling them directly from Tests.gs.",
  ],
  concepts: {
    js: [
      { name: "Function parameters", text: "=LINE_TOTAL(B2, C2, D2) passes the three cell values as qty, price and discount." },
      { name: "Array.isArray()", text: "A range argument arrives as a 2D array; a single cell arrives as a plain value. Array.isArray tells them apart." },
      { name: "Returning a 2D array", text: "Returning [[2160], [1350], [120], [189.99]] fills four rows below the formula cell (spilling)." },
      { name: "throw new Error()", text: "An error thrown in a custom function shows as #ERROR! in the cell, with the message on hover." },
      { name: "Array.flat()", text: "Turns [[1],[5],[9]] into [1,5,9] so a range can be filtered as one list." },
      { name: "Rounding money", text: "Math.round(x * 100) / 100 rounds to cents. Floating point means 199.99 × 0.95 is 189.9905 before rounding." },
    ],
    services: [{ name: "Custom functions", text: "Any top-level function can be called from a cell. They run with no authorization and cannot change the spreadsheet." }, { name: "SpreadsheetApp", text: "Used only by insertToolkitExamples(), a normal function you run from the editor." }],
    classes: [{ name: "Range (as an argument)", text: "A custom function never receives a Range object, only its values as a 2D array." }],
    methods: [
      { name: "@customfunction (JSDoc tag)", returns: "—", params: "none", text: "Marks the function for formula autocomplete and shows the JSDoc description and @param lines as help.", context: "Custom functions", doc: "https://developers.google.com/apps-script/guides/sheets/functions#autocomplete" },
      { name: "Array.isArray(value)", returns: "boolean", params: "any value", text: "True for range arguments, false for single cells.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray" },
      { name: "Array.prototype.flat()", returns: "Array", params: "depth (default 1)", text: "Flattens a range into a single list of values.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flat" },
      { name: "Math.round(x)", returns: "number", params: "x", text: "Rounds to the nearest integer; combine with × 100 / 100 for cents.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/round" },
      { name: "Range.setValues(values)", returns: "Range", params: "2D array", text: "Strings starting with = are written as formulas. Used by insertToolkitExamples, never by a custom function.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    ],
    mistakes: [
      "Calling setValue() or SpreadsheetApp write methods inside a custom function: they are read-only and the cell shows a permission error.",
      "Naming a function lineTotal_ and typing =lineTotal_() in a cell: names ending in _ are private and cannot be called from a sheet.",
      "Forgetting that a range argument is a 2D array: price[i] is a row, price[i][0] is the value.",
      "Returning a 2D array where the cells below already contain data: the formula shows #REF! instead of overwriting.",
      "Expecting a custom function to recalculate when an unrelated cell changes: it recalculates only when its arguments change.",
    ],
    limitations: [
      "Custom functions must finish within 30 seconds and cannot call services that need authorization (Gmail, Drive and so on).",
      "In real Sheets, Loading… may show briefly while the function runs on Google's servers; the simulator recalculates instantly.",
      "The simulator supports this project's functions plus SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, ROUND, LEN, UPPER, LOWER, TRIM and IF inside formulas.",
    ],
  },
  requirements: [
    "LINE_TOTAL(qty, price, discount%) returns qty × price × (1 − discount/100) rounded to cents; blank discount = 0.",
    "LINE_TOTAL rejects non-numbers and discounts outside 0–100 with clear messages.",
    "LINE_TOTAL accepts single-column ranges and returns one total per row.",
    "PROPER_NAME tidies names; INITIALS returns capitalized initials.",
    "COUNT_ABOVE counts numbers above a threshold, ignoring text and blanks.",
    "WEIGHTED_AVERAGE returns sum(value × weight) / sum(weight) and rejects all-zero weights.",
    "insertToolkitExamples writes example formulas to a Toolkit sheet and stops with \"Orders sheet not found.\" without Orders.",
  ],
  entry: "insertToolkitExamples",
  functions: [
    { name: "insertToolkitExamples", label: "Write example formulas to a Toolkit sheet", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupOrdersSheet", label: "Create the Orders sheet if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "The five custom functions, their private helpers and insertToolkitExamples()" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests that call the custom functions directly" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Orders sheet with sample data" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Orders",
  outputSheet: "Toolkit",
  datasets: {
    sample: { label: "Sample orders (4 rows)", sheets: { Orders: ORDERS } },
    formulas: { label: "Orders with LINE_TOTAL formulas", sheets: { Orders: withFormulas(ORDERS) } },
    larger: { label: "Larger dataset (10 orders)", sheets: { Orders: ORDERS.concat([["Mouse", 10, 25, 0, "alan turing"], ["Dock", 2, 180, 15, "katherine johnson"], ["Webcam", 4, 75.5, 0, "tim berners-lee"], ["Chair", 6, 210, 12.5, "barbara liskov"], ["Desk", 1, 640, 0, "ken thompson"], ["Cable", 20, 4.99, 0, "dennis ritchie"]]) } },
    invalid: { label: "Invalid inputs (text quantity, 150% discount, blank price)", sheets: { Orders: withFormulas([ORDERS[0], ["Laptop", "two", 1200, 10, "x"], ["Monitor", 3, 450, 150, "y"], ["Keyboard", 5, "", 20, "z"], ["Headset", 1, 199.99, 5, "w"]]) } },
    noOrders: { label: "Missing Orders sheet", hidden: true, sheets: { Sheet1: [["Item"]] } },
  },
  expectedOutputs: [
    { label: "Toolkit sheet after insertToolkitExamples", dataset: "sample", run: "insertToolkitExamples", table: TOOLKIT, expect: [{ type: "sheetValues", sheet: "Toolkit", values: TOOLKIT }] },
    { label: "Execution log", dataset: "sample", run: "insertToolkitExamples", text: "Wrote 5 example formulas to Toolkit.", expect: [{ type: "log", equals: "Wrote 5 example formulas to Toolkit." }] },
  ],
  config: {
    sheets: ["Orders (input: Item, Qty, Unit Price, Discount %, Customer)", "Toolkit (generated by insertToolkitExamples)"],
    values: [{ key: "Discount range", value: "0–100", note: "Checked in lineTotal_()" }, { key: "Rounding", value: "Cents", note: "Math.round(x × 100) / 100" }],
    scriptProperties: [], folderIds: [], templateIds: [],
    api: "None. Custom functions cannot call services that need authorization.",
  },
  architecture: {
    stages: [
      { id: "cell", label: "Formula in a cell", kind: "data", highlight: "h1", input: "=LINE_TOTAL(B2, C2, D2)", output: "Arguments 2, 1200, 10", methods: ["Cell formula"], text: "Sheets evaluates the arguments and calls your function with their values.", errors: "Typo in the name → #NAME?" },
      { id: "validate", label: "Validate", kind: "validate", highlight: "h2", input: "qty, price, discount", output: "Numbers in range, or an Error", methods: ["typeof", "throw new Error()"], text: "Wrong types or a discount outside 0–100 stop with a message.", errors: "Shows #ERROR! with the message" },
      { id: "compute", label: "Calculate", kind: "process", highlight: "h2", input: "Valid numbers", output: "2160", methods: ["Math.round()"], text: "The total is rounded to cents.", errors: "Floating point without rounding shows 189.9905" },
      { id: "range", label: "Range support", kind: "process", highlight: "h3", input: "2D arrays from B2:B5, C2:C5, D2:D5", output: "[[2160],[1350],[120],[189.99]]", methods: ["Array.isArray()", "Array.map()"], text: "Ranges are processed row by row and a 2D array is returned.", errors: "Cells below not empty → #REF!" },
      { id: "result", label: "Cell result", kind: "output", highlight: "h6", input: "Return value", output: "Value in the cell, or spilled values", methods: ["return"], text: "The value appears in the cell; the spreadsheet is never modified by the function.", errors: "Writing to the sheet → permission error" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Document a custom function", file: "Code.gs", start: "* Calculates quantity × unit price", end: "* @customfunction",
      explain: "The JSDoc comment above a function becomes its help text in Sheets. The first line is the description, each @param names an argument and its type, @return describes the result, and @customfunction tells Sheets to list LINE_TOTAL in formula autocomplete. Without the tag the function still works when typed exactly, but users cannot discover it.",
      why: "A function people cannot find or understand will not be reused.",
      input: "Nothing at run time: Sheets reads this when you type =LIN…", output: "Autocomplete entry LINE_TOTAL(qty, price, discount) with help text",
      methods: ["@customfunction", "@param", "@return"], concepts: ["JSDoc", "discoverability"],
      risks: "The help text is only as accurate as you keep it. Update @param lines when arguments change.",
      modify: "Add an example to the description: \"Example: =LINE_TOTAL(2, 1200, 10) returns 2160\"." },
    { id: "h2", title: "Validate, calculate and round", file: "Code.gs", start: "function lineTotal_(qty, price, discount) {", end: "return Math.round(qty * price",
      explain: "lineTotal_ handles one row. A blank discount cell arrives as \"\", so it becomes 0. typeof checks that all three are numbers; text such as \"two\" throws an Error whose message the cell shows behind #ERROR!. A discount outside 0–100 is rejected too. Finally qty × price × (1 − pct/100) is rounded to cents: 2 × 1200 × 0.9 = 2160.",
      why: "Clear errors at the cell tell the user exactly which input to fix, instead of silently showing a wrong number.",
      input: "qty 2, price 1200, discount 10", output: "2160 (or an Error for invalid input)",
      methods: ["typeof", "throw new Error()", "Math.round()"], concepts: ["input validation", "default values", "rounding"],
      risks: "The trailing underscore makes lineTotal_ private: =lineTotal_(…) in a cell fails with #NAME?.",
      modify: "Allow discounts written as fractions (0.1) by converting values below 1: if (pct > 0 && pct < 1) pct = pct * 100;" },
    { id: "h3", title: "Accept ranges and spill results", file: "Code.gs", start: "if (Array.isArray(qty)) {", end: "return lineTotal_(qty, price, discount);",
      explain: "When the formula passes ranges, qty arrives as [[2],[3],[5],[1]] instead of 2. Array.isArray(qty) detects that, and map() calls lineTotal_ for each row: row[0] is that row's quantity and price[i][0] the matching price. Each result is wrapped in [ ] so the return value is a column: [[2160],[1350],[120],[189.99]], which fills the formula cell and the three cells below it.",
      why: "One formula for a whole column is easier to maintain than a formula copied into every row.",
      input: "B2:B5, C2:C5, D2:D5 as 2D arrays", output: "[[2160],[1350],[120],[189.99]] spilling into 4 rows",
      methods: ["Array.isArray()", "Array.prototype.map()"], concepts: ["2D arrays", "array results", "spilling"],
      risks: "If a cell in the spill area already has a value, Sheets shows #REF! rather than overwriting it.",
      modify: "Support a single discount for every row: Array.isArray(discount) ? discount[i][0] : discount already does this; try =LINE_TOTAL(B2:B5, C2:C5, 10)." },
    { id: "h4", title: "Text helpers: PROPER_NAME and INITIALS", file: "Code.gs", start: "function properName_(value) {", end: "map(word => word[0].toUpperCase()).join(\"\");",
      explain: "properName_ converts the value to a string, trims it, collapses repeated spaces, lower-cases it and capitalizes the first letter of each word: \"  ada   lovelace \" → \"Ada Lovelace\". INITIALS splits on runs of whitespace, drops empty pieces with filter(Boolean), takes the first character of each word in upper case and joins them: \"GRACE HOPPER\" → \"GH\".",
      why: "Readable names like =PROPER_NAME(E2) replace nested built-in formulas like =PROPER(TRIM(E2)).",
      input: "\"  ada   lovelace \" / \"GRACE HOPPER\"", output: "\"Ada Lovelace\" / \"GH\"",
      methods: ["String.prototype.trim()", "String.prototype.split()", "Array.prototype.filter()", "Array.prototype.join()"], concepts: ["string processing", "chaining"],
      risks: "Title case changes names such as \"McDonald\" to \"Mcdonald\".",
      modify: "Make INITIALS add dots: join(\".\") + \".\" gives \"G.H.\"." },
    { id: "h5", title: "Range processing: COUNT_ABOVE and WEIGHTED_AVERAGE", file: "Code.gs", start: "function COUNT_ABOVE(range, threshold) {", end: "return total / weightSum;",
      explain: "COUNT_ABOVE flattens the range into one list and counts the numbers above the threshold, so text and blank cells are ignored: quantities 2, 3, 5, 1 above 2 → 2. WEIGHTED_AVERAGE flattens both ranges, checks they are the same size, adds value × weight and the weights for numeric pairs, and divides: (1200×2 + 450×3 + 30×5 + 199.99×1) / 11 = 372.7263…, shown as 372.73 with ROUND.",
      why: "These replace hard-to-read SUMPRODUCT and COUNTIF combinations with named, validated functions.",
      input: "B2:B5 and 2 / C2:C5 and B2:B5", output: "2 / 372.7263…",
      methods: ["Array.prototype.flat()", "Array.prototype.filter()", "Array.prototype.forEach()"], concepts: ["aggregation", "guarding division by zero"],
      risks: "Dividing by zero weights would give NaN or Infinity; the function throws a clear error instead.",
      modify: "Add an optional third argument to COUNT_ABOVE to count values below instead." },
    { id: "h6", title: "Write example formulas (a normal function)", file: "Code.gs", start: "function insertToolkitExamples() {", end: "console.log(\"Wrote \"",
      explain: "insertToolkitExamples is not a custom function: you run it from the editor, so it may change the spreadsheet. It checks that Orders exists, gets or creates the Toolkit sheet, clears it and writes a 6 × 4 array in one setValues() call. Strings that start with = are stored as formulas, and Sheets then calls the custom functions to fill in the results.",
      why: "It shows every function working and gives users ready-made examples to copy.",
      input: "The Orders sheet", output: "Toolkit!A1:D6 with formulas and their results; log \"Wrote 5 example formulas to Toolkit.\"",
      methods: ["Spreadsheet.insertSheet()", "Sheet.clearContents()", "Range.setValues()"], concepts: ["formulas as strings", "custom vs normal functions"],
      risks: "clearContents() wipes the Toolkit sheet each run; keep your own notes elsewhere.",
      modify: "Add a row that demonstrates an error: [\"Invalid input\", \"=LINE_TOTAL(\\\"two\\\", 10, 0)\", \"\", \"\"]." },
  ],
  buildSteps: [
    { title: "Load the orders", action: "Open the Data tab and load the Orders with LINE_TOTAL formulas dataset.", control: "Load Sample Data", data: "Orders: Item, Qty, Unit Price, Discount %, Customer; column F has =LINE_TOTAL(B2, C2, D2) formulas.", expected: "Orders shows 4 orders; column F shows #NAME? or blanks until the function exists.", explain: "The formulas call a function you have not written yet.", checkpoint: { label: "Orders has a header and 4 orders", noCode: true, expect: [{ type: "rowCount", sheet: "Orders", rows: 5 }] } },
    { title: "Write LINE_TOTAL", action: "Return qty × price minus the discount, rounded to cents. Click Check Step (it recalculates the formulas).", control: "Check Step", code: STAGE2, expected: "Orders!F2 shows 2160.", explain: "Sheets passes the cell values as arguments.", checkpoint: { label: "F2 = 2160", cases: [{ dataset: "formulas", recalc: true, expect: [{ type: "cell", sheet: "Orders", a1: "F2", value: 2160 }, { type: "cell", sheet: "Orders", a1: "F5", value: 189.99 }] }] } },
    { title: "Validate the inputs", action: "Move the calculation into lineTotal_() and throw clear errors for non-numbers and discounts outside 0–100. Click Check Step.", control: "Check Step", code: STAGE3, expected: "With the invalid dataset, F2 shows #ERROR! with \"LINE_TOTAL needs numbers…\" and F3 with \"Discount must be between 0 and 100.\"", explain: "Errors thrown in a custom function appear in the cell.", checkpoint: { label: "Invalid inputs show clear errors", cases: [{ dataset: "invalid", recalc: true, expect: [{ type: "cellError", sheet: "Orders", a1: "F2", includes: "LINE_TOTAL needs numbers" }, { type: "cellError", sheet: "Orders", a1: "F3", includes: "Discount must be between 0 and 100." }] }] } },
    { title: "Support ranges", action: "If qty is an array, return one [total] per row. Click Check Step.", control: "Check Step", code: STAGE4, expected: "H2:H5 shows 2160, 1350, 120, 189.99 from one formula.", explain: "A returned 2D array spills into the cells below.", checkpoint: { label: "The H2 formula spills 4 totals", cases: [{ dataset: "formulas", recalc: true, expect: [{ type: "cell", sheet: "Orders", a1: "H3", value: 1350 }, { type: "cell", sheet: "Orders", a1: "H5", value: 189.99 }] }] } },
    { title: "Add the text helpers", action: "Add PROPER_NAME and INITIALS. Click Check Step (it types =PROPER_NAME(E2) and =INITIALS(E3) into G2 and G3).", control: "Check Step", code: STAGE5, expected: "G2 shows Ada Lovelace and G3 shows GH.", explain: "Each helper is a small, testable function.", checkpoint: { label: "Names are tidied", cases: [{ dataset: "formulas", recalc: true, ops: [{ op: "setCell", sheet: "Orders", a1: "G2", value: "=PROPER_NAME(E2)" }, { op: "setCell", sheet: "Orders", a1: "G3", value: "=INITIALS(E3)" }], expect: [{ type: "cell", sheet: "Orders", a1: "G2", value: "Ada Lovelace" }, { type: "cell", sheet: "Orders", a1: "G3", value: "GH" }] }] } },
    { title: "Finish the toolkit", action: "Add COUNT_ABOVE, WEIGHTED_AVERAGE and insertToolkitExamples (complete source). Run insertToolkitExamples with Check Step.", control: "Check Step", code: "@solution", expected: "The Toolkit sheet shows all five examples with results.", explain: "A normal function writes formulas; the custom functions compute them.", checkpoint: { label: "Toolkit matches the expected table", cases: [{ dataset: "sample", run: "insertToolkitExamples", expect: [{ type: "sheetValues", sheet: "Toolkit", values: TOOLKIT }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = (sheets.Orders || []).slice(1);
  const steps = [{ label: "Formula =LINE_TOTAL(B2:B5, C2:C5, D2:D5)", detail: "Sheets passes three 2D arrays of " + rows.length + " rows", state: "qty = " + JSON.stringify(rows.map(r => [r[1]])) }];
  const out = [];
  rows.forEach((r, i) => {
    const [item, qty, price, disc] = r; const pct = disc === "" ? 0 : disc;
    if (typeof qty !== "number" || typeof price !== "number" || typeof pct !== "number") { out.push(["#ERROR!"]); steps.push({ label: "Row " + (i + 2) + " " + item, detail: "not all numbers → throws", state: JSON.stringify(out) }); return; }
    const raw = qty * price * (1 - pct / 100); const t = Math.round(raw * 100) / 100; out.push([t]);
    steps.push({ label: "Row " + (i + 2) + " " + item, detail: qty + " × " + price + " × (1 − " + pct + "/100) = " + raw + " → " + t, state: "result so far " + JSON.stringify(out) });
  });
  steps.push({ label: "Return", detail: "the 2D array spills into " + out.length + " cells", state: JSON.stringify(out) });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Change a discount", start: "formulas", predict: { question: "Laptop's discount changes from 10 to 25. What does F2 show?", choices: ["2160", "1800", "2400", "900"], answer: "1800" }, change: "Set Orders!D2 to 25.", ops: [{ op: "setCell", sheet: "Orders", a1: "D2", value: 25 }], expected: "F2 = 1800 and H2 = 1800.", expect: [{ type: "cell", sheet: "Orders", a1: "F2", value: 1800 }, { type: "cell", sheet: "Orders", a1: "H2", value: 1800 }], explain: "Custom functions recalculate when their arguments change: 2 × 1200 × 0.75 = 1800." },
    { id: "e2", title: "Type a new formula", start: "formulas", predict: { question: "Type =INITIALS(E2) into G2. What appears?", choices: ["AL", "al", "A", "#NAME?"], answer: "AL" }, change: "Set Orders!G2 to =INITIALS(E2).", ops: [{ op: "setCell", sheet: "Orders", a1: "G2", value: "=INITIALS(E2)" }], expected: "G2 = AL.", expect: [{ type: "cell", sheet: "Orders", a1: "G2", value: "AL" }], explain: "\"  ada   lovelace \" is trimmed and split on runs of spaces before the first letters are taken." },
    { id: "e3", title: "Enter an invalid quantity", start: "formulas", predict: { question: "Monitor's quantity becomes the text three. What does F3 show?", choices: ["0", "#ERROR!", "1350", "three"], answer: "#ERROR!" }, change: "Set Orders!B3 to three.", ops: [{ op: "setCell", sheet: "Orders", a1: "B3", value: "three" }], expected: "F3 shows #ERROR! with \"LINE_TOTAL needs numbers…\"", expect: [{ type: "cellError", sheet: "Orders", a1: "F3", includes: "LINE_TOTAL needs numbers" }], explain: "The thrown Error becomes the cell's error message, pointing at the bad input." },
    { id: "e4", title: "Block a spill", start: "formulas", predict: { question: "Type a note into J3, then =LINE_TOTAL(B2:B5, C2:C5, D2:D5) into J2. What does J2 show?", choices: ["2160", "#REF!", "The note is overwritten", "#NAME?"], answer: "#REF!" }, change: "Set J3 to a note and J2 to the range formula.", ops: [{ op: "setCell", sheet: "Orders", a1: "J3", value: "note" }, { op: "setCell", sheet: "Orders", a1: "J2", value: "=LINE_TOTAL(B2:B5, C2:C5, D2:D5)" }], expected: "J2 shows #REF! and the note is kept.", expect: [{ type: "cell", sheet: "Orders", a1: "J2", value: "#REF!" }, { type: "cell", sheet: "Orders", a1: "J3", value: "note" }], explain: "An array result never overwrites existing data; clear the cells below and it spills again." },
    { id: "e5", title: "Change the logic: whole-dollar rounding", start: "formulas", predict: { question: "Round to whole dollars instead of cents. What does the Headset total (F5) become?", choices: ["189.99", "190", "189", "200"], answer: "190" }, change: "Edit lineTotal_: return Math.round(qty * price * (1 - pct / 100));", patches: [{ file: "Code.gs", find: "  return Math.round(qty * price * (1 - pct / 100) * 100) / 100;", replace: "  return Math.round(qty * price * (1 - pct / 100));" }], expected: "F5 = 190.", expect: [{ type: "cell", sheet: "Orders", a1: "F5", value: 190 }], explain: "Every formula that uses LINE_TOTAL changes at once: that is the advantage of one shared function." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the toolkit", objective: "Predict results and identify how custom functions are found.", instructions: "Use the Code tab and the trace, then answer and click Verify.", starter: { dataset: "formulas" }, expected: "All three answers correct.", hints: ["2 × 1200 × 0.9.", "Look at the last line of the JSDoc block.", "Its name ends with an underscore."], verify: { answers: [{ q: "What does =LINE_TOTAL(2, 1200, 10) return?", accept: ["2160"] }, { q: "Which JSDoc tag lists a function in formula autocomplete?", accept: ["@customfunction", "customfunction"] }, { q: "Which helper does LINE_TOTAL call for each row?", accept: ["lineTotal_", "lineTotal_()"] }] }, solution: { text: "2160; @customfunction; lineTotal_ (private because of the trailing underscore)." }, explanation: "Private helpers keep the formula list short and the logic testable." },
    { id: "x2", kind: "modify", title: "Count values at or above the threshold", objective: "Change a requirement in a range function.", instructions: "Change COUNT_ABOVE so values equal to the threshold are counted too. Verify types =COUNT_ABOVE(B2:B5, 2) into G2.", starter: { dataset: "formulas", code: "solution" }, expected: "G2 = 3 (quantities 2, 3 and 5).", hints: ["Find the comparison in COUNT_ABOVE.", "> means strictly greater.", "Use >= instead."], verify: { cases: [{ dataset: "formulas", recalc: true, ops: [{ op: "setCell", sheet: "Orders", a1: "G2", value: "=COUNT_ABOVE(B2:B5, 2)" }], expect: [{ type: "cell", sheet: "Orders", a1: "G2", value: 3 }] }] }, solution: { patches: [{ file: "Code.gs", find: 'typeof v === "number" && v > threshold', replace: 'typeof v === "number" && v >= threshold' }] }, explanation: "Boundary rules (> versus >=) are a common source of off-by-one errors. Decide them explicitly and test them." },
    { id: "x3", kind: "build", title: "Add a TAX function", objective: "Implement a new range-aware custom function.", instructions: "Add TAX(amount, rate) with JSDoc and @customfunction: amount × rate / 100 rounded to cents, rejecting non-numbers, and returning one [tax] per row for ranges. Verify types =TAX(F2:F5, 13) into G2.", starter: { dataset: "formulas", code: "solution" }, expected: "G2:G5 = 280.8, 175.5, 15.6, 24.7.", hints: ["Copy the structure of LINE_TOTAL.", "For ranges: return amount.map(row => [TAX(row[0], rate)]);", "Math.round(amount * rate) / 100 rounds to cents."], verify: { cases: [{ dataset: "formulas", recalc: true, ops: [{ op: "setCell", sheet: "Orders", a1: "G2", value: "=TAX(F2:F5, 13)" }], expect: [{ type: "cell", sheet: "Orders", a1: "G2", value: 280.8 }, { type: "cell", sheet: "Orders", a1: "G5", value: 24.7 }] }, { dataset: "formulas", recalc: true, ops: [{ op: "setCell", sheet: "Orders", a1: "G2", value: "=TAX(\"x\", 13)" }], expect: [{ type: "cellError", sheet: "Orders", a1: "G2", includes: "TAX needs numbers", label: "Text input is rejected" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/**\n * Writes example formulas", replace: TAX_FN }] }, explanation: "A function can call itself for each row (TAX(row[0], rate)), which keeps the single-value and range paths consistent." },
    { id: "x4", kind: "test", title: "Test the discount limit", objective: "Write a test that catches a missing validation rule.", instructions: "Add a test: calling LINE_TOTAL(1, 100, 150) must throw \"Discount must be between 0 and 100.\" Verify runs your tests on the real code and on a version without the range check.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails at least one test.", hints: ["Copy the \"rejects text quantities\" test.", "Capture e.message in a try/catch.", "assertEqual_(message, \"Discount must be between 0 and 100.\");"], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (pct < 0 || pct > 100) {\n    throw new Error(\"Discount must be between 0 and 100.\");\n  }\n", replace: "" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the missing check" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: '    test_("PROPER_NAME and INITIALS clean names"', replace: "    test_(\"LINE_TOTAL rejects discounts above 100\", () => {\n      let message = \"\";\n      try { LINE_TOTAL(1, 100, 150); } catch (e) { message = e.message; }\n      assertEqual_(message, \"Discount must be between 0 and 100.\");\n    }),\n    test_(\"PROPER_NAME and INITIALS clean names\"" }] }, explanation: "Without the check, a 150% discount returns −50: a silent, wrong number. The test makes the rule permanent." },
    { id: "x5", kind: "extend", title: "Find the top item", objective: "Combine two ranges in a new function.", instructions: "Add TOP_ITEM(items, totals) that returns the item with the largest numeric total. Verify types =TOP_ITEM(A2:A5, F2:F5) into G2.", starter: { dataset: "formulas", code: "solution" }, expected: "G2 = Laptop.", hints: ["Loop over items with forEach((row, i) => ...).", "Compare totals[i][0] with the best so far.", "Start bestTotal at -Infinity."], verify: { cases: [{ dataset: "formulas", recalc: true, ops: [{ op: "setCell", sheet: "Orders", a1: "G2", value: "=TOP_ITEM(A2:A5, F2:F5)" }], expect: [{ type: "cell", sheet: "Orders", a1: "G2", value: "Laptop" }] }, { dataset: "formulas", recalc: true, ops: [{ op: "setCell", sheet: "Orders", a1: "D2", value: 80 }, { op: "setCell", sheet: "Orders", a1: "G2", value: "=TOP_ITEM(A2:A5, F2:F5)" }], expect: [{ type: "cell", sheet: "Orders", a1: "G2", value: "Monitor", label: "With an 80% Laptop discount, Monitor is top" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/**\n * Writes example formulas", replace: TOP_FN }] }, explanation: "Formulas can depend on other custom-function results (F2:F5), and Sheets recalculates them in order." },
  ],
  investigations: [
    { id: "d1", title: "#NAME? in every row", scenario: "A colleague typed the formulas by hand. Column F shows #NAME? on every order, but the code looks fine.", start: "formulas", ops: [2, 3, 4, 5].map(r => ({ op: "setCell", sheet: "Orders", a1: "F" + r, value: "=LINE_TOTALS(B" + r + ", C" + r + ", D" + r + ")" })), expected: "Line totals 2160, 1350, 120, 189.99.", actual: "Every F cell shows #NAME? Unknown function: LINE_TOTALS.", symptoms: ["#NAME? rather than #ERROR!.", "The H2 range formula works.", "No error in the editor."], objective: "Find why Sheets cannot find the function.", hints: ["#NAME? means the function name is unknown.", "Compare the formula with the function name letter by letter.", "Fix the formulas in column F."], cause: { question: "What is the cause?", options: ["The script is not authorized", "The formulas call LINE_TOTALS, but the function is LINE_TOTAL", "Custom functions cannot read numbers", "Column F is protected"], answer: 1 }, verify: { note: "Fix the formulas in column F (Data tab), then Verify Fix.", cases: [{ useCurrentState: true, recalc: true, expect: [{ type: "cell", sheet: "Orders", a1: "F2", value: 2160 }, { type: "cell", sheet: "Orders", a1: "F5", value: 189.99 }] }] }, fix: { ops: [2, 3, 4, 5].map(r => ({ op: "setCell", sheet: "Orders", a1: "F" + r, value: "=LINE_TOTAL(B" + r + ", C" + r + ", D" + r + ")" })) }, explanation: "#NAME? is Sheets saying it has no function with that name. #ERROR! would mean the function ran and threw.", prevention: "Use autocomplete (thanks to @customfunction) instead of typing names from memory." },
    { id: "d2", title: "Permission error in a formula", scenario: "Someone made LINE_TOTAL also write \"Discount applied\" to G1 so reviewers notice discounts. Now every total shows an error.", start: "formulas", patches: [{ file: "Code.gs", find: "  return Math.round(qty * price * (1 - pct / 100) * 100) / 100;", replace: "  if (pct > 0) {\n    SpreadsheetApp.getActiveSheet().getRange(\"G1\").setValue(\"Discount applied\");\n  }\n  return Math.round(qty * price * (1 - pct / 100) * 100) / 100;" }], expected: "Totals 2160, 1350, 120, 189.99.", actual: "Discounted rows show #ERROR! You do not have permission to call Range.setValue.", symptoms: ["Only rows with a discount fail.", "The Monitor row (0%) still works.", "The message mentions permission."], objective: "Find why the function is not allowed to run.", hints: ["Which rows fail? What do they have in common?", "Custom functions are read-only.", "Remove the write; flag discounts with a separate formula or conditional formatting instead."], cause: { question: "What is the cause?", options: ["The user lacks edit access", "Custom functions cannot change the spreadsheet; setValue() is not allowed inside them", "G1 is outside the range", "Discounts must be integers"], answer: 1 }, verify: { note: "Remove the setValue code from lineTotal_, then Verify Fix.", cases: [{ dataset: "formulas", recalc: true, expect: [{ type: "cell", sheet: "Orders", a1: "F2", value: 2160 }, { type: "cell", sheet: "Orders", a1: "F4", value: 120 }] }] }, fix: { solution: true }, explanation: "Custom functions run with no authorization and only return values. Any set*() call throws a permission error, which the cell displays.", prevention: "Keep custom functions pure: inputs in, value out. Put changes in a normal function run from a menu or trigger." },
    { id: "d3", title: "The range totals that are all wrong", scenario: "After an edit, the single-cell formulas in F are correct but the H2 range formula shows different numbers for every row except the first.", start: "formulas", patches: [{ file: "Code.gs", find: "lineTotal_(row[0], price[i][0],", replace: "lineTotal_(row[0], price[0][0]," }], expected: "H2:H5 = 2160, 1350, 120, 189.99.", actual: "H2:H5 shows 2160, 3600, 4800, 1140 (every row uses the Laptop price).", symptoms: ["Column F is correct.", "H2 is correct; H3:H5 are not.", "Each wrong value equals qty × 1200 minus its discount."], objective: "Find the indexing bug in the range branch.", hints: ["Only the range branch is involved.", "Which row of price is read for row i?", "price[0][0] is always the first price."], cause: { question: "What is the cause?", options: ["Spilling reorders the rows", "The range branch reads price[0][0] for every row instead of price[i][0]", "Discounts are applied twice", "flat() was removed"], answer: 1 }, verify: { note: "Fix the index in LINE_TOTAL, then Verify Fix.", cases: [{ dataset: "formulas", recalc: true, expect: [{ type: "cell", sheet: "Orders", a1: "H3", value: 1350 }, { type: "cell", sheet: "Orders", a1: "H4", value: 120 }] }] }, fix: { patches: [{ file: "Code.gs", find: "lineTotal_(row[0], price[0][0],", replace: "lineTotal_(row[0], price[i][0]," }] }, explanation: "row comes from qty, but price is a separate array. Row i of price is price[i]; price[0] is always the first row.", prevention: "Test the range path with different values in every row (Tests.gs does), not just the first row." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "What is a custom function in Apps Script?", options: ["A script function that a spreadsheet cell can call in a formula", "A built-in Sheets function such as SUM", "A function that runs on a timer", "A function that edits other cells"], answer: 0, explain: "Any top-level function can be used in a formula; @customfunction adds it to autocomplete.", misconception: "Custom functions cannot edit cells; they only return values.", codeRef: "h1", concept: "Custom functions" },
    { id: "q2", category: "concept", type: "mc", q: "Why does lineTotal_ end with an underscore?", options: ["It makes the function private, so it cannot be called from a cell or listed in the editor's run menu", "It makes it faster", "It is required for helpers", "It marks it as a test"], answer: 0, explain: "Trailing underscores hide functions from the run menu, autocomplete and cell formulas.", misconception: "It still works when called from other script functions.", codeRef: "h2", concept: "Private functions" },
    { id: "q3", category: "method", type: "mc", q: "What does a custom function receive when the formula is =LINE_TOTAL(B2:B5, C2:C5, D2:D5)?", options: ["Three 2D arrays of values", "Three Range objects", "Twelve separate numbers", "The A1 strings \"B2:B5\"…"], answer: 0, explain: "Sheets passes range values as arrays of rows, never Range objects.", misconception: "You cannot call getRange() on the argument.", codeRef: "h3", concept: "Range arguments" },
    { id: "q4", category: "method", type: "multi", q: "Which are true about custom functions? Select all that apply.", options: ["They cannot call setValue()", "A thrown Error shows as #ERROR! in the cell", "They can send email with GmailApp", "A returned 2D array fills neighboring cells"], answer: [0, 1, 3], explain: "They are read-only and cannot use services needing authorization; errors and arrays behave as described.", misconception: "Gmail requires authorization, which custom functions never get.", codeRef: "h6", concept: "Restrictions" },
    { id: "q5", category: "prediction", type: "predict", q: "What does =LINE_TOTAL(3, 450, \"\") return?", answer: "1350", accept: ["1350", "1,350"], explain: "A blank discount becomes 0, so 3 × 450 = 1350.", misconception: "A blank is not an error here because the code defaults it.", codeRef: "h2", concept: "Defaults" },
    { id: "q6", category: "prediction", type: "predict", q: "What does =COUNT_ABOVE(B2:B5, 2) return for quantities 2, 3, 5 and 1?", answer: "2", accept: ["2", "two"], explain: "Only 3 and 5 are greater than 2.", misconception: "2 is not greater than 2.", codeRef: "h5", concept: "Comparison" },
    { id: "q7", category: "debugging", type: "error", q: "A formula shows #NAME?. What is the most likely cause?", options: ["The function name in the formula does not match any function (or it ends with _)", "The function threw an Error", "An argument is text", "The spill area is blocked"], answer: 0, explain: "#NAME? means unknown function. A thrown error gives #ERROR!; a blocked spill gives #REF!.", misconception: "Each error code points to a different stage of evaluation.", codeRef: "h1", concept: "Error codes" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is insertToolkitExamples a normal function instead of a custom function?", options: ["It changes the spreadsheet, which custom functions are not allowed to do", "Normal functions are faster", "Custom functions cannot use arrays", "It needs a menu"], answer: 0, explain: "Writing formulas means calling setValues(), which requires a normal execution with authorization.", misconception: "The same file can hold both kinds of functions.", codeRef: "h6", concept: "Custom vs normal functions" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the range branch so each row uses its own price: lineTotal_(row[0], price[____][0], …)", answer: "i", accept: ["i"], explain: "map((row, i) => …) gives the index i of the current row.", misconception: "price[0] would reuse the first row.", codeRef: "h3", concept: "Indexing" },
    { id: "q10", category: "transfer", type: "short", q: "When should you write a custom function instead of a long built-in formula?", answer: "When the logic is reused in many places, is hard to read as a formula, or needs validation and clear error messages; a named function is easier to understand, test and fix in one place.", rubric: ["Mentions reuse or one place to fix", "Mentions readability", "Mentions validation, testing or clear errors"], explain: "Built-in formulas are faster for simple cases; custom functions win for repeated, complex or validated logic.", misconception: "Custom functions are slower than built-ins and should not replace simple SUMs.", codeRef: "h2", concept: "Design choice" },
  ],
  prompts: prompts({
    app: "Custom function toolkit", focus: "how a range argument becomes a 2D array and how the result spills",
    planVars: { FORMULAS: "=B2*C2*(1-D2/100) and =PROPER(TRIM(E2))" },
    planTask: "I keep copying these long formulas across my spreadsheet: {{FORMULAS}}. I want Google Apps Script custom functions that replace them, with clear errors for bad input and support for whole-column ranges.",
    modifyVars: { FUNCTIONS: "MARGIN(price, cost) as a percentage; DAYS_BETWEEN(start, end) for dates; both range-aware" },
    modifyTask: "Add these custom functions: {{FUNCTIONS}}. Each needs JSDoc with @customfunction, input validation with clear messages and range support.",
    modifyTitle: "Add new custom functions", modifyWhen: "When you need another reusable formula.",
    symptom: "A custom function shows #ERROR! only for some rows",
    constraints: "Custom functions must stay read-only; existing results for the sample orders must not change",
  }),
  tests: [
    { id: "t1", name: "insertToolkitExamples writes the expected Toolkit sheet", kind: "local", dataset: "sample", run: "insertToolkitExamples", expect: [{ type: "sheetValues", sheet: "Toolkit", values: TOOLKIT }], explain: "All five functions return the documented results." },
    { id: "t2", name: "LINE_TOTAL formulas in every row", kind: "local", dataset: "formulas", recalc: true, expect: [{ type: "sheetValues", sheet: "Orders", range: "F1:F5", values: TOTALS }], explain: "Formula evaluation with cell arguments, including rounding 189.9905 → 189.99." },
    { id: "t3", name: "Range formula spills one total per row", kind: "local", dataset: "formulas", recalc: true, expect: [{ type: "sheetValues", sheet: "Orders", range: "H2:H5", values: [[2160], [1350], [120], [189.99]] }], explain: "2D array return values." },
    { id: "t4", name: "Invalid inputs show clear cell errors", kind: "local", dataset: "invalid", recalc: true, expect: [{ type: "cellError", sheet: "Orders", a1: "F2", includes: "LINE_TOTAL needs numbers" }, { type: "cellError", sheet: "Orders", a1: "F3", includes: "Discount must be between 0 and 100." }, { type: "cellError", sheet: "Orders", a1: "F4", includes: "LINE_TOTAL needs numbers" }, { type: "cell", sheet: "Orders", a1: "F5", value: 189.99 }], explain: "Text quantity, 150% discount and blank price each fail; the valid row still works." },
    { id: "t5", name: "insertToolkitExamples needs the Orders sheet", kind: "local", dataset: "noOrders", run: "insertToolkitExamples", expect: [{ type: "throws", message: "Orders sheet not found." }, { type: "sheetExists", sheet: "Toolkit", not: true }], explain: "Missing input fails early." },
    { id: "t6", name: "Running insertToolkitExamples twice does not duplicate rows", kind: "local", dataset: "sample", runs: ["insertToolkitExamples", "insertToolkitExamples"], expect: [{ type: "rowCount", sheet: "Toolkit", rows: 6 }], explain: "Repeated execution." },
    { id: "t7", name: "Orders is never modified", kind: "local", dataset: "larger", run: "insertToolkitExamples", expect: [{ type: "unchanged", sheet: "Orders" }, { type: "cell", sheet: "Toolkit", a1: "B5", value: 2 }], explain: "Larger dataset: the examples still use rows 2–5, so the count stays 2, and the 10 orders are untouched." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests call the functions directly." },
    { id: "t9", name: "Private helpers cannot be used in a cell", kind: "local", dataset: "formulas", recalc: true, ops: [{ op: "setCell", sheet: "Orders", a1: "J2", value: "=lineTotal_(2, 10, 0)" }], expect: [{ type: "cellError", sheet: "Orders", a1: "J2", includes: "private" }], explain: "Names ending in _ are hidden from formulas (simulated platform rule)." },
    { id: "t10", name: "Setup does not overwrite an existing Orders sheet", kind: "local", dataset: "sample", run: "setupOrdersSheet", expect: [{ type: "return", value: "skipped" }, { type: "unchanged", sheet: "Orders" }], explain: "Setup functions must detect existing resources." },
    { id: "t11", name: "Setup then examples produces the expected Toolkit", kind: "local", dataset: "noOrders", runs: ["setupOrdersSheet", "insertToolkitExamples"], expect: [{ type: "sheetValues", sheet: "Toolkit", values: TOOLKIT }], explain: "The setup data matches the sample." },
    { id: "t12", name: "Real Sheets: autocomplete, Loading… and recalculation", kind: "manual", manual: "In a real Google Sheet, type =LIN in a cell and confirm LINE_TOTAL appears in autocomplete with its help text. Enter the formulas, change an argument and confirm the result updates (Loading… may show briefly). Type =lineTotal_(1,1,0) and confirm it is not found.", explain: "Autocomplete, server-side execution and caching are platform behavior." },
  ],
  extension: {
    title: "Currency and date toolkit",
    brief: "Extend the toolkit with functions your team actually repeats: currency conversion with a rate table, business days between dates and a status label from a date.",
    requirements: ["CONVERT_CURRENCY(amount, rateRange, code) looks the rate up in a two-column range you pass in (no external API).", "BUSINESS_DAYS(start, end) counts Monday–Friday days between two dates.", "DUE_STATUS(date) returns Overdue, Due soon (within 7 days) or OK.", "Every function validates input, has JSDoc with @customfunction and works on ranges.", "Tests.gs covers each function, including a boundary case."],
    acceptance: ["=BUSINESS_DAYS(DATE(2026,3,16), DATE(2026,3,23)) returns 6 (inclusive) or 5 (exclusive); document which.", "Invalid inputs show clear #ERROR! messages.", "All existing tests still pass."],
    hints: ["Dates arrive as Date objects; check value instanceof Date.", "Use getDay() for weekdays (0 = Sunday).", "Custom functions cannot call UrlFetchApp without authorization, so pass rates as a range."],
  },
  reflection: ["Which formula do you copy most often in your own spreadsheets, and what would you call it as a custom function?", "Why are custom functions read-only, and how does that shape what they should do?", "What makes an error message in a cell useful to a non-developer?", "When would a built-in formula be the better choice?", "How would you share a toolkit like this with your team?"],
  reliability: {
    runTwice: "Custom functions have no side effects, so recalculating any number of times gives the same results. insertToolkitExamples rewrites Toolkit each run (test t6).",
    missingData: "Blank discount defaults to 0; blank or text quantities and prices show a clear #ERROR!. insertToolkitExamples stops without the Orders sheet.",
    serviceFails: "Custom functions use no services. If Google's servers time out (30-second limit), the cell shows an error and retries on the next recalculation.",
    permissions: "Custom functions need no authorization. insertToolkitExamples needs access to the bound spreadsheet only (@OnlyCurrentDoc).",
    resources: "Only insertToolkitExamples changes anything: it creates or rewrites the Toolkit sheet.",
    recovery: "Fix the input cell and the formula recalculates. Delete Toolkit and rerun insertToolkitExamples to rebuild it.",
  },
  install: boundInstall({
    files: ["Code.gs", "Tests.gs (optional)", "Setup.gs (optional)"],
    data: "Create a sheet named Orders and paste the sample CSV into A1, or run setupOrdersSheet from Setup.gs. Then type =LINE_TOTAL(B2, C2, D2) into F2.",
    run: "insertToolkitExamples",
    verify: "F2 shows 2160. The Toolkit sheet shows 2160, Ada Lovelace, GH, 2, 372.73 and the spilled totals 2160, 1350, 120, 189.99. Typing =LIN shows LINE_TOTAL in autocomplete.",
    troubleshoot: [
      { problem: "#NAME? Unknown function", fix: "Check the spelling, save the script project, and make sure the function name does not end with _. Reload the spreadsheet if a new function is not found." },
      { problem: "#ERROR! You do not have permission to call setValue", fix: "A custom function tried to change the sheet. Remove the write; custom functions can only return values." },
      { problem: "#REF! Array result was not expanded", fix: "Clear the cells below the formula so the results can spill." },
      { problem: "Loading… stays for a long time", fix: "Custom functions run on Google's servers; very large ranges or slow code can hit the 30-second limit. Pass smaller ranges." },
    ],
    reset: "Delete the Toolkit tab and any formulas you typed. Remove the functions from Code.gs to remove them from autocomplete.",
  }),
  recording: {
    hook: "In this lesson we'll turn long, copy-pasted spreadsheet formulas into our own named functions, like =LINE_TOTAL(B2, C2, D2), that validate their input, work on a whole column at once and show up in autocomplete.",
    objectives: ["Write and document a custom function", "Validate input with clear cell errors", "Process ranges and spill results", "Understand the read-only restriction"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Copy-pasted formulas are hard to read and to fix.", expected: "The preview of =LINE_TOTAL results.", action: { tab: "overview" } },
      { title: "Show the orders", show: "Orders with formulas.", click: "Data tab → Orders with LINE_TOTAL formulas", type: "", highlight: "", explain: "Column F calls a function we write in Apps Script.", expected: "Totals 2160, 1350, 120, 189.99.", action: { tab: "data", sheet: "Orders" } },
      { title: "Document the function", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "JSDoc and @customfunction make it discoverable.", expected: "JSDoc highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Validate and round", show: "Card 2.", click: "Next card", type: "", highlight: "h2", explain: "Bad input throws a readable error; money is rounded to cents.", expected: "lineTotal_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Predict", show: "Orders sheet.", click: "", type: "", highlight: "", explain: "Ask: what is =LINE_TOTAL(1, 199.99, 5)? (189.99)", expected: "Viewers predict.", action: { tab: "data", sheet: "Orders" } },
      { title: "Ranges and spilling", show: "Card 3 and the trace.", click: "Next card, Step Through Example", type: "", highlight: "h3", explain: "A range arrives as a 2D array; returning a 2D array fills the cells below.", expected: "Row-by-row totals in the trace.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Text and range helpers", show: "Cards 4 and 5.", click: "Next card twice", type: "", highlight: "h5", explain: "PROPER_NAME, INITIALS, COUNT_ABOVE and WEIGHTED_AVERAGE.", expected: "Helpers highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Run the examples", show: "Run tab.", click: "Run Application, Toolkit sheet", type: "", highlight: "h6", explain: "A normal function writes formulas; the custom functions compute them.", expected: "2160, Ada Lovelace, GH, 2, 372.73.", action: { tab: "run", run: "insertToolkitExamples", sheet: "Toolkit" } },
      { title: "Break an input", show: "Experiment 3.", click: "Experiments → Enter an invalid quantity", type: "three", highlight: "", explain: "The error message points to the bad input.", expected: "#ERROR! LINE_TOTAL needs numbers…", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Add new custom functions", type: "", highlight: "", explain: "Ask AI for new functions, then verify them with tests.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a toolkit of custom functions with documentation, validation and range support, and we've seen why they must stay read-only. Pick the formula you repeat most and turn it into your own function.",
    optional: "Show =lineTotal_(1,1,0) failing with #NAME? to explain private helpers.",
    real: realSteps("Orders", "insertToolkitExamples", "Inspect the Toolkit tab and type =LIN in a cell to see autocomplete."),
  },
  publication: {
    title: "Google Apps Script Tutorial — Build Custom Functions for Google Sheets (Ranges, Errors, Autocomplete)",
    alt: "Write Your Own Google Sheets Functions with Apps Script",
    thumbnail: "A cell showing =LINE_TOTAL(B2, C2, D2) with an autocomplete popup and the result 2160, text \"Your own formulas\".",
    chapters: ["Copy-paste formulas", "The orders data", "JSDoc and @customfunction", "Validate and round", "Ranges and spilling", "Text helpers", "Range helpers", "Run the examples", "Errors in cells", "Extend with AI"],
  },
  officialReferences: [
    { label: "Custom functions in Google Sheets", url: "https://developers.google.com/apps-script/guides/sheets/functions" },
    { label: "Custom function restrictions and optimization", url: "https://developers.google.com/apps-script/guides/sheets/functions#optimization" },
    { label: "JSDoc @customfunction autocomplete", url: "https://developers.google.com/apps-script/guides/sheets/functions#autocomplete" },
    { label: "Private functions (trailing underscore)", url: "https://developers.google.com/apps-script/guides/html/communication#private_functions" },
  ],
  glossary: [
    ["Custom function", "An Apps Script function called from a spreadsheet cell formula. It returns a value and cannot change the spreadsheet."],
    ["@customfunction", "A JSDoc tag that adds a function to Sheets formula autocomplete."],
    ["JSDoc", "A comment format (/** … */ with @param and @return tags) that documents functions."],
    ["Spill", "When a formula returns a 2D array and the values fill the neighboring cells."],
    ["#NAME?", "The cell error for an unknown function name."],
    ["#ERROR!", "The cell error shown when a custom function throws; the message appears on hover."],
    ["#REF!", "Shown when an array result cannot expand because cells are not empty (or a reference is invalid)."],
    ["Private function", "A function whose name ends with _; hidden from the run menu, autocomplete and formulas."],
  ],
};
