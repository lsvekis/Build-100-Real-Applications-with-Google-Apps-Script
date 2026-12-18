/**
 * Project 82 — Purchase Request Approval Workflow (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const PURCHASE = {
  requestSheet: "Requests",
  rulesSheet: "Rules",
  budgetSheet: "Budget",
  auditSheet: "Audit Log",
  reminderDays: 3,
  reminderHour: 8,
};
// Requests columns (0-based).
const PC = { id: 0, submitted: 1, requester: 2, item: 3, supplier: 4, amount: 5, center: 6, status: 7, approver: 8, decision: 9, approverDraft: 10, requesterDraft: 11 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Adds the Purchasing menu when the spreadsheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Purchasing")
    .addItem("Review new requests", "reviewNew")
    .addItem("Process decisions", "processDecisions")
    .addItem("Prepare reminders", "remindApprovers")
    .addItem("Install daily reminders", "installReminderTrigger")
    .addToUi();
}

/** Menu: checks each new request, assigns an approver and prepares a draft asking for a decision. */
function reviewNew() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rules = readRules_(ss);
  const centers = readBudget_(ss).centers;
  const sh = ss.getSheetByName(PURCHASE.requestSheet);
  const rows = sh.getDataRange().getValues();
  const n = { waiting: 0, fix: 0 };
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!String(r[PC.id]).trim() || String(r[PC.status]).trim() !== "") continue;
    const problem = checkRequest_(r, centers) || (approverFor_(rules, r[PC.amount]) ? "" : "no approver rule covers " + money_(r[PC.amount]));
    if (problem) {
      sh.getRange(i + 1, PC.status + 1).setValue("Fix: " + problem);
      n.fix++;
      continue;
    }
    const approver = approverFor_(rules, r[PC.amount]);
    const draft = GmailApp.createDraft(approver, "Approval needed: " + r[PC.id] + " (" + r[PC.item] + ", " + money_(r[PC.amount]) + ")", approvalBody_(r));
    sh.getRange(i + 1, PC.status + 1, 1, 4).setValues([["Awaiting approval", approver, "", draft.getId()]]);
    audit_(ss, r[PC.id], "Sent for approval", "approver " + approver + " (draft, not sent)");
    n.waiting++;
  }
  const text = "Reviewed " + (n.waiting + n.fix) + " new request(s): " + n.waiting + " awaiting approval, " + n.fix + " to fix. Approval requests are drafts; nothing was sent.";
  console.log(text);
  return n;
}

/** The problem with a new request, or "". */
function checkRequest_(r, centers) {
  // Step 2: return "invalid requester email", "missing item", "amount is not a number", "amount must be more than 0" or "unknown cost center <X>" for the first problem, or "" when the request is complete.
  return "";
}

/** The approver for an amount: the first rule whose limit is at least the amount; an empty limit means no limit. */
function approverFor_(rules, amount) {
  const rule = rules.find(x => x.limit === null || amount <= x.limit);
  return rule ? rule.approver : "";
}

