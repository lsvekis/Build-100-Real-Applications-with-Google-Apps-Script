/**
 * Project 69 — Scheduled Data Synchronization Application.
 *
 * Keeps the Todos sheet in step with an API, safely enough to run every
 * hour from a trigger:
 *   - records are matched by id, so nothing is ever duplicated;
 *   - new records are added, changed ones updated in place, and records
 *     that disappeared are marked Removed (never deleted);
 *   - a script lock stops two syncs from running at the same time;
 *   - 429 and 5xx answers are retried a few times with growing pauses.
 * The practice API is JSONPlaceholder (https://jsonplaceholder.typicode.com).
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
  const header = SYNC.columns.concat(["Status", "Last changed"]);
  const rows = values.length > 1 ? values.slice(1).map(r => r.slice(0, header.length)) : [];
  const byId = {};
  rows.forEach((r, i) => { byId[String(r[0])] = i; });
  const counts = { added: 0, updated: 0, unchanged: 0, removed: 0 };
  const inSource = {};
  records.forEach(rec => {
    const fresh = SYNC.columns.map(c => (rec[c] === undefined || rec[c] === null ? "" : rec[c]));
    const k = String(rec.id);
    inSource[k] = true;
    if (byId[k] === undefined) {
      rows.push(fresh.concat(["Active", now]));
      counts.added++;
      return;
    }
    const row = rows[byId[k]];
    if (sameRow(row.slice(0, SYNC.columns.length), fresh) && row[SYNC.columns.length] === "Active") {
      counts.unchanged++;
      return;
    }
    rows[byId[k]] = fresh.concat(["Active", now]);
    counts.updated++;
  });
  rows.forEach(r => {
    if (!inSource[String(r[0])] && r[SYNC.columns.length] !== "Removed") {
      r[SYNC.columns.length] = "Removed";
      r[SYNC.columns.length + 1] = now;
      counts.removed++;
    }
  });
  return { table: [header].concat(rows), counts };
}

/** Same values, comparing as text so 1 and "1" or true and "TRUE" do not count as changes. */
function sameRow(a, b) {
  return a.length === b.length && a.every((v, i) => String(v).toLowerCase() === String(b[i]).toLowerCase());
}

/** GET with retries for 429 and 5xx; waits Retry-After seconds when the server says so. */
function fetchWithRetry_(url) {
  for (let attempt = 1; attempt <= SYNC.maxAttempts; attempt++) {
    const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { Accept: "application/json" } });
    const code = res.getResponseCode();
    if (code === 200) {
      try {
        return { data: JSON.parse(res.getContentText()), attempts: attempt };
      } catch (e) {
        throw new Error("The source sent text that is not JSON. Nothing was changed.");
      }
    }
    if (!isRetryable(code) || attempt === SYNC.maxAttempts) {
      throw new Error("The source answered " + code + " after " + attempt + " attempt(s). Nothing was changed.");
    }
    Utilities.sleep(retryDelay(attempt, retryAfterSeconds(res)));
  }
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
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "syncNow")) {
    console.log("An hourly sync trigger already exists.");
    return 0;
  }
  ScriptApp.newTrigger("syncNow").timeBased().everyHours(SYNC.triggerHours).create();
  console.log("Installed a trigger: syncNow every " + SYNC.triggerHours + " hour(s).");
  return 1;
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
