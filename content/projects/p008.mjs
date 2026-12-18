// Project 08 — Personal Expense and Budget Tracker. Authored lesson content.
// Source code lives in collections/01-sheets-foundations/project-008-personal-expense-budget-tracker/.
import fs from "node:fs";
import { boundInstall, realSteps, prompts } from "../kit/common.mjs";

const SRC = fs.readFileSync(new URL("../../collections/01-sheets-foundations/project-008-personal-expense-budget-tracker/solution/Code.gs", import.meta.url), "utf8");
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error("p008 stage anchor missing: " + a.slice(0, 50)); return s.replace(a, b); };
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)) + b.length);
const MAIN_TAIL = between(SRC, "  const result = summarizeSpending(expenses, budgets, month, tz);", "  console.log(month + \" \" + JSON.stringify(result.stats));");
const COMPARE = between(SRC, "  // Budgeted categories first", "  return { rows, uncategorized, stats };");
const STATUS_FN = between(SRC, "function budgetStatus(spent, budget, nearLimit) {", "  return \"Under\";\n}");
// Step 4: calculations without writing
const STAGE4 = swap(SRC, MAIN_TAIL, "  const result = summarizeSpending(expenses, budgets, month, tz);\n  console.log(JSON.stringify(result.rows));");
// Step 3: totals per category only
const STAGE3 = swap(swap(swap(STAGE4, COMPARE, "  return { rows: Array.from(spent), uncategorized, stats };"), STATUS_FN, ""), "  console.log(JSON.stringify(result.rows));", "  console.log(JSON.stringify(result.rows) + \" \" + JSON.stringify(result.stats));");
// Step 2: read only
const STAGE2 = SRC.slice(0, SRC.indexOf("  const result = summarizeSpending(")) + "  console.log((expenses.length - 1) + \" expense rows, \" + (budgets.length - 1) + \" budgets, month \" + month);\n}\n\n" + SRC.slice(SRC.indexOf("function readTable_("));

const EXP = [["Date", "Description", "Amount", "Category"], ["2026-02-27", "Grocery run (February)", 70, ""], ["2026-03-02", "FreshMart grocery", 85.4, ""], ["2026-03-03", "Cafe Luna", 12.5, ""], ["2026-03-05", "Uber to airport", 38, ""], ["2026-03-06", "City Hydro", 96.2, "Utilities"], ["2026-03-08", "Supermarket weekly shop", 132.75, ""], ["2026-03-09", "Pizza night", 41, ""], ["2026-03-10", "Concert tickets", 60, ""], ["2026-03-11", "Gas station fuel", 55.3, ""], ["2026-03-11", "Bus pass top-up", 20, ""], ["2026-03-12", "Restaurant birthday dinner", 98, ""], ["2026-03-13", "Internet bill", 75, ""], ["2026-03-14", "Birthday gift", 25, "Gifts"], ["2026-03-15", "Refund pending", "n/a", ""]];
const BUD = [["Category", "Monthly Budget"], ["Groceries", 400], ["Dining", 150], ["Transport", 120], ["Utilities", 200]];
const REPORT = [["Category", "Budget", "Spent", "Remaining", "% Used", "Status"], ["Groceries", 400, 218.15, 181.85, 54.5, "Under"], ["Dining", 150, 151.5, -1.5, 101, "Over"], ["Transport", 120, 113.3, 6.7, 94.4, "Near limit"], ["Utilities", 200, 171.2, 28.8, 85.6, "Under"], ["Gifts", "", 25, "", "", "No budget"], ["Uncategorized", "", 60, "", "", "Review"], ["Total", 870, 739.15, 130.85, 85, ""]];
const REVIEW = [["Date", "Description", "Amount"], ["2026-03-10", "Concert tickets", 60]];
const LOG = '2026-03 {"expenses":12,"otherMonths":1,"invalid":1,"uncategorized":1,"overBudget":1}';
const LARGER = EXP.concat([["2026-03-15", "Phone plan", 45, ""], ["2026-03-15", "Farmers market", 32.1, ""], ["", "", "", ""], ["2026-03-16", "Cinema", 18, ""], ["2026-03-16", "Taxi home", 22, ""], ["2026-04-01", "Pizza (April)", 30, ""], ["2026-03-16", "Coffee", 0, "Dining"]]);
const TOP_FN = `/** Writes this month's three largest expenses with their category. */
function topExpenses() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const month = Utilities.formatDate(new Date(), tz, "yyyy-MM");
  const rows = readTable_(ss, BUDGET_CONFIG.expensesSheet).slice(1)
    .filter(([date, description, amount]) => date instanceof Date && typeof amount === "number" && amount > 0 && Utilities.formatDate(date, tz, "yyyy-MM") === month)
    .sort((a, b) => b[2] - a[2])
    .slice(0, 3)
    .map(([date, description, amount, typed]) => [description, categorize(description, typed, CATEGORY_RULES), amount]);
  writeTable_(ss, "Top Expenses", [["Description", "Category", "Amount"]].concat(rows));
}

function budgetStatus(spent, budget, nearLimit) {`;

