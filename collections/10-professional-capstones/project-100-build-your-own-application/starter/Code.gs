/**
 * Project 100 — Build Your Own Professional Apps Script Application (reference capstone: Expense claims) (starter)
 * Follow the Build tab. Each TODO matches one build step.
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
  // Step 3: check the signed-in user and the form's key (8 to 64 characters); refuse a claim with problems (Not submitted: …); under a script lock return the claim that already has this key, otherwise append a Submitted row with the next ID, add an Audit Log row and return { id, status, repeated }.
  throw new Error("submitClaim is not built yet.");
}

/** Every rule a claim breaks, using the Policy sheet; today is a yyyy-MM-dd key. */
function claimProblems_(c, policy, today) {
  // Step 2: return every rule the claim breaks: an unknown category (the category must be one of …), an amount that is not more than 0, an amount over the category's limit (Meals claims are limited to 60.00), a missing https:// receipt over the receipt amount, a date that is not yyyy-MM-dd, in the future or older than CLAIMS.maxAgeDays, and a description outside 5 to 200 characters.
  return [];
}

/** Client: an approver approves or rejects a claim; never their own. */
function decide(id, decision, note) {
  // Step 4: only approvers; the decision is Approved or Rejected; a rejection needs a note of 5 or more characters; under a lock, the same decision again is returned as it is, a claim that is not Submitted is refused (C-3 was already Approved by …), and nobody decides their own claim; write the decision, reviewer and note, prepare a Gmail draft to the employee, audit and return { id, status, repeated }.
  throw new Error("decide is not built yet.");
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
