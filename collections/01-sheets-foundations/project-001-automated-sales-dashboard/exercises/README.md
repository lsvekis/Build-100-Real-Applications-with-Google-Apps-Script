# Project 01 — Guided exercises

## 1. Read the code (understand)

**Objective:** Identify the important variables and methods and what they hold for the sample data.

**Instructions:** Use the Code tab and the Step Through Example inspector to answer each question, then click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** All three answers correct.

**Hints:**

1. Run Step Through Example and look at the first step.
2. rows includes the header row; records does not.
3. Look at which variable is passed to setValues().

<details><summary>Solution</summary>

rows has 5 rows (1 header + 4 records). totals holds the Map. setValues() writes the dashboard.

**Why:** Knowing what each variable holds at each stage is the first step to changing the code safely.

</details>

## 2. Rename the output sheet (modify)

**Objective:** Change a requirement: write the results to a sheet called Regional Summary instead of Dashboard.

**Instructions:** Edit Code.gs so both getSheetByName and insertSheet use "Regional Summary". Run the application, then click Verify.

**Starting point:** the complete solution with the `sample` data

**Expected result:** A Regional Summary sheet with the same 4 rows; no Dashboard sheet is created.

**Hints:**

1. The name appears twice in the same statement.
2. Search the Code tab for "Dashboard".
3. ss.getSheetByName("Regional Summary") || ss.insertSheet("Regional Summary")

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
ss.getSheetByName("Dashboard") ||
    ss.insertSheet("Dashboard");
```

with:

```javascript
ss.getSheetByName("Regional Summary") ||
    ss.insertSheet("Regional Summary");
```

**Why:** Sheet names are plain strings. Putting them in a constant would make this change a one-line edit.

</details>

## 3. Add a transaction count column (build)

**Objective:** Implement a new component: show how many valid sales each region had.

**Instructions:** Keep a second Map called counts. Write three columns: Region | Total Sales | Transactions, with the Grand Total row showing processed. Update the getRange width to 3.

**Starting point:** the complete solution with the `sample` data

**Expected result:** Region | Total Sales | Transactions; East 1350 2; West 650 2; Grand Total 2000 4.

**Hints:**

1. Create const counts = new Map(); next to totals.
2. Inside the loop: counts.set(region, (counts.get(region) || 0) + 1);
3. Build rows with Array.from(totals.keys()).map(r => [r, totals.get(r), counts.get(r)]) and use 3 columns in getRange.

<details><summary>Solution</summary>

In `Code.gs` replace:

```javascript
  const totals = new Map();
```

with:

```javascript
  const totals = new Map();
  const counts = new Map();
```

In `Code.gs` replace:

```javascript
    grandTotal += amount;
```

with:

```javascript
    counts.set(region, (counts.get(region) || 0) + 1);
    grandTotal += amount;
```

In `Code.gs` replace:

```javascript
    ["Region", "Total Sales"],
    ...Array.from(totals.entries()),
    ["Grand Total", grandTotal]
```

with:

```javascript
    ["Region", "Total Sales", "Transactions"],
    ...Array.from(totals.keys()).map(r => [r, totals.get(r), counts.get(r)]),
    ["Grand Total", grandTotal, processed]
