# Project 37 — Guided exercises

## 1. Read the report (understand)

**Objective:** Follow the sample data into the draft.

**Instructions:** Use the trace, the preview and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Preview last week's report.
2. Which week does 16 March belong to?
3. Look at the createDraft call.

<details><summary>Solution</summary>

$4,450.50; it belongs to this week, which is not finished (the range ends at Monday 00:00, exclusive); htmlBody.

**Why:** Week ranges and two bodies are the core of the report.

</details>

## 2. Euros (modify)

**Objective:** Change the currency in one place.

**Instructions:** Show amounts in euros (€) by changing REPORT_CONFIG only.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Total sales: €4,450.50 …

**Hints:**

1. Look at the top of Code.gs.
2. money() uses REPORT_CONFIG.currency.
3. Keep the decimal point and commas.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  currency: "$"
```

with:

```javascript
  currency: "€"
```

**Why:** One configuration value changes every amount in both bodies.

</details>

## 3. Average order value (build)

**Objective:** Reuse the report builder for a new output.

**Instructions:** Add weeklyNumbers(). It builds the report with buildReport_() and logs: Week of 2026-03-09: 6 orders, $4,450.50, average $741.75. An empty week has an average of $0.00.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Week of 2026-03-09: 6 orders, $4,450.50, average $741.75

**Hints:**

1. buildReport_(SpreadsheetApp.getActiveSpreadsheet()).
2. average = total / orders, but only when orders > 0.
3. Format with money().

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
/** Logs the week's orders, total and average order value. */
function weeklyNumbers() {
  const report = buildReport_(SpreadsheetApp.getActiveSpreadsheet());
  const s = report.summary;
  const average = s.orders ? s.total / s.orders : 0;
  console.log("Week of " + report.week + ": " + s.orders + " orders, " + money(s.total) + ", average " + money(average));
  return average;
}
```

**Why:** A function that builds data separately from the one that sends it out is easy to reuse.

</details>

## 4. Test a Sunday (test)

**Objective:** Protect weekRange() with a test.

**Instructions:** Add a test: on Sunday 15 March 2026 the last complete week is 2 to 9 March. Verify runs your tests on the real code and on a version that treats Sunday as day 0.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 8 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the first test.
2. new Date(2026, 2, 15, 18, 0).
3. Expect ["2026-03-02", "2026-03-09"].

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("cancelled rows and other weeks are not counted"
```

with:

```javascript
    test_("on a Sunday last week is still the week before", () => {
      const w = weekRange(new Date(2026, 2, 15, 18, 0), tz);
      assertEqual_([ymd(w.start), ymd(w.end)], ["2026-03-02", "2026-03-09"]);
    }),
    test_("cancelled rows and other weeks are not counted"
```

**Why:** JavaScript's getDay() says Sunday is 0; Utilities' u says 7. Mixing them is a classic bug.

</details>

## 5. Copy the finance team (extend)

**Objective:** Add an option to the draft.

**Instructions:** Add an optional CC setting. When Report Settings has a CC row with an address, the draft is created with that cc; without it, nothing changes.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With CC = finance@northwind.example the draft has that cc.

**Hints:**

1. Read map["CC"] in readSettings().
2. Build the options object with htmlBody and, when set, cc.
3. Object.assign({ htmlBody: … }, cc ? { cc } : {}).

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    skipEmpty: String(map["Skip Empty Weeks"] || "Yes").trim().toLowerCase() === "yes",
```

with:

```javascript
    skipEmpty: String(map["Skip Empty Weeks"] || "Yes").trim().toLowerCase() === "yes",
    cc: String(map["CC"] || "").trim(),
```

In `Code.gs` replace:

```javascript
report.text, { htmlBody: report.html });
```

with:

```javascript
report.text, Object.assign({ htmlBody: report.html }, report.settings.cc ? { cc: report.settings.cc } : {}));
```

**Why:** createDraft options take cc, bcc, replyTo and more.

</details>

## Debugging investigations

### The report will not build

Someone wanted last Wednesday's numbers and typed 2026-03-11 into Week Of. Now nothing works.

**Expected:** Created draft r-0101 to team@northwind.example, manager@northwind.example for the week of 2026-03-09. Nothing was sent.

**Actual:** Error: Report Settings: Week Of must be a Monday (2026-03-11 is a Wednesday). Leave it empty for last week.

**Symptoms:**

- No draft
- The error names Week Of
- The data is fine

**Hints:**

1. Read the error.
2. Look at Report Settings!B6.
3. What does an empty Week Of mean?

<details><summary>Cause and fix</summary>

Week Of is a Wednesday; it must be a Monday or empty

A report for half a week would be misleading; the script refuses it.

**Prevention:** Use data validation: a date that is a Monday, or empty.

</details>

### Monday sneaks in

After a change to summarize(), last week's total includes this Monday's $999 sale.

**Expected:** Total sales: $4,450.50 from 6 orders (+48.4% vs the previous week).

**Actual:** Ran without an error, but the draft says Total sales: $5,449.50 from 7 orders (+21.1% vs the previous week).

**Symptoms:**

- One order too many
- Totals change during Monday
- The previous week is wrong too

**Hints:**

1. When does last week end?
2. Is Monday 00:00 in last week or this week?
3. Compare < and <=.

<details><summary>Cause and fix</summary>

The range uses <= end, so rows at Monday 00:00 count in the week that has just ended

Half-open ranges (start <= x < end) put every moment in exactly one week.

**Prevention:** Keep a row exactly on a Monday in the test data, as the sample does.

</details>

### Cancelled orders count

After a refactor, the total is $300 too high and the cancelled line has disappeared.

**Expected:** Total sales: $4,450.50 from 6 orders (+48.4% vs the previous week).

**Actual:** Ran without an error, but the draft says Total sales: $4,750.50 from 7 orders (+58.4% vs the previous week) and has no cancelled line.

**Symptoms:**

- Total too high
- No cancelled line
- Order count one too high

**Hints:**

1. Which row is cancelled?
2. Where is Status read?
3. Look for cancelled in summarize().

<details><summary>Cause and fix</summary>

summarize() no longer checks the Status column, so cancelled orders are added

Business rules such as "cancelled does not count" deserve their own line and their own test.

**Prevention:** Test summarize() with a cancelled row, as Tests.gs does.

</details>

## Experiments

1. **A late big order** — Append a row to Sales. Predict: A $1,000 sale is added for Saturday 14 March in a new region, South. What is the total? Expected: $5,450.50 from 7 orders; South appears in the table.
2. **A cancellation** — Set Sales!F11 to Cancelled. Predict: Ben's $650 service order on 13 March is cancelled. Who is the top rep now? Expected: Ana ($1,500.00) leads Ben ($900.00); total $3,800.50, +26.7%.
3. **Already drafted** — Append 2026-03-09 to Report Log. Predict: Report Log already has the week 2026-03-09. How many drafts does a run create? Expected: No draft; the message names r-0099.
4. **An older, empty week** — Set Report Settings!B6 to 2026-02-23. Predict: Set Week Of to Monday 23 February, a week with no sales. What happens? Expected: No sales in the week of 2026-02-23: no draft was created.
5. **One reader** — Set Report Settings!B2. Predict: Recipients becomes only sales-lead@northwind.example. Who is the draft to? Expected: The draft goes to one address.
