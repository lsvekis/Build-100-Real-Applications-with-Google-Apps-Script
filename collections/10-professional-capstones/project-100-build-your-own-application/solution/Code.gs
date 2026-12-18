/**
 * Project 100 — Build Your Own Professional Apps Script Application.
 *
 * Reference capstone: Expense Claims, a complete web app over a Google
 * Sheet. The web app runs as its owner (a finance account) for people in
 * the organization, so employees never edit the sheet directly. Employees
 * submit claims from a form; the rules (category limits and when a
 * receipt is needed) live in the Policy sheet and are checked on the
 * server. Each submission carries a key, so a double click or a retry
 * never creates a second claim. Approvers listed in the Approvers sheet
 * approve or reject claims, but never their own. Each decision prepares a
 * Gmail draft to the employee in the owner's mailbox (finance reviews and
 * sends it) and every action is written to the Audit Log. CAPSTONE.md
 * documents the problem, requirements, architecture, data model,
 * services, tests, security review, deployment plan and demonstration.
 */
const CLAIMS = {
  title: "Expense claims",
  claimsSheet: "Claims",
  policySheet: "Policy",
  approversSheet: "Approvers",
  auditSheet: "Audit Log",
  maxAgeDays: 60,
  minDescription: 5,
  maxDescription: 200,
  minNote: 5,
};
// Claims columns (0-based).
const CL = { id: 0, submitted: 1, employee: 2, spentOn: 3, category: 4, amount: 5, description: 6, receipt: 7, status: 8, reviewer: 9, note: 10, key: 11 };

/** The web app. */
function doGet(e) {
  const t = HtmlService.createTemplateFromFile("Claims");
  t.title = CLAIMS.title;
  return t.evaluate().setTitle(CLAIMS.title);
}

/** Client: what the signed-in person may see: their own claims and, for approvers, the queue. */
function myView() {
  const me = me_();
  const approver = isApprover_(me, readApprovers_());
  const rows = claimRows_();
  const view = r => ({ id: String(r[CL.id]), employee: String(r[CL.employee]), spentOn: dayKey_(r[CL.spentOn]), category: String(r[CL.category]), amount: Number(r[CL.amount]).toFixed(2), description: String(r[CL.description]), status: String(r[CL.status]), note: String(r[CL.note]) });
  return {
    me: me,
    approver: approver,
    categories: Object.keys(readPolicy_()),
    mine: rows.filter(r => String(r[CL.employee]).toLowerCase() === me).map(view),
    queue: approver ? rows.filter(r => r[CL.status] === "Submitted" && String(r[CL.employee]).toLowerCase() !== me).map(view) : [],
  };
}

/** Client: submits one claim. The same key always gives the same claim. */
function submitClaim(form) {
  me_();
  const key = String(form && form.key || "").trim();
  if (key.length < 8 || key.length > 64) throw new Error("This form has no submission key. Reload the page and try again.");
  const claim = {
    spentOn: String(form.spentOn || "").trim(),
    category: String(form.category || "").trim(),
    amount: Number(form.amount),
    description: String(form.description || "").trim(),
    receipt: String(form.receipt || "").trim(),
  };
  const problems = claimProblems_(claim, readPolicy_(), dayKey_(new Date()));
  if (problems.length) throw new Error("Not submitted: " + problems.join("; ") + ".");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error("Claims are busy. Try again in a moment.");
  try {
    const rows = claimRows_();
    const same = rows.find(r => String(r[CL.key]) === key);
    if (same) return { id: String(same[CL.id]), status: String(same[CL.status]), repeated: true };
    const id = nextId_(rows.map(r => r[CL.id]));
    const me = me_();
    sheet_(CLAIMS.claimsSheet).appendRow([id, new Date(), me, dayDate_(claim.spentOn), claim.category, claim.amount, claim.description, claim.receipt, "Submitted", "", "", key]);
    audit_("Submit", id, "Submitted");
    return { id: id, status: "Submitted", repeated: false };
  } finally {
    lock.releaseLock();
  }
}

/** Every rule a claim breaks, using the Policy sheet; today is a yyyy-MM-dd key. */
function claimProblems_(c, policy, today) {
  const out = [];
  const rule = policy[c.category];
  if (!rule) out.push("the category must be one of " + Object.keys(policy).join(", "));
  if (!(isFinite(c.amount) && c.amount > 0)) out.push("the amount must be more than 0");
  else if (rule && c.amount > rule.limit) out.push(c.category + " claims are limited to " + rule.limit.toFixed(2));
  if (rule && c.amount > rule.receiptOver && !/^https:\/\/\S+$/.test(c.receipt)) out.push("a receipt link (https://…) is needed over " + rule.receiptOver.toFixed(2));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.spentOn)) out.push("the date must look like 2026-03-12");
  else if (c.spentOn > today) out.push("the date is in the future");
  else if (daysBetween_(c.spentOn, today) > CLAIMS.maxAgeDays) out.push("claims must be made within " + CLAIMS.maxAgeDays + " days");
  if (c.description.length < CLAIMS.minDescription || c.description.length > CLAIMS.maxDescription) out.push("the description must be " + CLAIMS.minDescription + " to " + CLAIMS.maxDescription + " characters");
  return out;
}

