# Project 19 — Automated Weekly Report Generator

Turn a sheet of daily metrics into a formatted Google Docs report every Monday: the metrics to report come from a configuration sheet, each one is compared with the previous week (with "higher is better" or "lower is better"), broken down by team and summarized in highlights. A time-driven trigger runs it, and a log makes sure each week is reported once.

## Architecture

- **Metrics configuration** — The report is described in a sheet. (input: Metrics; output: Metric objects)
- **Report weeks** — Monday to Sunday, in the right time zone. (input: Today; output: Last full week and the week before)
- **Split rows** — Inclusive ranges with date keys. (input: Daily Metrics; output: This week, last week, skipped)
- **Compare** — Direction-aware. (input: Two aggregates; output: Change and verdict)
- **Report and log** — Once per week. (input: Summary, teams; output: A Google Doc and a log row)

## Code walkthrough

### 1. The report described in a sheet (Code.gs lines 56–68)

```javascript
function readMetrics(values) {
  const cols = findColumns(values[0], WEEK_CONFIG.metricColumns, WEEK_CONFIG.metricsSheet);
  return values.slice(1).filter(r => String(r[cols.Metric]).trim()).map(r => {
    const aggregation = String(r[cols.Aggregation]).trim().toLowerCase();
    if (aggregation !== "sum" && aggregation !== "average") {
      throw new Error("Aggregation for " + r[cols.Metric] + " must be sum or average.");
    }
    return {
      name: String(r[cols.Metric]).trim(),
      column: String(r[cols.Column]).trim(),
      aggregation,
      format: String(r[cols.Format]).trim().toLowerCase() || "number",
      higherIsBetter: String(r[cols["Higher Is Better"]]).trim().toLowerCase() !== "no"
```

Each Metrics row becomes an object: the display name, the Daily Metrics column to read, sum or average, the format and whether higher is better (anything except "no" means yes). An unknown aggregation stops the run with a clear message instead of producing a wrong number.

- **Why:** Adding, removing or renaming a metric is a sheet edit, not a code change.
- **Input:** ["Support tickets", "Tickets", "sum", "number", "no"]
- **Output:** { name: "Support tickets", column: "Tickets", aggregation: "sum", format: "number", higherIsBetter: false }
- **Watch out:** A Column that does not exist in Daily Metrics stops the run in findColumns() (investigation 1).
- **Modify it:** Add a Target column and show whether each metric met it.

### 2. The last full week (Code.gs lines 74–80)

```javascript
function reportWeeks(today, tz) {
  const weekday = DAYS_.indexOf(Utilities.formatDate(today, tz, "EEE"));
  const monday = addDays_(today, -weekday, tz);
  const key = days => dayKey_(addDays_(monday, days, tz), tz);
  return {
    current: { start: key(-7), end: key(-1) },
    previous: { start: key(-14), end: key(-8) }
```

The weekday of today in the spreadsheet's time zone (Mon = 0 … Sun = 6) gives this week's Monday. The report week runs from 7 days before that Monday to the day before it; the comparison week is the 7 days before that. Each boundary becomes a "yyyy-MM-dd" key.

- **Why:** Whether it runs on Monday at 7 a.m. or is run by hand on Thursday, the report covers the same complete week.
- **Input:** Monday, March 16, 2026 09:00
- **Output:** current 2026-03-09 … 2026-03-15, previous 2026-03-02 … 2026-03-08
- **Watch out:** Using the server's weekday (getDay()) can be a day off near midnight in another time zone.
- **Modify it:** Support weeks that start on Sunday.

### 3. Sort rows into weeks (Code.gs lines 85–98)

```javascript
function splitRows(rows, cols, metrics, weeks, tz) {
  const out = { current: [], previous: [], skipped: 0 };
  rows.forEach(r => {
    if (r.every(v => v === "")) return;
    const date = r[cols[WEEK_CONFIG.dateColumn]];
    if (!(date instanceof Date) || metrics.some(m => typeof r[cols[m.column]] !== "number")) {
      out.skipped++;
      return;
    }
    const day = dayKey_(date, tz);
    if (day >= weeks.current.start && day <= weeks.current.end) out.current.push(r);
    else if (day >= weeks.previous.start && day <= weeks.previous.end) out.previous.push(r);
  });
  return out;
```

Blank rows are ignored. A row with a date that is not a real date, or with any configured metric that is not a number, is counted as skipped. Otherwise the row's date key is compared with the week boundaries as text; because the keys are yyyy-MM-dd, text order is date order. Both ends are inclusive.

