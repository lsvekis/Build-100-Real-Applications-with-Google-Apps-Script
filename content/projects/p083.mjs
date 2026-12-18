// Project 83 — Expense Reimbursement Management System. Authored lesson content.
// Source code lives in collections/09-business-workflows/project-083-expense-reimbursement-management/.
import fs from "node:fs";
import { prompts, stubFunctions, driveInstall } from "../kit/common.mjs";

const DIR = "../../collections/09-business-workflows/project-083-expense-reimbursement-management/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s83.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { receiptProblems_: S.receiptProblems_, summarize_: S.summarize_ });
const STAGE3 = stubFunctions(SRC, { summarize_: S.summarize_ });

const D = (iso) => ({ __date: iso });
const NOW = D("2026-03-16T13:00:00.000Z");
const DAY = (d) => D("2026-03-" + d + "T16:00:00.000Z");
const X_HEAD = ["Line ID", "Employee", "Date", "Category", "Description", "Amount", "Receipt ID", "Status", "Checked"];
const LINE = {
  x1: ["EXP-01", "Ana Silva", DAY("10"), "Meals", "Client lunch", 62.4, "rcpt-01", "", ""],
  x2: ["EXP-02", "Ana Silva", DAY("11"), "Travel", "Train to Ottawa", 148, "rcpt-02", "", ""],
  x3: ["EXP-03", "Ben Okafor", DAY("09"), "Meals", "Team dinner", 180, "rcpt-03", "", ""],
  x4: ["EXP-04", "Ben Okafor", DAY("12"), "Office supplies", "Notebooks", 38.5, "", "", ""],
  x5: ["EXP-05", "Keiko Sato", DAY("13"), "Software", "Design plugin", 89, "", "", ""],
  x6: ["EXP-06", "Keiko Sato", DAY("13"), "Travel", "Taxi", 42, "rcpt-99", "", ""],
  x7: ["EXP-07", "Luis Ortega", D("2025-11-20T17:00:00.000Z"), "Meals", "Conference lunch", 24, "", "", ""],
  x8: ["EXP-08", "Luis Ortega", DAY("02"), "Travel", "Hotel", 410, "rcpt-08", "Approved", D("2026-03-05T14:00:00.000Z")],
  x9: ["EXP-09", "Maya Chen", DAY("20"), "Meals", "Lunch", 30, "rcpt-09", "", ""],
  x10: ["EXP-10", "Ana Silva", DAY("10"), "Meals", "Client lunch", 62.4, "rcpt-01", "", ""],
  x11: ["EXP-11", "Dev Patel", DAY("12"), "Gifts", "Thank-you gift", 50, "", "", ""],
  x12: ["EXP-12", "Dev Patel", DAY("12"), "Office supplies", "Desk lamp", 75, "rcpt-12", "", ""],
  x13: ["EXP-13", "Tom Reid", DAY("14"), "Meals", "Lunch", "12,50", "", "", ""],
};
const SET = [["Setting", "Value"], ["Receipts Folder ID", "virtual-folder-receipts"], ["Reports Folder ID", "virtual-folder-reports"], ["Max age (days)", 90]];
const POLICY = [["Category", "Max per item", "Receipt over"], ["Meals", 75, 25], ["Travel", 1500, 0], ["Office supplies", 200, 50], ["Software", 500, 0]];
const rc = (id, name, parent) => ({ id, name, parent: parent || "virtual-folder-receipts", text: "Receipt " + name, mimeType: "application/pdf" });
const DRIVE = {
  folders: [{ id: "virtual-folder-receipts", name: "Receipts" }, { id: "virtual-folder-reports", name: "Expense reports" }, { id: "virtual-folder-downloads", name: "Downloads" }],
  files: [rc("rcpt-01", "lunch-0310.pdf"), rc("rcpt-02", "train-0311.pdf"), rc("rcpt-03", "dinner-0309.pdf"), rc("rcpt-08", "hotel-0302.pdf"), rc("rcpt-09", "lunch-0320.pdf"), rc("rcpt-12", "lamp.pdf", "virtual-folder-downloads")],
};
const ds = (label, lines, policy) => ({ label, sheets: { Settings: SET, Policy: policy || POLICY, Expenses: [X_HEAD].concat(lines) }, drive: DRIVE });
const SAMPLE = ["x1", "x2", "x3", "x4", "x5", "x6", "x7", "x8"].map(k => LINE[k]);
const LARGER = SAMPLE.concat(["x9", "x10", "x11", "x12", "x13"].map(k => LINE[k]));
const BAD_POLICY = POLICY.map(r => r[0] === "Meals" ? ["Meals", "75 CAD", 25] : r);

