// Project 53 — Spreadsheet Data Entry Dialog. Authored lesson content.
// Source code lives in collections/06-web-applications/project-053-spreadsheet-data-entry-dialog/.
import fs from "node:fs";
import { webInstall, prompts, stubFunctions } from "../kit/common.mjs";

const DIR = "../../collections/06-web-applications/project-053-spreadsheet-data-entry-dialog/";
const SRC = fs.readFileSync(new URL(DIR + "solution/Code.gs", import.meta.url), "utf8");
const S = JSON.parse(fs.readFileSync(new URL("../stubs/s53.json", import.meta.url), "utf8")).stubs;
const STAGE2 = stubFunctions(SRC, { findDuplicate: S.findDuplicate, showEntryDialog: S.showEntryDialog });
const STAGE3 = stubFunctions(SRC, { showEntryDialog: S.showEntryDialog });

const H = ["Date", "Employee", "Category", "Amount", "Description", "Receipt", "Entered by"];
const ROWS = [H,
  ["2026-03-02", "Ana Silva", "Travel", 184.2, "Train to Montreal", "Yes", "ana@example.com"],
  ["2026-03-05", "Ben Okafor", "Meals", 38.75, "Team lunch", "No", "ben@example.com"],
  ["2026-03-10", "Keiko Tanaka", "Software", 29.99, "Diagram tool (monthly)", "Yes", "keiko@example.com"]];
const CATS = [["Category"], ["Travel"], ["Meals"], ["Supplies"], ["Software"], ["Training"]];
const LARGER_ROWS = ROWS.concat([
  ["2026-02-20", " ben okafor ", "Travel", 412, "Flight to Halifax", "Yes", "ben@example.com"],
  ["2026-03-11", "Dana Roy", "Supplies", 18.4, "Notebooks", "No", "dana@example.com"],
  ["", "", "", "", "", "", ""],
  ["2026-03-13", "Ana Silva", "Meals", 74.99, "Client dinner", "No", "ana@example.com"]]);
const LARGER_CATS = [["Category"], ["Travel"], [" Meals "], ["Meals"], [""], ["Supplies"], ["Software"], ["Training"], ["Books"]];
const ds = (label, sheets) => ({ label, sheets });
const FORM = { date: "2026-03-12", employee: " Ana  Silva ", category: "Supplies", amount: "64.80", description: "Printer paper and toner" };
const DUP = { date: "2026-03-05", employee: "Ben Okafor", category: "Meals", amount: "38.75", description: "Team lunch" };
const cell = (a1, value) => ({ type: "cell", sheet: "Expenses", a1, value });
const rows = n => ({ type: "rowCount", sheet: "Expenses", rows: n });
const DIALOG = { type: "html", kind: "dialog", title: "New expense", includes: ["<option>Travel</option>", "<option>Training</option>", "max=\"2026-03-16\"", "Amount (at most 5000)", "google.script.host.close()"] };
const MENU = ["New expense…→showEntryDialog"];
const SAVED = { row: 5, message: "Saved row 5: Ana Silva, Supplies, 64.80" };
const EMP_FN = `/** Called from the dialog: the employees already in the sheet, for suggestions. */
function getEmployees() {
  const names = sheet_().getDataRange().getValues().slice(1)
    .map(r => String(r[EC.employee]).trim().replace(/\\s+/g, " "))
    .filter(Boolean);
  return Array.from(new Set(names)).sort();
}`;
const TRACE = JSON.stringify([
  ["Spreadsheet", "Expenses → New expense…", "showEntryDialog() reads 5 categories and evaluates Dialog.html (server)"],
  ["Dialog opens", "Modal, 420 × 560", "Date is today (2026-03-16); Category has Choose… plus 5 options"],
  ["Browser", "Save with empty fields", "\"Please fill in: …\" and no server call"],
  ["Browser → server", "submitExpense(form)", "The form object: date, employee, category, amount, description, receipt"],
  ["Server", "validateExpense() and findDuplicate()", "Clean values, or an Error for the failure handler"],
  ["Sheet", "appendRow()", "Row 5: 12 Mar, Ana Silva, Supplies, 64.8, No, learner@example.com"],
  ["Browser", "Save and close", "google.script.host.close() closes the dialog"],
]);

