# Project 09 — Guided exercises

## 1. Read the generator (understand)

**Objective:** Follow the filter for the sample data.

**Instructions:** Use the trace and the Code tab, then answer and click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Count the ✓ rows in the trace.
2. Region was typed in lower case.
3. Which function reads the Setting | Value rows?

<details><summary>Solution</summary>

7; regions are compared in lower case; readSettings().

**Why:** The trace shows which criterion rejected each row.

</details>

## 2. Largest sales first (modify)

**Objective:** Change the sort order.

**Instructions:** Sort the Filtered Report by Amount, largest first, instead of by date.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 1200, 640, 500, 410, 300, 220, 150.

**Hints:**

1. Find keep.sort(...).
2. Compare cols.Amount instead of cols.Date.
3. b - a sorts descending.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  keep.sort((a, b) => a[cols.Date] - b[cols.Date]);
```

with:

```javascript
  keep.sort((a, b) => b[cols.Amount] - a[cols.Amount]);
```

**Why:** The compare function decides the order; swapping a and b reverses it.

</details>

## 3. Add a Rep filter (build)

**Objective:** Add a new user setting.

**Instructions:** Support an optional Rep setting (comma-separated, blank = all). Verify adds a Rep | Ana row to Report Settings and also runs without it.

**Starting point:** the complete solution with the `sample` data

**Expected result:** With Rep Ana: 3 rows. Without the setting: 7 rows.

**Hints:**

1. In parseCriteria: reps: list_(settings.Rep).
2. In matches, copy the Region line and use cols.Rep and c.reps.
3. Guard with c.reps && c.reps.length so old criteria objects still work.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
    categories: list_(settings.Category),
```

with:

```javascript
    categories: list_(settings.Category),
    reps: list_(settings.Rep),
```

In `Code.gs` replace:

```javascript
  if (c.minAmount !== null && !(row[cols.Amount] >= c.minAmount)) return false;
```

with:

```javascript
  if (c.reps && c.reps.length && !c.reps.includes(String(row[cols.Rep]).trim().toLowerCase())) return false;
  if (c.minAmount !== null && !(row[cols.Amount] >= c.minAmount)) return false;
```

**Why:** A new criterion is one setting, one parsed field and one line in matches().

</details>

## 4. Test the inclusive end date (test)

**Objective:** Protect the date range rule.

**Instructions:** Add a test: a sale dated exactly on the End Date matches. Verify runs your tests on the real code and on a version with an exclusive end date.

**Starting point:** the complete solution with the `sample` data

**Expected result:** 7 passed, 0 failed; the broken version fails.

**Hints:**