const C = (sheet, a1, value) => ({ type: "cell", sheet, a1, value });
const st = (k, s) => LINE[k].slice(0, 7).concat([s, NOW]);
const X_AFTER = [X_HEAD, st("x1", "OK"), st("x2", "OK"), st("x3", "Check: over the Meals limit of $75.00"), st("x4", "OK"), st("x5", "Check: receipt needed"), st("x6", "Check: receipt not found"), st("x7", "Check: older than 90 days"), LINE.x8];
const LOG1 = "Checked 7 line(s): 3 OK, 4 to check. Nothing was approved or paid.";
const REVIEW = [["Employee", "Lines", "Ready (OK)", "Approved", "To check"], ["Ana Silva", 2, "$210.40", "$0.00", 0], ["Ben Okafor", 2, "$38.50", "$0.00", 1], ["Keiko Sato", 2, "$0.00", "$0.00", 2], ["Luis Ortega", 2, "$0.00", "$410.00", 1]];
const REVIEW_DOC = REVIEW.map(r => r.map(String));
const REPORT = "Expense review 2026-03-16";
const LOG_R = "Review sheet updated for 4 employee(s). Created " + REPORT + " with 4 line(s) to check. Nothing was approved or paid.";
const LOG_R2 = "Review sheet updated for 4 employee(s). " + REPORT + " already exists; no second document was created.";
const POLICY_ERR = "Policy for Meals: limits must be numbers. Fix the Policy sheet; nothing was checked.";
const X_CHECK = { type: "sheetValues", sheet: "Expenses", values: X_AFTER };
const R_CHECK = { type: "sheetValues", sheet: "Review", values: REVIEW };
const MENU = ["Check expenses→checkExpenses", "Prepare review report→prepareReport"];
const SUMMARY_FN = `/** Logs the lines that need a person's attention. */
function checkSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(EXPENSE.expenseSheet).getDataRange().getValues().slice(1);
  const ids = rows.filter(r => String(r[XC.status]).indexOf("Check:") === 0).map(r => r[XC.id]);
  const text = "To check: " + (ids.length ? ids.join(", ") : "none");
  console.log(text);
  return text;
}`;
const USED_FIX = "    const used = rows.slice(1, i).find(x => String(r[XC.receipt]).trim() && x[XC.receipt] === r[XC.receipt] && x[XC.status] !== \"Rejected\");\n    if (used) reasons.push(\"receipt already used by \" + used[XC.id]);\n";
const TRACE = JSON.stringify([
  ["Policy", "Meals max $75.00, receipt over $25.00", "read once"],
  ["EXP-01 Ana", "$62.40 Meals, receipt in Receipts", "OK"],
  ["EXP-03 Ben", "$180.00 Meals", "Check: over the Meals limit of $75.00"],
  ["EXP-05 Keiko", "$89.00 Software, no receipt", "Check: receipt needed"],
  ["EXP-06 Keiko", "rcpt-99", "Check: receipt not found"],
  ["EXP-08 Luis", "Approved", "skipped (final)"],
  ["prepareReport", "4 employees, 4 lines to check", "Review sheet + one document per day"],
]);

