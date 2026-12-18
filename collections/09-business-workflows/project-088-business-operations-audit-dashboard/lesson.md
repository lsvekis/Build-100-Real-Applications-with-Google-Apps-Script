# Project 88 — Business Operations Audit Dashboard

Operational monitoring for spreadsheet automations. Every workflow writes one row per action to a shared Audit Log: time, workflow, run ID, record, action, result and message. This project turns that log into a Dashboard with runs, failures, the last run and a status per workflow (OK, Failing or Stale), an Unresolved sheet listing the records whose latest attempt failed, oldest first, and a summary of failures by cause. It only reads the log and rewrites its own two sheets.

## Architecture

- **Workflows write audit rows** — Same columns everywhere. (input: One action; output: Audit Log row)
- **Read and check the log** — Bad rows are counted. (input: Audit Log; output: Valid rows, skipped count)
- **Status per workflow** — Stale, Failing or OK. (input: Rows; output: Dashboard)
- **Unresolved records** — Latest attempt decides. (input: Rows by time; output: Unresolved sheet)
- **Failures by cause** — Text before the colon. (input: Failed rows; output: Ranked causes)

## Code walkthrough

### 1. One helper for every workflow (Code.gs lines 31–33)

```javascript
function logAction_(workflow, runId, record, action, result, message) {
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(AUDIT.logSheet)
    .appendRow([new Date(), workflow, runId, record, action, result, message || ""]);
```

Each workflow calls logAction_() once per action, with its own run ID. appendRow adds the row at the end in one step, so several runs can log at the same time without overwriting each other.

- **Why:** Monitoring only works when every workflow writes the same columns.
- **Input:** "Onboarding", "on-0316", "E-3", "create document", "Failed", "Template not found: 9XyZ"
- **Output:** one Audit Log row
- **Watch out:** Free-text messages without a cause before the colon cannot be grouped.
- **Modify it:** List today's runs (Exercise 3).

### 2. Only valid rows count (Code.gs lines 125–128)

```javascript
function readLog_(ss) {
  const all = ss.getSheetByName(AUDIT.logSheet).getDataRange().getValues().slice(1).filter(r => r.join("") !== "");
  const rows = all.filter(r => r[LC.time] instanceof Date && String(r[LC.workflow]).trim() && AUDIT.results.indexOf(r[LC.result]) >= 0);
  return { rows: rows, skipped: all.length - rows.length };
```

Blank rows are dropped. A row needs a date, a workflow and a known result; others are skipped and counted, and the dashboard log says how many.

- **Why:** A dashboard that silently counts junk is worse than none; one that says "2 skipped" invites a fix.
- **Input:** larger: a row without a workflow, a result Error
- **Output:** 2 row(s) skipped
- **Watch out:** Treating unknown results as successes hides failures.
- **Modify it:** Add Skipped as a known result.

### 3. Stale, Failing or OK (Code.gs lines 52–73)

```javascript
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
```

Rows are grouped by workflow. The last run is the run of the latest row; only its failures decide Failing, so problems fixed by a later run no longer alarm. A workflow whose last run is older than Stale hours is Stale whatever its results.

- **Why:** The most dangerous failure is the workflow that stopped running: it writes no failures at all.
- **Input:** CRM: cr-0316a 2 failed, cr-0316b clean
- **Output:** OK (50% over its history)
- **Watch out:** Using all failures instead of the last run keeps CRM red after it was fixed (Investigation 2).
- **Modify it:** Allow 200 hours (Experiment 1).

### 4. The latest attempt decides (Code.gs lines 92–102)

```javascript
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
```

Rows are replayed in time order. For each workflow and record a success resets the failure count; a failure counts and remembers when the trouble started. Records whose latest row failed are unresolved, oldest problem first.

- **Why:** The question a person asks is "what still needs me?", not "what ever failed?".
- **Input:** C-105 failed at 07:00 and succeeded at 08:45
- **Output:** not unresolved
- **Watch out:** Using row order instead of time breaks when logs are appended out of order (Investigation 3).
- **Modify it:** Newest first (Exercise 2).

### 5. Failures by cause (Code.gs lines 106–113)

```javascript
function failureSummary() {
  const counts = {}, order = [];
  readLog_(SpreadsheetApp.getActiveSpreadsheet()).rows.filter(r => r[LC.result] === "Failed").forEach(r => {
    const c = cause_(r[LC.message]);
    if (!(c in counts)) { counts[c] = 0; order.push(c); }
    counts[c]++;
  });
  const sorted = order.slice().sort((a, b) => counts[b] - counts[a] || order.indexOf(a) - order.indexOf(b));
```

Each failed row's message is cut at the first colon (Receipt not found: 77a → Receipt not found) and counted. Causes are listed most frequent first, ties in the order they first appeared.

- **Why:** Fixing one cause that failed ten times beats fixing ten one-off problems.
- **Input:** 7 failed rows
- **Output:** Failures by cause: Receipt not found 2, Task list not found 2, Folder not found 1, Template not found 1, Budget center missing 1.
- **Watch out:** Without cause_() every receipt ID is its own cause (Experiment 5).
- **Modify it:** Add a total row (Exercise 5).

## Guided build

1. **Look at the log** — Open Audit Log. Expected: Which workflow ran on 10 March? Checkpoint: The log is loaded
2. **Status per workflow** — Write summarize_(). Click Check Step. Expected: Dashboard: 5 workflow(s), 17 action(s), 7 failed; 2 failing, 1 stale, 2 OK. Checkpoint: The dashboard is built
3. **Unresolved records** — Write unresolved_(). Click Check Step. Expected: Unresolved: 4 record(s); oldest Expenses X-2 (142 h). Checkpoint: Unresolved records are listed
4. **Failures by cause** — Write failureSummary(). Click Check Step. Expected: Failures by cause: Receipt not found 2, Task list not found 2, Folder not found 1, Template not found 1, Budget center missing 1. Checkpoint: Causes are ranked

## Reflection

- Which of your automations would you notice stopping?
- What would your Stale hours be for each?
- Who should read the dashboard every morning?
- Which causes do you expect to see most?
- How long should audit rows be kept?

