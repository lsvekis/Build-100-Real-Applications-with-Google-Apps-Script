/**
 * Project 90 — Complete Business Process Automation Platform.
 *
 * One script runs many request workflows (purchases, leave, travel…) from
 * configuration sheets: Rules (validation), Steps (ordered approvals with
 * conditions), Roles (who approves) and Templates (notification text).
 * processAll() moves each request at most one step: a new request is
 * validated and sent to its first approver; a decision moves it to the next
 * step or closes it. Every notification is a Gmail draft, every change is
 * recorded in History, a daily report counts requests by status, and a lock
 * and two controlled triggers keep it safe to run unattended.
 */
const PLATFORM = {
  requestSheet: "Requests",
  historySheet: "History",
  reportSheet: "Report",
  statuses: ["New", "Pending", "Needs changes", "Approved", "Rejected"],
  processEveryHours: 1,
  reportHour: 7,
};
// Requests columns (0-based).
const RC = { id: 0, workflow: 1, requester: 2, title: 3, amount: 4, details: 5, status: 6, step: 7, approver: 8, decision: 9, note: 10 };
const FIELDS = { Title: RC.title, Amount: RC.amount, Details: RC.details, Requester: RC.requester };
const CONDITION = /^amount\s*(>=|<=|>|<)\s*(\d+(?:\.\d+)?)$/;

/** Adds the Workflows menu when the spreadsheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Workflows")
    .addItem("Process requests", "processAll")
    .addItem("Daily report", "dailyReport")
    .addItem("Install triggers", "installTriggers")
    .addToUi();
}

/** Menu and hourly trigger: each request moves at most one step. */
function processAll() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    console.log("Skipped: another run is processing requests.");
    return null;
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const cfg = readConfig_(ss);
    const sh = ss.getSheetByName(PLATFORM.requestSheet);
    const history = ss.getSheetByName(PLATFORM.historySheet);
    const rows = sh.getDataRange().getValues();
    const n = { started: 0, advanced: 0, approved: 0, rejected: 0, changes: 0, check: 0, drafts: 0 };
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!String(r[RC.id]).trim()) continue;
      const before = r[RC.status];
      let out;
      try {
        out = handle_(r, cfg, n);
      } catch (e) {
        out = { note: "Error: " + e.message };
        n.check++;
      }
      if (!out) continue;
      if (out.event) history.appendRow([new Date(), r[RC.id], out.event, (before || "New") + " → " + r[RC.status] + (out.detail ? "; " + out.detail : "")]);
      r[RC.note] = out.note || "";
      sh.getRange(i + 1, 1, 1, r.length).setValues([r]);
    }
    const text = "Processed: " + n.started + " started, " + n.advanced + " to the next step, " + n.approved + " approved, " + n.rejected + " rejected, " + n.changes + " need changes, " + n.check + " to check. " + n.drafts + " draft(s) prepared; nothing was sent.";
    console.log(text);
    return n;
  } finally {
    lock.releaseLock();
  }
}

/** One step for one request, or null when it waits. Changes r in place. */
function handle_(r, cfg, n) {
  const status = String(r[RC.status]).trim();
  if (status === "Approved" || status === "Rejected" || status === "Needs changes") return null;
  const wf = String(r[RC.workflow]).trim();
  if (!cfg.steps[wf]) { n.check++; return { note: "Check: unknown workflow " + wf }; }
  if (status === "" || status === "New") {
    const problems = validate_(r, cfg.rules[wf] || []);
    if (problems.length) {
      r[RC.status] = "Needs changes";
      notify_(cfg, "changes", r[RC.requester], r, problems.join("; "), n);
      n.changes++;
      return { event: "validated", detail: problems.join("; "), note: problems.join("; ") + ". Fix it and clear Status to resubmit." };
    }
    n.started++;
    return moveTo_(r, cfg, nextStep_(cfg.steps[wf], -1, r), n, "submitted");
  }
  if (status === "Pending") return review_(r, cfg, n);
  n.check++;
  return { note: "Check: unknown status " + status };
}

