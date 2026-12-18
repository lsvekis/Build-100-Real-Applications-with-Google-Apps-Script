# Project 88 — Guided exercises

## 1. Read the dashboard (understand)

**Objective:** Explain the statuses.

**Instructions:** Run Build dashboard and List unresolved records, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Column H.
2. Why is Expenses different?
3. Count Unresolved rows.

<details><summary>Solution</summary>

Expenses; OK; 4.

**Why:** History and status are different questions.

</details>

## 2. Newest first (modify)

**Objective:** Change the order.

**Instructions:** List unresolved records with the most recent first failure first.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Purchasing PR-9 at the top.

**Hints:**

1. The last sort in unresolved_().
2. b.first - a.first.
3. The log message names the first row.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
.filter(u => u.last[LC.result] === "Failed").sort((a, b) => a.first - b.first);
```

with:

```javascript
.filter(u => u.last[LC.result] === "Failed").sort((a, b) => b.first - a.first);
```

**Why:** Order is a choice: oldest for fairness, newest for incidents.

</details>

## 3. Runs today (build)

**Objective:** Answer "what ran today?".

**Instructions:** Add runsToday(): it logs the distinct run IDs whose rows are dated today, in log order: Runs today: cr-0316b, cr-0316a, on-0316, pu-0316, su-0316

**Starting point:** the complete solution with the `sample` data

**Expected result:** Runs today: cr-0316b, cr-0316a, on-0316, pu-0316, su-0316

**Hints:**

1. readLog_(ss).rows.
2. Utilities.formatDate(…, "yyyy-MM-dd").
3. Skip IDs already listed.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
/** "Receipt not found: 77a" → "Receipt not found"
```

with:

```javascript
/** Logs the distinct run IDs that started today, in log order. */
function runsToday() {
  const tz = Session.getScriptTimeZone();
  const today = Utilities.formatDate(new Date(), tz, "yyyy-MM-dd");
  const runs = [];
  readLog_(SpreadsheetApp.getActiveSpreadsheet()).rows.forEach(r => {
    if (Utilities.formatDate(r[LC.time], tz, "yyyy-MM-dd") === today && runs.indexOf(r[LC.run]) < 0) runs.push(r[LC.run]);
  });
  const text = "Runs today: " + (runs.length ? runs.join(", ") : "none");
  console.log(text);
  return text;
}

/** "Receipt not found: 77a" → "Receipt not found"
```

**Why:** Run IDs make each execution traceable.

</details>

## 4. Stale beats failing (test)

**Objective:** Protect the status order.

**Instructions:** Add a test: a workflow whose last run had a failure but is older than Stale hours is Stale. Verify runs your tests on the real code and on a version that checks failures first.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 9 passed, 0 failed; the broken version fails.

**Hints:**

1. row(at(10, 8), "A", "r", "1", "Failed").
2. now is 16 March, 72 hours.
3. Expect "Stale".

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("old failures with a clean last run are OK"
```

with:

```javascript
    test_("an old failing workflow is Stale", () => {
      assertEqual_(summarize_([row(at(10, 8), "A", "r", "1", "Failed")], now, 72)[0].status, "Stale");
    }),
    test_("old failures with a clean last run are OK"
```

**Why:** A stopped workflow is the bigger problem; test that it says so.

</details>

## 5. A total row (extend)

**Objective:** One line for the whole operation.

**Instructions:** Add a Total row under the workflows: runs, actions, failed and failure % for all workflows together; the other cells empty.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Total 7 runs, 17 actions, 7 failed, 41%.

**Hints:**

1. Push to table before writeTable_.
2. Sum with reduce.
3. Round the percentage.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    .concat(stats.map(s => [s.workflow, s.runs, s.actions, s.failed, s.percent, s.lastRun, s.lastFailures, s.status]));
```

with:

```javascript
    .concat(stats.map(s => [s.workflow, s.runs, s.actions, s.failed, s.percent, s.lastRun, s.lastFailures, s.status]));
  const actions = stats.reduce((n, s) => n + s.actions, 0), failed = stats.reduce((n, s) => n + s.failed, 0);
  table.push(["Total", stats.reduce((n, s) => n + s.runs, 0), actions, failed, actions ? Math.round(100 * failed / actions) : 0, "", "", ""]);
```

**Why:** Leaders read the bottom line first.

</details>

## Debugging investigations

### The dashboard will not build

After someone tidied Settings, Build dashboard stops with an error and the old Dashboard is still there.

**Expected:** Dashboard: 5 workflow(s), 17 action(s), 7 failed; 2 failing, 1 stale, 2 OK.

**Actual:** Stale hours must be a number of hours, for example 72. Fix the Settings sheet; nothing was changed.

**Symptoms:**

- Nothing was rewritten
- Settings says three days
- The log is fine

**Hints:**

1. Read Settings.
2. What does Number("three days") return?
3. Was anything changed?

<details><summary>Cause and fix</summary>

Stale hours is text, so it is refused before anything is written

Settings are checked first, so a bad value never produces a misleading dashboard.

**Prevention:** Use data validation (number) on Settings.

</details>

### CRM is still red

The CRM task list was fixed at 08:45 and its next run was clean, but the dashboard still says Failing.

**Expected:** CRM OK

**Actual:** CRM Failing

**Symptoms:**

- cr-0316b had no failures
- Last run failures says 2
- Unresolved does not list CRM

**Hints:**

1. Read Last run failures.
2. Which rows belong to the last run?
3. Read summarize_().

<details><summary>Cause and fix</summary>

Last run failures counts every failure, not only those in the last run

Status is about now; history is about the past.

**Prevention:** Test a failure followed by a clean run.

</details>

### Fixed records listed as unresolved

Unresolved lists C-105 and C-106 although CRM's later run succeeded for both.

**Expected:** Unresolved: 4 record(s); oldest Expenses X-2 (142 h).

**Actual:** Unresolved: 6 record(s); oldest Expenses X-2 (142 h).

**Symptoms:**

- The CRM success rows sit above the failures in the log
- Their times are later
- Other workflows look right

**Hints:**

1. Look at rows 8–11 of Audit Log.
2. What is "latest" in unresolved_()?
3. Rows can be appended out of order.

<details><summary>Cause and fix</summary>

Rows are replayed in sheet order instead of time order, so an earlier failure looks like the latest

In a shared log, time is the only reliable order.

**Prevention:** Keep out-of-order rows in your test data.

</details>

## Experiments

1. **A longer patience** — Set Settings B2 to 200. Predict: Stale hours becomes 200. What is Expenses' status? Expected: Expenses Failing: its last run had two failures.
2. **E-3 is fixed** — Append a Success row for E-3 at 08:55. Predict: A new Onboarding run creates E-3's document. How many records are unresolved? Expected: Unresolved: 3 record(s).
3. **CRM fails again** — Append a Failed CRM row in run cr-0316c. Predict: A CRM run at 08:58 fails for C-107. What is CRM's status? Expected: CRM Failing, 3 runs.
4. **One support import fails** — Append a Failed Support row in su-0316. Predict: T-1007's import in run su-0316 fails. What is Support's failure %? Expected: Support Failing, 33%.
5. **No grouping** — Make cause_() return the whole message. Predict: cause_() returns the whole message. How often does Receipt not found: 77a appear? Expected: Each receipt is its own cause.