export default {
  number: 53,
  difficulty: "Intermediate",
  learningMinutes: 60,
  quickVideoMinutes: 10,
  completeVideoMinutes: 24,
  description: "A modal data entry dialog for an Expenses sheet. Dialog.html is a form whose category list comes from a Categories sheet through a template. The browser checks for empty fields as a convenience; the server checks every rule again (dates, allowed categories, amounts, receipts, duplicates) before appending one clean row. Save and add another keeps the dialog open; Save and close closes it with google.script.host.close().",
  problem: "People type expense claims straight into the sheet: dates as text, amounts with commas, categories that do not exist, missing receipts and the same lunch entered twice. Every month someone cleans it up by hand.",
  audience: "Anyone who collects structured records in a sheet: expenses, visits, incidents, orders, time entries.",
  value: "One form that only lets correct, complete rows into the sheet, with clear messages instead of silent mistakes.",
  preview: "With the sample data the Expenses sheet has three claims and the Categories sheet five categories. New expense… opens a dialog titled New expense with today's date filled in. Saving with empty fields shows \"Please fill in: …\" without calling the server. A taxi for 120 without a receipt is refused by the server: \"A receipt is required over 75.\" A valid claim for Ana Silva, Supplies, 64.80 becomes row 5, and Save and close closes the dialog.",
  prerequisites: ["Project 52 (sidebars and google.script.run).", "Basic HTML forms: inputs, selects and checkboxes."],
  services: ["HtmlService", "SpreadsheetApp", "Ui (modal dialog)", "Session", "google.script.run and google.script.host (browser side)"],
  learningObjectives: [
    "Open a modal dialog from a template with Ui.showModalDialog() and set its size.",
    "Fill a select list from a sheet with a scriptlet loop, safely escaped with <?= ?>.",
    "Separate a quick browser-side check from the complete server-side validation.",
    "Validate dates, numbers, allowed values and dependent rules (a receipt over a limit) on the server.",
    "Refuse duplicate records before writing.",
    "Close the dialog from the browser with google.script.host.close().",
  ],
  concepts: {
    js: [
      { name: "Regular expressions", text: "yyyy-mm-dd dates and amounts with up to 2 decimals." },
      { name: "Date arithmetic", text: "The oldest allowed date is today minus maxAgeDays." },
      { name: "findIndex()", text: "Finds a duplicate row." },
      { name: "SubmitEvent.submitter", text: "Which of the two Save buttons was clicked (browser side)." },
      { name: "form.reset()", text: "Clears the form after a save (browser side)." },
    ],
    services: [
      { name: "Ui.showModalDialog(html, title)", text: "Blocks the spreadsheet until the dialog closes." },
      { name: "HtmlOutput.setWidth() / setHeight()", text: "The dialog's size in pixels." },
      { name: "Scriptlet loop", text: "<? for (…) { ?> … <? } ?> repeats HTML on the server." },
      { name: "google.script.host.close()", text: "Closes the dialog from the browser." },
      { name: "Session.getActiveUser().getEmail()", text: "Who entered the row (may be empty for consumer accounts)." },
    ],
    classes: [
      { name: "Expense row", text: "Date, Employee, Category, Amount, Description, Receipt, Entered by." },
      { name: "The form object", text: "{ date, employee, category, amount, description, receipt } — all text, receipt only when ticked." },
    ],
    methods: [
      { name: "Ui.showModalDialog(userInterface, title)", returns: "void", params: "HtmlOutput, String", text: "Opens a modal dialog.", context: "Container-bound scripts", doc: "https://developers.google.com/apps-script/reference/base/ui#showModalDialog(Object,String)" },
      { name: "HtmlOutput.setWidth(width)", returns: "HtmlOutput", params: "Integer", text: "Initial width of a dialog.", context: "Any", doc: "https://developers.google.com/apps-script/reference/html/html-output#setWidth(Integer)" },
      { name: "HtmlOutput.setHeight(height)", returns: "HtmlOutput", params: "Integer", text: "Initial height of a dialog.", context: "Any", doc: "https://developers.google.com/apps-script/reference/html/html-output#setHeight(Integer)" },
      { name: "google.script.host.close()", returns: "void", params: "", text: "Closes the current dialog or sidebar.", context: "HTML Service dialogs and sidebars", doc: "https://developers.google.com/apps-script/guides/html/reference/host#close()" },
      { name: "Sheet.appendRow(rowContents)", returns: "Sheet", params: "Object[]", text: "Adds the clean row.", context: "Any", doc: "https://developers.google.com/apps-script/reference/spreadsheet/sheet#appendRow(Object)" },
    ],
    mistakes: [
      "Trusting the browser's checks: a request can be sent without them.",
      "Using <?!= ?> for values from a sheet, which lets text become HTML.",
      "Number(\"12,50\") is NaN: check the format before converting.",
      "Expecting an unticked checkbox to send \"no\": it sends nothing.",
      "Comparing Date objects with === instead of comparing their day.",
    ],
    limitations: [
      "A modal dialog blocks the spreadsheet for that user until it closes.",
      "Session.getActiveUser().getEmail() can be empty when the user is outside your organization.",
      "In the simulator the dialog appears above the grid; it is not a real Google Sheets dialog.",
    ],
  },
  requirements: [
    "Expenses sheet: Date, Employee, Category, Amount, Description, Receipt (Yes/No), Entered by. Categories sheet: column A.",
    "showEntryDialog(): Dialog.html template with categories, limits and today's date; showModalDialog() at 420 × 560.",
    "validateExpense(form, categories, today): every rule, all errors together, tidied values.",
    "findDuplicate(rows, value): same day, employee (any capitals) and amount.",
    "submitExpense(form): validate, refuse duplicates, append, return the row number and a message.",
    "Dialog.html: quick check for empty fields, Save and add another, Save and close, Cancel, messages for every result.",
  ],
  entry: "showEntryDialog",
  functions: [
    { name: "showEntryDialog", label: "Open the dialog (server)", file: "Code.gs" },
    { name: "getCategories", label: "Read the category list", file: "Code.gs" },
    { name: "onOpen", label: "Add the Expenses menu (runs on open)", file: "Code.gs" },
    { name: "runAllTests", label: "Run Tests.gs", file: "Tests.gs" },
    { name: "setupExpenses", label: "Create the Categories and Expenses sheets", file: "Setup.gs" },
  ],
  files: [
    { name: "Code.gs", path: "solution/Code.gs", role: "Server side: opens the dialog, validates and saves" },
    { name: "Dialog.html", path: "solution/Dialog.html", role: "Browser side: the form and its JavaScript (a template)" },
    { name: "DialogCss.html", path: "solution/DialogCss.html", role: "Browser side: the dialog's styles" },
    { name: "Tests.gs", path: "solution/Tests.gs", role: "Unit tests for validation and duplicates" },
    { name: "Setup.gs", path: "setup/Setup.gs", role: "Optional: creates the Categories and Expenses sheets" },
    { name: "appsscript.json", path: "solution/appsscript.json", role: "Manifest: time zone, V8 and the scopes", runnable: false },
  ],
  starterFiles: [{ name: "Code.gs", path: "starter/Code.gs" }],
  primarySheet: "Expenses",
  outputSheet: "Expenses",
  datasets: {
    sample: ds("Sample (3 claims, 5 categories)", { Expenses: ROWS, Categories: CATS }),
    larger: ds("Larger (repeated and spaced categories, an empty row, a lower-case employee)", { Expenses: LARGER_ROWS, Categories: LARGER_CATS }),
    invalid: ds("Invalid (no Categories sheet)", { Expenses: ROWS }),
    empty: { label: "New spreadsheet with no setup", hidden: true, sheets: { Sheet1: [] } },
  },
  expectedOutputs: [
    { label: "The dialog (simulated)", dataset: "sample", run: "showEntryDialog", text: "A modal dialog titled New expense: today's date, five categories, amount, description and the receipt box.", expect: [DIALOG] },
    { label: "The categories the template receives", dataset: "sample", run: "getCategories", text: "[\"Travel\",\"Meals\",\"Supplies\",\"Software\",\"Training\"]", expect: [{ type: "return", value: ["Travel", "Meals", "Supplies", "Software", "Training"] }] },
  ],
  uiJourneys: [
    { name: "the dialog opens with today's date and five categories", run: "showEntryDialog", steps: [{ expectCount: ["#category option", 6] }, { expect: ["label[for=amount]", "Amount (at most 5000)"] }] },
    { name: "the browser asks for empty fields first", run: "showEntryDialog", steps: [{ click: "#save-next" }, { expect: ["#msg.error", "Please fill in: Employee, Category, Amount, Description."] }, { expectCell: ["Expenses", "A5", ""] }] },
    { name: "the server refuses a claim without a receipt", run: "showEntryDialog", steps: [{ fill: ["#employee", "Ben Okafor"] }, { select: ["#category", "Travel"] }, { fill: ["#amount", "120"] }, { fill: ["#description", "Taxi to the airport"] }, { click: "#save-next" }, { expect: ["#msg.error", "A receipt is required over 75."] }, { expectCell: ["Expenses", "A5", ""] }] },
    { name: "Save and add another keeps the dialog open", run: "showEntryDialog", steps: [{ fill: ["#date", "2026-03-12"] }, { fill: ["#employee", "Ana Silva"] }, { select: ["#category", "Supplies"] }, { fill: ["#amount", "64.80"] }, { fill: ["#description", "Printer paper and toner"] }, { click: "#save-next" }, { expect: ["#msg.ok", "Saved row 5: Ana Silva, Supplies, 64.80"] }, { expectCell: ["Expenses", "B5", "Ana Silva"] }, { expectCell: ["Expenses", "D5", "64.8"] }] },
    { name: "Save and close closes the dialog", run: "showEntryDialog", steps: [{ fill: ["#employee", "Keiko Tanaka"] }, { select: ["#category", "Training"] }, { fill: ["#amount", "250"] }, { fill: ["#description", "Workshop ticket"] }, { check: "#receipt" }, { click: "#save-close" }, { closed: true }, { expectCell: ["Expenses", "C5", "Training"] }, { expectCell: ["Expenses", "F5", "Yes"] }] },
  ],
  config: {
    sheets: ["Expenses (Date, Employee, Category, Amount, Description, Receipt, Entered by)", "Categories (column A, header Category)"],
    values: [{ key: "maxAmount", value: "5000", note: "DE: largest claim" }, { key: "receiptOver", value: "75", note: "DE: a receipt is required above this amount" }, { key: "maxAgeDays", value: "60", note: "DE: oldest allowed date" }, { key: "width × height", value: "420 × 560", note: "DE: dialog size" }],
    scriptProperties: [],
    folderIds: [],
    api: "None. HtmlService, SpreadsheetApp and Session are built-in services; google.script.run and google.script.host are provided to the dialog by Apps Script.",
  },
  architecture: {
    stages: [
      { id: "open", label: "Open the dialog", kind: "input", highlight: "h1", input: "Menu click (server)", output: "A modal dialog", methods: ["HtmlService.createTemplateFromFile()", "Ui.showModalDialog()"], text: "Template values from the sheet and DE.", errors: "Missing sheet Categories" },
      { id: "list", label: "Categories from a sheet", kind: "data", highlight: "h2", input: "Categories!A:A", output: "<option> elements", methods: ["Range.getValues()"], text: "Escaped with <?= ?>.", errors: "" },
      { id: "browser", label: "Quick browser check", kind: "process", highlight: "h3", input: "The form", output: "A message or a server call", methods: ["google.script.run.submitExpense()"], text: "Convenience only.", errors: "Please fill in: …" },
      { id: "validate", label: "Server validation", kind: "process", highlight: "h4", input: "The form object", output: "Errors or clean values", methods: ["RegExp.prototype.test()"], text: "Every rule, every time.", errors: "A receipt is required over 75." },
      { id: "save", label: "Duplicates and save", kind: "output", highlight: "h5", input: "Clean values", output: "One new row", methods: ["Sheet.appendRow()", "google.script.host.close()"], text: "Then reset or close.", errors: "This looks like a duplicate of row …" },
    ],
  },
  codeHighlights: [
    { id: "h1", title: "Open a modal dialog", file: "Code.gs", start: "function showEntryDialog() {", end: "  SpreadsheetApp.getUi().showModalDialog(html, DE.title);",
      explain: "The template gets the category list, the limits and today's date as properties. evaluate() runs the scriptlets on the server; setWidth() and setHeight() size the dialog; showModalDialog() opens it with a title and blocks the sheet until it closes.",
      why: "The form is prepared with live values, so the browser never has to ask for them.",
      input: "5 categories, DE limits", output: "A dialog titled New expense",
      methods: ["HtmlService.createTemplateFromFile()", "HtmlOutput.setWidth()", "HtmlOutput.setHeight()", "Ui.showModalDialog()"], concepts: ["templates", "dialogs"],
      risks: "A missing Categories sheet stops the dialog before it opens, with a clear message.",
      modify: "Use showModelessDialog() so people can still click the sheet." },
    { id: "h2", title: "A select list from the sheet", file: "Dialog.html", start: "        <? for (var i = 0; i < categories.length; i++) { ?>", end: "        <? } ?>",
      explain: "<? ?> scriptlets run code without printing it, so this loop repeats the <option> line once per category. <?= ?> prints the value with HTML escaping, so a category such as \"Travel & Hotels\" appears as text and can never become markup.",
      why: "The sheet owner can change categories without touching the code.",
      input: "[\"Travel\", \"Meals\", …]", output: "<option>Travel</option> …",
      methods: ["Scriptlets"], concepts: ["templates", "escaping"],
      risks: "<?!= ?> would print markup from the sheet unescaped (investigation 1).",
      modify: "Mark the most used category as selected." },
    { id: "h3", title: "Browser check, then the server", file: "Dialog.html", start: "      form.addEventListener(\"submit\", function (e) {", end: "          .submitExpense(form);",
      explain: "This browser-side handler stops the normal form submission, reports empty fields immediately, disables the buttons and sends the whole form to submitExpense(). The success handler either closes the dialog (Save and close) or clears it for the next claim; the failure handler shows the server's message.",
      why: "Quick feedback for obvious mistakes, and one path for everything the server decides.",
      input: "Clicks on the two Save buttons", output: "A message, a cleared form or a closed dialog",
      methods: ["google.script.run.withSuccessHandler()", "google.script.host.close()"], concepts: ["client and server", "asynchronous calls"],
      risks: "Re-enabling the buttons only on success would lock the form after an error.",
      modify: "Keep the employee name after Save and add another." },
    { id: "h4", title: "Every rule on the server", file: "Code.gs", start: "function validateExpense(form, categories, today) {", end: "  return { errors: errors, value: { date: date, employee: employee, category: category, amount: amount, description: description, receipt: receipt } };",
      explain: "Each field is checked and tidied: a real yyyy-mm-dd date that is not in the future or older than maxAgeDays, an employee, a category from the sheet's list, an amount with at most two decimals between 0 and maxAmount, a description, and a receipt when the amount is over receiptOver. All problems are collected so the person can fix them in one go.",
      why: "The sheet only receives rows that follow the rules, whoever sends them.",
      input: "{ amount: \"120\", receipt: undefined }", output: "[\"A receipt is required over 75.\"]",
      methods: ["RegExp.prototype.exec()", "RegExp.prototype.test()", "Array.prototype.indexOf()"], concepts: ["validation", "dependent rules"],
      risks: "Checking the checkbox for the wrong value refuses every claim (investigation 2).",
      modify: "Allow amounts like 12,50 by accepting a comma." },
    { id: "h5", title: "Refuse duplicates, then save", file: "Code.gs", start: "function submitExpense(form) {", end: "  return { row: row, message: \"Saved row \" + row + \": \" + v.employee + \", \" + v.category + \", \" + v.amount.toFixed(2) };",
      explain: "After validation, findDuplicate() looks for a claim with the same day, employee and amount. If there is one, the error names its row. Otherwise appendRow() writes the clean values, including Yes or No for the receipt and the email of the person who entered it.",
      why: "Double entries are the most common mistake in shared sheets.",
      input: "A valid form", output: "{ row: 5, message: \"Saved row 5: Ana Silva, Supplies, 64.80\" }",
      methods: ["Sheet.appendRow()", "Session.getActiveUser()"], concepts: ["duplicates", "audit"],
      risks: "Comparing dates with === never finds a duplicate (investigation 3).",
      modify: "Allow a duplicate when a Confirm box is ticked (exercise 5)." },
  ],
  buildSteps: [
    { title: "Look at the sheets", action: "Open the Data tab: Expenses and Categories. Open Dialog.html in the Code tab.", control: "Data tab", data: "Three claims, five categories.", expected: "Which claims needed a receipt?", explain: "Only the train ticket (184.20) is over 75.", checkpoint: { label: "The claims are loaded", noCode: true, expect: [rows(4), { type: "rowCount", sheet: "Categories", rows: 6 }] } },
    { title: "Validate on the server", action: "Write validateExpense(). Click Check Step: it submits a good form and an empty one.", control: "Check Step", code: STAGE2, expected: "Row 5 is added; the empty form is refused with five messages.", explain: "All errors together.", checkpoint: { label: "Forms are checked on the server", cases: [{ dataset: "sample", run: "submitExpense", args: [FORM], client: true, expect: [cell("B5", "Ana Silva"), cell("D5", 64.8), cell("F5", "No"), { type: "return", value: SAVED }] }, { dataset: "sample", run: "submitExpense", args: [{}], client: true, expect: [{ type: "throws", message: "Date is required. Employee is required. Choose a category from the list." }, rows(4)] }] } },
    { title: "Refuse duplicates", action: "Write findDuplicate(). Click Check Step: it submits Ben's team lunch again.", control: "Check Step", code: STAGE3, expected: "The duplicate of row 3 is refused.", explain: "Same day, employee and amount.", checkpoint: { label: "Duplicates are refused", cases: [{ dataset: "sample", run: "submitExpense", args: [DUP], client: true, expect: [{ type: "throws", message: "This looks like a duplicate of row 3." }, rows(4)] }] } },
    { title: "Open the dialog", action: "Write showEntryDialog(). Click Check Step, then Run Application and fill in the dialog above the grid.", control: "Check Step", code: "@solution", expected: "A dialog titled New expense.", explain: "Template, size, showModalDialog.", checkpoint: { label: "The dialog opens", cases: [{ dataset: "sample", run: "showEntryDialog", expect: [DIALOG] }] } },
  ],
  trace: `function trace(sheets) {
  const rows = ${TRACE};
  return rows.map(r => ({ label: r[0], detail: r[1], state: r[2] }));
}`,
  experiments: [
    { id: "e1", title: "A category with an ampersand", start: "sample", predict: { question: "Categories gets \"Travel & Hotels\". How does it appear in the page source?", choices: ["Travel &amp; Hotels", "Travel & Hotels"], answer: "Travel &amp; Hotels" }, change: "Set Categories!A7 to Travel & Hotels.", ops: [{ op: "setCell", sheet: "Categories", a1: "A7", value: "Travel & Hotels" }], run: "showEntryDialog", expected: "The option is escaped and still reads Travel & Hotels.", expect: [{ type: "html", kind: "dialog", includes: "<option>Travel &amp; Hotels</option>" }], explain: "<?= ?> escapes values." },
    { id: "e2", title: "A lower receipt limit", start: "sample", predict: { question: "DE.receiptOver becomes 50. What does the checkbox label say?", choices: ["required over 50", "required over 75"], answer: "required over 50" }, change: "Set DE.receiptOver to 50.", patches: [{ file: "Code.gs", find: "  receiptOver: 75,", replace: "  receiptOver: 50," }], run: "showEntryDialog", expected: "The label and the server rule both use 50.", expect: [{ type: "html", kind: "dialog", includes: "(required over 50)" }], explain: "One setting for the page and the rule." },
    { id: "e3", title: "A smaller maximum", start: "sample", predict: { question: "DE.maxAmount becomes 2500. What does the Amount label show?", choices: ["at most 2500", "at most 5000"], answer: "at most 2500" }, change: "Set DE.maxAmount to 2500.", patches: [{ file: "Code.gs", find: "  maxAmount: 5000,", replace: "  maxAmount: 2500," }], run: "showEntryDialog", expected: "Amount (at most 2500).", expect: [{ type: "html", kind: "dialog", includes: "Amount (at most 2500)" }], explain: "Template values come from DE." },
    { id: "e4", title: "A new category", start: "sample", predict: { question: "Office furniture is added to Categories. Does the code need to change?", choices: ["No", "Yes"], answer: "No" }, change: "Append Office furniture to Categories.", ops: [{ op: "appendRow", sheet: "Categories", row: ["Office furniture"] }], run: "getCategories", expected: "Six categories.", expect: [{ type: "returnIncludes", text: "Office furniture" }], explain: "The list lives in the sheet." },
    { id: "e5", title: "Another title", start: "sample", predict: { question: "DE.title becomes \"Expense claim\". Where does it appear?", choices: ["In the dialog's title bar", "In the form's first label"], answer: "In the dialog's title bar" }, change: "Set DE.title to \"Expense claim\".", patches: [{ file: "Code.gs", find: "  title: \"New expense\",", replace: "  title: \"Expense claim\"," }], run: "showEntryDialog", expected: "The dialog is titled Expense claim.", expect: [{ type: "html", kind: "dialog", title: "Expense claim" }], explain: "showModalDialog's second argument." },
  ],
  exercises: [
    { id: "x1", kind: "understand", title: "Browser or server?", objective: "Tell which side does what.", instructions: "Run the dialog and read Dialog.html and Code.gs, then answer and click Verify.", starter: { dataset: "sample" }, expected: "All three answers correct.", hints: ["Which call closes a dialog?", "Where are categories read?", "Which function receives the form?"], verify: { answers: [{ q: "Which browser-side call closes the dialog?", accept: ["google.script.host.close()", "google.script.host.close", "host.close()"] }, { q: "Which sheet supplies the categories?", accept: ["Categories"] }, { q: "Which server function receives the form?", accept: ["submitExpense", "submitExpense()"] }] }, solution: { text: "google.script.host.close(); Categories; submitExpense." }, explanation: "The browser shows and collects; the server decides and writes." },
    { id: "x2", kind: "modify", title: "Thirty days", objective: "Change a rule through configuration.", instructions: "Only accept claims from the last 30 days by changing DE.", starter: { dataset: "sample", code: "solution" }, expected: "A claim dated 2026-02-10 is refused.", hints: ["Look at the top of Code.gs.", "maxAgeDays.", "30."], verify: { cases: [{ dataset: "sample", run: "submitExpense", args: [Object.assign({}, FORM, { date: "2026-02-10" })], client: true, expect: [{ type: "throws", message: "Date must be within the last 30 days." }] }] }, solution: { patches: [{ file: "Code.gs", find: "  maxAgeDays: 60,", replace: "  maxAgeDays: 30," }] }, explanation: "Rules belong in configuration." },
    { id: "x3", kind: "build", title: "Suggest employees", objective: "Write a server function for the dialog.", instructions: "Add getEmployees(): the names in the Expenses sheet, tidied, without repeats, sorted. The sample gives [\"Ana Silva\", \"Ben Okafor\", \"Keiko Tanaka\"].", starter: { dataset: "sample", code: "solution" }, expected: "Three names.", hints: ["Use sheet_() and EC.employee.", "Trim and collapse spaces.", "new Set() removes repeats."], verify: { cases: [{ dataset: "sample", run: "getEmployees", client: true, expect: [{ type: "return", value: ["Ana Silva", "Ben Okafor", "Keiko Tanaka"] }] }, { dataset: "larger", run: "getEmployees", client: true, expect: [{ type: "returnIncludes", text: "Dana Roy" }] }] }, solution: { patches: [{ file: "Code.gs", find: "/** Called from the dialog with the form: validates, refuses duplicates, appends one row. */", replace: EMP_FN + "\n\n/** Called from the dialog with the form: validates, refuses duplicates, appends one row. */" }] }, explanation: "A <datalist> in the dialog could use this list." },
    { id: "x4", kind: "test", title: "Test the description limit", objective: "Protect a rule with a test.", instructions: "Add a test: a description longer than DE.maxDescription gives \"Description must be at most 120 characters.\" Verify runs your tests on the real code and on a version without that check.", starter: { dataset: "sample", code: "solution" }, expected: "8 passed, 0 failed; the broken version fails.", hints: ["new Array(DE.maxDescription + 2).join(\"x\") is one character too long.", "Use Object.assign({}, good, { description: … }).", "Put it inside the results list."], verify: { cases: [
      { dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 8 }] },
      { dataset: "sample", run: "runAllTests", patches: [{ file: "Code.gs", find: "  else if (description.length > DE.maxDescription) errors.push(", replace: "  else if (false) errors.push(" }], expect: [{ type: "log", notIncludes: "0 failed", label: "Your test catches a missing length check" }] },
    ] }, solution: { patches: [{ file: "Tests.gs", find: "    test_(\"an empty form lists every problem\"", replace: "    test_(\"a long description is refused\", () => {\n      assertEqual_(validateExpense(Object.assign({}, good, { description: new Array(DE.maxDescription + 2).join(\"x\") }), cats, today).errors, [\"Description must be at most \" + DE.maxDescription + \" characters.\"]);\n    }),\n    test_(\"an empty form lists every problem\"" }] }, explanation: "Every server rule deserves a test." },
    { id: "x5", kind: "extend", title: "Confirm a real duplicate", objective: "Let people override a check on purpose.", instructions: "Sometimes two identical claims are real. When the form has confirmDuplicate: \"yes\" (a checkbox you would add to Dialog.html), submitExpense() saves the duplicate; without it, it is still refused.", starter: { dataset: "sample", code: "solution" }, expected: "With the confirmation, row 5 is Ben Okafor's second lunch.", hints: ["The check is in submitExpense().", "form may be undefined: use (form || {}).", "Only the condition changes."], verify: { cases: [
      { dataset: "sample", run: "submitExpense", args: [Object.assign({ confirmDuplicate: "yes" }, DUP)], client: true, expect: [cell("B5", "Ben Okafor")] },
      { dataset: "sample", run: "submitExpense", args: [DUP], client: true, expect: [{ type: "throws", message: "duplicate of row 3" }] },
    ] }, solution: { patches: [{ file: "Code.gs", find: "  if (dup) throw new Error(", replace: "  if (dup && (form || {}).confirmDuplicate !== \"yes\") throw new Error(" }] }, explanation: "An override must be explicit and still recorded in the sheet." },
  ],
  investigations: [
    { id: "d1", title: "Bold text in the category list", scenario: "Someone typed \"Tools <b>new</b>\" into Categories. Since a change to Dialog.html, the dialog shows a bold \"new\" in the list, and the page source contains the tag itself.", start: "sample", ops: [{ op: "setCell", sheet: "Categories", a1: "A7", value: "Tools <b>new</b>" }], patches: [{ file: "Dialog.html", find: "        <option><?= categories[i] ?></option>", replace: "        <option><?!= categories[i] ?></option>" }], run: "showEntryDialog", expected: "Tools &lt;b&gt;new&lt;/b&gt; in the page source", actual: "<option>Tools <b>new</b></option>: text from the sheet became HTML.", symptoms: ["Only for categories with < or &", "No error", "Started after an edit to Dialog.html"], objective: "Find why sheet text became markup.", hints: ["Compare the scriptlet tags with the solution.", "What is the difference between <?= ?> and <?!= ?>?", "Which values are allowed to contain HTML?"], cause: { question: "What is the cause?", options: ["The option uses <?!= ?>, which prints without escaping, so text from the sheet is treated as HTML", "The Categories sheet is corrupt", "showModalDialog() removes escaping", "The browser cache"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", useCurrentState: true, run: "showEntryDialog", expect: [{ type: "html", kind: "dialog", includes: "<option>Tools &lt;b&gt;new&lt;/b&gt;</option>" }] }] }, explanation: "Use <?= ?> for every value that comes from data. <?!= ?> is only for trusted HTML, such as an include() of your own CSS file.", prevention: "Search templates for <?!= and check each one prints only your own files." },
    { id: "d2", title: "Every receipt is refused", scenario: "After a cleanup of validateExpense(), every claim over 75 is refused with \"A receipt is required over 75.\", even when the box is ticked.", start: "sample", patches: [{ file: "Code.gs", find: "  const receipt = form.receipt === \"yes\";", replace: "  const receipt = form.receipt === \"on\";" }], run: "showEntryDialog", expected: "A ticked box is accepted", actual: "A receipt is required over 75. — even with the box ticked.", symptoms: ["Only amounts over 75", "The box is ticked", "Small amounts still save"], objective: "Find what a ticked checkbox sends.", hints: ["Look at the checkbox's value attribute in Dialog.html.", "What does the server compare it with?", "An unticked box sends nothing at all."], cause: { question: "What is the cause?", options: ["The checkbox sends its value \"yes\", but the server now compares with \"on\"", "Checkboxes cannot be sent with google.script.run", "The amount is text", "The limit changed"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "submitExpense", args: [Object.assign({}, FORM, { amount: "184", receipt: "yes" })], client: true, expect: [cell("F5", "Yes")] }] }, explanation: "A ticked checkbox sends its value attribute (\"on\" only when it has none); an unticked one sends nothing. The browser and the server must agree.", prevention: "Keep the test \"a receipt is required only over the limit\" and add one for a ticked box." },
    { id: "d3", title: "Duplicates get through", scenario: "After findDuplicate() was \"simplified\", Ben's team lunch was entered three times without any warning.", start: "sample", patches: [{ file: "Code.gs", find: "  const i = rows.findIndex(r => r[EC.date] instanceof Date && sameDay(r[EC.date], v.date) &&", replace: "  const i = rows.findIndex(r => r[EC.date] === v.date &&" }], run: "showEntryDialog", expected: "This looks like a duplicate of row 3.", actual: "The claim is saved again as row 5.", symptoms: ["No duplicate is ever found", "No error", "Everything else works"], objective: "Find why equal dates do not match.", hints: ["What does === compare for objects?", "Two Date objects for the same day are different objects.", "How does sameDay() compare them?"], cause: { question: "What is the cause?", options: ["=== compares Date objects by identity, so two dates for the same day are never equal", "The amounts differ", "appendRow() hides duplicates", "Names are case-sensitive"], answer: 0 }, fix: { solution: true }, verify: { cases: [{ dataset: "sample", run: "submitExpense", args: [DUP], client: true, expect: [{ type: "throws", message: "This looks like a duplicate of row 3." }] }] }, explanation: "Compare dates by their parts (or getTime()), never with ===.", prevention: "Keep the duplicate test in Tests.gs." },
  ],
  questions: [
    { id: "q1", category: "concept", type: "mc", q: "Why does the dialog check for empty fields if the server checks them again?", options: ["For quick feedback; only the server check protects the sheet", "Because the server cannot see empty fields", "Apps Script requires it", "To send less data"], answer: 0, explain: "Convenience versus protection.", misconception: "Browser checks are not security.", codeRef: "h3", concept: "Client and server" },
    { id: "q2", category: "concept", type: "mc", q: "What does a modal dialog do that a sidebar does not?", options: ["It blocks the spreadsheet until it is closed", "It runs on the server", "It can call google.script.run", "It stays open for every user"], answer: 0, explain: "Modal means blocking.", misconception: "Both can call the server.", codeRef: "h1", concept: "Dialogs" },
    { id: "q3", category: "method", type: "mc", q: "Which call closes the dialog from its own JavaScript?", options: ["google.script.host.close()", "window.close()", "SpreadsheetApp.getUi().close()", "google.script.run.close()"], answer: 0, explain: "The host API.", misconception: "window.close() does not close Apps Script dialogs.", codeRef: "h3", concept: "google.script.host" },
    { id: "q4", category: "method", type: "mc", q: "Which scriptlet prints a category name safely?", options: ["<?= categories[i] ?>", "<?!= categories[i] ?>", "<? categories[i] ?>", "{{ categories[i] }}"], answer: 0, explain: "Escaped printing.", misconception: "<? ?> prints nothing.", codeRef: "h2", concept: "Templates" },
    { id: "q5", category: "prediction", type: "predict", q: "The form has amount \"12,50\". Which error does the server give?", answer: "Amount must be a number with up to 2 decimals.", accept: ["Amount must be a number with up to 2 decimals.", "Amount must be a number with up to 2 decimals"], explain: "The comma does not match the pattern.", misconception: "It is not silently converted.", codeRef: "h4", concept: "Validation" },
    { id: "q6", category: "prediction", type: "predict", q: "An unticked receipt box: what is form.receipt on the server?", answer: "undefined", accept: ["undefined", "nothing", "missing"], explain: "Unticked checkboxes are not sent.", misconception: "Not \"no\" or false.", codeRef: "h4", concept: "Forms" },
    { id: "q7", category: "debugging", type: "mc", q: "The same claim was saved twice and findDuplicate() returned 0. What do you check first?", options: ["How dates are compared: === on two Date objects is always false", "The sheet's sharing settings", "The dialog size", "The menu"], answer: 0, explain: "Object identity.", misconception: "Dates need a value comparison.", codeRef: "h5", concept: "Debugging" },
    { id: "q8", category: "architecture", type: "mc", q: "Why are categories read from a sheet instead of written into Dialog.html?", options: ["The sheet owner can change them, and the server validates against the same list", "HTML cannot contain lists", "It is faster", "Templates require it"], answer: 0, explain: "One list for the page and the rule.", misconception: "A list in HTML could drift from the server check.", codeRef: "h2", concept: "Configuration" },
    { id: "q9", category: "modification", type: "complete", q: "Complete the line so the dialog is 600 pixels wide: template.evaluate().____(600).setHeight(DE.height)", answer: "setWidth", accept: ["setWidth"], explain: "HtmlOutput.setWidth().", misconception: "Not width().", codeRef: "h1", concept: "Dialogs" },
    { id: "q10", category: "transfer", type: "short", q: "Which records in your own work would benefit from an entry dialog?", answer: "Time entries, visits, incidents, purchase requests, stock counts, attendance.", rubric: ["Names the fields", "Names at least two server rules", "Says where the allowed values live"], explain: "Any structured record typed by several people.", misconception: "Dialogs are not only for admins.", codeRef: "h4", concept: "Transfer" },
  ],
  prompts: prompts({
    app: "Google Sheets data entry dialog", focus: "which checks run in the browser and which on the server, how the template builds the form, and how the dialog closes",
    planVars: { WHAT: "site visit reports" },
    planTask: "I want a Google Apps Script modal dialog for entering {{WHAT}} into a sheet: a template-built form with select lists from a settings sheet, a quick browser check, complete server-side validation, duplicate detection, Save and add another, and Save and close with google.script.host.close().",
    modifyVars: { FEATURES: "Employee suggestions; confirming a real duplicate; a comma as decimal separator" },
    modifyTask: "Add these features: {{FEATURES}}. Keep every rule on the server, print sheet values with <?= ?>, and keep the configuration in DE.",
    modifyTitle: "Grow the dialog", modifyWhen: "When people ask for faster entry.",
    symptom: "Every claim over 75 is refused even with the receipt box ticked",
    constraints: "Dialog.html is browser code; Code.gs is server code; <?= ?> for data; all rules validated on the server; duplicates refused; no Date objects returned to the browser",
  }),
  tests: [
    { id: "t1", name: "The dialog opens from the template", kind: "local", dataset: "sample", run: "showEntryDialog", expect: [DIALOG], explain: "Template, size, title." },
    { id: "t2", name: "A good form becomes one clean row", kind: "local", dataset: "sample", run: "submitExpense", args: [FORM], client: true, expect: [cell("B5", "Ana Silva"), cell("C5", "Supplies"), cell("D5", 64.8), cell("F5", "No"), cell("G5", "learner@example.com"), { type: "return", value: SAVED }], explain: "Tidied and appended." },
    { id: "t3", name: "The receipt rule is enforced on the server", kind: "local", dataset: "sample", run: "submitExpense", args: [Object.assign({}, FORM, { amount: "120" })], client: true, expect: [{ type: "throws", message: "A receipt is required over 75." }, rows(4)], explain: "Dependent rule." },
    { id: "t4", name: "Categories must come from the list", kind: "local", dataset: "sample", run: "submitExpense", args: [Object.assign({}, FORM, { category: "Gifts" })], client: true, expect: [{ type: "throws", message: "Choose a category from the list." }], explain: "Allowed values." },
    { id: "t5", name: "Duplicates are refused", kind: "local", dataset: "sample", run: "submitExpense", args: [DUP], client: true, expect: [{ type: "throws", message: "This looks like a duplicate of row 3." }, rows(4)], explain: "Same day, employee, amount." },
    { id: "t6", name: "Larger data: tidy categories and a lower-case duplicate", kind: "local", dataset: "larger", runs: ["getCategories"], expect: [{ type: "return", value: ["Travel", "Meals", "Supplies", "Software", "Training", "Books"] }], explain: "Trimmed, no blanks, no repeats." },
    { id: "t7", name: "Larger data: \" ben okafor \" still counts as a duplicate", kind: "local", dataset: "larger", run: "submitExpense", args: [{ date: "2026-02-20", employee: "Ben Okafor", category: "Travel", amount: "412", description: "Flight", receipt: "yes" }], client: true, expect: [{ type: "throws", message: "This looks like a duplicate of row 5." }], explain: "Case and spaces ignored." },
    { id: "t8", name: "A missing Categories sheet gives a clear error", kind: "local", dataset: "invalid", run: "showEntryDialog", expect: [{ type: "throws", message: "Missing sheet Categories. Run setupExpenses() first." }, { type: "noHtml" }], explain: "No half-built dialog." },
    { id: "t9", name: "Tests.gs passes in the simulator", kind: "local", dataset: "sample", run: "runAllTests", expect: [{ type: "testsPass", min: 7 }], explain: "Unit tests." },
    { id: "t10", name: "Setup and the menu work", kind: "local", dataset: "empty", runs: ["setupExpenses", "setupExpenses", "onOpen"], expect: [{ type: "menu", name: "Expenses", items: MENU }, rows(1), { type: "rowCount", sheet: "Categories", rows: 6 }], explain: "Idempotent setup." },
    { id: "t11", name: "Real Sheets: the dialog saves rows", kind: "manual", manual: "Install the script with Dialog and DialogCss as HTML files, run setupExpenses, reload, choose Expenses → New expense…. Save an empty form, a claim over 75 without a receipt, a valid claim with Save and add another, and one with Save and close. Check the Expenses sheet.", explain: "Checked in a real spreadsheet." },
  ],
  extension: {
    title: "Edit the selected claim",
    brief: "Add a menu item Edit selected claim: the dialog opens with the values of the selected row, and updateExpense(row, form) validates and writes them back.",
    requirements: ["Reuse validateExpense().", "Pass the row number to the template.", "Ignore the row itself in the duplicate check."],
    acceptance: ["Changing row 3's amount to 40 writes D3.", "An invalid amount is refused.", "All existing tests pass."],
    hints: ["SpreadsheetApp.getActiveRange().getRow().", "Format the date as yyyy-MM-dd for the input.", "Filter out the edited row before findDuplicate()."],
  },
  reflection: ["Which rules in your sheets are only written in someone's head?", "What should the browser check, and what only the server?", "When is a modal dialog better than a sidebar?", "How would you let someone override a rule safely?", "Who should be recorded as entering each row?"],
  reliability: {
    runTwice: "Submitting the same claim twice is refused as a duplicate; Save and add another clears the form so it is not sent again by accident.",
    missingData: "Empty fields are reported in the browser and again by the server; wrong formats, unknown categories and missing receipts are refused with messages.",
    serviceFails: "Every server error reaches the failure handler and is shown in red; the buttons are re-enabled.",
    permissions: "The current spreadsheet, the container UI (to show the dialog) and your email address (userinfo.email, for Session.getActiveUser()).",
    resources: "Appends one row to Expenses per save. Never edits or deletes existing rows.",
    recovery: "Delete a wrong row by hand; change Categories to change the list.",
  },
  install: webInstall({
    files: ["Code.gs", "Dialog.html", "DialogCss.html", "Setup.gs", "Tests.gs (optional)"],
    data: "Run setupExpenses() once: it creates the Categories sheet (five categories) and an empty Expenses sheet.",
    run: "setupExpenses, then reload the spreadsheet and choose Expenses → New expense… (or run showEntryDialog).",
    verify: "A dialog titled New expense opens; valid claims appear as new rows; invalid ones get messages.",
    troubleshoot: [
      { problem: "The Category list is empty", fix: "Check that Categories has names in column A below the header." },
      { problem: "Entered by is empty", fix: "Session.getActiveUser() can return an empty email for some account types; the claim is still saved." },
    ],
    reset: "Delete the rows you added, or delete the Expenses and Categories sheets.",
    email: true,
  }),
  recording: {
    hook: "In this lesson we'll build a data entry dialog that only lets correct rows into a Google Sheet.",
    objectives: ["Open a modal dialog from a template", "Fill a list from a sheet", "Validate on the server", "Close the dialog from the browser"],
    quick: [
      { title: "Introduce the problem", show: "Overview tab.", click: "Overview tab", type: "", highlight: "", explain: "Messy claims.", expected: "The preview paragraph.", action: { tab: "overview" } },
      { title: "The sheets", show: "Data tab.", click: "Data tab → Expenses", type: "", highlight: "", explain: "Claims and categories.", expected: "The sheet.", action: { tab: "data" } },
      { title: "Open the dialog", show: "Card 1.", click: "Code tab → card 1", type: "", highlight: "h1", explain: "showModalDialog.", expected: "showEntryDialog highlighted.", action: { tab: "code", highlight: "h1" } },
      { title: "Use it", show: "Run tab.", click: "Run Application", type: "", highlight: "h1", explain: "The simulated dialog appears.", expected: "New expense.", action: { tab: "run", run: "showEntryDialog", sheet: "Expenses" } },
      { title: "The category loop", show: "Card 2.", click: "Code tab → card 2", type: "", highlight: "h2", explain: "Scriptlets and escaping.", expected: "The loop highlighted.", action: { tab: "code", highlight: "h2" } },
      { title: "Browser check", show: "Card 3.", click: "Code tab → card 3", type: "", highlight: "h3", explain: "Quick check, then the server.", expected: "The submit handler highlighted.", action: { tab: "code", highlight: "h3" } },
      { title: "Server rules", show: "Card 4.", click: "Code tab → card 4", type: "", highlight: "h4", explain: "Every rule.", expected: "validateExpense highlighted.", action: { tab: "code", highlight: "h4" } },
      { title: "Save", show: "Run tab: the dialog.", click: "Fill in a claim, Save and close", type: "Ana Silva · Supplies · 64.80", highlight: "h5", explain: "Row 5 appears; the dialog closes.", expected: "Row 5.", action: { tab: "run", run: "showEntryDialog", sheet: "Expenses" } },
      { title: "Debug", show: "Investigation 2.", click: "Debugging → Every receipt is refused", type: "", highlight: "h4", explain: "Checkbox values.", expected: "The investigation.", action: { tab: "debug" } },
      { title: "Extend with AI", show: "AI Prompts tab, prompt 3.", click: "AI Prompts → Grow the dialog", type: "", highlight: "", explain: "Employee suggestions.", expected: "The prompt with your code.", action: { tab: "prompts", prompt: "modify" } },
    ],
    closing: "We've built a dialog that keeps a sheet clean. Next, we'll build our first web app with doGet().",
    optional: "Show the larger dataset: repeated categories and a lower-case duplicate.",
    real: ["Create a Google Sheet.", "Open Extensions → Apps Script.", "Paste Code.gs, Setup.gs and Tests.gs.", "Add Dialog and DialogCss as HTML files.", "Run setupExpenses and reload.", "Open Expenses → New expense….", "Try an empty form, a missing receipt and a valid claim.", "Check the Expenses sheet."],
  },
  publication: {
    title: "Google Apps Script Tutorial — Build a Validated Data Entry Dialog for Google Sheets",
    alt: "Keep a Google Sheet Clean with an HTML Form Dialog",
    thumbnail: "A Google Sheet behind a New expense dialog with a red message \"A receipt is required over 75.\"",
    chapters: ["Messy claims", "Modal dialogs", "Lists from a sheet", "Browser checks", "Server validation", "Duplicates", "Closing the dialog", "Debug the checkbox", "Extend with AI"],
  },
  officialReferences: [
    { label: "Dialogs and sidebars in Google Workspace documents", url: "https://developers.google.com/apps-script/guides/dialogs" },
    { label: "HTML Service: templated HTML", url: "https://developers.google.com/apps-script/guides/html/templates" },
    { label: "Class google.script.host (client-side API)", url: "https://developers.google.com/apps-script/guides/html/reference/host" },
    { label: "HTML Service: communicate with server functions (forms)", url: "https://developers.google.com/apps-script/guides/html/communication#forms" },
  ],
  glossary: [
    ["Modal dialog", "A dialog that blocks the document until it is closed."],
    ["Modeless dialog", "A dialog that lets people keep working in the document."],
    ["Scriptlet", "Code in <? ?>, <?= ?> or <?!= ?> that runs on the server when a template is evaluated."],
    ["Escaping", "Turning characters such as < and & into text so they cannot become HTML."],
    ["google.script.host", "The browser-side API for the dialog or sidebar itself, such as close()."],
    ["Dependent rule", "A rule that depends on another field, such as a receipt above an amount."],
    ["Duplicate check", "Looking for an existing record with the same key values before saving."],
  ],
};