export default {
  number: 8,
  difficulty: "Beginner",
  learningMinutes: 60,
  quickVideoMinutes: 7,
  completeVideoMinutes: 17,
  description: "Categorize this month's expenses with keyword rules, total them per category, compare each total with its budget (Under, Near limit, Over) and list the expenses that still need a category.",
  problem: "Spending lives in a long list of transactions. Working out where the money went this month, and which budget is about to run out, means filtering, sorting and adding by hand every time.",
  audience: "Anyone tracking personal or household spending, freelancers, small teams with a petty-cash or project budget.",
  value: "Typed categories are respected, the rest are categorized by editable keyword rules, other months and bad rows are skipped and counted, and anything the rules cannot place goes to a review list instead of disappearing.",
  preview: "After buildBudgetReport runs for March 2026, Budget Report shows Groceries 218.15 of 400 (Under), Dining 151.50 of 150 (Over), Transport 113.30 of 120 (Near limit), Utilities 171.20 of 200, Gifts 25 (No budget) and 60 Uncategorized. The Uncategorized sheet lists the concert tickets.",
  prerequisites: ["Projects 01 and 06 (grouping with a Map, joins) are helpful."],
  services: ["SpreadsheetApp", "Utilities"],
  learningObjectives: [
    "Categorize free-text descriptions with keyword rules kept in configuration.",
    "Let a typed value override an automatic rule.",
    "Filter transactions to the current month with Utilities.formatDate().",
    "Total money values per category without floating-point noise.",
    "Compare actuals with budgets and derive a status with thresholds.",
    "Send unmatched records to a review list instead of hiding them.",
  ],
  concepts: {
    js: [
      { name: "Keyword rules", text: "CATEGORY_RULES maps each category to words; some() and includes() find the first category whose word appears." },
      { name: "Lower-casing before matching", text: "\"FreshMart GROCERY\".toLowerCase() contains \"grocery\"; matching is case-insensitive." },
      { name: "Map for totals", text: "spent.set(category, (spent.get(category) || 0) + amount) groups and sums in one pass." },
      { name: "Rounding money", text: "round2_() keeps totals to cents: 0.1 + 0.2 is 0.30000000000000004 in JavaScript." },
      { name: "instanceof Date", text: "Sheet dates arrive as Date objects; text that only looks like a date does not." },
      { name: "Order of conditions", text: "budgetStatus checks Over before Near limit; the reverse order would hide overspending." },
    ],
    services: [{ name: "SpreadsheetApp", text: "Reads Expenses and Budgets, writes Budget Report and Uncategorized." }, { name: "Utilities", text: "formatDate() turns a date into \"2026-03\" in the spreadsheet's time zone." }],
    classes: [{ name: "Spreadsheet", text: "getSpreadsheetTimeZone() gives the time zone used for month boundaries." }],
    methods: [
      { name: "Utilities.formatDate(date, timeZone, format)", returns: "String", params: "Date, time zone ID, pattern such as \"yyyy-MM\"", text: "Formats a date in a given time zone; used to compare months.", context: "Any", doc: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
      { name: "Spreadsheet.getSpreadsheetTimeZone()", returns: "String", params: "none", text: "The spreadsheet's time zone, for example America/Toronto.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet#getSpreadsheetTimeZone()" },
      { name: "String.prototype.includes()", returns: "boolean", params: "search string", text: "True if the description contains the keyword.", context: "Any", doc: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/includes" },
      { name: "Range.getValues()", returns: "Object[][]", params: "none", text: "Date cells come back as Date objects, numbers as numbers.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
      { name: "Range.setValues(values)", returns: "Range", params: "2D array", text: "Writes each output table in one call.", context: "Not allowed in custom functions", doc: "https://developers.google.com/apps-script/reference/spreadsheet/range#setValues(Object)" },
    ],
    mistakes: [
      "Matching keywords without lower-casing: \"Cafe Luna\" does not contain \"cafe\".",
      "Comparing months with getMonth() alone: March 2025 and March 2026 look the same.",
      "Adding money without rounding: totals like 218.15000000000003 appear.",
      "Checking Near limit before Over: an overspent category is reported as Near limit.",
      "Dropping expenses with no category: the total no longer matches the bank statement.",
    ],
    limitations: [
      "Keyword rules use plain substrings: \"bus\" also matches \"business lunch\". Order and choose keywords carefully.",
      "One currency; amounts must be positive numbers (refunds are not handled).",
      "The month is the simulated or real current month; past months need a setting (see Project 09).",
    ],
  },
  requirements: [
    "Read Expenses (Date, Description, Amount, Category) and Budgets (Category, Monthly Budget).",
    "Count only this month's expenses (yyyy-MM in the spreadsheet time zone); skip and count other months and rows with a bad date or a non-positive amount.",
    "Use the typed Category when present; otherwise the first CATEGORY_RULES category with a keyword in the description; otherwise Uncategorized.",
    "Per category: Budget, Spent, Remaining, % Used and Status (Over above budget, Near limit from 90%, else Under); categories without a budget show No budget; Uncategorized shows Review.",
    "Add a Total row; stop on a duplicate category in Budgets or a missing sheet.",
    "List uncategorized expenses (date, description, amount) on their own sheet and log the counts.",
  ],
  entry: "buildBudgetReport",
  functions: [
    { name: "buildBudgetReport", label: "Build this month's budget report", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupBudget", label: "Create Expenses and Budgets if missing", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Configuration, keyword rules, buildBudgetReport() and the pure summarizeSpending()" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for categorizing, rounding, months and statuses" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the two input sheets with sample data" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone and V8 runtime", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Expenses",
  outputSheet: "Budget Report",
  datasets: {
    sample: { label: "Sample (14 expenses, 4 budgets)", sheets: { Expenses: EXP, Budgets: BUD } },
    larger: { label: "Larger dataset (21 rows, April and zero amounts)", sheets: { Expenses: LARGER, Budgets: BUD } },
    invalid: { label: "Duplicate category in Budgets", sheets: { Expenses: EXP, Budgets: BUD.concat([["Dining", 100]]) } },
    noExpenses: { label: "No expenses yet", sheets: { Expenses: [EXP[0]], Budgets: BUD } },
    noBudgets: { label: "Missing Budgets sheet", hidden: true, sheets: { Expenses: EXP } },
  },
  expectedOutputs: [
    { label: "Budget Report sheet", dataset: "sample", run: "buildBudgetReport", table: REPORT, expect: [{ type: "sheetValues", sheet: "Budget Report", values: REPORT }] },
    { label: "Uncategorized sheet", dataset: "sample", run: "buildBudgetReport", table: REVIEW, expect: [{ type: "sheetValues", sheet: "Uncategorized", values: REVIEW }] },
    { label: "Execution log", dataset: "sample", run: "buildBudgetReport", text: LOG, expect: [{ type: "log", equals: LOG }] },
  ],
  config: {
    sheets: ["Expenses (input)", "Budgets (input)", "Budget Report (generated)", "Uncategorized (generated)"],
    values: [{ key: "BUDGET_CONFIG.nearLimit", value: "0.9", note: "Near limit from 90% of the budget" }, { key: "CATEGORY_RULES", value: "Groceries, Dining, Transport, Utilities keywords", note: "first match wins" }],
    scriptProperties: [], folderIds: [], templateIds: [],
    api: "None. This project uses only the Spreadsheet and Utilities services.",
  },
  architecture: {
    stages: [
      { id: "read", label: "Read and pick the month", kind: "data", highlight: "h1", input: "Expenses, Budgets, today", output: "Two tables and \"2026-03\"", methods: ["getValues()", "Utilities.formatDate()"], text: "The month is formatted in the spreadsheet's time zone.", errors: "Budgets sheet not found." },
      { id: "filter", label: "Filter rows", kind: "validate", highlight: "h2", input: "Expense rows", output: "This month's valid expenses", methods: ["instanceof Date", "formatDate()"], text: "Bad dates and amounts, and other months, are counted and skipped.", errors: "Date typed as text → invalid" },
      { id: "categorize", label: "Categorize", kind: "process", highlight: "h3", input: "Description + typed category", output: "Groceries, Dining, … or Uncategorized", methods: ["toLowerCase()", "includes()", "find()"], text: "Typed category first, then keyword rules.", errors: "Case-sensitive matching → many Uncategorized" },
      { id: "compare", label: "Compare with budgets", kind: "process", highlight: "h4", input: "Totals per category + budgets", output: "Remaining, % used, status", methods: ["budgetStatus()"], text: "Over, Near limit or Under.", errors: "Wrong order of checks hides Over" },
      { id: "output", label: "Report and review list", kind: "output", highlight: "h5", input: "Rows, uncategorized", output: "Budget Report and Uncategorized", methods: ["setValues()"], text: "Two tables, both rebuilt each run.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Which month is this?", file: "Code.gs", start: "  const tz = ss.getSpreadsheetTimeZone();", end: "  const month = Utilities.formatDate(new Date(), tz, \"yyyy-MM\");",
      explain: "new Date() is the current moment (in the simulator, Monday 16 March 2026, 09:00 in Toronto). Utilities.formatDate formats it in the spreadsheet's time zone with the pattern yyyy-MM, giving \"2026-03\". Every expense date is formatted the same way and compared with this string, so year and month are both checked and the time zone decides which side of midnight an expense falls on.",
      why: "Comparing formatted strings is simpler and safer than comparing getMonth() and getFullYear() separately.",
      input: "new Date() → 16 March 2026 09:00", output: "\"2026-03\"",
      methods: ["Spreadsheet.getSpreadsheetTimeZone()", "Utilities.formatDate()"], concepts: ["time zones", "date formatting"],
      risks: "Using the script's time zone when the spreadsheet's differs can move late-night expenses into the wrong day or month.",
      modify: "Read the month from a Settings cell instead, so past months can be reported (Project 09 does this)." },
    { id: "h2", title: "Skip invalid rows and other months", file: "Code.gs", start: "    if (!(date instanceof Date) || typeof amount !== \"number\" || amount <= 0) {", end: "      stats.otherMonths++;",
      explain: "A row is invalid if its date is not a real Date (text that looks like a date is still text) or its amount is not a positive number, such as \"n/a\". Valid rows from another month, such as the February grocery run, are counted separately. Both counts appear in the log, so nothing is dropped silently.",
      why: "The two counts answer different questions: invalid means fix the data; other months means expected history.",
      input: "[\"2026-02-27\", \"Grocery run (February)\", 70, \"\"]", output: "otherMonths 1",
      methods: ["instanceof", "typeof", "Utilities.formatDate()"], concepts: ["validation", "filtering by date"],
      risks: "A date typed with an apostrophe is text, so the expense is counted as invalid (investigation 1).",
      modify: "Allow refunds: accept negative amounts when the description contains \"refund\"." },
    { id: "h3", title: "Categorize with keyword rules", file: "Code.gs", start: "function categorize(description, typed, rules) {", end: "  return match || \"Uncategorized\";",
      explain: "If the Category cell has a value, it wins: City Hydro is Utilities because it was typed. Otherwise the description is lower-cased and find() walks through the categories in CATEGORY_RULES; some() checks whether any of that category's keywords appears in the text. \"supermarket weekly shop\" contains \"supermarket\" → Groceries. If no rule matches, the expense is Uncategorized.",
      why: "Rules in data are easy to extend; typed categories let a person correct the rules for one row.",
      input: "(\"Gas station fuel\", \"\")", output: "\"Transport\"",
      methods: ["String.prototype.toLowerCase()", "Array.prototype.find()", "Array.prototype.some()", "String.prototype.includes()"], concepts: ["rule-based classification", "overrides"],
      risks: "Without toLowerCase(), \"Cafe\" no longer matches \"cafe\" and many expenses become Uncategorized (investigation 2).",
      modify: "Add Entertainment: [\"concert\", \"cinema\"] to CATEGORY_RULES (experiment 1)." },
    { id: "h4", title: "Compare with the budget", file: "Code.gs", start: "function budgetStatus(spent, budget, nearLimit) {", end: "  return \"Under\";",
      explain: "Over is checked first: spending above the budget is the most urgent. Then Near limit, from nearLimit × budget (90%). Otherwise Under. Dining spent 151.50 of 150 → Over; Transport 113.30 of 120 is 94.4% → Near limit. Remaining and % Used are calculated next to the status, rounded to cents and one decimal.",
      why: "Statuses turn numbers into an action: stop spending, slow down, or carry on.",
      input: "(113.3, 120, 0.9)", output: "\"Near limit\"",
      methods: ["comparison operators"], concepts: ["thresholds", "order of conditions"],
      risks: "Checking Near limit first returns Near limit for overspent categories too (investigation 3).",
      modify: "Add a fourth status, \"Not started\", when spent is 0." },
    { id: "h5", title: "Rows for every category", file: "Code.gs", start: "  const rows = order.map(category => {", end: "    return [category, budget, total, round2_(budget - total), percent_(total, budget), status];",
      explain: "order lists the budgeted categories first (in the Budgets sheet order), then categories that only appear in Expenses (Gifts), then Uncategorized. A category without a budget gets blanks for Budget, Remaining and % Used and the status No budget, or Review for Uncategorized. Budgeted categories get the full comparison, and overspent ones are counted.",
      why: "Every euro, dollar or pound spent appears in exactly one row, so the Total matches the expense list.",
      input: "spent: Groceries 218.15, Dining 151.5, …, Gifts 25, Uncategorized 60", output: "7 rows including Total",
      methods: ["Array.prototype.map()", "Map.prototype.has()"], concepts: ["completeness", "report layout"],
      risks: "Leaving out categories without a budget would make the Total smaller than what was spent.",
      modify: "Sort the budgeted rows by % Used, highest first." },
  ],
  buildSteps: [
    { title: "Load the expenses", action: "Open the Data tab and click Load Sample Data.", control: "Load Sample Data", data: "14 expense rows (one from February, one with n/a) and 4 budgets.", expected: "Expenses and Budgets sheets.", explain: "Find the rows that should not count this month.", checkpoint: { label: "Both sheets are loaded", noCode: true, expect: [{ type: "rowCount", sheet: "Expenses", rows: 15 }, { type: "rowCount", sheet: "Budgets", rows: 5 }] } },
    { title: "Read and pick the month", action: "Read both sheets and format today as yyyy-MM. Click Check Step.", control: "Check Step", code: STAGE2, expected: "14 expense rows, 4 budgets, month 2026-03.", explain: "The month comes from the spreadsheet's time zone.", checkpoint: { label: "Reads both sheets and the month", cases: [{ dataset: "sample", run: "buildBudgetReport", expect: [{ type: "log", includes: "14 expense rows, 4 budgets, month 2026-03" }] }, { dataset: "noBudgets", run: "buildBudgetReport", expect: [{ type: "throws", message: "Budgets sheet not found." }] }] } },
    { title: "Categorize and total", action: "Skip invalid rows and other months, categorize the rest and total them per category. Click Check Step.", control: "Check Step", code: STAGE3, expected: "Groceries 218.15, Dining 151.5, …, Uncategorized 60, Gifts 25.", explain: "Typed category first, then keywords.", checkpoint: { label: "Totals per category are correct", cases: [{ dataset: "sample", run: "buildBudgetReport", expect: [{ type: "log", includes: '[["Groceries",218.15],["Dining",151.5],["Transport",113.3],["Utilities",171.2],["Uncategorized",60],["Gifts",25]]' }, { type: "log", includes: '"otherMonths":1,"invalid":1' }] }] } },
    { title: "Compare with budgets", action: "Add budgetStatus(), the comparison rows and the Total row. Click Check Step.", control: "Check Step", code: STAGE4, expected: "Dining Over, Transport Near limit, Total 739.15 of 870.", explain: "Over first, then Near limit.", checkpoint: { label: "Statuses and totals are correct", cases: [{ dataset: "sample", run: "buildBudgetReport", expect: [{ type: "log", includes: '["Dining",150,151.5,-1.5,101,"Over"]' }, { type: "log", includes: '["Total",870,739.15,130.85,85,""]' }] }] } },
    { title: "Write the report and review list", action: "Write Budget Report and Uncategorized. Click Check Step (it runs twice).", control: "Check Step", code: "@solution", expected: "Both tables match; inputs unchanged.", explain: "Both sheets are rebuilt each run.", checkpoint: { label: "Report and review list match", cases: [{ dataset: "sample", runs: ["buildBudgetReport", "buildBudgetReport"], expect: [{ type: "sheetValues", sheet: "Budget Report", values: REPORT }, { type: "sheetValues", sheet: "Uncategorized", values: REVIEW }, { type: "unchanged", sheet: "Expenses" }] }] } },
  ],
  trace: `function trace(sheets) {
  const E = sheets.Expenses || [];
  const RULES = { Groceries: ["grocery", "supermarket", "market"], Dining: ["cafe", "restaurant", "pizza"], Transport: ["uber", "bus", "fuel", "gas"], Utilities: ["hydro", "internet", "phone"] };
  const spent = {}; const steps = [{ label: "Month", detail: "2026-03 (simulated today: 16 March 2026)", state: "" }];
  E.slice(1).forEach((r, i) => {
    const [date, desc, amount, typed] = r;
    if (!desc && amount === "") return;
    const iso = typeof date === "string" ? date : (date && date.toISOString ? date.toISOString().slice(0, 10) : String(date));
    let detail;
    if (!/^\\d{4}-\\d{2}-\\d{2}/.test(iso) || typeof amount !== "number" || amount <= 0) detail = "invalid date or amount → skipped";
    else if (iso.slice(0, 7) !== "2026-03") detail = "other month → skipped";
    else {
      const t = String(typed || "").trim();
      const text = String(desc).toLowerCase();
      const cat = t || Object.keys(RULES).find(c => RULES[c].some(w => text.includes(w))) || "Uncategorized";
      spent[cat] = Math.round(((spent[cat] || 0) + amount) * 100) / 100;
      detail = (t ? "typed " : "rule → ") + cat + " + " + amount;
    }
    steps.push({ label: "Row " + (i + 2) + ": " + desc, detail, state: Object.keys(spent).map(k => k + " " + spent[k]).join(", ") });
  });
  return steps;
}`,
  experiments: [
    { id: "e1", title: "Add a category rule", start: "sample", predict: { question: "Add Entertainment: [\"concert\", \"cinema\"] to CATEGORY_RULES. Where do the concert tickets appear?", choices: ["Entertainment, No budget", "Still Uncategorized", "Dining", "They disappear"], answer: "Entertainment, No budget" }, change: "Add an Entertainment rule to CATEGORY_RULES.", patches: [{ file: "Code.gs", find: "  Utilities: [\"hydro\", \"internet\", \"phone\"]\n};", replace: "  Utilities: [\"hydro\", \"internet\", \"phone\"],\n  Entertainment: [\"concert\", \"cinema\"]\n};" }], run: "buildBudgetReport", expected: "An Entertainment row (60, No budget); the Uncategorized list is empty.", expect: [{ type: "sheetValues", sheet: "Budget Report", range: "A6:F6", values: [["Entertainment", "", 60, "", "", "No budget"]] }, { type: "rowCount", sheet: "Uncategorized", rows: 1 }], explain: "Rules are data. Add a budget row for Entertainment to get a full comparison." },
    { id: "e2", title: "Raise a budget", start: "sample", predict: { question: "Raise the Dining budget from 150 to 200. What is Dining's status?", choices: ["Over", "Near limit", "Under"], answer: "Under" }, change: "Set Budgets!B3 to 200.", ops: [{ op: "setCell", sheet: "Budgets", a1: "B3", value: 200 }], run: "buildBudgetReport", expected: "Dining Under; no category is over budget.", expect: [{ type: "cell", sheet: "Budget Report", a1: "F3", value: "Under" }, { type: "log", includes: '"overBudget":0' }], explain: "Budgets are input data, so changing one needs no code." },
    { id: "e3", title: "Tighten the warning", start: "sample", predict: { question: "Change nearLimit from 0.9 to 0.95. What is Transport's status (94.4% used)?", choices: ["Near limit", "Under", "Over"], answer: "Under" }, change: "Edit BUDGET_CONFIG.nearLimit.", patches: [{ file: "Code.gs", find: "nearLimit: 0.9 //", replace: "nearLimit: 0.95 //" }], run: "buildBudgetReport", expected: "Transport Under.", expect: [{ type: "cell", sheet: "Budget Report", a1: "F4", value: "Under" }], explain: "The warning threshold is a preference, kept in configuration." },
    { id: "e4", title: "Override a rule by typing", start: "sample", predict: { question: "Type Gifts in the Category cell of the concert tickets row. What is the Gifts total?", choices: ["25", "60", "85", "0"], answer: "85" }, change: "Set Expenses!D9 to Gifts.", ops: [{ op: "setCell", sheet: "Expenses", a1: "D9", value: "Gifts" }], run: "buildBudgetReport", expected: "Gifts 85; no Uncategorized row.", expect: [{ type: "cell", sheet: "Budget Report", a1: "C6", value: 85 }, { type: "log", includes: '"uncategorized":0' }], explain: "A typed category always wins, which is how a person corrects the rules for one expense." },
    { id: "e5", title: "Record one more ride", start: "sample", predict: { question: "Add an Uber ride of 15 today. What is Transport's status?", choices: ["Under", "Near limit", "Over"], answer: "Over" }, change: "Append 2026-03-16, Uber home, 15 to Expenses.", ops: [{ op: "appendRow", sheet: "Expenses", row: ["2026-03-16", "Uber home", 15, ""] }], run: "buildBudgetReport", expected: "Transport 128.30 of 120, Over; 2 categories over budget.", expect: [{ type: "cell", sheet: "Budget Report", a1: "F4", value: "Over" }, { type: "log", includes: '"overBudget":2' }], explain: "The report is rebuilt from the transactions, so it is always current." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the tracker", objective: "Follow the calculation for the sample data.", instructions: "Use the trace and the Code tab, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["12.50 + 41 + 98.", "Look at the date of the grocery run.", "Where do the keywords live?"], verify: { answers: [{ q: "How much was spent on Dining?", accept: ["151.5", "151.50"] }, { q: "Why is \"Grocery run (February)\" not counted?", accept: ["other month", "february", "different month", "not this month", "wrong month", "previous month"] }, { q: "Which constant holds the keywords?", accept: ["CATEGORY_RULES"] }] }, solution: { text: "151.50; it is from February, not the current month; CATEGORY_RULES." }, explanation: "The trace shows the category and running totals for every row." },
    { id: "x2", kind: "modify", title: "Warn earlier", objective: "Change a configuration value and predict its effect.", instructions: "Warn from 80% instead of 90%.", starter: { dataset: "sample", code: "solution" }, expected: "Utilities (85.6%) becomes Near limit; Groceries stays Under.", hints: ["Find BUDGET_CONFIG.", "nearLimit: 0.8.", "Only one line changes."], verify: { cases: [{ dataset: "sample", run: "buildBudgetReport", expect: [{ type: "cell", sheet: "Budget Report", a1: "F5", value: "Near limit" }, { type: "cell", sheet: "Budget Report", a1: "F2", value: "Under" }] }] }, solution: { patches: [{ file: "Code.gs", find: "nearLimit: 0.9 //", replace: "nearLimit: 0.8 //" }] }, explanation: "Preferences in configuration can be changed without touching the logic." },
    { id: "x3", kind: "build", title: "Count expenses per category", objective: "Add a new output column.", instructions: "Add a Count column (G) with the number of expenses in each category, and the total count in the Total row.", starter: { dataset: "sample", code: "solution" }, expected: "G1 Count; Groceries 2, Dining 3, Transport 3, Utilities 2, Gifts 1, Uncategorized 1, Total 12.", hints: ["Keep a counts Map next to spent.", "After building rows: rows.forEach(row => row.push(counts.get(row[0]) || 0)).", "The Total row uses stats.expenses."], verify: { cases: [{ dataset: "sample", run: "buildBudgetReport", expect: [{ type: "cell", sheet: "Budget Report", a1: "G1", value: "Count" }, { type: "cell", sheet: "Budget Report", a1: "G3", value: 3 }, { type: "cell", sheet: "Budget Report", a1: "G7", value: 1 }, { type: "cell", sheet: "Budget Report", a1: "G8", value: 12 }, { type: "cell", sheet: "Budget Report", a1: "C8", value: 739.15, label: "Totals unchanged" }] }] }, solution: { patches: [
      { file: "Code.gs", find: "  const spent = new Map();\n", replace: "  const spent = new Map();\n  const counts = new Map();\n" },
      { file: "Code.gs", find: "    spent.set(category, round2_((spent.get(category) || 0) + amount));\n", replace: "    spent.set(category, round2_((spent.get(category) || 0) + amount));\n    counts.set(category, (counts.get(category) || 0) + 1);\n" },
      { file: "Code.gs", find: "  const totalBudget = round2_(", replace: "  rows.forEach(row => row.push(counts.get(row[0]) || 0));\n  const totalBudget = round2_(" },
      { file: "Code.gs", find: "percent_(totalSpent, totalBudget), \"\"]);", replace: "percent_(totalSpent, totalBudget), \"\", stats.expenses]);" },
      { file: "Code.gs", find: '"% Used", "Status"]]', replace: '"% Used", "Status", "Count"]]' },
    ] }, explanation: "Adding the column after the rows are built keeps the existing logic untouched." },
    { id: "x4", kind: "test", title: "Test spending exactly the budget", objective: "Protect the Over boundary.", instructions: "Add a test: spending exactly the budget (100 of 100) is Near limit, not Over. Verify runs your tests on the real code and on a version that treats reaching the budget as Over.", starter: { dataset: "sample", code: "solution" }, expected: "7 passed, 0 failed; the broken version fails.", hints: ["Copy the status thresholds test.", "assertEqual_(budgetStatus(100, 100, 0.9), \"Near limit\");", "The broken version uses spent >= budget."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  if (spent > budget) return \"Over\";", replace: "  if (spent >= budget) return \"Over\";" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches the broken boundary" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: '    test_("cents are added without floating-point noise"', replace: "    test_(\"spending exactly the budget is not over\", () => {\n      assertEqual_(budgetStatus(100, 100, 0.9), \"Near limit\");\n    }),\n    test_(\"cents are added without floating-point noise\"" }] }, explanation: "Boundary rules are easy to change by accident; a test documents the decision." },
    { id: "x5", kind: "extend", title: "List the top three expenses", objective: "Reuse categorize() for a second view.", instructions: "Add topExpenses(): write Description | Category | Amount for this month's three largest valid expenses to a Top Expenses sheet, largest first.", starter: { dataset: "sample", code: "solution" }, expected: "Supermarket weekly shop 132.75, Restaurant birthday dinner 98, City Hydro 96.2.", hints: ["Filter the rows with the same date, amount and month checks.", "sort((a, b) => b[2] - a[2]).slice(0, 3).", "categorize(description, typed, CATEGORY_RULES) gives the category."], verify: { cases: [{ dataset: "sample", run: "topExpenses", expect: [{ type: "sheetValues", sheet: "Top Expenses", values: [["Description", "Category", "Amount"], ["Supermarket weekly shop", "Groceries", 132.75], ["Restaurant birthday dinner", "Dining", 98], ["City Hydro", "Utilities", 96.2]] }] }] }, solution: { patches: [{ file: "Code.gs", find: "function budgetStatus(spent, budget, nearLimit) {", replace: TOP_FN }] }, explanation: "Small pure helpers like categorize() are easy to reuse in new reports." },
  ],
  investigations: [
    { id: "d1", title: "A coffee that does not count", scenario: "The Cafe Luna expense is in the sheet, but Dining shows 139 instead of 151.50 and the log reports 2 invalid rows.", start: "sample", ops: [{ op: "setCell", sheet: "Expenses", a1: "A4", value: "'2026-03-03" }], expected: "Dining 151.5; 1 invalid row.", actual: "Ran without an error, but Dining shows 139 and the log says invalid 2.", symptoms: ["Only Dining is affected.", "Expenses!A4 looks like 2026-03-03.", "The invalid count went from 1 to 2."], objective: "Find why one expense is rejected.", hints: ["Which check produces invalid?", "date instanceof Date…", "The cell holds the text '2026-03-03, not a date."], cause: { question: "What is the cause?", options: ["12.50 is not a number", "The date in A4 is text, so date instanceof Date is false and the row is invalid", "Cafe is not a keyword", "The month is wrong"], answer: 1 }, verify: { note: "Retype the date in Expenses!A4 without the apostrophe (Data tab), then Verify Fix.", cases: [{ useCurrentState: true, run: "buildBudgetReport", expect: [{ type: "cell", sheet: "Budget Report", a1: "C3", value: 151.5 }, { type: "log", includes: '"invalid":1' }] }] }, fix: { ops: [{ op: "setCell", sheet: "Expenses", a1: "A4", value: "2026-03-03" }] }, explanation: "Dates pasted from other systems often arrive as text. The invalid count was the clue.", prevention: "Format the Date column as a date, add date validation, and check the invalid count after each import." },
    { id: "d2", title: "Almost everything is Uncategorized", scenario: "After a refactor of categorize(), the Uncategorized sheet suddenly lists six expenses, including Cafe Luna, Uber and Pizza night.", start: "sample", patches: [{ file: "Code.gs", find: "  const text = String(description).toLowerCase();", replace: "  const text = String(description);" }], expected: "Only the concert tickets are Uncategorized.", actual: "Ran without an error, but Cafe Luna, Uber to airport, Pizza night, Bus pass top-up, Restaurant birthday dinner and Internet bill are Uncategorized.", symptoms: ["FreshMart grocery and Gas station fuel are still categorized.", "Every failing description starts with a capital letter that matches a keyword.", "Typed categories still work."], objective: "Find why the keywords stopped matching.", hints: ["Compare \"Cafe Luna\" with the keyword \"cafe\".", "includes() is case-sensitive.", "What did the refactor remove?"], cause: { question: "What is the cause?", options: ["CATEGORY_RULES is empty", "The description is no longer lower-cased, so \"Cafe\" does not contain \"cafe\"", "The month filter is wrong", "find() should be filter()"], answer: 1 }, verify: { note: "Fix the text line in categorize(), then Verify Fix.", cases: [{ dataset: "sample", run: "buildBudgetReport", expect: [{ type: "sheetValues", sheet: "Uncategorized", values: REVIEW }, { type: "log", equals: LOG }] }] }, fix: { solution: true }, explanation: "Text matching should normalize both sides. Keywords are lower case, so the description must be too.", prevention: "Keep the case-insensitive test in Tests.gs and compare the Uncategorized count after changes." },
    { id: "d3", title: "Overspending reported as Near limit", scenario: "Dining is 1.50 over budget, but the report says Near limit and the log shows overBudget 0.", start: "sample", patches: [{ file: "Code.gs", find: "  if (spent > budget) return \"Over\";\n  if (spent >= budget * nearLimit) return \"Near limit\";", replace: "  if (spent >= budget * nearLimit) return \"Near limit\";\n  if (spent > budget) return \"Over\";" }], expected: "Dining Over; overBudget 1.", actual: "Ran without an error, but Dining shows Near limit (101% used) and overBudget is 0.", symptoms: ["% Used for Dining is 101.", "Transport is correctly Near limit.", "No category is ever Over."], objective: "Find why Over is never returned.", hints: ["Walk through budgetStatus with 151.5 and 150.", "Is 151.5 ≥ 135?", "Which return runs first?"], cause: { question: "What is the cause?", options: ["The budget is read as text", "Near limit is checked first, and every overspent amount is also above 90%, so Over is unreachable", "nearLimit is 1.1", "round2_ hides the difference"], answer: 1 }, verify: { note: "Put the Over check first in budgetStatus, then Verify Fix.", cases: [{ dataset: "sample", run: "buildBudgetReport", expect: [{ type: "cell", sheet: "Budget Report", a1: "F3", value: "Over" }, { type: "log", equals: LOG }] }] }, fix: { patches: [{ file: "Code.gs", find: "  if (spent >= budget * nearLimit) return \"Near limit\";\n  if (spent > budget) return \"Over\";", replace: "  if (spent > budget) return \"Over\";\n  if (spent >= budget * nearLimit) return \"Near limit\";" }] }, explanation: "With overlapping ranges, check the most specific (most severe) condition first.", prevention: "Test each status with a value in its range, as the status thresholds test does." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does a typed category win over the keyword rules?", options: ["It lets a person correct the rules for one expense", "Typed text is faster to read", "Rules cannot see the Category column", "It is required by Apps Script"], answer: 0, explain: "Automatic rules are a default; a person's choice is an override.", misconception: "Rules are not wrong when they are overridden; they handle the common case.", codeRef: "h3", concept: "Overrides" },
    { id: "q2", category: "concept", type: "mc", q: "Why are uncategorized expenses listed on their own sheet?", options: ["So they can be reviewed and nothing is hidden from the totals", "Because they cannot be summed", "To delete them later", "Because Apps Script requires it"], answer: 0, explain: "They still count in the Total; the list tells you which rules or rows to fix.", misconception: "Unmatched data should be surfaced, not dropped.", codeRef: "h5", concept: "Review lists" },
    { id: "q3", category: "method", type: "mc", q: "What does Utilities.formatDate(new Date(2026, 2, 16), \"America/Toronto\", \"yyyy-MM\") return?", options: ["\"2026-03\"", "\"2026-02\"", "\"03-2026\"", "\"2026-3\""], answer: 0, explain: "Months in Date() start at 0, so 2 is March; MM pads to two digits.", misconception: "The pattern uses MM for months; mm would be minutes.", codeRef: "h1", concept: "formatDate" },
    { id: "q4", category: "method", type: "mc", q: "What does \"Supermarket weekly shop\".toLowerCase().includes(\"market\") return?", options: ["true", "false", "8", "\"market\""], answer: 0, explain: "includes() returns a boolean; \"supermarket\" contains \"market\".", misconception: "includes() matches substrings, not whole words.", codeRef: "h3", concept: "String matching" },
    { id: "q5", category: "prediction", type: "predict", q: "What is the Transport total for the sample data (Uber 38, fuel 55.30, bus 20)?", answer: "113.3", accept: ["113.3", "113.30"], explain: "38 + 55.3 + 20 = 113.30.", misconception: "\"Bus pass top-up\" matches the keyword bus.", codeRef: "h3", concept: "Totals" },
    { id: "q6", category: "prediction", type: "predict", q: "How many sample rows are skipped altogether (other months plus invalid)?", answer: "2", accept: ["2", "two"], explain: "The February grocery run and the n/a amount.", misconception: "The Gifts row is valid; it has no budget, but it is counted.", codeRef: "h2", concept: "Filtering" },
    { id: "q7", category: "debugging", type: "error", q: "The run stops with \"Duplicate category in Budgets: Dining\". What should you do?", options: ["Keep one Dining row in Budgets", "Rename an expense", "Change CATEGORY_RULES", "Delete the Budget Report"], answer: 0, explain: "Two budgets for one category are ambiguous, so the run stops before writing.", misconception: "The error is about Budgets, not about Expenses.", codeRef: "h4", concept: "Master data" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is summarizeSpending() given the month and time zone as parameters instead of calling new Date() itself?", options: ["It stays pure and testable: tests can pass any month", "new Date() is not allowed there", "It is faster", "Parameters are required for all functions"], answer: 0, explain: "Tests.gs passes \"2026-03\" directly; the result never depends on when the test runs.", misconception: "Hidden inputs like the current date make tests flaky.", codeRef: "h1", concept: "Pure functions" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the rule so \"Netflix\" and \"Spotify\" are Subscriptions: Subscriptions: [____, \"spotify\"]", answer: "\"netflix\"", accept: ["\"netflix\"", "netflix", "'netflix'"], explain: "Keywords are lower case because descriptions are lower-cased before matching.", misconception: "\"Netflix\" with a capital N would never match.", codeRef: "h3", concept: "Keyword rules" },
    { id: "q10", category: "transfer", type: "short", q: "Where else could keyword rules plus a review list help you classify records?", answer: "Support emails by topic, bank transactions for bookkeeping, survey comments by theme, IT tickets by system, documents by type.", rubric: ["Names a classification use", "Describes the keywords or rules", "Explains what happens to unmatched records"], explain: "Rules handle the common cases; the review list catches the rest.", misconception: "The pattern is not specific to budgets.", codeRef: "h3", concept: "Pattern transfer" },
  ],
  prompts: prompts({
    app: "Budget tracker", focus: "how expenses are categorized and compared with budgets",
    planVars: { TABLES: "Expenses (Date, Description, Amount, Category) and Budgets (Category, Monthly Budget)" },
    planTask: "I want a Google Apps Script that reads {{TABLES}}, categorizes this month's expenses with keyword rules (a typed category wins), totals them, compares them with the budgets and lists anything it cannot categorize.",
    modifyVars: { FEATURES: "Refunds as negative amounts; a Settings cell for the month to report; a chart-ready table of daily spending" },
    modifyTask: "Add these features: {{FEATURES}}.",
    modifyTitle: "Refunds and past months", modifyWhen: "When you need more than the current month.",
    symptom: "An expense that is clearly in the sheet is not counted in its category",
    constraints: "Never change Expenses or Budgets; amounts stay rounded to cents; no financial data leaves the spreadsheet",
  }),
  tests: [
    { id: "t1", name: "Sample data produces the expected Budget Report", kind: "local", dataset: "sample", run: "buildBudgetReport", expect: [{ type: "sheetValues", sheet: "Budget Report", values: REPORT }], explain: "Totals, remaining, % used, statuses and Total row." },
    { id: "t2", name: "Uncategorized list and log", kind: "local", dataset: "sample", run: "buildBudgetReport", expect: [{ type: "sheetValues", sheet: "Uncategorized", values: REVIEW }, { type: "log", equals: LOG }], explain: "Review list and counts." },
    { id: "t3", name: "A duplicate budget category stops the run", kind: "local", dataset: "invalid", run: "buildBudgetReport", expect: [{ type: "throws", message: "Duplicate category in Budgets: Dining" }, { type: "sheetExists", sheet: "Budget Report", not: true }], explain: "Ambiguous master data." },
    { id: "t4", name: "Missing Budgets sheet stops with a clear error", kind: "local", dataset: "noBudgets", run: "buildBudgetReport", expect: [{ type: "throws", message: "Budgets sheet not found." }], explain: "Missing input." },
    { id: "t5", name: "No expenses: every budget is Under with 0 spent", kind: "local", dataset: "noExpenses", run: "buildBudgetReport", expect: [{ type: "sheetValues", sheet: "Budget Report", range: "A6:F6", values: [["Total", 870, 0, 870, 0, ""]] }, { type: "rowCount", sheet: "Uncategorized", rows: 1 }], explain: "Boundary condition." },
    { id: "t6", name: "Larger dataset: April, zero amount and blank row skipped; inputs unchanged", kind: "local", dataset: "larger", run: "buildBudgetReport", expect: [{ type: "log", equals: '2026-03 {"expenses":16,"otherMonths":2,"invalid":2,"uncategorized":3,"overBudget":2}' }, { type: "sheetValues", sheet: "Budget Report", range: "A5:F5", values: [["Utilities", 200, 216.2, -16.2, 108.1, "Over"]] }, { type: "unchanged", sheet: "Expenses" }, { type: "unchanged", sheet: "Budgets" }], explain: "Phone plan matches Utilities; cinema and taxi need review." },
    { id: "t7", name: "Running twice gives the same result", kind: "local", dataset: "sample", runs: ["buildBudgetReport", "buildBudgetReport"], expect: [{ type: "rowCount", sheet: "Budget Report", rows: 8 }, { type: "rowCount", sheet: "Uncategorized", rows: 2 }], explain: "Repeated execution." },
    { id: "t8", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 6 }], explain: "Unit tests." },
    { id: "t9", name: "Setup does not overwrite existing sheets", kind: "local", dataset: "sample", run: "setupBudget", expect: [{ type: "return", value: "skipped" }, { type: "unchanged", sheet: "Expenses" }], explain: "Setup functions must detect existing resources." },
    { id: "t10", name: "Real Sheets: current month and time zone", kind: "manual", manual: "In a real Google Sheet, change the sample dates to the current month and run buildBudgetReport. Check File → Settings → Time zone, add an expense dated the last day of the previous month and confirm it is counted as another month.", explain: "The real current date and time zone are platform behavior; the simulator fixes today at 16 March 2026." },
  ],
  extension: {
    title: "Refunds and a month setting",
    brief: "Accept refunds as negative amounts and report any month chosen in a Settings sheet, with a daily spending table for a chart.",
    requirements: ["A refund is a negative amount with \"refund\" in the description; it reduces its category's total.", "Settings!B1 holds the month to report (yyyy-MM); blank means the current month.", "A Daily Spending sheet lists each day of the month with its total.", "The Budget Report title row shows which month it covers."],
    acceptance: ["A refund of −20 for Dining lowers Dining to 131.50.", "Setting B1 to 2026-02 reports only the February grocery run.", "All existing tests still pass or are updated with a reason."],
    hints: ["Check the description before rejecting a negative amount.", "Read Settings!B1 with getDisplayValue() so a date-formatted cell still gives text.", "Group by Utilities.formatDate(date, tz, \"yyyy-MM-dd\")."],
  },
  reflection: ["Which of your own expenses would the keyword rules get wrong?", "Who should review the Uncategorized list, and how often?", "Would you rather warn at 80% or 90%? Why?", "What would you do with an expense that belongs to two categories?", "How would you keep the rules from growing out of control?"],
  reliability: {
    runTwice: "Both output sheets are cleared and rebuilt from the inputs each run (test t7).",
    missingData: "Missing sheets and duplicate budget categories stop the run. Invalid rows and other months are skipped and counted. No expenses gives 0 spent for every budget.",
    serviceFails: "Inputs are never written. If a run fails between the two writes, run it again.",
    permissions: "Spreadsheet access for the bound file only (@OnlyCurrentDoc).",
    resources: "Creates or rewrites Budget Report and Uncategorized. Never changes Expenses or Budgets.",
    recovery: "Fix the flagged rows or add a rule, then run again.",
  },
  install: boundInstall({
    files: ["Code.gs", "Tests.gs (optional)", "Setup.gs (optional)"],
    data: "Create Expenses and Budgets sheets and paste the sample CSVs into A1, or run setupBudget from Setup.gs. Change the dates to the current month in a real spreadsheet.",
    run: "buildBudgetReport",
    verify: "Budget Report shows each category with Budget, Spent, Remaining, % Used and Status, and a Total row. With the sample dates in a real sheet, change them to the current month first.",
    troubleshoot: [
      { problem: "Every expense is counted as another month", fix: "The sample dates are March 2026. Change them to the current month, or use the simulator, which fixes today at 16 March 2026." },
      { problem: "Exception: Duplicate category in Budgets: …", fix: "Each category must appear once in Budgets." },
      { problem: "An expense is not counted", fix: "Check the invalid count: a date typed as text or an amount that is not a positive number is skipped." },
    ],
    reset: "Delete Budget Report and Uncategorized; they are rebuilt on the next run. Expenses and Budgets are never changed.",
  }),
  recording: {
    hook: "In this lesson we'll build a budget tracker in Google Apps Script that categorizes this month's expenses with keyword rules, compares the totals with your budgets and lists anything it could not categorize.",
    objectives: ["Categorize text with keyword rules", "Filter by month with Utilities.formatDate", "Compare actuals with budgets", "Surface unmatched records for review"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Where did the money go this month?", expected: "The report preview.", action: { tab: "overview" } },
      { title: "Show the data", show: "Expenses and Budgets.", click: "Data tab → Expenses", type: "", highlight: "", explain: "Mostly blank categories; one February row; one n/a.", expected: "14 rows.", action: { tab: "data", sheet: "Expenses" } },
      { title: "Pick the month", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "formatDate in the spreadsheet time zone.", expected: "2026-03.", action: { tab: "code", highlight: "h1" } },
      { title: "Keyword rules", show: "Card 3 and the trace.", click: "Card 3, Step Through Example", type: "", highlight: "h3", explain: "Typed first, then rules, else Uncategorized.", expected: "Running totals.", action: { tab: "code", highlight: "h3", trace: true } },
      { title: "Predict", show: "Expenses.", click: "", type: "", highlight: "", explain: "Ask: is Dining over budget? (yes, 151.50 of 150)", expected: "Viewers predict.", action: { tab: "data", sheet: "Expenses" } },
      { title: "Statuses", show: "Card 4.", click: "Card 4", type: "", highlight: "h4", explain: "Over first, then Near limit.", expected: "budgetStatus highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Every category", show: "Card 5.", click: "Card 5", type: "", highlight: "h5", explain: "No budget and Review rows keep the total honest.", expected: "Rows highlighted.", action: { tab: "code", highlight: "h5" } },
      { title: "Run the tracker", show: "Run tab.", click: "Run Application, Budget Report", type: "", highlight: "", explain: "Read the report.", expected: "Dining Over, Transport Near limit.", action: { tab: "run", run: "buildBudgetReport", sheet: "Budget Report" } },
      { title: "Add a rule", show: "Experiment 1.", click: "Experiments → Add a category rule", type: "", highlight: "", explain: "The concert tickets find a home.", expected: "Entertainment row.", action: { tab: "experiments" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Refunds and past months", type: "", highlight: "", explain: "Ask for refunds and a month setting, then verify.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a budget tracker that categorizes expenses with editable rules, respects typed categories, compares each total with its budget and lists what still needs a category. Try it with your own spending.",
    optional: "Remove toLowerCase() and show the Uncategorized list explode (investigation 2).",
    real: realSteps("Expenses", "buildBudgetReport", "Also create Budgets. Change the sample dates to the current month. Inspect Budget Report and Uncategorized."),
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Monthly Expense and Budget Tracker with Automatic Categories in Google Sheets",
    alt: "Categorize Expenses and Compare Budgets with Apps Script",
    thumbnail: "A Budget Report with Under, Near limit and Over statuses next to an expense list, text \"Where did it go?\"",
    chapters: ["Where did the money go?", "Expenses and budgets", "This month only", "Keyword rules", "Totals per category", "Over, Near limit, Under", "Run the tracker", "Add a rule", "Debug a case-sensitive match", "Extend with AI"],
  },
  officialReferences: [
    { label: "Utilities.formatDate()", url: "https://developers.google.com/apps-script/reference/utilities/utilities#formatDate(Date,String,String)" },
    { label: "Spreadsheet.getSpreadsheetTimeZone()", url: "https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet#getSpreadsheetTimeZone()" },
    { label: "Range.getValues()", url: "https://developers.google.com/apps-script/reference/spreadsheet/range#getValues()" },
  ],
  glossary: [
    ["Budget", "The amount set aside for a category in a period."],
    ["Actual", "The amount really spent, from the transactions."],
    ["Variance", "The difference between budget and actual; here shown as Remaining."],
    ["Keyword rule", "A word that, found in a description, assigns a category."],
    ["Override", "A typed value that replaces an automatic one."],
    ["Review list", "Records the automation could not handle, listed for a person to check."],
    ["Time zone", "The region setting that decides which day and month a moment belongs to."],
    ["Rounding to cents", "Keeping money values to two decimals to avoid floating-point noise."],
  ],
};
