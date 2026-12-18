# Project 89 — Guided exercises

## 1. Read the run log (understand)

**Objective:** Explain one run.

**Instructions:** Run Run now, read Runs, Orders and the Gmail tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Read collect's Detail.
2. Find msg-o5.
3. Count the drafts.

<details><summary>Solution</summary>

1; msg-o5 (Question about order 1043); 1.

**Why:** The log tells the story of the run.

</details>

## 2. Every two hours (modify)

**Objective:** Change the schedule.

**Instructions:** Make the trigger run every 2 hours, then install it.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A runJob trigger every 2 hours.

**Hints:**

1. JOB.everyHours.
2. everyHours accepts 1, 2, 4, 6, 8 or 12.
3. Only one trigger.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  everyHours: 1,
```

with:

```javascript
  everyHours: 2,
```

**Why:** Schedules are configuration.

</details>

## 3. Last run status (build)

**Objective:** Answer "did last night work?".

**Instructions:** Add lastRunStatus(): it logs the steps of the most recent run in Runs. After Run now it logs: Last run run-20260316-0900: collect Success, summarize Success, digest Success

**Starting point:** the complete solution with the `sample` data

**Expected result:** Last run run-20260316-0900: collect Success, summarize Success, digest Success

**Hints:**

1. The last row has the latest run ID.
2. Filter rows by that ID.
3. r[2] + " " + r[3].

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function logRun_(ctx, step, result, attempts, detail) {
```

with:

```javascript
/** Logs the steps of the most recent run from the Runs sheet. */
function lastRunStatus() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(JOB.runSheet).getDataRange().getValues().slice(1);
  if (!rows.length) { console.log("No runs yet."); return ""; }
  const id = rows[rows.length - 1][1];
  const text = "Last run " + id + ": " + rows.filter(r => r[1] === id).map(r => r[2] + " " + r[3]).join(", ");
  console.log(text);
  return text;
}

function logRun_(ctx, step, result, attempts, detail) {
```

**Why:** The run log is data you can query.

</details>

## 4. Rate limits are transient (test)

**Objective:** Protect the retry rule.

**Instructions:** Add a test: an error "Rate limit exceeded" is retried and the third call succeeds. Verify runs your tests on the real code and on a version that does not treat rate limits as transient.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. flaky(2, "Rate limit exceeded").
2. Expect attempts 3.
3. withRetry_ returns { value, attempts }.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("retries stop after the last attempt"
```

with:

```javascript
    test_("rate limits are retried", () => {
      assertEqual_(withRetry_(flaky(2, "Rate limit exceeded")).attempts, 3);
    }),
    test_("retries stop after the last attempt"
```

**Why:** Retry rules are policy; test them.

</details>

## 5. Mark collected emails (extend)

**Objective:** Coordinate one more service safely.

**Instructions:** This job only reads Gmail. Instead of labelling messages, make the collect detail name the oldest order email left for the next run, for example: 4 new order email(s); 1 left for the next run (oldest msg-o7).

**Starting point:** the complete solution with the `sample` data

**Expected result:** collect Detail ends with (oldest msg-o7).

**Hints:**

1. fresh[batch.length] is the oldest one left.
2. getId().
3. Only when left > 0.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
(left ? "; " + left + " left for the next run" : "")
```

with:

```javascript
(left ? "; " + left + " left for the next run (oldest " + fresh[batch.length].getId() + ")" : "")
```

**Why:** Good run logs make a backlog visible without changing anything in Gmail.

</details>

## Debugging investigations

### Nothing runs since Friday

The Runs sheet has no new rows since someone edited Settings, and the trigger's executions all failed.

**Expected:** run-20260316-0900 finished: collect, summarize, digest.

**Actual:** Manager Email on the Settings sheet is not a valid address. Nothing was done.

**Symptoms:**

- The trigger exists
- Every execution fails at once
- Settings was edited on Friday

**Hints:**

1. Read Settings.
2. Which check runs first?
3. Was anything collected?

<details><summary>Cause and fix</summary>

Manager Email is not a valid address, so every run stops before doing anything

Settings are checked before any step, so a bad value never produces half a run.

**Prevention:** Validate settings and watch the Runs sheet (Project 88).

</details>

### Two digests this morning

After a short Gmail outage the manager found two identical digest drafts.

**Expected:** One digest draft

**Actual:** Two digest drafts

**Symptoms:**

- The first attempt timed out after the draft was saved
- The retry made another
- The property was set once

**Hints:**

1. Which steps use withRetry_?
2. Did the first attempt really fail?
3. What makes a step safe to retry?

<details><summary>Cause and fix</summary>

The draft step was retried; the timed-out attempt had already created a draft

A timeout does not mean nothing happened. Retry reads, not writes.

**Prevention:** Only wrap repeatable reads in withRetry_.

</details>

### Three hourly triggers

Runs shows three rows per step every hour and many "Skipped" executions.

**Expected:** One runJob trigger

**Actual:** Another trigger on every install

**Symptoms:**

- Install the hourly trigger was clicked several times
- Two copies already existed
- Each copy starts a run

**Hints:**

1. Look at the triggers.
2. Read installTrigger().
3. What should happen when one exists?

<details><summary>Cause and fix</summary>

installTrigger no longer looks for existing triggers, so every click adds one

Installing must be idempotent: find, keep one, remove extras.

**Prevention:** Test installing twice.

</details>

## Experiments

1. **Pause the job** — Set Settings B3 to Yes. Predict: Paused is set to Yes. What does the next run do? Expected: Paused: Settings says Paused = Yes. Nothing was done.
2. **A bigger batch** — Set maxPerRun to 10. Predict: maxPerRun becomes 10. How many order emails are collected? Expected: Orders has 8 rows (with the header).
3. **A flaky search** — Make the search fail twice. Predict: Gmail fails twice with "Service unavailable". What does Runs show for collect? Expected: collect Success, Attempts 3.
4. **Digest at ten** — Set digestHour to 10. Predict: digestHour becomes 10. Is a digest prepared at 09:00? Expected: digest: before 10:00; no digest yet.
5. **The draft fails** — Make the draft fail. Predict: createDraft fails with "Service unavailable". How many attempts does Runs show for digest? Expected: digest Failed after 1 attempt; no property set.