/** Problems with a request under its workflow's rules: required, number>0, email, max:N. */
function validate_(r, rules) {
  const problems = [];
  rules.forEach(rule => {
    const v = r[FIELDS[rule.field]];
    const empty = String(v).trim() === "";
    if (rule.rule === "required" && empty) problems.push(rule.field + " is required");
    else if (rule.rule === "number>0" && !(typeof v === "number" && v > 0)) problems.push(rule.field + " must be a number above 0");
    else if (rule.rule === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim())) problems.push(rule.field + " must be an email address");
    else if (rule.rule.indexOf("max:") === 0 && typeof v === "number" && v > Number(rule.rule.slice(4))) problems.push(rule.field + " must be at most " + rule.rule.slice(4));
  });
  return problems;
}

/** The index of the next step after `from` whose condition applies to the request, or -1. */
function nextStep_(steps, from, r) {
  for (let i = from + 1; i < steps.length; i++) {
    if (applies_(steps[i].condition, r)) return i;
  }
  return -1;
}

function applies_(condition, r) {
  if (condition === "always") return true;
  const m = CONDITION.exec(condition);
  const a = Number(r[RC.amount]) || 0, x = Number(m[2]);
  return m[1] === ">" ? a > x : m[1] === ">=" ? a >= x : m[1] === "<" ? a < x : a <= x;
}

/** Pending: follow the approver's decision. */
function review_(r, cfg, n) {
  const decision = String(r[RC.decision]).trim();
  if (!decision) return null;
  const steps = cfg.steps[r[RC.workflow]];
  const index = steps.findIndex(s => s.step === r[RC.step]);
  r[RC.decision] = "";
  if (decision === "Rejected") {
    r[RC.status] = "Rejected";
    notify_(cfg, "rejected", r[RC.requester], r, "", n);
    n.rejected++;
    return { event: "rejected", detail: "by " + r[RC.step], note: "Rejected at " + r[RC.step] };
  }
  if (decision !== "Approved") {
    r[RC.decision] = decision;
    n.check++;
    return { note: "Check decision: write Approved or Rejected" };
  }
  return moveTo_(r, cfg, nextStep_(steps, index, r), n, "approved by " + r[RC.step]);
}

/** Puts the request at step i (Pending, draft to the approver) or, when no step is left, Approved. */
function moveTo_(r, cfg, i, n, event) {
  const steps = cfg.steps[r[RC.workflow]];
  if (i < 0) {
    r[RC.status] = "Approved";
    r[RC.step] = "";
    r[RC.approver] = "";
    notify_(cfg, "approved", r[RC.requester], r, "", n);
    n.approved++;
    return { event: event, detail: "final", note: "Approved" };
  }
  const role = steps[i].role;
  if (!cfg.roles[role]) throw new Error("Role " + role + " has no email on the Roles sheet.");
  if (event !== "submitted") n.advanced++;
  r[RC.status] = "Pending";
  r[RC.step] = role;
  r[RC.approver] = cfg.roles[role];
  notify_(cfg, "approval", cfg.roles[role], r, "", n);
  return { event: event, detail: "waiting for " + role, note: "Waiting for " + role };
}

/** A Gmail draft from a template; nothing is sent. */
function notify_(cfg, key, to, r, note, n) {
  const t = cfg.templates[key];
  GmailApp.createDraft(to, render_(t.subject, r, note), render_(t.body, r, note));
  n.drafts++;
}

/** Fills {{ID}}, {{Workflow}}, {{Requester}}, {{Title}}, {{Amount}}, {{Step}} and {{Note}}. */
function render_(text, r, note) {
  const values = { ID: r[RC.id], Workflow: r[RC.workflow], Requester: r[RC.requester], Title: r[RC.title], Amount: r[RC.amount] === "" ? "no amount" : r[RC.amount], Step: r[RC.step], Note: note };
  return String(text).replace(/\{\{(\w+)\}\}/g, (m, k) => (k in values ? String(values[k]) : m));
}

