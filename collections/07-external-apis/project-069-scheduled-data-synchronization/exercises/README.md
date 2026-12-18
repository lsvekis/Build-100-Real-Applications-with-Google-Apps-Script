# Project 69 — Guided exercises

## 1. Read the sync (understand)

**Objective:** Explain what changed and how it is protected.

**Instructions:** Run Sync now, look at Todos, the Sync Log, the Requests tab and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at the log line.
2. Which service stops two syncs at once?
3. Where is lastSync kept?

<details><summary>Solution</summary>

1; LockService; Script Properties.

**Why:** Changes, locks and memory.

</details>

## 2. Slower backoff (modify)

**Objective:** Change retry timing.

**Instructions:** Make the first pause two seconds.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Utilities.sleep 2000 ms after one 503.

**Hints:**

1. SYNC.baseDelayMs.
2. Milliseconds.
3. 2000.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  baseDelayMs: 1000,
```

with:

```javascript
  baseDelayMs: 2000,
```

**Why:** Gentler on a struggling server.

</details>

## 3. A sync summary (build)

**Objective:** Read the synced sheet.

**Instructions:** Add syncSummary(): it logs Active: 9, Removed: 1 after the sample sync.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Active: 9, Removed: 1

**Hints:**

1. Status is column E (index 4).
2. filter() for Active.
3. The rest are Removed.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function syncSheet_(ss) {
```

with:

```javascript
/** Logs how many rows are Active and how many are Removed. */
function syncSummary() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SYNC.sheet).getDataRange().getValues().slice(1);
  const active = rows.filter(r => r[SYNC.columns.length] === "Active").length;
  const text = "Active: " + active + ", Removed: " + (rows.length - active);
  console.log(text);
  return text;
}

function syncSheet_(ss) {
```

**Why:** Soft-deleted rows are still data.

</details>

## 4. Test 'unchanged' (test)

**Objective:** Protect the comparison.

**Instructions:** Add a test: syncing the same record twice gives unchanged: 1 the second time. Verify runs your tests on the real code and on a version where sameRow() always says different.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Use planSync() twice: feed the first table into the second.
2. Check counts.unchanged.
3. Add it to the results list.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("duplicate ids are refused"
```

with:

```javascript
    test_("a second identical sync changes nothing", () => {
      const rec = [{ id: 1, userId: 1, title: "A", completed: false }];
      const first = planSync([header], rec, now);
      assertEqual_(planSync(first.table, rec, "later").counts.unchanged, 1);
    }),
    test_("duplicate ids are refused"
```

**Why:** Idempotency is the property a scheduled job needs most.

</details>

## 5. Restore what comes back (extend)

**Objective:** Handle a record that returns.

**Instructions:** When a Removed row's id is back in the source, mark it Active again and count it as restored (not updated). Add ", N restored" after removed in the log.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With todo 1 marked Removed: E2 is Active and the log says 1 restored.

**Hints:**

1. Add restored to counts.
2. Check the old Status before replacing the row.
3. Change the message.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const counts = { added: 0, updated: 0, unchanged: 0, removed: 0 };
```

with:

```javascript
  const counts = { added: 0, updated: 0, unchanged: 0, removed: 0, restored: 0 };
```

In `Code.gs` replace:

```javascript
    rows[byId[k]] = fresh.concat(["Active", now]);
    counts.updated++;
```

with:

```javascript
    if (row[SYNC.columns.length] === "Removed") counts.restored++;
    else counts.updated++;
    rows[byId[k]] = fresh.concat(["Active", now]);
```

In `Code.gs` replace:

```javascript
c.removed + " removed (attempts: "
```

with:

```javascript
c.removed + " removed, " + c.restored + " restored (attempts: "
```

**Why:** Soft deletes make restores possible.

</details>

## Debugging investigations

### Todo 3 twice

This morning the sync stopped with an error, and the sheet still shows yesterday's data.

**Expected:** Sync: 2 new, 1 updated, 6 unchanged, 1 removed

**Actual:** Error: The source sent id 3 twice. Nothing was changed.

**Symptoms:**

- The Requests tab shows a 200
- Todos still has yesterday's values
- The message names id 3

**Hints:**

1. Look at the response in the Requests tab.
2. Count the records with id 3.
3. What would an upsert do with two id 3s?

<details><summary>Cause and fix</summary>

The source sent a duplicate record; refusing it protects the sheet until the source is fixed

A sync that stops on bad input is working as designed; report the problem to the source's owner.

**Prevention:** Alert someone when the sync fails (Project 70).

</details>

### A typo takes three tries

Someone mistyped the source address. Every hourly run now takes several seconds and sends three requests before failing.

**Expected:** One request, then: The source answered 404 after 1 attempt(s).

**Actual:** Error: The source answered 404 after 3 attempt(s). Nothing was changed.

**Symptoms:**

- Three requests in the Requests tab
- Pauses of 1 s and 2 s
- The code never changes

**Hints:**

1. Which codes can succeed later?
2. Look at isRetryable().
3. 4xx means the request is wrong.

<details><summary>Cause and fix</summary>

isRetryable() now retries every 4xx, including 404, which will never succeed

Retry only failures that are temporary.

**Prevention:** Keep the isRetryable test.

</details>

### Everything changed at 09:00

After a refactor, every row's Last changed is today's time, although only four rows really changed.

**Expected:** F2 keeps 2026-03-15 09:00

**Actual:** F2 is 2026-03-16 09:00

**Symptoms:**

- The counts are right
- Last changed is the same for all rows
- Nobody can tell what really changed

**Hints:**

1. Compare Last changed for unchanged rows.
2. Look at the unchanged branch of planSync().
3. Should that branch write anything?

<details><summary>Cause and fix</summary>

The unchanged branch rewrites the row with the new time

Only real changes should touch a row; otherwise history is lost.

**Prevention:** Keep the full-table check of the sample sync.

</details>

## Experiments

1. **A busy server** — Make the prepared response answer 503 the first time. Predict: The API answers 503 once, then 200. What does the log say? Expected: Sync: 2 new, 1 updated, 6 unchanged, 1 removed (attempts: 2).
2. **Still down** — Make the prepared response answer 503 every time. Predict: The API answers 503 three times. What happens to Todos? Expected: Error: The source answered 503 after 3 attempt(s). Nothing was changed.
3. **The server says wait** — Make the first answer 429 with a Retry-After header of 5 seconds. Predict: The API answers 429 with Retry-After: 5. How long does the script pause? Expected: Utilities.sleep 5000 ms, then success.
4. **Every six hours** — Change SYNC.triggerHours to 6 and install the trigger. Predict: triggerHours becomes 6. What does the trigger say? Expected: A trigger every 6 hours.
5. **Someone edited a title** — Change Todos!C2 to Order paper (edited). Predict: Someone typed over todo 1's title in the sheet. What does the sync do? Expected: C2 is Order printer paper again; 2 updated.
