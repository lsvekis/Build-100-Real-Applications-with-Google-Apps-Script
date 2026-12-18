# Project 19 — Guided exercises

## 1. Read the weekly report (understand)

**Objective:** Follow the report for the sample data.

**Instructions:** Use the trace, the report and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Look at the first line under the title.
2. Which metric has Higher Is Better = no?
3. Which Body method builds the Summary table?

<details><summary>Solution</summary>

2026-03-09; Support tickets; Body.appendTable().

**Why:** The last full week before Monday, March 16 starts on Monday, March 9.

</details>

## 2. A different report name (modify)

**Objective:** Change the document name.

**Instructions:** Name reports "Weekly Report - week of <start>".

**Starting point:** the complete solution with the `sample` data

**Expected result:** Weekly Report - week of 2026-03-09.

**Hints:**

1. The name is set in buildReport_().
2. weeks.current.start is the key.
3. Drop the end date from the name.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
DocumentApp.create("Weekly Report " + weeks.current.start + " to " + weeks.current.end)
```

with:

```javascript
DocumentApp.create("Weekly Report - week of " + weeks.current.start)
```

**Why:** Names that start the same sort by date in Drive.

</details>

## 3. Say how much data was used (build)

**Objective:** Add a sentence to the report.

**Instructions:** Under the date line, add "Based on <n> rows from <t> teams." using this week's rows.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Based on 14 rows from 2 teams.

**Hints:**

1. teams is a Map from team to rows.
2. Add up the lengths of teams.values().
3. teams.size is the number of teams.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  body.appendParagraph("Summary").setHeading(H1);
```

with:

```javascript
  const used = Array.from(teams.values()).reduce((s, rows) => s + rows.length, 0);
  body.appendParagraph("Based on " + used + " rows from " + teams.size + " teams.");
  body.appendParagraph("Summary").setHeading(H1);
```

**Why:** Readers trust a number more when they know what it is based on.

</details>

## 4. Test an unchanged value (test)

**Objective:** Protect the flat verdict with a unit test.

**Instructions:** Add a test: compare(100, 100, true) returns { change: 0, verdict: "flat" }. Verify runs your tests on the real code and on a version without the flat check.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the version without the check fails.

**Hints:**