- **Why:** Bad rows are counted and reported instead of silently changing the totals.
- **Input:** 28 rows
- **Output:** 14 this week, 14 last week, 0 skipped
- **Watch out:** < instead of <= for the end key drops every Sunday (investigation 2).
- **Modify it:** List the skipped rows' numbers in Data notes.

### 4. Good or bad change (Code.gs lines 109–113)

```javascript
function compare(now, before, higherIsBetter) {
  if (now === null || before === null || before === 0) return { change: null, verdict: "new" };
  const change = (now - before) / before;
  if (Math.abs(change) < 0.0005) return { change: 0, verdict: "flat" };
  return { change, verdict: (change > 0) === higherIsBetter ? "better" : "worse" };
```

With no data or zero last week there is no meaningful percentage, so the verdict is "new". Tiny changes (under 0.05%) are "flat". Otherwise (change > 0) === higherIsBetter is true when the value went up and up is good, or went down and down is good.

- **Why:** Ten more support tickets is not an improvement; the report must say so.
- **Input:** Tickets 96 vs 95, higherIsBetter false
- **Output:** { change: 0.0105…, verdict: "worse" }
- **Watch out:** Ignoring higherIsBetter calls every increase an improvement (investigation 3).
- **Modify it:** Treat changes under 2% as flat.

### 5. Numbers people can read (Code.gs lines 126–130)

```javascript
function formatChange(change) {
  if (change === null) return "new";
  const sign = change > 0 ? "+" : change < 0 ? "-" : "";
  const arrow = change > 0 ? " ▲" : change < 0 ? " ▼" : " ■";
  return sign + Math.abs(change * 100).toFixed(1) + "%" + arrow;
```

The change is shown with a sign, one decimal and an arrow: ▲ for up, ▼ for down, ■ for no change. formatValue() (just above) shows whole numbers with thousands separators, money with the currency sign and decimals with one place.

- **Why:** Readers scan arrows and signs before they read numbers.
- **Input:** 0.0842
- **Output:** "+8.4% ▲"
- **Watch out:** toFixed() on a negative number already includes "-"; using Math.abs() avoids "--3.1%".
- **Modify it:** Colour improved rows green with setBackgroundColor().

### 6. One report per week (Code.gs lines 33–37)

```javascript
  const log = getOrCreateSheet_(ss, WEEK_CONFIG.logSheet, WEEK_CONFIG.logHeaders);
  const done = log.getDataRange().getValues().slice(1).some(r => r[0] instanceof Date && dayKey_(r[0], tz) === weeks.current.start);
  if (done) {
    console.log("Report for the week of " + weeks.current.start + " already exists.");
    return "skipped";
```

Report Log is created with headers if needed. If any row's Week Start is the report week's start, the run stops with "already exists" and returns "skipped". After a successful report, appendRow() records the week, its end and the document link.

- **Why:** Triggers can fire twice, and people press Run by hand; the week is still reported once.
- **Input:** Log with the week of 2026-03-02
- **Output:** Report created and the week of 2026-03-09 logged
- **Watch out:** Checking the log after creating the document would still leave duplicate documents if two runs overlap.
- **Modify it:** Allow a forced rerun when a Rebuild checkbox is ticked.

## Guided build

1. **Load two weeks of metrics** — Open the Data tab and click Load Sample Data. Expected: Daily Metrics, Metrics and Report Log sheets. Checkpoint: Data is loaded
2. **Read the configuration** — Read Metrics and check every configured column exists. Click Check Step. Expected: 4 metrics … · 28 data rows. Checkpoint: Configuration is read
3. **Find the weeks and compare** — Write reportWeeks(), splitRows(), aggregate() and compare(). Click Check Step. Expected: 14 rows in each week; tickets got worse. Checkpoint: Weeks and comparisons are right
4. **Build the report** — Write buildReport_(). Click Check Step. Expected: The report in Weekly Reports with two tables and highlights. Checkpoint: The report is built
5. **Log the week** — Check Report Log first and append the week after the report. Click Check Step (it runs twice). Expected: One report; the second run says it already exists. Checkpoint: Each week is reported once

## Reflection

- Which of your metrics are better when lower?
- Who reads your weekly report, and what do they look at first?
- What should happen if the data for one day is missing?
- Who should own the trigger in your team?
- When should a report be re-created, and how?

