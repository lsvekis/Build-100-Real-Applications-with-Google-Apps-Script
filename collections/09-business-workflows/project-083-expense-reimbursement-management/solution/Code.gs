/**
 * Project 83 — Expense Reimbursement Management System.
 *
 * Checks each submitted expense line against the Policy sheet (limits,
 * receipts, age, duplicates) and confirms that receipts exist in the
 * Receipts folder. A person then sets Approved or Rejected. The review
 * report sums each employee's lines and lists what needs checking, in a
 * Review sheet and in one Google Doc per day. Nothing is paid, moved or
 * deleted; receipts are only read.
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
  const out = [];
  const amount = r[XC.amount];
  if (typeof amount !== "number") return ["amount is not a number"];
  if (amount <= 0) out.push("amount must be more than 0");
  const rule = policy[String(r[XC.category]).trim()];
  if (!rule) out.push("unknown category " + r[XC.category]);
  else if (amount > rule.max) out.push("over the " + r[XC.category] + " limit of " + money_(rule.max));
  if (!(r[XC.date] instanceof Date)) {
    out.push("date is not a date");
  } else {
    const age = (new Date().getTime() - r[XC.date].getTime()) / DAY_MS;
    if (age < 0) out.push("date is in the future");
    else if (age > settings.maxAgeDays) out.push("older than " + settings.maxAgeDays + " days");
  }
  return out;
}

/** Receipt problems: needed but missing, not found, or stored outside the Receipts folder. */
function receiptProblems_(r, policy, settings) {
  const id = String(r[XC.receipt]).trim();
  const rule = policy[String(r[XC.category]).trim()];
  if (!id) return rule && typeof r[XC.amount] === "number" && r[XC.amount] > rule.receiptOver ? ["receipt needed"] : [];
  let file;
  try {
    file = DriveApp.getFileById(id);
  } catch (e) {
    return ["receipt not found"];
  }
  const parents = file.getParents();
  const inFolder = parents.hasNext() && parents.next().getId() === settings.receiptsFolderId;
  return inFolder ? [] : ["receipt is not in the Receipts folder"];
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
  const by = {};
  const order = [];
  rows.forEach(r => {
    const e = r[XC.employee];
    if (!by[e]) { by[e] = { employee: e, lines: 0, ok: 0, approved: 0, check: 0 }; order.push(e); }
    const t = by[e];
    t.lines++;
    if (r[XC.status] === "OK") t.ok += r[XC.amount];
    else if (r[XC.status] === "Approved") t.approved += r[XC.amount];
    else if (String(r[XC.status]).indexOf("Check:") === 0) t.check++;
  });
  return order.map(e => by[e]);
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
