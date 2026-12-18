/**
 * Project 53 — Spreadsheet Data Entry Dialog
 * A modal dialog for entering expense claims into the Expenses sheet.
 * Dialog.html (browser side) shows a form built from a template; the
 * categories come from the Categories sheet. submitExpense() (server side)
 * checks every field again, refuses duplicates and appends one clean row.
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
  const template = HtmlService.createTemplateFromFile("Dialog");
  template.categories = getCategories();
  template.maxAmount = DE.maxAmount;
  template.receiptOver = DE.receiptOver;
  template.maxDescription = DE.maxDescription;
  template.today = Utilities.formatDate(today_(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  const html = template.evaluate().setWidth(DE.width).setHeight(DE.height);
  SpreadsheetApp.getUi().showModalDialog(html, DE.title);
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
  const errors = [];
  let date = null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(form.date || "").trim());
  if (!m) errors.push("Date is required.");
  else {
    date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const oldest = new Date(today.getFullYear(), today.getMonth(), today.getDate() - DE.maxAgeDays);
    if (date > today) errors.push("Date cannot be in the future.");
    else if (date < oldest) errors.push("Date must be within the last " + DE.maxAgeDays + " days.");
  }
  const employee = String(form.employee || "").trim().replace(/\s+/g, " ");
  if (!employee) errors.push("Employee is required.");
  const category = String(form.category || "").trim();
  if (categories.indexOf(category) < 0) errors.push("Choose a category from the list.");
  const amountText = String(form.amount || "").trim();
  let amount = null;
  if (!/^\d+(\.\d{1,2})?$/.test(amountText)) errors.push("Amount must be a number with up to 2 decimals.");
  else {
    amount = Number(amountText);
    if (amount <= 0) errors.push("Amount must be more than 0.");
    else if (amount > DE.maxAmount) errors.push("Amount must be at most " + DE.maxAmount + ".");
  }
  const description = String(form.description || "").trim();
  if (!description) errors.push("Description is required.");
  else if (description.length > DE.maxDescription) errors.push("Description must be at most " + DE.maxDescription + " characters.");
  const receipt = form.receipt === "yes";
  if (amount !== null && amount > DE.receiptOver && !receipt) errors.push("A receipt is required over " + DE.receiptOver + ".");
  return { errors: errors, value: { date: date, employee: employee, category: category, amount: amount, description: description, receipt: receipt } };
}

/** Row number (2 = first data row) of an existing claim with the same date, employee and amount, or 0. */
function findDuplicate(rows, v) {
  const i = rows.findIndex(r => r[EC.date] instanceof Date && sameDay(r[EC.date], v.date) &&
    String(r[EC.employee]).trim().toLowerCase() === v.employee.toLowerCase() &&
    Number(r[EC.amount]) === v.amount);
  return i < 0 ? 0 : i + 2;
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
