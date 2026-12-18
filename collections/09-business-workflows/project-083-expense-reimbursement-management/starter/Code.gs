/**
 * Project 83 — Expense Reimbursement Management System (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const EXPENSE = {
  settingsSheet: "Settings",
  policySheet: "Policy",
  expenseSheet: "Expenses",
  reviewSheet: "Review",
  final: ["Approved", "Rejected"],
};
// Expenses columns (0-based).
const XC = { id: 0, employee: 1, date: 2, category: 3, description: 4, amount: 5, receipt: 6, status: 7, checked: 8 };
const DAY_MS = 24 * 60 * 60 * 1000;

/** Adds the Expenses menu when the spreadsheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Expenses")
    .addItem("Check expenses", "checkExpenses")
    .addItem("Prepare review report", "prepareReport")
    .addToUi();
}

/** Menu: checks every line that is not Approved or Rejected and writes OK or Check: <reasons>. */
function checkExpenses() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings_(ss);
  const policy = readPolicy_(ss);
  const sh = ss.getSheetByName(EXPENSE.expenseSheet);
  const rows = sh.getDataRange().getValues();
  const n = { ok: 0, check: 0 };
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!String(r[XC.id]).trim() || EXPENSE.final.indexOf(r[XC.status]) >= 0) continue;
    const reasons = lineProblems_(r, policy, settings).concat(receiptProblems_(r, policy, settings));
    const dup = duplicateOf_(rows, i);
    if (dup) reasons.push("possible duplicate of " + dup);
    const status = reasons.length ? "Check: " + reasons.join("; ") : "OK";
    sh.getRange(i + 1, XC.status + 1, 1, 2).setValues([[status, new Date()]]);
    if (reasons.length) n.check++; else n.ok++;
  }
  const text = "Checked " + (n.ok + n.check) + " line(s): " + n.ok + " OK, " + n.check + " to check. Nothing was approved or paid.";
  console.log(text);
  return n;
}

/** Policy problems with one line that need no Drive access. */
function lineProblems_(r, policy, settings) {
  // Step 2: return a list of problems: "amount is not a number" (and nothing else), "amount must be more than 0", "unknown category <X>", "over the <X> limit of <max>", "date is not a date", "date is in the future" or "older than <maxAgeDays> days".
  return [];
}

/** Receipt problems: needed but missing, not found, or stored outside the Receipts folder. */
function receiptProblems_(r, policy, settings) {
  // Step 3: no Receipt ID → ["receipt needed"] when the amount is over the category's Receipt over; otherwise open the file ("receipt not found" if it fails) and check that its parent is the Receipts folder.
  return [];
}

/** The ID of an earlier line with the same employee, date and amount (not Rejected), or "". */
function duplicateOf_(rows, i) {
  const r = rows[i];
  if (!(r[XC.date] instanceof Date)) return "";
  for (let j = 1; j < i; j++) {
    const x = rows[j];
    if (x[XC.status] === "Rejected" || !(x[XC.date] instanceof Date)) continue;
    if (x[XC.employee] === r[XC.employee] && x[XC.amount] === r[XC.amount] && x[XC.date].getTime() === r[XC.date].getTime()) return x[XC.id];
  }
  return "";
}

/** Menu: per-employee totals in the Review sheet, and one review document per day. */
function prepareReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = readSettings_(ss);
  const rows = ss.getSheetByName(EXPENSE.expenseSheet).getDataRange().getValues().slice(1).filter(r => String(r[XC.id]).trim());
  const totals = summarize_(rows);
  const table = [["Employee", "Lines", "Ready (OK)", "Approved", "To check"]].concat(totals.map(t => [t.employee, t.lines, money_(t.ok), money_(t.approved), t.check]));
  let review = ss.getSheetByName(EXPENSE.reviewSheet);
  if (!review) review = ss.insertSheet(EXPENSE.reviewSheet);
  review.clearContents();
  review.getRange(1, 1, table.length, 5).setValues(table);
  const name = "Expense review " + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  const folder = DriveApp.getFolderById(settings.reportsFolderId);
  if (folder.getFilesByName(name).hasNext()) {
    console.log("Review sheet updated for " + totals.length + " employee(s). " + name + " already exists; no second document was created.");
    return null;
  }
  const doc = DocumentApp.create(name);
  const body = doc.getBody();
  body.appendParagraph(name).setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendTable(table);
  body.appendParagraph("Lines to check").setHeading(DocumentApp.ParagraphHeading.HEADING2);
  const toCheck = rows.filter(r => String(r[XC.status]).indexOf("Check:") === 0);
  if (!toCheck.length) body.appendParagraph("None.");
  toCheck.forEach(r => body.appendListItem(r[XC.id] + " " + r[XC.employee] + " (" + money_(r[XC.amount]) + "): " + String(r[XC.status]).slice(7)));
  doc.saveAndClose();
  DriveApp.getFileById(doc.getId()).moveTo(folder);
  console.log("Review sheet updated for " + totals.length + " employee(s). Created " + name + " with " + toCheck.length + " line(s) to check. Nothing was approved or paid.");
  return doc.getId();
}

/** One entry per employee in first-seen order: lines, OK total, Approved total and lines to check. */
function summarize_(rows) {
  // Step 4: one entry per employee in first-seen order: { employee, lines, ok (sum of OK amounts), approved (sum of Approved amounts), check (count of Check: lines) }.
  return [];
}

/** 62.4 → "$62.40". */
function money_(n) {
  if (typeof n !== "number") return String(n);
  return "$" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Settings: receiptsFolderId, reportsFolderId, maxAgeDays. */
function readSettings_(ss) {
  const s = {};
  ss.getSheetByName(EXPENSE.settingsSheet).getDataRange().getValues().slice(1).forEach(r => { s[String(r[0]).trim()] = r[1]; });
  ["Receipts Folder ID", "Reports Folder ID"].forEach(k => { if (!String(s[k] || "").trim()) throw new Error("Missing setting: " + k + "."); });
  return { receiptsFolderId: String(s["Receipts Folder ID"]).trim(), reportsFolderId: String(s["Reports Folder ID"]).trim(), maxAgeDays: Number(s["Max age (days)"]) || 90 };
}

/** Policy by category: { max, receiptOver }. Stops when a limit is not a number. */
function readPolicy_(ss) {
  const out = {};
  ss.getSheetByName(EXPENSE.policySheet).getDataRange().getValues().slice(1).forEach(r => {
    const c = String(r[0]).trim();
    if (!c) return;
    if (typeof r[1] !== "number" || typeof r[2] !== "number") throw new Error("Policy for " + c + ": limits must be numbers. Fix the Policy sheet; nothing was checked.");
    out[c] = { max: r[1], receiptOver: r[2] };
  });
  return out;
}