/** Menu: turns decisions into budget commitments and requester drafts, once. */
function processDecisions() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    console.log("Another person is processing decisions; nothing was changed. Try again in a minute.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const budget = readBudget_(ss);
    const sh = ss.getSheetByName(PURCHASE.requestSheet);
    const rows = sh.getDataRange().getValues();
    const n = { approved: 0, rejected: 0, hold: 0, unclear: 0 };
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (r[PC.status] !== "Awaiting approval" && String(r[PC.status]).indexOf("On hold") !== 0) continue;
      const decision = String(r[PC.decision]).trim().toLowerCase();
      if (!decision) continue;
      const outcome = decide_(decision, r, budget);
      if (outcome.status !== "Approved" && outcome.status !== "Rejected") {
        sh.getRange(i + 1, PC.status + 1).setValue(outcome.status);
        if (outcome.status.indexOf("On hold") === 0) n.hold++; else n.unclear++;
        continue;
      }
      if (outcome.status === "Approved") {
        budget.committed[r[PC.center]] += r[PC.amount];
        budget.sheet.getRange(budget.rowOf[r[PC.center]], 3).setValue(budget.committed[r[PC.center]]);
        n.approved++;
      } else {
        n.rejected++;
      }
      let draftId = String(r[PC.requesterDraft]).trim();
      if (!draftId) {
        draftId = GmailApp.createDraft(String(r[PC.requester]).trim(), "Purchase request " + r[PC.id] + ": " + outcome.status.toLowerCase(), outcome.message).getId();
      }
      sh.getRange(i + 1, PC.status + 1).setValue(outcome.status);
      sh.getRange(i + 1, PC.requesterDraft + 1).setValue(draftId);
      audit_(ss, r[PC.id], outcome.status, outcome.status === "Approved" ? money_(r[PC.amount]) + " committed to " + r[PC.center] : "by " + r[PC.approver]);
    }
    const text = "Decisions: " + n.approved + " approved, " + n.rejected + " rejected, " + n.hold + " on hold, " + n.unclear + " unclear. Nothing was ordered or sent.";
    console.log(text);
    return n;
  } finally {
    lock.releaseLock();
  }
}

/** What a decision means for one request: { status, message }. */
function decide_(decision, r, budget) {
  // Step 3: "rejected" → Rejected with a message; anything other than "approved" → "Check decision: write Approved or Rejected"; approved but more than the cost center has left → "On hold: over budget (<left> left in <center>)"; otherwise Approved with a message.
  return { status: "Check decision: write Approved or Rejected" };
}

/** Trigger or menu: one reminder draft per approver with requests waiting longer than reminderDays. */
function remindApprovers() {
  // Step 4: group Awaiting approval requests without a decision and older than reminderDays by approver; create one reminder draft per approver per day (Script Property reminded:<approver> = today).
  console.log("Reminders are not built yet.");
  return 0;
}

/** Menu: installs one daily trigger for remindApprovers (never a second one). */
function installReminderTrigger() {
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "remindApprovers")) {
    console.log("A daily reminder trigger already exists.");
    return 0;
  }
  ScriptApp.newTrigger("remindApprovers").timeBased().everyDays(1).atHour(PURCHASE.reminderHour).create();
  console.log("Installed a trigger: remindApprovers every day at about " + PURCHASE.reminderHour + ":00.");
  return 1;
}

/** The email asking an approver for a decision. */
function approvalBody_(r) {
  return "Hi,\n\n" + r[PC.requester] + " asks to buy " + r[PC.item] + " from " + r[PC.supplier] + " for " + money_(r[PC.amount]) + " (cost center " + r[PC.center] + ").\n\n" +
    "Please open the Requests sheet and write Approved or Rejected in the Decision column for " + r[PC.id] + ".\n\nPurchasing";
}

/** 1250 → "$1,250.00". */
function money_(n) {
  if (typeof n !== "number") return String(n);
  return "$" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Rules as [{ limit, approver }] in sheet order; an empty limit means no limit. */
function readRules_(ss) {
  return ss.getSheetByName(PURCHASE.rulesSheet).getDataRange().getValues().slice(1)
    .filter(r => String(r[1]).trim())
    .map(r => ({ limit: r[0] === "" ? null : Number(r[0]), approver: String(r[1]).trim() }));
}

/** Budget by cost center: totals, committed amounts and sheet rows. */
function readBudget_(ss) {
  const sheet = ss.getSheetByName(PURCHASE.budgetSheet);
  const out = { sheet: sheet, centers: [], total: {}, committed: {}, rowOf: {} };
  sheet.getDataRange().getValues().forEach((r, i) => {
    const c = String(r[0]).trim();
    if (i === 0 || !c) return;
    out.centers.push(c);
    out.total[c] = Number(r[1]) || 0;
    out.committed[c] = Number(r[2]) || 0;
    out.rowOf[c] = i + 1;
  });
  return out;
}

/** Appends one line to the Audit Log. */
function audit_(ss, id, event, detail) {
  ss.getSheetByName(PURCHASE.auditSheet).appendRow([new Date(), id, event, detail]);
}