/** Client: an approver approves or rejects a claim; never their own. */
function decide(id, decision, note) {
  const me = me_();
  if (!isApprover_(me, readApprovers_())) throw new Error("Only approvers can decide claims. Ask an owner to add you to the Approvers sheet.");
  if (decision !== "Approved" && decision !== "Rejected") throw new Error("The decision must be Approved or Rejected.");
  const text = String(note || "").trim();
  if (decision === "Rejected" && text.length < CLAIMS.minNote) throw new Error("Explain a rejection in the note (at least " + CLAIMS.minNote + " characters).");
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error("Claims are busy. Try again in a moment.");
  try {
    const found = findClaim_(id);
    const r = found.row;
    const status = String(r[CL.status]);
    if (status === decision) return { id: String(id), status: status, repeated: true };
    if (status !== "Submitted") throw new Error(id + " was already " + status + " by " + r[CL.reviewer] + ".");
    if (String(r[CL.employee]).toLowerCase() === me) throw new Error("You cannot decide your own claim. Another approver must review it.");
    writeRow_(found.index, { status: decision, reviewer: me, note: text });
    GmailApp.createDraft(String(r[CL.employee]), "Expense claim " + id + ": " + decision,
      "Hello,\n\nYour expense claim " + id + " (" + r[CL.category] + ", " + Number(r[CL.amount]).toFixed(2) + ") was " + decision.toLowerCase() + " by " + me + "." +
      (text ? "\nNote: " + text : "") + "\n\nExpense claims");
    audit_("Decide", id, decision);
    return { id: String(id), status: decision, repeated: false };
  } finally {
    lock.releaseLock();
  }
}

/** The signed-in person's email. The web app runs as its owner, so people never need edit access to the sheet. */
function me_() {
  const email = String(Session.getActiveUser().getEmail() || "").trim().toLowerCase();
  if (!email) throw new Error("Sign in with your organization account to use Expense claims.");
  return email;
}

function isApprover_(email, approvers) {
  return approvers.indexOf(String(email).trim().toLowerCase()) >= 0;
}

/** The next claim ID after the highest C-number. */
function nextId_(ids) {
  const max = ids.reduce((m, id) => { const n = Number(String(id).replace(/^C-/, "")); return isFinite(n) && n > m ? n : m; }, 0);
  return "C-" + (max + 1);
}

/** yyyy-MM-dd for a Date (in the script's time zone); strings are kept. */
function dayKey_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), "yyyy-MM-dd");
  return String(v);
}

/** A Date at midday UTC for a yyyy-MM-dd key, so the day is the same in any time zone of the Americas or Europe. */
function dayDate_(key) {
  const p = key.split("-").map(Number);
  return new Date(Date.UTC(p[0], p[1] - 1, p[2], 12));
}

/** Whole days from one yyyy-MM-dd key to another. */
function daysBetween_(from, to) {
  return Math.round((dayDate_(to) - dayDate_(from)) / 86400000);
}

/** { Category: { limit, receiptOver } } from the Policy sheet. */
function readPolicy_() {
  const out = {};
  sheet_(CLAIMS.policySheet).getDataRange().getValues().slice(1).forEach((r, i) => {
    const name = String(r[0]).trim();
    if (!name) return;
    const limit = Number(r[1]), receiptOver = Number(r[2]);
    if (!(isFinite(limit) && limit > 0 && isFinite(receiptOver) && receiptOver >= 0)) throw new Error("Policy row " + (i + 2) + " (" + name + ") needs numbers in Limit and Receipt over.");
    out[name] = { limit: limit, receiptOver: receiptOver };
  });
  return out;
}

function readApprovers_() {
  return sheet_(CLAIMS.approversSheet).getDataRange().getValues().slice(1).map(r => String(r[0]).trim().toLowerCase()).filter(Boolean);
}

function claimRows_() {
  return sheet_(CLAIMS.claimsSheet).getDataRange().getValues().slice(1);
}

/** { row, index } for an ID (index is the sheet row number); an unknown ID stops. */
function findClaim_(id) {
  const rows = claimRows_();
  const i = rows.findIndex(r => String(r[CL.id]) === String(id));
  if (i < 0) throw new Error("There is no claim " + id + ".");
  return { row: rows[i], index: i + 2 };
}

/** Writes the named fields of one Claims row. */
function writeRow_(index, fields) {
  const sh = sheet_(CLAIMS.claimsSheet);
  Object.keys(fields).forEach(k => sh.getRange(index, CL[k] + 1).setValue(fields[k]));
}

function sheet_(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error("The " + name + " sheet is missing. Run setupClaims() first.");
  return sh;
}

function audit_(action, id, result) {
  sheet_(CLAIMS.auditSheet).appendRow([new Date(), me_(), action, id, result]);
}
