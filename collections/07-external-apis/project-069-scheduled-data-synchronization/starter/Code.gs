/**
 * Project 69 — Scheduled Data Synchronization Application (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const SYNC = {
  sourceUrl: "https://jsonplaceholder.typicode.com/todos",
  sheet: "Todos",
  logSheet: "Sync Log",
  columns: ["id", "userId", "title", "completed"],
  maxAttempts: 3,
  baseDelayMs: 1000,
  maxDelayMs: 30000,
  triggerHours: 1,
  timezone: "America/Toronto",
};

/** Menu and hourly trigger: bring the sheet up to date with the API. */
function syncNow() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    console.log("Another sync is running; this one was skipped.");
    return null;
  }
  try {
    const fetched = fetchWithRetry_(SYNC.sourceUrl);
    const records = checkRecords(fetched.data);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = syncSheet_(ss);
    const now = Utilities.formatDate(new Date(), SYNC.timezone, "yyyy-MM-dd HH:mm");
    const plan = planSync(sh.getDataRange().getValues(), records, now);
    sh.getRange(1, 1, plan.table.length, plan.table[0].length).setValues(plan.table);
    const c = plan.counts;
    logSync_(ss, [now, c.added, c.updated, c.unchanged, c.removed, fetched.attempts]);
    PropertiesService.getScriptProperties().setProperty("lastSync", now);
    const message = "Sync: " + c.added + " new, " + c.updated + " updated, " + c.unchanged + " unchanged, " + c.removed + " removed (attempts: " + fetched.attempts + ").";
    console.log(message);
    return c;
  } finally {
    lock.releaseLock();
  }
}

/** The response must be a list of records with unique numeric ids. */
function checkRecords(data) {
  if (!Array.isArray(data)) throw new Error("The source did not send a list. Nothing was changed.");
  const seen = {};
  data.forEach((rec, i) => {
    if (!rec || typeof rec.id !== "number") throw new Error("Record " + (i + 1) + " has no numeric id. Nothing was changed.");
    if (seen[rec.id]) throw new Error("The source sent id " + rec.id + " twice. Nothing was changed.");
    seen[rec.id] = true;
  });
  return data;
}

/** The whole new sheet in memory, plus what changed. Rows are matched by id. */
function planSync(values, records, now) {
  // Step 2: match rows by id: add new records, update changed ones in place, mark missing ones Removed (once); count each kind.
  const header = SYNC.columns.concat(["Status", "Last changed"]);
  const rows = values.length > 1 ? values.slice(1) : [];
  records.forEach(rec => rows.push(SYNC.columns.map(c => rec[c]).concat(["Active", now])));
  return { table: [header].concat(rows), counts: { added: records.length, updated: 0, unchanged: 0, removed: 0 } };
}

/** Same values, comparing as text so 1 and "1" or true and "TRUE" do not count as changes. */
function sameRow(a, b) {
  return a.length === b.length && a.every((v, i) => String(v).toLowerCase() === String(b[i]).toLowerCase());
}

/** GET with retries for 429 and 5xx; waits Retry-After seconds when the server says so. */
function fetchWithRetry_(url) {
  // Step 3: retry 429 and 5xx up to SYNC.maxAttempts times, sleeping retryDelay(); stop at once on other codes.
  const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error("The source answered " + res.getResponseCode() + " after 1 attempt(s). Nothing was changed.");
  return { data: JSON.parse(res.getContentText()), attempts: 1 };
}

/** Only answers that may succeed later are worth retrying. */
function isRetryable(code) {
  return code === 429 || code >= 500;
}

/** Retry-After seconds when given, otherwise 1 s, 2 s, 4 s …, never more than maxDelayMs. */
function retryDelay(attempt, retryAfter) {
  const ms = retryAfter ? retryAfter * 1000 : SYNC.baseDelayMs * Math.pow(2, attempt - 1);
  return Math.min(ms, SYNC.maxDelayMs);
}

function retryAfterSeconds(res) {
  const h = res.getHeaders() || {};
  const key = Object.keys(h).filter(k => k.toLowerCase() === "retry-after")[0];
  const n = key ? Number(h[key]) : NaN;
  return isNaN(n) ? 0 : n;
}

/** Menu: one hourly trigger for syncNow (never a second one). */
function installHourlySync() {
  // Step 4: if no trigger runs syncNow yet, create one: timeBased().everyHours(SYNC.triggerHours).
  return 0;
}

/** Menu: remove the sync trigger. */
function removeSyncTriggers() {
  let removed = 0;
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === "syncNow") { ScriptApp.deleteTrigger(t); removed++; }
  });
  console.log("Removed " + removed + " trigger(s).");
  return removed;
}

function syncSheet_(ss) {
  let sh = ss.getSheetByName(SYNC.sheet);
  if (!sh) {
    sh = ss.insertSheet(SYNC.sheet);
    sh.getRange(1, 1, 1, SYNC.columns.length + 2).setValues([SYNC.columns.concat(["Status", "Last changed"])]);
    sh.setFrozenRows(1);
  }
  sh.getRange("F:F").setNumberFormat("@");
  return sh;
}

function logSync_(ss, row) {
  let sh = ss.getSheetByName(SYNC.logSheet);
  if (!sh) {
    sh = ss.insertSheet(SYNC.logSheet);
    sh.getRange(1, 1, 1, 6).setValues([["When", "New", "Updated", "Unchanged", "Removed", "Attempts"]]);
  }
  sh.appendRow(row);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Sync")
    .addItem("Sync now", "syncNow")
    .addItem("Install hourly sync", "installHourlySync")
    .addItem("Remove hourly sync", "removeSyncTriggers")
    .addToUi();
}
