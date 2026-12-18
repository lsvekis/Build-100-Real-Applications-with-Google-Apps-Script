# Project 69 — Scheduled Data Synchronization Application

A synchronization that is safe to run every hour from a trigger. It fetches a list from an API and brings the Todos sheet up to date by id: new records are added, changed records are updated in place, and records that disappeared are marked Removed instead of being deleted. A script lock prevents overlapping runs, 429 and 5xx answers are retried with growing pauses (or the server's Retry-After), and every run is recorded in a Sync Log. One menu item installs exactly one hourly trigger.

## Architecture

- **Lock and fetch** — One run at a time; retries for temporary failures. (input: Trigger or menu; output: Response)
- **Validate the list** — Ids are numbers and unique. (input: Records; output: Checked records)
- **Plan by id** — Insert, update, mark removed. (input: Sheet + records; output: New table, counts)
- **Apply, log, schedule** — One write; one trigger. (input: Plan; output: Todos, Sync Log, trigger)

## Code walkthrough

### 1. Validate everything first (Code.gs lines 52–58)

```javascript
function checkRecords(data) {
  if (!Array.isArray(data)) throw new Error("The source did not send a list. Nothing was changed.");
  const seen = {};
  data.forEach((rec, i) => {
    if (!rec || typeof rec.id !== "number") throw new Error("Record " + (i + 1) + " has no numeric id. Nothing was changed.");
    if (seen[rec.id]) throw new Error("The source sent id " + rec.id + " twice. Nothing was changed.");
    seen[rec.id] = true;
```

The response must be a list, every record must have a numeric id, and no id may appear twice. Any problem stops the sync before the sheet is touched.

- **Why:** A sync matches by id. A missing or repeated id would make it update the wrong row or add duplicates.
- **Input:** Todo 3 twice
- **Output:** The source sent id 3 twice. Nothing was changed.
- **Watch out:** Silently skipping bad records hides a problem at the source.
- **Modify it:** Report bad records in the Sync Log instead of stopping.

### 2. Plan by id (Code.gs lines 64–95)

```javascript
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
```

Existing rows are indexed by id. Each record is new (append), unchanged (leave alone, keep Last changed) or changed (replace the row, set Last changed). Rows whose id is no longer in the source are marked Removed once. The whole new table and the counts are returned without writing anything.

- **Why:** Planning in memory and writing once is fast, easy to test and leaves no half-written sheet.
- **Input:** 8 rows, 9 records
- **Output:** 2 new, 1 updated, 6 unchanged, 1 removed
- **Watch out:** Updating Last changed for unchanged rows would hide when things really changed (Investigation 3).
- **Modify it:** Restore Removed rows that come back (Exercise 5).

### 3. Retry only what can succeed (Code.gs lines 104–118)

```javascript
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
```

Each attempt checks the code. 200 returns the data and the attempt number. 429 (too many requests) and 5xx (server problems) are retried after a pause: the server's Retry-After seconds when given, otherwise 1 s, 2 s, 4 s, never more than 30 s. Any other code, or the last attempt, stops the sync with a clear message.

- **Why:** Temporary failures are normal for scheduled jobs; retrying them politely turns most failures into successes.
- **Input:** 503, then 200
- **Output:** data, attempts: 2
- **Watch out:** Retrying a 404 wastes time and requests (Investigation 2).
- **Modify it:** Add a little random jitter to the pause.

### 4. One sync at a time (Code.gs lines 26–33)

```javascript
function syncNow() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    console.log("Another sync is running; this one was skipped.");
    return null;
  }
  try {
    const fetched = fetchWithRetry_(SYNC.sourceUrl);
```

getScriptLock() is shared by every run of the script. tryLock(5000) waits up to five seconds; if a menu run and a trigger run overlap, the second one skips instead of writing at the same time. finally releases the lock even when the sync fails.

- **Why:** Two overlapping syncs could both add the same new record.
- **Input:** A trigger run while a menu run is still writing
- **Output:** Another sync is running; this one was skipped.
- **Watch out:** Forgetting releaseLock() keeps others waiting until the run ends.
- **Modify it:** Log skipped runs in the Sync Log.

### 5. Write once, log, remember (Code.gs lines 38–42)

```javascript
    const plan = planSync(sh.getDataRange().getValues(), records, now);
    sh.getRange(1, 1, plan.table.length, plan.table[0].length).setValues(plan.table);
    const c = plan.counts;
    logSync_(ss, [now, c.added, c.updated, c.unchanged, c.removed, fetched.attempts]);
    PropertiesService.getScriptProperties().setProperty("lastSync", now);
```

The table from planSync() is written with one setValues(). The Sync Log gets the counts and the attempts, and Script Properties remember when the last successful sync happened.

- **Why:** The log shows the history of a job that nobody watches; lastSync lets other scripts check freshness.
- **Input:** counts
- **Output:** Sync Log row and lastSync
- **Watch out:** Writing row by row is slow and leaves a partial sheet if the run is stopped.
- **Modify it:** Add a Sync Summary function (Exercise 3).

## Guided build

1. **Look at yesterday's sheet** — Open Todos and the Requests tab. Expected: Which todo is gone from today's list? Checkpoint: Todos are loaded
2. **Plan by id** — Write planSync(). Click Check Step. Expected: 2 new, 1 updated, 6 unchanged, 1 removed. Checkpoint: The sheet is in step
3. **Retry politely** — Finish fetchWithRetry_(). Click Check Step: the API answers 503 once. Expected: attempts: 2, after a 2-second pause. Checkpoint: Temporary failures are retried
4. **One hourly trigger** — Write installHourlySync(). Click Check Step: it installs twice. Expected: One trigger every hour. Checkpoint: Exactly one trigger

## Reflection

- Which list do you copy by hand today?
- What is its stable id?
- What should happen to rows that disappear?
- How fresh must the sheet be?
- Who should know when the sync fails?