```

In `Code.gs` replace:

```javascript
.getRange(1, 1, output.length, 2)
```

with:

```javascript
.getRange(1, 1, output.length, 3)
```

**Why:** Every output row must have the same number of columns as the range. Adding a column means changing the header, the data rows, the total row and the getRange width together.

</details>

## 4. Write a test that catches a bug (test)

**Objective:** Create a meaningful test case in Tests.gs.

**Instructions:** Add a fifth test to runAllTests that checks text numbers are skipped: summarizeSales([["A", "East", 10], ["B", "East", "10"]]) must give grandTotal 10 and skipped 1 (the text "10" is not a number). Click Verify: your tests must pass on the real code AND fail on a broken version that accepts text numbers.

**Starting point:** the complete solution with the `sample` data

**Expected result:** runAllTests logs 5 passed, 0 failed; against the broken version at least one test fails.

**Hints:**

1. Copy an existing test_(...) block and change its name and data.
2. assertEqual_(s.grandTotal, 10); assertEqual_(s.skipped, 1);
3. Put a comma after the previous test_() call in the results array.

<details><summary>Solution</summary>

In `Tests.gs` replace:

```javascript
    test_("dashboard rows are rectangular
```

with:

```javascript
    test_("text numbers are skipped, not converted", () => {
      const s = summarizeSales([["A", "East", 10], ["B", "East", "10"]]);
      assertEqual_(s.grandTotal, 10);
      assertEqual_(s.skipped, 1);
    }),
    test_("dashboard rows are rectangular
```

**Why:** A good test fails when the behavior it protects is broken. Running your test against a deliberately broken version proves it is meaningful.

</details>

## 5. Totals by product (extend)

**Objective:** Apply the pattern to a new scenario: a product summary.

**Instructions:** Add a new function buildProductSummary() to Code.gs that writes Product | Total Sales rows (in first-seen order) and a Grand Total row to a sheet named Product Summary. Reuse the same validation.

**Starting point:** the complete solution with the `larger` data

**Expected result:** With the larger dataset, Laptop totals 2350, Monitor 930 and the Grand Total is 6160.

**Hints:**

1. Copy buildSalesDashboard and rename it.
2. Use product as the Map key instead of region.
3. Change the sheet name and the header row.

<details><summary>Solution</summary>

Add to `Code.gs`:

```javascript
function buildProductSummary() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const salesSheet = ss.getSheetByName("Sales");
  if (!salesSheet) {
    throw new Error("Sales sheet not found.");
  }
  const records = salesSheet.getDataRange().getValues().slice(1);
  const totals = new Map();
  let grandTotal = 0;
  for (const [product, region, amount] of records) {
    if (!product || !region || typeof amount !== "number" || !Number.isFinite(amount)) continue;
    totals.set(product, (totals.get(product) || 0) + amount);
    grandTotal += amount;
  }
  const output = [["Product", "Total Sales"], ...Array.from(totals.entries()), ["Grand Total", grandTotal]];
  const sheet = ss.getSheetByName("Product Summary") || ss.insertSheet("Product Summary");
  sheet.clearContents();
  sheet.getRange(1, 1, output.length, 2).setValues(output);
}
```

**Why:** The read → validate → group → write pattern is reusable: only the grouping key, header and destination change.

</details>

## Debugging investigations

### The dashboard that cannot find its data

A colleague renamed the input tab to "sales" while tidying the spreadsheet. Now the dashboard will not build.

**Expected:** Dashboard with East 1350, West 650, Grand Total 2000.

**Actual:** Exception: Sales sheet not found.

**Symptoms:**

- The run stops on the first lines.
- No Dashboard sheet is created.
- The sheet tab clearly contains the sales data.

**Hints:**

1. Compare the tab name with the string in getSheetByName character by character.
2. getSheetByName is case-sensitive.
3. Either rename the tab back to Sales or change the string in the code to match.

<details><summary>Cause and fix</summary>

getSheetByName is case-sensitive, and the tab is now named sales

getSheetByName("Sales") compares names exactly. The tab "sales" does not match, so it returned null and the guard threw the error. The guard did its job: it reported the real problem immediately.

**Prevention:** Keep sheet names in one constant, document them in the README, and consider protecting the input tab name. The production variation reads the name from SALES_CONFIG.

</details>

### The grand total that ignores half the data

After an edit, the dashboard runs without errors but every total is lower than expected.

**Expected:** processed 4, Grand Total 2000.

**Actual:** processed 2, Grand Total 350 (East 150, West 200).

**Symptoms:**

- No error is shown.
- The log says processed 2 instead of 4.
- Laptop and Monitor are missing from the totals.

**Hints:**

1. Compare processed with the number of data rows.
2. Which two records are missing? They are the first two after the header.
3. Check the argument to slice().

<details><summary>Cause and fix</summary>

slice(3) removes the header and the first two records

slice(n) starts at index n. Index 0 is the header, so slice(1) is correct; slice(3) also skipped Laptop (index 1) and Monitor (index 2).

**Prevention:** Check processed against the expected number of rows in a test, and log it on every run, as this application does.

</details>

### The dashboard that refuses to write

Someone tried to add a blank spacer row between the regions and the grand total, and now the run fails at the very end.

**Expected:** A 4-row Dashboard (or 5 rows with a blank spacer).

**Actual:** Exception: The number of columns in the data does not match the number of columns in the range. The data has 1 but the range has 2.

**Symptoms:**

- The error appears at setValues().
- The totals were calculated correctly (the Map is fine).
- The Dashboard sheet was cleared but is still empty.

**Hints:**

1. Look at the length of each row in output.
2. Every row of a setValues() array must have the same number of values as the range has columns.
3. The spacer must be ["", ""], not [""].

<details><summary>Cause and fix</summary>

One row has 1 value while the range has 2 columns, so the array is not rectangular

setValues() needs a rectangular array whose size matches the range exactly. [""] has one value, the range has two columns, so the whole write fails. Note the side effect: clearContents() already ran, so the sheet is empty.

**Prevention:** Build output rows with the same helper or check output.every(r => r.length === 2) before writing. Writing before clearing (or clearing only the managed range, as SafeDashboard.gs does) avoids leaving an empty sheet.

</details>

## Experiments

1. **Change a sales value** — Set Sales!C2 (Laptop) to 1500. Predict: Laptop changes from 1200 to 1500. What is the new grand total? Expected: East 1650, West 650, Grand Total 2300.
2. **Add a new record** — Append the row Mouse,East,100 to the Sales sheet. Predict: Add Mouse, East, 100. What are the new East total and grand total? Expected: East 1450, Grand Total 2100.
3. **Introduce an invalid value** — Set Sales!C3 (Monitor) to Unknown. Predict: Monitor's sales become the text Unknown. How many records are processed and what is the grand total? Expected: processed 3, Grand Total 1550, West 200.
4. **Add a new region** — Append the row Printer,North,300. Predict: Add Printer, North, 300. What appears on the Dashboard? Expected: A third region row North 300; Grand Total 2300; the Dashboard now has 5 rows.
5. **Change the application logic: average sale** — Edit Code.gs: log average: grandTotal / processed alongside processed and grandTotal. Predict: If the application also logs the average of valid sales, what is it for the sample data? Expected: The log shows "average":500.
