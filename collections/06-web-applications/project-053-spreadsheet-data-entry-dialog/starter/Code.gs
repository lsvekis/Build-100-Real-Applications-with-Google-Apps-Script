/**
 * Project 53 — Spreadsheet Data Entry Dialog (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const DE = {
  sheet: "Expenses",
  listSheet: "Categories",
  title: "New expense",
  width: 420,
  height: 560,
  maxAmount: 5000,
  receiptOver: 75,
  maxAgeDays: 60,
  maxDescription: 120,
};
// Columns of Expenses (0-based).
const EC = { date: 0, employee: 1, category: 2, amount: 3, description: 4, receipt: 5, enteredBy: 6 };

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Expenses")
    .addItem("New expense…", "showEntryDialog")
    .addToUi();
}

/** Server: builds Dialog.html from its template and opens it as a modal dialog. */
function showEntryDialog() {
  // Step 4: evaluate the Dialog template (categories, maxAmount, receiptOver, maxDescription, today), set its size
  // and open it with getUi().showModalDialog(html, DE.title).
  return;
}

/** Server: the contents of another HTML file, for <?!= include("DialogCss") ?>. */
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** The allowed categories: column A of the Categories sheet, without the header, blanks or repeats. */
function getCategories() {
  const sh = SpreadsheetApp.getActive().getSheetByName(DE.listSheet);
  if (!sh) throw new Error("Missing sheet " + DE.listSheet + ". Run setupExpenses() first.");
  const names = sh.getDataRange().getValues().slice(1).map(r => String(r[0]).trim()).filter(Boolean);
  return Array.from(new Set(names));
}

/** Called from the dialog with the form: validates, refuses duplicates, appends one row. */
function submitExpense(form) {
  const check = validateExpense(form || {}, getCategories(), today_());
  if (check.errors.length) throw new Error(check.errors.join(" "));
  const v = check.value;
  const sh = sheet_();
  const dup = findDuplicate(sh.getDataRange().getValues().slice(1), v);
  if (dup) throw new Error("This looks like a duplicate of row " + dup + ". Check the sheet before entering it again.");
  sh.appendRow([v.date, v.employee, v.category, v.amount, v.description, v.receipt ? "Yes" : "No", Session.getActiveUser().getEmail()]);
  const row = sh.getLastRow();
  return { row: row, message: "Saved row " + row + ": " + v.employee + ", " + v.category + ", " + v.amount.toFixed(2) };
}

/** Checks every field. Returns { errors: [], value: { date, employee, category, amount, description, receipt } }. */
function validateExpense(form, categories, today) {
  // Step 2: check date (yyyy-mm-dd, not in the future, within DE.maxAgeDays), employee, category (in the list),
  // amount (up to 2 decimals, more than 0, at most DE.maxAmount), description and the receipt rule. Collect all errors.
  return { errors: [], value: { date: null, employee: "", category: "", amount: null, description: "", receipt: false } };
}

/** Row number (2 = first data row) of an existing claim with the same date, employee and amount, or 0. */
function findDuplicate(rows, v) {
  // Step 3: the row number (2 = first data row) of a claim with the same day, employee (any capitals) and amount, or 0.
  return 0;
}

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function today_() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function sheet_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(DE.sheet);
  if (!sh) throw new Error("Missing sheet " + DE.sheet + ". Run setupExpenses() first.");
  return sh;
}
