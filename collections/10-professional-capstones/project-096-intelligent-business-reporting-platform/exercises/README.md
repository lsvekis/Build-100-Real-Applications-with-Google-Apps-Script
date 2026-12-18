# Project 96 — Guided exercises

## 1. Read the report (understand)

**Objective:** Explain where each part comes from.

**Instructions:** Run buildWeeklyReport and read the report Doc, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Read the line under the title.
2. Read Revenue by region.
3. Read the Change column.

<details><summary>Solution</summary>

2; North; +36%.

**Why:** Code calculates; the summary only repeats.

</details>

## 2. Shorter status words (modify)

**Objective:** Change the wording.

**Instructions:** Show Met instead of On target and Missed instead of Below target.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Revenue … Met; Units sold … Missed.

**Hints:**

1. Find On target.
2. It is in metricsFor_.
3. Change both words.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
value >= m.target ? "On target" : "Below target"
```

with:

```javascript
value >= m.target ? "Met" : "Missed"
```

**Why:** The prompt sends the new words too, so the summary stays consistent.

</details>

## 3. Which weeks are built? (build)

**Objective:** Use the Reports sheet.

**Instructions:** Add weeksBuilt(): after building this week it logs 2 report(s): 2026-03-02 Checked, 2026-03-09 Checked

**Starting point:** the complete solution with the `sample` data

**Expected result:** 2 report(s): 2026-03-02 Checked, 2026-03-09 Checked

**Hints:**

1. Read Reports.
2. Use dayKey_ for column A.
3. Column C is the AI summary status.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function onOpen() {
```

with:

```javascript
/** Logs the weeks in the Reports sheet with their AI summary status. */
function weeksBuilt() {
  const tz = Session.getScriptTimeZone();
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(REPORT.reportsSheet).getDataRange().getValues().slice(1);
  const text = rows.length + " report(s): " + rows.map(r => dayKey_(r[0], tz) + " " + r[2]).join(", ");
  console.log(text);
  return rows.length;
}

function onOpen() {
```

**Why:** Sheets may store the week as a date; dayKey_ handles both.

</details>

## 4. Test decimals (test)

**Objective:** Protect the number check.

**Instructions:** Add a test: numbersNotIn_(["Up 2.5%"], [2.5]) finds nothing. Verify runs your tests on the real code and on a version whose pattern has no decimal part.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 10 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy a numbersNotIn_ test.
2. Use 2.5.
3. Expect [].

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("each unknown number is listed once"
```

with:

```javascript
    test_("decimals are read whole", () => {
      assertEqual_(numbersNotIn_(["Up 2.5%"], [2.5]), []);
    }),
    test_("each unknown number is listed once"
```

**Why:** Without the decimal part, 2.5 is read as 2 and 5.

</details>

## 5. The largest order (extend)

**Objective:** Add an aggregate.

**Instructions:** Support max as an aggregate. Verify adds M5 Largest order (Revenue, max) to Metrics.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Largest order 18,000, previous 16,200, +11%.

**Hints:**

1. Add max to REPORT.aggregates.
2. Handle it in aggregate_.
3. Math.max(...list), 0 for an empty list.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  aggregates: ["sum", "average", "count"],
```

with:

```javascript
  aggregates: ["sum", "average", "count", "max"],
```

In `Code.gs` replace:

```javascript
  if (how === "count") return list.length;
```

with:

```javascript
  if (how === "count") return list.length;
  if (how === "max") return list.length ? Math.max.apply(null, list) : 0;
```

**Why:** A new metric is one sheet row once the aggregate exists.

</details>

## Debugging investigations

### median is not allowed

The Monday report did not arrive. The trigger's execution shows an error.

**Expected:** Report for 2026-03-09 to 2026-03-15: 4 metric(s), 2 row(s) skipped, AI summary Checked (503 tokens). Nothing was sent.

**Actual:** Metrics: M3 has the aggregate median. Use sum, average or count.

**Symptoms:**

- No new Reports row
- Metrics D4 says median
- The message names M3

**Hints:**

1. Read the message.
2. Look at Metrics D4.
3. Which aggregates does REPORT allow?

<details><summary>Cause and fix</summary>

M3 uses median, which the platform does not support

Use a supported aggregate, or add median in code with a test. The check stops the run before a wrong number is published.

**Prevention:** Validate configuration first and name the row in the message.

</details>

### Revenue is nonsense

After a change to the cleaning code, the revenue cell in the report shows a long string of digits and n/a, and the change is NaN%.

**Expected:** Revenue 56,500, +36%

**Actual:** Revenue 39,500n/a50,003,000…, NaN%

**Symptoms:**

- Only one row is reported as skipped
- Units sold looks normal
- The average order is NaN

**Hints:**

1. Which row has n/a?
2. What does 39500 + "n/a" give in JavaScript?
3. Which check was removed?

<details><summary>Cause and fix</summary>

Rows with text in a metric column are no longer skipped, so n/a is joined into the sum as text

Check types before calculating, and count what you skip.

**Prevention:** Test the cleaning with a text value in a number column.

</details>

### The report is rebuilt every run

This week's report was built at 07:00, but each time someone clicks the menu it is rebuilt and Gemini is asked again.

**Expected:** Already built, no request

**Actual:** Rebuilt, one request

**Symptoms:**

- Reports still has one row for the week
- The Tokens column changes
- The Requests tab shows a request

**Hints:**

1. What does the Reports sheet say about 2026-03-09?
2. Where is it read?
3. What should happen when the week is there?

<details><summary>Cause and fix</summary>

The check for a week already in Reports is skipped

The Reports row is the record that the week is done. Read it first.

**Prevention:** Test a second run for the same week.

</details>

## Experiments

1. **A lower units target** — Set Metrics E3 to 200. Predict: The units target becomes 200. What does the Units sold row show as its status? Expected: Units sold is On target; the prepared summary still says 250, so it is withheld.
2. **A summary with a wrong number** — Add a prepared summary that says 60,000. Predict: The summary says revenue reached 60,000. What happens? Expected: Withheld, with the invented number named.
3. **No key** — Set the GEMINI_API_KEY Script Property to an empty value. Predict: GEMINI_API_KEY is empty. Is a report written? Expected: The report has the tables; the prompt waits in AI Exchange.
4. **Gemini is busy** — Add a prepared 503 answer. Predict: Gemini answers 503 twice. How many requests are made? Expected: One retry, then Failed; the report is written with the numbers.
5. **Fix the n/a row** — Set Sales E11 to 2700. Predict: The n/a revenue becomes 2,700. How many rows are skipped? Expected: Revenue is 59,200; one row is skipped. The prepared summary quotes 56,500, so it is withheld.