1. Copy the blank criteria test.
2. matches([d(15), "X", "Y", "Z", 1], COLS, Object.assign({}, ALL, { end: d(15) }))
3. Expect true.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("an invalid Group By is rejected"
```

with:

```javascript
    test_("the end date is inclusive", () => {
      assertEqual_(matches([d(15), "X", "Y", "Z", 1], COLS, Object.assign({}, ALL, { end: d(15) })), true);
    }),
    test_("an invalid Group By is rejected"
```

**Why:** Off-by-one date errors are invisible in most reports. A test makes the rule explicit.

</details>

## 5. List the available options (extend)

**Objective:** Help users fill in the settings.

**Instructions:** Add listReportOptions(): write the distinct regions, categories and reps (case-insensitive, sorted) as three columns to a Report Options sheet.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Region East, North, West; Category Hardware, Services, Software; Rep Ana, Ben, Cara, Dev.

**Hints:**

1. Use findColumns for Region, Category and Rep.
2. A Map keyed by the lower-case value keeps the first spelling.
3. Pad shorter lists with "" so every row has three cells.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
function describeCriteria(c, tz) {
```

with:

```javascript
/** Writes the distinct regions, categories and reps, to help fill in Report Settings. */
function listReportOptions() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const data = readTable_(ss, REPORT_CONFIG.dataSheet);
  const names = ["Region", "Category", "Rep"];
  const cols = findColumns(data[0], names);
  const lists = names.map(name => {
    const seen = new Map();
    data.slice(1).forEach(row => {
      const value = String(row[cols[name]]).trim();
      if (value && !seen.has(value.toLowerCase())) seen.set(value.toLowerCase(), value);
    });
    return Array.from(seen.values()).sort();
  });
  const height = Math.max(...lists.map(list => list.length));
  const rows = [];
  for (let i = 0; i < height; i++) rows.push(lists.map(list => list[i] || ""));
  writeTable_(ss, "Report Options", [names].concat(rows));
}

function describeCriteria(c, tz) {
```

**Why:** Showing valid values prevents typos in the settings, the most common cause of empty reports.

</details>

## Debugging investigations

### The report stopped after a settings edit

A colleague typed a new start date and now the report fails with a message about Start Date.

**Expected:** The report runs with 7 rows.

**Actual:** Exception: Report Settings: Start Date must be a date.

**Symptoms:**

- Report Settings!B2 says 1st March.
- The cell is left-aligned (text).
- The other settings are unchanged.

**Hints:**

1. Which function produces this message?
2. dateSetting_ checks value instanceof Date.
3. Sheets only converts recognizable formats such as 2026-03-01 into dates.

<details><summary>Cause and fix</summary>

"1st March" is stored as text, not a Date, so the validation stops the run

Validation did its job: the message named the setting and the problem.

**Prevention:** Add data validation (is a valid date) to the Start Date and End Date cells.

</details>

### The last day is missing

Ben says his 410 sale on 15 March is not in the report, although the End Date is 15 March.

**Expected:** 7 rows including 15 March.

**Actual:** Ran without an error, but the report has 6 rows and Ben's total is 940.

**Symptoms:**

- All sales on 15 March are missing.
- Sales on the Start Date are included.
- Changing End Date to 16 March brings 15 March back.

**Hints:**

1. Look at the end-date line in matches().
2. A sale on 15 March has date equal to c.end.
3. Should equal be kept or rejected?

<details><summary>Cause and fix</summary>

The end check uses >=, so a sale on the End Date is rejected

Users read "1 to 15 March" as including the 15th. The code must agree.

**Prevention:** Test both boundaries of every range (exercise 4).

</details>

### Averages that do not add up

Ana's average sale is shown as 264.29, but she made three sales totalling 1,850.

**Expected:** Ana 616.67, Ben 450, Cara 220.

**Actual:** Ran without an error, but the averages are Ana 264.29, Ben 192.86, Cara 31.43.

**Symptoms:**

- Counts and totals are correct.
- Every average is the total ÷ 7.
- The Total row's average (488.57) is correct.

**Hints:**

1. 1850 ÷ 7 = 264.29.
2. How many sales does Ana have?
3. Which count should each group use?

<details><summary>Cause and fix</summary>

Each group's total is divided by all matching rows instead of the group's own count

Each aggregate must use the same set of rows for its sum and its count.

**Prevention:** Check one group by hand, and keep the grouping unit test in Tests.gs.

</details>

## Experiments

1. **Group by category** — Set Report Settings!B7 to Category. Predict: Change Group By to Category. Which category has the largest total? Expected: Software 2,340 (3 sales), Services 630, Hardware 450.
2. **All regions** — Clear Report Settings!B4. Predict: Clear the Region setting. How many rows are in the report? Expected: 8 rows: the North sale (950) is added.
3. **Only big deals** — Set Report Settings!B6 to 500. Predict: Raise Min Amount to 500. How many rows remain? Expected: 3 rows: 1200, 640 and 500 (500 counts: the minimum is inclusive).
4. **Extend the date range** — Set Report Settings!B3 to 2026-03-16. Predict: Set End Date to 2026-03-16. What is Cara's total? Expected: 8 rows; Cara 2 sales, 920.
5. **Two categories** — Set Report Settings!B5 to software, services. Predict: Set Category to "software, services". How many rows? Expected: 5 rows; the two hardware sales are left out.