export default {
  number: 83,
  difficulty: "Advanced",
  learningMinutes: 75,
  quickVideoMinutes: 10,
  completeVideoMinutes: 26,
  description: "An expense reimbursement checker that reviewers can trust. Every submitted line is checked against a Policy sheet (category limits, when a receipt is needed, how old a claim may be), its receipt is confirmed to exist in the Receipts folder in Drive, and possible duplicates are flagged. Each line gets OK or Check: with every reason, so a person can decide quickly. A review report sums each employee's lines in a Review sheet and in one Google Doc per day. The script never approves, pays, moves or deletes anything.",
  problem: "Reviewing expense claims means comparing every line with the policy, hunting for receipts and spotting the lunch claimed twice. It is slow, inconsistent between reviewers and easy to get wrong at month end.",
  audience: "Finance teams, office managers and team leads who review expense claims.",
  value: "Every line checked the same way in seconds, reasons written next to each line, and a daily report ready for the approver.",
  preview: "With the sample data, three lines are OK. Ben's $180 team dinner is over the $75 meal limit, Keiko's software purchase has no receipt, her taxi receipt ID does not exist and Luis's lunch from November is older than 90 days. Luis's approved hotel is left alone. The report shows each employee's ready and approved totals and creates Expense review 2026-03-16 with the four lines to check.",
  prerequisites: ["Project 21 or 30 (reading Drive files).", "Project 16 (creating documents with tables).", "Project 04 (validation rules)."],
  services: ["SpreadsheetApp", "DriveApp", "DocumentApp"],
  learningObjectives: [
    "Keep business policy in a sheet and validate it before using it.",
    "Collect every problem with a record instead of stopping at the first.",
    "Verify that a referenced Drive file exists and is in the expected folder.",
    "Detect possible duplicates without blocking legitimate claims.",
    "Treat Approved and Rejected as final states the script never changes.",
    "Create at most one report document per day.",
  ],
  concepts: {
    js: [
      { name: "Collecting reasons", text: "An array of problems joined with \"; \" gives one readable status." },
      { name: "Date differences", text: "(now − date) / DAY_MS gives the age in days; negative means the future." },
      { name: "Comparing dates", text: "getTime() compares the moment; == compares object identity." },
      { name: "try … catch around a lookup", text: "A missing file becomes a reason, not a crash." },
      { name: "First-seen order", text: "An object for totals and an array for order keep employees in sheet order." },
    ],
    services: [
      { name: "DriveApp.getFileById()", text: "Throws when the ID does not exist or is not shared with you." },
      { name: "File.getParents()", text: "The folder that holds the receipt." },
      { name: "Folder.getFilesByName()", text: "Finds today's report before creating another." },
      { name: "Body.appendTable()", text: "The totals table in the report document." },
    ],
    classes: [
      { name: "Expenses row", text: "Line ID | Employee | Date | Category | Description | Amount | Receipt ID | Status | Checked." },
      { name: "Policy row", text: "Category | Max per item | Receipt over." },
      { name: "Review row", text: "Employee | Lines | Ready (OK) | Approved | To check." },
    ],
    methods: [
      { name: "DriveApp.getFileById(id)", returns: "File", params: "String", text: "Opens the receipt.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/drive-app#getFileById(String)" },
      { name: "File.getParents()", returns: "FolderIterator", params: "", text: "Where the receipt is stored.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/file#getParents()" },
      { name: "Folder.getFilesByName(name)", returns: "FileIterator", params: "String", text: "Is there a report for today?", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/folder#getFilesByName(String)" },
      { name: "Body.appendTable(cells)", returns: "Table", params: "String[][]", text: "Totals per employee.", context: "Docs", doc: "https://developers.google.com/apps-script/reference/document/body#appendTable(String)" },
      { name: "File.moveTo(destination)", returns: "File", params: "Folder", text: "Moves the new report into Expense reports.", context: "Drive", doc: "https://developers.google.com/apps-script/reference/drive/file#moveTo(Folder)" },
    ],
    mistakes: [
      "Hard-coding limits in the script, so finance cannot change them.",
      "Stopping at the first problem, so the employee fixes one thing at a time.",
      "Trusting a receipt ID without checking that the file exists where receipts belong.",
      "Comparing dates with === and never finding duplicates.",
      "Re-checking approved lines and overwriting a reviewer's decision.",
    ],
    limitations: [
      "The script cannot read what is on a receipt; amounts on receipts are compared by people.",
      "Duplicates are possible duplicates: two real lunches of the same amount on the same day are flagged too.",
      "Currencies are not converted; all amounts are assumed to be in one currency.",
      "In the lesson Drive and Docs are simulated; receipts are fictional files.",
    ],
  },
  requirements: [
    "checkExpenses(): every line except Approved and Rejected gets OK or Check: <all reasons> and the time it was checked.",
    "Reasons: amount not a number or not above 0, unknown category, over the category limit, date not a date, in the future or older than Max age, receipt needed, receipt not found, receipt outside the Receipts folder, possible duplicate of an earlier line.",
    "The Policy sheet is validated first; a limit that is not a number stops the run before anything changes.",
    "prepareReport(): rewrites the Review sheet with per-employee totals and creates one Expense review <date> document per day in the Reports folder, listing the lines to check.",
    "Nothing is approved, paid, moved (except the new report), shared or deleted.",
  ],
  entry: "checkExpenses",
  functions: [
    { name: "checkExpenses", label: "Check expenses", file: "Code.gs" },
    { name: "prepareReport", label: "Prepare review report", file: "Code.gs" },
    { name: "onOpen", label: "Add the Expenses menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupExpenses", label: "Create the practice folders and sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Policy checks, receipts, duplicates and the review report" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests (no Drive access)" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: practice folders and sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Expenses",
  outputSheet: "Expenses",
  datasets: {
    sample: ds("Sample (eight lines from four employees, one already approved)", SAMPLE),
    larger: ds("Larger (adds a future date, a duplicate, an unknown category, a receipt in Downloads and an amount typed as text)", LARGER),
    invalid: ds("Invalid (the Meals limit is typed as 75 CAD)", SAMPLE, BAD_POLICY),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "Expenses after checkExpenses", dataset: "sample", run: "checkExpenses", table: X_AFTER, expect: [X_CHECK] },
    { label: "Execution log of checkExpenses", dataset: "sample", run: "checkExpenses", text: LOG1, expect: [{ type: "log", equals: LOG1 }] },
  ],
  config: {
    sheets: ["Settings (Setting | Value)", "Policy (Category | Max per item | Receipt over)", "Expenses (Line ID | Employee | Date | Category | Description | Amount | Receipt ID | Status | Checked)", "Review (written by prepareReport)"],
    values: [{ key: "Max age (days)", value: "90", note: "Settings: older lines are flagged" }, { key: "Meals", value: "max $75.00, receipt over $25.00", note: "Policy sheet" }, { key: "final", value: "Approved, Rejected", note: "EXPENSE: statuses the script never changes" }],
    scriptProperties: [],
    folderIds: [{ key: "Receipts Folder ID", note: "Settings: the folder where receipts must be stored." }, { key: "Reports Folder ID", note: "Settings: where the daily review document goes." }],
    api: "None. DriveApp reads receipts; DocumentApp creates the report.",
  },
  architecture: {
    stages: [
      { id: "policy", label: "Read and validate policy", kind: "data", highlight: "h5", input: "Policy sheet", output: "Limits by category", methods: ["Range.getValues()"], text: "Stops if a limit is text.", errors: "limits must be numbers" },
      { id: "line", label: "Check the line", kind: "process", highlight: "h1", input: "Expense line", output: "Reasons", methods: ["Date.getTime()"], text: "All reasons, not just the first.", errors: "over the Meals limit" },
      { id: "receipt", label: "Find the receipt", kind: "process", highlight: "h2", input: "Receipt ID", output: "Reasons", methods: ["DriveApp.getFileById()", "File.getParents()"], text: "Exists, in the right folder.", errors: "receipt not found" },
      { id: "dup", label: "Possible duplicates", kind: "process", highlight: "h3", input: "Earlier lines", output: "Reason", methods: ["Date.getTime()"], text: "Same employee, date and amount.", errors: "" },
      { id: "report", label: "Review report", kind: "output", highlight: "h4", input: "Checked lines", output: "Review sheet + daily document", methods: ["Body.appendTable()", "Folder.getFilesByName()"], text: "One document per day.", errors: "" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Every reason, not just the first", file: "Code.gs", start: "function lineProblems_(r, policy, settings) {", end: "else if (age > settings.maxAgeDays) out.push(",
      explain: "The line is compared with the policy: the amount must be a positive number, the category must exist and the amount must be within its limit; the date must be a real date, not in the future and not older than the maximum age. Every problem found is added to the list.",
      why: "An employee who sees all the reasons at once fixes the claim in one go.",
      input: "Team dinner, Meals, $180.00", output: "over the Meals limit of $75.00",
      methods: ["Date.prototype.getTime()"], concepts: ["validation", "policy as data"],
      risks: "Returning after the first problem hides the others.",
      modify: "Raise the meal limit (Experiment 1)." },
    { id: "h2", title: "Is the receipt really there?", file: "Code.gs", start: "function receiptProblems_(r, policy, settings) {", end: "return inFolder ? [] : [\"receipt is not in the Receipts folder\"];",
      explain: "Without a Receipt ID a receipt is only needed above the category's threshold. With one, the script opens the file; a failure means it does not exist or is not shared. The file's parent must be the Receipts folder.",
      why: "A typed ID proves nothing. Checking the file and its folder catches typos and receipts that were never filed.",
      input: "rcpt-99", output: "receipt not found",
      methods: ["DriveApp.getFileById()", "File.getParents()"], concepts: ["referential integrity"],
      risks: "Accepting any folder lets receipts live in personal Downloads (Investigation 2).",
      modify: "Name the threshold (Exercise 2)." },
    { id: "h3", title: "Possible duplicates", file: "Code.gs", start: "function duplicateOf_(rows, i) {", end: "if (x[XC.employee] === r[XC.employee] && x[XC.amount] === r[XC.amount]",
      explain: "Only earlier lines are compared, so the first claim stays clean and the later one is flagged. Rejected lines are ignored, and dates are compared with getTime().",
      why: "The same lunch claimed twice is the most common expense mistake, and usually an honest one.",
      input: "EXP-10 = EXP-01 (Ana, 10 March, $62.40)", output: "possible duplicate of EXP-01",
      methods: ["Date.prototype.getTime()"], concepts: ["duplicate detection"],
      risks: "Comparing Date objects with === is always false for two cells (Investigation 3).",
      modify: "Flag a reused receipt (Exercise 5)." },
    { id: "h4", title: "One report per day", file: "Code.gs", start: "  const name = \"Expense review \" + Utilities.formatDate(", end: "toCheck.forEach(r => body.appendListItem(",
      explain: "The report name contains today's date. If the Reports folder already has it, no second document is created; otherwise the document gets a heading, the totals table and one list item per line to check.",
      why: "Approvers expect one report per day; running the menu twice should not create clutter.",
      input: "Second run on 16 March", output: LOG_R2,
      methods: ["Folder.getFilesByName()", "Body.appendTable()", "Body.appendListItem()"], concepts: ["idempotency", "reporting"],
      risks: "Renaming the report breaks the same-day check.",
      modify: "Pre-create today's report (Experiment 5)." },
    { id: "h5", title: "Check the policy itself", file: "Code.gs", start: "function readPolicy_(ss) {", end: "if (typeof r[1] !== \"number\" || typeof r[2] !== \"number\") throw new Error(",
      explain: "Before any line is checked, every limit in Policy must be a number. One bad cell stops the run with a message that names the category.",
      why: "A limit typed as 75 CAD would otherwise make every meal pass or fail silently.",
      input: "Meals | 75 CAD", output: POLICY_ERR,
      methods: ["Range.getValues()"], concepts: ["fail fast"],
      risks: "Converting with Number() turns the text into NaN, and every comparison with NaN is false.",
      modify: "Add a Hotel category to Policy." },
  ],
  buildSteps: [
    { title: "Look at the data", action: "Open Settings, Policy and Expenses.", control: "Data tab", data: "Eight lines, four categories.", expected: "What is the Meals limit?", explain: "$75.00.", checkpoint: { label: "The sheets are loaded", noCode: true, expect: [C("Policy", "B2", 75)] } },
    { title: "Check each line", action: "Write lineProblems_(). Click Check Step.", control: "Check Step", code: STAGE2, expected: "Over the limit and too old are found.", explain: "Receipts come next.", checkpoint: { label: "Lines are checked against the policy", cases: [{ dataset: "sample", run: "checkExpenses", expect: [C("Expenses", "H4", "Check: over the Meals limit of $75.00"), C("Expenses", "H8", "Check: older than 90 days"), C("Expenses", "H2", "OK")] }] } },
    { title: "Check the receipts", action: "Write receiptProblems_(). Click Check Step.", control: "Check Step", code: STAGE3, expected: LOG1, explain: "Exists and in the right folder.", checkpoint: { label: "Receipts are found in Drive", cases: [{ dataset: "sample", run: "checkExpenses", expect: [X_CHECK, { type: "log", equals: LOG1 }] }, { dataset: "larger", run: "checkExpenses", expect: [C("Expenses", "H13", "Check: receipt is not in the Receipts folder")] }] } },
    { title: "Prepare the report", action: "Write summarize_(). Click Check Step.", control: "Check Step", code: "@solution", expected: LOG_R, explain: "Totals per employee.", checkpoint: { label: "The review report is prepared", cases: [{ dataset: "sample", runs: ["checkExpenses", "prepareReport"], expect: [R_CHECK, { type: "docTable", doc: REPORT, values: REVIEW_DOC }, { type: "log", equals: LOG_R }] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A higher meal limit", start: "sample", predict: { question: "The Meals limit is raised to $200. What happens to Ben's $180 dinner?", choices: ["OK", "Still over the limit", "Receipt needed"], answer: "OK" }, change: "Set Policy B2 to 200.", ops: [{ op: "setCell", sheet: "Policy", a1: "B2", value: 200 }], run: "checkExpenses", expected: "EXP-03 is OK; 4 OK, 3 to check.", expect: [C("Expenses", "H4", "OK"), { type: "log", includes: "4 OK, 3 to check" }], explain: "Policy is data: finance changes it without touching code." },
    { id: "e2", title: "File the missing receipt", start: "sample", predict: { question: "Keiko's plugin receipt is added to Receipts and its ID entered. What is EXP-05's status?", choices: ["OK", "Check: receipt needed", "Check: receipt not found"], answer: "OK" }, change: "Add plugin.pdf (rcpt-05) to Receipts and set Expenses G6 to rcpt-05.", ops: [{ op: "addFile", id: "rcpt-05", name: "plugin.pdf", parent: "virtual-folder-receipts", mimeType: "application/pdf", text: "Receipt plugin.pdf" }, { op: "setCell", sheet: "Expenses", a1: "G6", value: "rcpt-05" }], run: "checkExpenses", expected: "EXP-05 is OK.", expect: [C("Expenses", "H6", "OK")], explain: "Lines are rechecked on every run until a person decides." },
    { id: "e3", title: "A five-day limit", start: "sample", predict: { question: "Max age is set to 5 days. What does Ben's 9 March dinner show?", choices: ["Both the limit and the age", "Only the limit", "Only the age"], answer: "Both the limit and the age" }, change: "Set Settings B4 to 5.", ops: [{ op: "setCell", sheet: "Settings", a1: "B4", value: 5 }], run: "checkExpenses", expected: "EXP-03: over the Meals limit of $75.00; older than 5 days.", expect: [C("Expenses", "H4", "Check: over the Meals limit of $75.00; older than 5 days"), C("Expenses", "H2", "Check: older than 5 days")], explain: "Every reason is listed." },
    { id: "e4", title: "Approve the dinner", start: "sample", predict: { question: "A reviewer approves EXP-03. How many lines are checked?", choices: ["6", "7", "8"], answer: "6" }, change: "Set Expenses H4 to Approved.", ops: [{ op: "setCell", sheet: "Expenses", a1: "H4", value: "Approved" }], run: "checkExpenses", expected: "EXP-03 stays Approved; 6 lines checked.", expect: [C("Expenses", "H4", "Approved"), { type: "log", includes: "Checked 6 line(s)" }], explain: "A person's decision is final for the script." },
    { id: "e5", title: "Today's report already exists", start: "sample", predict: { question: "Expense review 2026-03-16 is already in Expense reports. Is a second one created?", choices: ["No", "Yes", "It is replaced"], answer: "No" }, change: "Add a document named Expense review 2026-03-16 to Expense reports.", ops: [{ op: "addFile", id: "virtual-doc-old-report", name: "Expense review 2026-03-16", parent: "virtual-folder-reports", doc: "! Expense review 2026-03-16" }], run: "prepareReport", expected: "The Review sheet is updated; no second document.", expect: [{ type: "log", includes: "already exists" }], explain: "The sheet is always current; the document is created once a day." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Read the checks", objective: "Explain one run.", instructions: "Run Check expenses, read the Status column, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Count OK.", "Read EXP-05.", "Which line keeps its status?"], verify: { answers: [{ q: "How many lines are OK?", accept: ["3", "three"] }, { q: "Why must EXP-05 be checked?", accept: ["receipt needed", "no receipt", "missing receipt", "receipt"] }, { q: "Which line was not checked?", accept: ["EXP-08", "exp-08"] }] }, solution: { text: "3; receipt needed; EXP-08 (already Approved)." }, explanation: "The status says what to do." },
    { id: "x2", kind: "modify", title: "Name the threshold", objective: "Make a reason clearer.", instructions: "Change \"receipt needed\" to \"receipt needed over <threshold>\", using money_() and the category's Receipt over.", starter: { dataset: "sample", code: "solution" }, expected: "EXP-05: Check: receipt needed over $0.00", hints: ["receiptProblems_().", "rule.receiptOver.", "money_() adds $ and cents."], verify: { cases: [{ dataset: "sample", run: "checkExpenses", expect: [C("Expenses", "H6", "Check: receipt needed over $0.00"), C("Expenses", "H5", "OK")] }] }, solution: { patches: [{ file: "Code.gs", find: "? [\"receipt needed\"] : [];", replace: "? [\"receipt needed over \" + money_(rule.receiptOver)] : [];" }] }, explanation: "A reason that names the rule saves a question." },
    { id: "x3", kind: "build", title: "Lines to check", objective: "Give the reviewer a list.", instructions: "Add checkSummary(): after Check expenses it logs To check: EXP-03, EXP-05, EXP-06, EXP-07", starter: { dataset: "sample", code: "solution" }, expected: "To check: EXP-03, EXP-05, EXP-06, EXP-07", hints: ["Status starts with Check:.", "Map to the Line ID.", "join(\", \")."], verify: { cases: [{ dataset: "sample", runs: ["checkExpenses", "checkSummary"], expect: [{ type: "log", equals: "To check: EXP-03, EXP-05, EXP-06, EXP-07" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** 62.4 → \"$62.40\". */", replace: SUMMARY_FN + "\n\n/** 62.4 → \"$62.40\". */" }] }, explanation: "A short list for a busy reviewer." },
    { id: "x4", kind: "test", title: "Test future dates", objective: "Protect the date rule.", instructions: "Add a test: a line dated 20 March 2026 gives [\"date is in the future\"]. Verify runs your tests on the real code and on a version without the future check.", starter: { dataset: "sample", code: "solution" }, expected: "9 passed, 0 failed; the broken version fails.", hints: ["lineProblems_(line(\"E1\", \"Maya\", day(20), \"Meals\", 30), policy, settings).", "Compare with [\"date is in the future\"].", "Add it to the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 9 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "    if (age < 0) out.push(\"date is in the future\");\n    else if (age > settings.maxAgeDays)", replace: "    if (age > settings.maxAgeDays)" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your tests catch a missing future-date check" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"old lines are reported\"", replace: "    test_(\"future dates are reported\", () => {\n      assertEqual_(lineProblems_(line(\"E1\", \"Maya\", day(20), \"Meals\", 30), policy, settings), [\"date is in the future\"]);\n    }),\n    test_(\"old lines are reported\"" }] }, explanation: "Each rule has a test." },
    { id: "x5", kind: "extend", title: "A receipt used twice", objective: "Catch reused receipts.", instructions: "In checkExpenses(), add the reason \"receipt already used by <ID>\" when an earlier line (not Rejected) has the same Receipt ID.", starter: { dataset: "sample", code: "solution" }, expected: "EXP-02 with rcpt-01: Check: receipt already used by EXP-01", hints: ["rows.slice(1, i).find(…).", "Ignore empty IDs.", "Push before the status is built."], verify: { cases: [{ dataset: "sample", run: "checkExpenses", ops: [{ op: "setCell", sheet: "Expenses", a1: "G3", value: "rcpt-01" }], expect: [C("Expenses", "H3", "Check: receipt already used by EXP-01")] }, { dataset: "sample", run: "checkExpenses", expect: [{ type: "log", equals: LOG1 }] }] }, solution: { patches: [{ file: "Code.gs", find: "    if (dup) reasons.push(\"possible duplicate of \" + dup);\n", replace: "    if (dup) reasons.push(\"possible duplicate of \" + dup);\n" + USED_FIX }] }, explanation: "One receipt, one claim." },
  ],
  investigations: [
    { id: "d1", title: "Nothing was checked", scenario: "Check expenses stops at once with an error about the policy; no line has a status.", start: "invalid", expected: LOG1, actual: POLICY_ERR, symptoms: ["No status was written", "The error names Meals", "Other categories look fine"], objective: "Find the bad policy cell.", hints: ["Open Policy.", "Is every limit a number?", "What would Number(\"75 CAD\") be?"], cause: { question: "What is the cause?", options: ["The Meals limit is the text 75 CAD, so the policy is refused before any line is checked", "Ben's dinner is too expensive", "The Receipts folder is missing", "The script has no Drive access"], answer: 0 }, fix: { solution: false, ops: [{ op: "setCell", sheet: "Policy", a1: "B2", value: 75 }] }, verify: { cases: [{ useCurrentState: true, run: "checkExpenses", expect: [{ type: "log", equals: LOG1 }] }] }, explanation: "Stopping early is better than checking every line against a limit that does not work.", prevention: "Use number validation on the Policy columns." },
    { id: "d2", title: "A receipt in Downloads", scenario: "Dev's desk lamp shows OK, but the auditor cannot find its receipt in the Receipts folder.", start: "larger", patches: [{ file: "Code.gs", find: "  const inFolder = parents.hasNext() && parents.next().getId() === settings.receiptsFolderId;", replace: "  const inFolder = parents.hasNext();" }], expected: "Check: receipt is not in the Receipts folder", actual: "OK", symptoms: ["The receipt file exists", "It is in Downloads", "Other receipts are fine"], objective: "Find why the folder is not checked.", hints: ["Read receiptProblems_().", "What does inFolder compare?", "Which folder is rcpt-12 in?"], cause: { question: "What is the cause?", options: ["inFolder only checks that the file has a parent, not that the parent is the Receipts folder", "The receipt was deleted", "Office supplies need no receipt", "The lamp is too cheap"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "checkExpenses", expect: [C("Expenses", "H13", "Check: receipt is not in the Receipts folder")] }] }, explanation: "Receipts must be where auditors look for them.", prevention: "Test a receipt stored in another folder." },
    { id: "d3", title: "The lunch nobody flagged", scenario: "Ana's client lunch was claimed twice and both lines show OK.", start: "larger", patches: [{ file: "Code.gs", find: "x[XC.date].getTime() === r[XC.date].getTime()", replace: "x[XC.date] === r[XC.date]" }], expected: "EXP-10: Check: possible duplicate of EXP-01", actual: "OK", symptoms: ["Same employee, date and amount", "No duplicate is ever found", "The dates look identical"], objective: "Find why the dates never match.", hints: ["Read duplicateOf_().", "What does === compare for objects?", "Try getTime()."], cause: { question: "What is the cause?", options: ["Two Date objects are never === even when they hold the same moment; getTime() must be compared", "The amounts differ", "Ana used two receipts", "Duplicates are only checked for Travel"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "larger", run: "checkExpenses", expect: [C("Expenses", "H11", "Check: possible duplicate of EXP-01")] }] }, explanation: "Compare dates by value.", prevention: "A unit test with two equal dates." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does a line show every reason instead of the first?", options: ["So the employee can fix everything at once", "It is faster to compute", "Sheets requires it", "To fill the column"], answer: 0, explain: "One round trip.", misconception: "First-error-only validation is for programs, not people.", codeRef: "h1", concept: "Validation" },
    { id: "q2", category: "concept", type: "mc", q: "Why does the script never change Approved or Rejected lines?", options: ["They are a person's final decision", "Sheets locks them", "They have no receipt", "To save time"], answer: 0, explain: "Final states.", misconception: "Re-checking would overwrite a decision.", codeRef: "h1", concept: "Final states" },
    { id: "q3", category: "method", type: "mc", q: "What happens when DriveApp.getFileById() gets an ID that does not exist?", options: ["It throws an error, which the script turns into receipt not found", "It returns null", "It creates a file", "It returns the Receipts folder"], answer: 0, explain: "Wrap it in try … catch.", misconception: "Not null.", codeRef: "h2", concept: "Drive lookups" },
    { id: "q4", category: "method", type: "mc", q: "How does the script find out which folder a receipt is in?", options: ["file.getParents().next().getId()", "file.getFolder()", "file.getPath()", "DriveApp.getFolderOf(file)"], answer: 0, explain: "getParents() returns an iterator.", misconception: "There is no getFolder().", codeRef: "h2", concept: "Drive" },
    { id: "q5", category: "prediction", type: "predict", q: "checkExpenses runs twice on the sample. How many lines are OK after the second run?", answer: "3", accept: ["3", "three"], explain: "The same checks give the same result.", misconception: "Re-checking is harmless here.", codeRef: "h1", concept: "Idempotency" },
    { id: "q6", category: "prediction", type: "predict", q: "prepareReport runs twice on 16 March. How many review documents exist?", answer: "1", accept: ["1", "one"], explain: "Same-day name check.", misconception: "Not 2.", codeRef: "h4", concept: "Idempotency" },
    { id: "q7", category: "debugging", type: "mc", q: "Two identical lunches are never flagged. What is the likely bug?", options: ["Dates are compared with === instead of getTime()", "The amounts are strings", "The policy is wrong", "The receipt is missing"], answer: 0, explain: "Object identity.", misconception: "Two cells give two Date objects.", codeRef: "h3", concept: "Dates" },
    { id: "q8", category: "architecture", type: "mc", q: "Why is the Policy sheet validated before any line?", options: ["A broken limit would make every check wrong without an error", "To save quota", "Because Drive is slow", "To sort it"], answer: 0, explain: "Fail fast on configuration.", misconception: "Bad config is worse than bad data.", codeRef: "h5", concept: "Configuration" },
    { id: "q9", category: "modification", type: "complete", q: "Complete: if (amount > rule.__) out.push(\"over the \" + …);", answer: "max", accept: ["max"], explain: "Max per item.", misconception: "receiptOver is the receipt threshold.", codeRef: "h1", concept: "Policy" },
    { id: "q10", category: "transfer", type: "short", q: "Describe another submission in your work that could be checked against a policy sheet and a folder of evidence.", answer: "For example training certificates: each course claim must match a policy of allowed courses and have its certificate PDF in a folder; a person approves.", rubric: ["Policy in a sheet", "Evidence in Drive", "All reasons listed", "Person decides"], explain: "The same pattern.", misconception: "Checks support people; they do not replace them.", codeRef: "h2", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "expense reimbursement checker", focus: "how policy, receipts, duplicates and the review report fit together",
    planVars: { CLAIMS: "expense claims from a shared sheet with receipts in a Drive folder" },
    planTask: "I want a Google Apps Script that checks {{CLAIMS}} against a Policy sheet, confirms each receipt exists in the Receipts folder, flags duplicates and prepares a daily review report, without approving or paying anything.",
    modifyVars: { FEATURES: "Reused receipts; a per-employee monthly cap; a summary of lines to check" },
    modifyTask: "Add these features: {{FEATURES}}. Keep policy in a sheet, every reason listed, final states untouched and one report per day.",
    modifyTitle: "Grow the expense checker", modifyWhen: "When finance adds rules.",
    symptom: "A duplicate lunch was not flagged",
    constraints: "Policy validated first; all reasons listed; receipts must exist in the Receipts folder; Approved/Rejected never changed; one report per day; nothing approved, paid, moved or deleted",
  }),
  tests: [
    { id: "t1", name: "The sample is checked", kind: "local", dataset: "sample", run: "checkExpenses", expect: [X_CHECK, { type: "log", equals: LOG1 }, { type: "driveUnchanged" }], explain: "Receipts are only read." },
    { id: "t2", name: "A second check gives the same result", kind: "local", dataset: "sample", runs: ["checkExpenses", "checkExpenses"], expect: [X_CHECK, { type: "log", equals: LOG1 }], explain: "Checks are repeatable." },
    { id: "t3", name: "The review report", kind: "local", dataset: "sample", runs: ["checkExpenses", "prepareReport"], expect: [R_CHECK, { type: "docTable", doc: REPORT, values: REVIEW_DOC }, { type: "docText", doc: REPORT, includes: "EXP-03 Ben Okafor ($180.00): over the Meals limit of $75.00" }, { type: "fileCount", folder: "Expense reports", count: 1 }, { type: "log", equals: LOG_R }], explain: "Sheet and document agree." },
    { id: "t4", name: "One document per day", kind: "local", dataset: "sample", runs: ["checkExpenses", "prepareReport", "prepareReport"], expect: [{ type: "log", equals: LOG_R2 }, { type: "fileCount", folder: "Expense reports", count: 1 }, R_CHECK], explain: "The same-day check." },
    { id: "t5", name: "Larger: five more kinds of problem", kind: "local", dataset: "larger", run: "checkExpenses", expect: [{ type: "log", equals: "Checked 12 line(s): 3 OK, 9 to check. Nothing was approved or paid." }, C("Expenses", "H10", "Check: date is in the future"), C("Expenses", "H11", "Check: possible duplicate of EXP-01"), C("Expenses", "H12", "Check: unknown category Gifts"), C("Expenses", "H13", "Check: receipt is not in the Receipts folder"), C("Expenses", "H14", "Check: amount is not a number")], explain: "Each reason is named." },
    { id: "t6", name: "A broken policy stops before any change", kind: "local", dataset: "invalid", run: "checkExpenses", expect: [{ type: "throws", message: POLICY_ERR }, C("Expenses", "H2", "")], explain: "Fail fast." },
    { id: "t7", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }], explain: "Unit tests without Drive." },
    { id: "t8", name: "Setup and menu work on a new spreadsheet", kind: "local", dataset: "empty", runs: ["setupExpenses", "onOpen"], expect: [{ type: "menu", name: "Expenses", items: MENU }, C("Expenses", "A2", "EXP-1"), { type: "sheetExists", sheet: "Policy" }, { type: "folderExists", folder: "Receipts (practice)" }], explain: "Practice resources only." },
    { id: "t9", name: "The real workflow", kind: "manual", manual: "In a test spreadsheet run setupExpenses. Upload a receipt PDF to Receipts (practice), copy its ID (from the address) into Receipt ID, and run Check expenses: the line is OK. Change the ID to a wrong one: receipt not found. Run Prepare review report twice: one Expense review document in Expense reports (practice).", explain: "Checked with real Drive and Docs." },
  ],
  extension: {
    title: "A monthly cap per employee",
    brief: "Add a Monthly cap row to Settings and flag lines that push an employee's OK and Approved total for that month over the cap.",
    requirements: ["Lines are counted in date order.", "Only the line that crosses the cap and later ones are flagged.", "The reason names the cap."],
    acceptance: ["With a $200 cap, Ana's train ticket is flagged.", "Approved lines still count toward the cap.", "All existing tests pass."],
    hints: ["Group by employee and yyyy-MM.", "Sort a copy by date.", "Reuse money_()."],
  },
  reflection: ["Which expense rules in your organization are written down?", "Which ones live only in a reviewer's head?", "Where should receipts be stored?", "Who approves, and who pays?", "What should never be automated here?"],
  reliability: {
    runTwice: "checkExpenses recomputes the same status for every open line and never touches Approved or Rejected lines; prepareReport rewrites the Review sheet and creates at most one document per day.",
    missingData: "Empty IDs are skipped; text amounts, missing dates, unknown categories and missing receipts become reasons; missing settings or a policy limit that is not a number stop the run before anything changes.",
    serviceFails: "A receipt that cannot be opened becomes receipt not found for that line only. If Drive or Docs fails while the report is created, the Review sheet is already written; run again to create the document (the same-day check finds nothing yet).",
    permissions: "The current spreadsheet, Google Drive (to read receipts and file the report) and Google Docs (to write the report).",
    resources: "Writes Expenses H–I and the Review sheet, and creates one document per day in the Reports folder. Receipts are only read; nothing is shared, moved (except the new report) or deleted.",
    recovery: "Fix the data or policy and check again. Delete a wrong report document and run Prepare review report again. Set Approved or Rejected by hand; the script never does.",
  },
  install: driveInstall({
    files: ["Code.gs", "Setup.gs (optional)", "Tests.gs (optional)", "appsscript.json (show it with Project Settings → Show \"appsscript.json\")"],
    data: "Run setupExpenses(): it creates Receipts (practice) and Expense reports (practice) folders and the Settings, Policy and Expenses sheets with one practice line.",
    run: "checkExpenses, then prepareReport (or the Expenses menu after reloading).",
    verify: "The practice line shows OK or receipt needed; a receipt you file in Receipts (practice) is found; Expense reports (practice) gets one review document per day.",
    troubleshoot: [{ problem: "Policy for …: limits must be numbers.", fix: "Type plain numbers (75, not 75 CAD) in the Policy sheet." }, { problem: "Check: receipt not found", fix: "Copy the ID from the receipt's address (the part after /d/) and make sure you can open the file." }],
    reset: "Delete the two practice folders and the Settings, Policy, Expenses and Review sheets.",
    resourceIds: "Receipts Folder ID and Reports Folder ID on the Settings sheet (setupExpenses fills them).",
  }),
  recording: {
    hook: "In this lesson we'll check expense claims against a policy sheet, find every receipt in Drive, flag duplicates and prepare a review report, without approving or paying anything.",
    objectives: ["Policy as data", "Every reason", "Receipts in Drive", "One report a day"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Month-end checking.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The claims", show: "Expenses.", click: "Run tab → Expenses", type: "", highlight: "h1", explain: "Eight lines.", expected: "The sheet.", action: { tab: "run", sheet: "Expenses" } },
      { title: "Check", show: "Run tab.", click: "Function menu → Check expenses → Run", type: "", highlight: "h1", explain: "OK or Check with reasons.", expected: "The Status column.", action: { tab: "run", run: "checkExpenses", sheet: "Expenses" } },
      { title: "Receipts", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Exists and in the right folder.", expected: "receiptProblems_ highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Report", show: "Run tab.", click: "Function menu → Prepare review report → Run", type: "", highlight: "h4", explain: "One document per day.", expected: "Review sheet and Drive tab.", action: { tab: "run", run: "prepareReport", sheet: "Review" } },
      { title: "Policy is data", show: "Experiment 1.", click: "Experiments → A higher meal limit", type: "", highlight: "h1", explain: "Change the sheet, not the code.", expected: "EXP-03 OK.", action: { tab: "experiments" } },
      { title: "Debug", show: "Investigation 3.", click: "Debugging → The lunch nobody flagged", type: "", highlight: "h3", explain: "Dates and ===.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the expense checker", type: "", highlight: "", explain: "A monthly cap.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "The script checks; people decide. Every reason is visible, and the policy lives where finance can change it.",
    optional: "Show the larger dataset: a future date, a duplicate, an unknown category, a receipt in Downloads and a text amount.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Add Code.gs, Setup.gs and Tests.gs and paste the manifest.", "Run setupExpenses.", "Upload a receipt to Receipts (practice) and copy its ID.", "Run Check expenses and Prepare review report."],
  },
  publication: {
    title: "Google Apps Script Expense Reimbursement Checker — Policy Limits, Receipts in Drive, Duplicates and a Daily Review Report",
    alt: "Automate Expense Claim Reviews With Apps Script: Policy Sheet, Drive Receipts and Google Docs Reports",
    thumbnail: "An Expenses sheet with OK and Check labels, a receipt PDF icon and a report document; text \"Every reason, every receipt\".",
    chapters: ["Month-end checking", "Policy as data", "Every reason", "Receipts in Drive", "Possible duplicates", "The review report", "One document per day", "Debug a missed duplicate", "Extend with AI"],
  },
  officialReferences: [
    { label: "DriveApp.getFileById", url: "https://developers.google.com/apps-script/reference/drive/drive-app#getFileById(String)" },
    { label: "File.getParents", url: "https://developers.google.com/apps-script/reference/drive/file#getParents()" },
    { label: "Body.appendTable", url: "https://developers.google.com/apps-script/reference/document/body#appendTable(String)" },
    { label: "Folder.getFilesByName", url: "https://developers.google.com/apps-script/reference/drive/folder#getFilesByName(String)" },
  ],
  glossary: [
    ["Expense policy", "The rules for what can be reimbursed, up to which amount and with which evidence."],
    ["Receipt threshold", "The amount above which a receipt is required."],
    ["Possible duplicate", "A line that looks like an earlier one and needs a person to confirm."],
    ["Final state", "A status set by a person that automation never changes."],
    ["Referential integrity", "Making sure an ID points to something that really exists."],
    ["Review report", "A summary prepared for the person who decides."],
  ],
};