/** Menu and daily trigger: requests per workflow and status in the Report sheet. */
function dailyReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ss.getSheetByName(PLATFORM.requestSheet).getDataRange().getValues().slice(1).filter(r => String(r[RC.id]).trim());
  const workflows = [];
  rows.forEach(r => { if (workflows.indexOf(r[RC.workflow]) < 0) workflows.push(r[RC.workflow]); });
  const status = r => String(r[RC.status]).trim() || "New";
  const table = [["Workflow"].concat(PLATFORM.statuses)].concat(workflows.map(w => [w].concat(PLATFORM.statuses.map(s => rows.filter(r => r[RC.workflow] === w && status(r) === s).length))));
  let sh = ss.getSheetByName(PLATFORM.reportSheet);
  if (!sh) sh = ss.insertSheet(PLATFORM.reportSheet);
  sh.clearContents();
  sh.getRange(1, 1, table.length, table[0].length).setValues(table);
  const text = "Report: " + rows.length + " request(s); " + PLATFORM.statuses.map(s => s + " " + rows.filter(r => status(r) === s).length).join(", ") + ".";
  console.log(text);
  return table;
}

/** Menu: one hourly processAll trigger and one daily dailyReport trigger, never more. */
function installTriggers() {
  const have = ScriptApp.getProjectTriggers().map(t => t.getHandlerFunction());
  let added = 0;
  if (have.indexOf("processAll") < 0) { ScriptApp.newTrigger("processAll").timeBased().everyHours(PLATFORM.processEveryHours).create(); added++; }
  if (have.indexOf("dailyReport") < 0) { ScriptApp.newTrigger("dailyReport").timeBased().everyDays(1).atHour(PLATFORM.reportHour).create(); added++; }
  console.log("Triggers: " + added + " added; processAll every " + PLATFORM.processEveryHours + " hour(s), dailyReport at about " + PLATFORM.reportHour + ":00.");
  return added;
}

/** Reads and checks every configuration sheet before any request is touched. */
function readConfig_(ss) {
  const rows = name => ss.getSheetByName(name).getDataRange().getValues().slice(1).filter(r => String(r[0]).trim());
  const cfg = { rules: {}, steps: {}, roles: {}, templates: {} };
  rows("Rules").forEach(r => {
    const rule = { field: String(r[1]).trim(), rule: String(r[2]).trim() };
    if (!(rule.field in FIELDS)) throw new Error("Rules: unknown field " + rule.field + ". Nothing was changed.");
    if (["required", "number>0", "email"].indexOf(rule.rule) < 0 && !/^max:\d+$/.test(rule.rule)) throw new Error("Rules: unknown rule \"" + rule.rule + "\" for " + r[0] + " " + rule.field + ". Nothing was changed.");
    (cfg.rules[r[0]] = cfg.rules[r[0]] || []).push(rule);
  });
  rows("Steps").forEach(r => {
    const condition = String(r[2]).trim() || "always";
    if (condition !== "always" && !CONDITION.test(condition)) throw new Error("Steps: unknown condition \"" + condition + "\" for " + r[0] + " " + r[1] + ". Nothing was changed.");
    (cfg.steps[r[0]] = cfg.steps[r[0]] || []).push({ step: String(r[1]).trim(), role: String(r[1]).trim(), condition: condition });
  });
  rows("Roles").forEach(r => { cfg.roles[String(r[0]).trim()] = String(r[1]).trim(); });
  rows("Templates").forEach(r => { cfg.templates[String(r[0]).trim()] = { subject: r[1], body: r[2] }; });
  ["approval", "approved", "rejected", "changes"].forEach(k => { if (!cfg.templates[k]) throw new Error("Templates: missing " + k + ". Nothing was changed."); });
  return cfg;
}
