/**
 * Project 88 — Business Operations Audit Dashboard.
 *
 * Every workflow writes one row per action to a shared Audit Log (time,
 * workflow, run ID, record, action, result, message). This script turns the
 * log into operational monitoring: a Dashboard with runs, failures and a
 * status per workflow (OK, Failing or Stale), an Unresolved sheet with the
 * records whose latest attempt failed, and a failure summary by cause. It
 * only reads the log and rewrites its own two sheets.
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
  const by = {}, order = [];
  rows.forEach(r => {
    const w = r[LC.workflow];
    if (!by[w]) { by[w] = { workflow: w, rows: [] }; order.push(w); }
    by[w].rows.push(r);
  });
  return order.map(w => {
    const list = by[w].rows;
    const last = list.reduce((a, b) => b[LC.time] > a[LC.time] ? b : a);
    const failed = list.filter(r => r[LC.result] === "Failed").length;
    const lastFailures = list.filter(r => r[LC.run] === last[LC.run] && r[LC.result] === "Failed").length;
    const hours = (now - last[LC.time]) / 3600000;
    return {
      workflow: w,
      runs: new Set(list.map(r => r[LC.run])).size,
      actions: list.length,
      failed: failed,
      percent: Math.round(100 * failed / list.length),
      lastRun: last[LC.time],
      lastFailures: lastFailures,
      status: hours > staleHours ? "Stale" : lastFailures ? "Failing" : "OK",
    };
  });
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
  const by = {}, order = [];
  rows.slice().sort((a, b) => a[LC.time] - b[LC.time]).forEach(r => {
    const key = r[LC.workflow] + "|" + r[LC.record];
    if (!by[key]) { by[key] = { workflow: r[LC.workflow], record: r[LC.record], failures: 0, first: null, last: null }; order.push(key); }
    const u = by[key];
    if (r[LC.result] === "Success") { u.failures = 0; u.first = null; }
    else { u.failures++; if (!u.first) u.first = r[LC.time]; }
    u.last = r;
  });
  return order.map(k => by[k]).filter(u => u.last[LC.result] === "Failed").sort((a, b) => a.first - b.first);
}

/** Menu: failures grouped by cause (the message before its first colon), most frequent first. */
function failureSummary() {
  const counts = {}, order = [];
  readLog_(SpreadsheetApp.getActiveSpreadsheet()).rows.filter(r => r[LC.result] === "Failed").forEach(r => {
    const c = cause_(r[LC.message]);
    if (!(c in counts)) { counts[c] = 0; order.push(c); }
    counts[c]++;
  });
  const sorted = order.slice().sort((a, b) => counts[b] - counts[a] || order.indexOf(a) - order.indexOf(b));
  const text = "Failures by cause: " + (sorted.length ? sorted.map(c => c + " " + counts[c]).join(", ") : "none") + ".";
  console.log(text);
  return sorted.map(c => [c, counts[c]]);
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
