/**
 * Project 88 — Business Operations Audit Dashboard (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const AUDIT = {
  logSheet: "Audit Log",
  dashboardSheet: "Dashboard",
  unresolvedSheet: "Unresolved",
  settingsSheet: "Settings",
  results: ["Success", "Failed"],
};
// Audit Log columns (0-based).
const LC = { time: 0, workflow: 1, run: 2, record: 3, action: 4, result: 5, message: 6 };

/** Adds the Audit menu when the spreadsheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Audit")
    .addItem("Build dashboard", "buildDashboard")
    .addItem("List unresolved records", "unresolvedRecords")
    .addItem("Failures by cause", "failureSummary")
    .addToUi();
}

/** For other workflows: one audit row per action. Appending is safe to call from many runs. */
function logAction_(workflow, runId, record, action, result, message) {
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(AUDIT.logSheet)
    .appendRow([new Date(), workflow, runId, record, action, result, message || ""]);
}

/** Menu: one Dashboard row per workflow, rewritten from the log each time. */
function buildDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const log = readLog_(ss);
  const stats = summarize_(log.rows, new Date(), readSettings_(ss).staleHours);
  const table = [["Workflow", "Runs", "Actions", "Failed", "Failure %", "Last run", "Last run failures", "Status"]]
    .concat(stats.map(s => [s.workflow, s.runs, s.actions, s.failed, s.percent, s.lastRun, s.lastFailures, s.status]));
  writeTable_(ss, AUDIT.dashboardSheet, table);
  const count = st => stats.filter(s => s.status === st).length;
  let text = "Dashboard: " + stats.length + " workflow(s), " + log.rows.length + " action(s), " + stats.reduce((n, s) => n + s.failed, 0) + " failed; " + count("Failing") + " failing, " + count("Stale") + " stale, " + count("OK") + " OK.";
  if (log.skipped) text += " " + log.skipped + " row(s) skipped: missing workflow or unknown result.";
  console.log(text);
  return stats;
}

/** Per workflow, in first-seen order: runs, actions, failures, the last run and a status. */
function summarize_(rows, now, staleHours) {
  // Step 2: group rows by workflow in first-seen order. For each: runs (distinct run IDs), actions, failed, percent (rounded), lastRun (latest time), lastFailures (failed rows in that run) and status: Stale (older than staleHours), Failing (lastFailures) or OK.
  return [];
}

/** Menu: records whose most recent attempt failed, oldest first. */
function unresolvedRecords() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const now = new Date();
  const list = unresolved_(readLog_(ss).rows);
  const table = [["Workflow", "Record", "Failures", "First failure", "Last failure", "Last message", "Age (h)"]]
    .concat(list.map(u => [u.workflow, u.record, u.failures, u.first, u.last[LC.time], u.last[LC.message], Math.floor((now - u.first) / 3600000)]));
  writeTable_(ss, AUDIT.unresolvedSheet, table);
  const text = list.length ? "Unresolved: " + list.length + " record(s); oldest " + list[0].workflow + " " + list[0].record + " (" + table[1][6] + " h)." : "Unresolved: none.";
  console.log(text);
  return list;
}

/** The latest row per workflow + record decides; failures since the last success are counted. */
function unresolved_(rows) {
  // Step 3: walk the rows by time. Per workflow + record, a Success resets the count; a Failed row counts and keeps the first failure time. Return the records whose latest row failed, oldest first failure first.
  return [];
}

/** Menu: failures grouped by cause (the message before its first colon), most frequent first. */
function failureSummary() {
  // Step 4: count failed rows by cause_(message), most frequent first (ties in first-seen order), and log "Failures by cause: <cause> <n>, …."
  console.log("The failure summary is not built yet.");
  return [];
}

/** "Receipt not found: 77a" → "Receipt not found", so the same problem counts once per cause. */
function cause_(message) {
  return String(message).split(":")[0].trim() || "(no message)";
}

/** Valid log rows (dated, with a workflow and a known result) and how many were skipped. */
function readLog_(ss) {
  const all = ss.getSheetByName(AUDIT.logSheet).getDataRange().getValues().slice(1).filter(r => r.join("") !== "");
  const rows = all.filter(r => r[LC.time] instanceof Date && String(r[LC.workflow]).trim() && AUDIT.results.indexOf(r[LC.result]) >= 0);
  return { rows: rows, skipped: all.length - rows.length };
}

function writeTable_(ss, name, table) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  sh.clearContents();
  sh.getRange(1, 1, table.length, table[0].length).setValues(table);
}

/** Settings: Stale hours (a number). */
function readSettings_(ss) {
  const s = {};
  ss.getSheetByName(AUDIT.settingsSheet).getDataRange().getValues().slice(1).forEach(r => { s[String(r[0]).trim()] = r[1]; });
  const staleHours = Number(s["Stale hours"]);
  if (!isFinite(staleHours) || staleHours <= 0 || s["Stale hours"] === "") throw new Error("Stale hours must be a number of hours, for example 72. Fix the Settings sheet; nothing was changed.");
  return { staleHours: staleHours };
}