1. Copy the tickets test.
2. Use the same value twice.
3. Expect change 0 and verdict flat.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("no data last week means there is nothing to compare"
```

with:

```javascript
    test_("no change is flat, not worse", () => {
      assertEqual_(compare(100, 100, true), { change: 0, verdict: "flat" });
    }),
    test_("no data last week means there is nothing to compare"
```

**Why:** Without the check, (0 > 0) === true is false, so an unchanged metric would be reported as getting worse.

</details>

## 5. Weekly trend sheet (extend)

**Objective:** Keep a history of every week.

**Instructions:** Add writeWeeklyTrend(): a Weekly Trend sheet with one row per Monday–Sunday week found in Daily Metrics (Week Start as a date) and each metric's value, rounded to 2 decimals.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Two rows: 2026-03-02 (359, 17836, 95, 4.34) and 2026-03-09 (375, 18632, 96, 4.31).

**Hints:**

1. Find each row's Monday with DAYS_ and addDays_().
2. Group rows in a Map by that Monday's key.
3. Reuse aggregate() for each metric.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** One row per Monday-to-Sunday week in Daily Metrics, with every metric, in a Weekly Trend sheet. */
function writeWeeklyTrend() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const metrics = readMetrics(readTable_(ss, WEEK_CONFIG.metricsSheet));
  const data = readTable_(ss, WEEK_CONFIG.dataSheet);
  const cols = findColumns(data[0], [WEEK_CONFIG.dateColumn].concat(metrics.map(m => m.column)), WEEK_CONFIG.dataSheet);
  const weeks = new Map();
  data.slice(1).forEach(r => {
    const date = r[cols[WEEK_CONFIG.dateColumn]];
    if (!(date instanceof Date) || metrics.some(m => typeof r[cols[m.column]] !== "number")) return;
    const start = dayKey_(addDays_(date, -DAYS_.indexOf(Utilities.formatDate(date, tz, "EEE")), tz), tz);
    if (!weeks.has(start)) weeks.set(start, []);
    weeks.get(start).push(r);
  });
  const rows = Array.from(weeks.keys()).sort().map(start => [parseDay_(start)].concat(metrics.map(m =>
    Math.round(aggregate(weeks.get(start).map(r => r[cols[m.column]]), m.aggregation) * 100) / 100)));
  let sheet = ss.getSheetByName("Weekly Trend");
  if (!sheet) sheet = ss.insertSheet("Weekly Trend");
  sheet.clearContents();
  const out = [["Week Start"].concat(metrics.map(m => m.name))].concat(rows);
  sheet.getRange(1, 1, out.length, out[0].length).setValues(out);
}
```

**Why:** The same configuration and helpers build a history, ready for a chart.

</details>

## Debugging investigations

### Monday's report failed

Someone renamed a metric's column in the Metrics sheet. The Monday trigger failed and no report was created.

**Expected:** A report for March 9–15.

**Actual:** Error: Missing column in Daily Metrics: Ticket

**Symptoms:**

- The run stops before any document is made
- Report Log is unchanged
- Daily Metrics looks fine

**Hints:**

1. Read the error message.
2. Compare Metrics!B4 with the Daily Metrics headers.
3. Column must match a header exactly.

<details><summary>Cause and fix</summary>

The Metrics row points to a column called Ticket, but the Daily Metrics header is Tickets

The configuration must name real columns. Failing before creating anything means a fixed rerun produces exactly one report.

**Prevention:** Use a dropdown on Metrics!B:B with the Daily Metrics headers.

</details>

### The totals are too low

The team's own count of last week's orders is higher than the report's.

**Expected:** Orders 375 this week.

**Actual:** Ran without an error, but the report shows fewer orders this week, from 12 rows instead of 14.

**Symptoms:**

- Every metric this week is a little low
- Last week's numbers are right
- The log says 12 rows this week

**Hints:**

1. Read the log's row counts.
2. Which day is missing?
3. Is the end date included?

<details><summary>Cause and fix</summary>

The end of this week is compared with <, so Sunday's rows are left out

Week boundaries are inclusive at both ends: start <= day <= end.

**Prevention:** Assert the row count per week in a test (the log in t4).

</details>

### More tickets reported as good news

The support lead complains that the report celebrates rising ticket numbers.

**Expected:** Support tickets got worse (+1.1%).

**Actual:** Ran without an error, but Highlights say "Support tickets improved (+1.1%)".

**Symptoms:**

- Every increase is "improved"
- Numbers and arrows are right
- Only lower-is-better metrics are wrong

**Hints:**

1. Look at Metrics!E4.
2. Where is higherIsBetter used?
3. Read compare().

<details><summary>Cause and fix</summary>

The verdict ignores higherIsBetter, so every increase counts as an improvement

A change is good when its direction matches the metric's preferred direction.

**Prevention:** Keep a lower-is-better metric in your test data (Tests.gs).

</details>

## Experiments

1. **More tickets is good?** — Set Metrics!E4 to yes. Predict: Set Higher Is Better to yes for Support tickets. What does its highlight say? Expected: The verdict flips; the numbers do not change.
2. **Add an average metric** — Append Orders per team-day | Orders | average | decimal | yes to Metrics. Predict: Add "Orders per team-day" (Orders, average, decimal). What does it show this week? Expected: A new row in Summary and a new column in By team.
3. **A week already reported** — Append 2026-03-09 | 2026-03-15 | virtual://docs/manual | Created to Report Log. Predict: Someone added the week of 2026-03-09 to Report Log by hand. What does the run do? Expected: No new document; the log says it already exists.
4. **Report in euros** — Set WEEK_CONFIG.currency to €. Predict: Set currency to €. How is revenue shown? Expected: Revenue	€18,632	€17,836.
5. **A value typed as text** — Set Daily Metrics!C16 to twelve. Predict: Type "twelve" in one of this week's Orders cells. What changes? Expected: 13 rows this week; "1 row(s) skipped …".
