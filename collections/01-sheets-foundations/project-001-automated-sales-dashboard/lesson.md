# Project 01 — Automated Sales Dashboard

Turn a sheet of sales transactions into a Dashboard sheet that totals sales by region, skips invalid rows and reports how many records it processed.

## Architecture

- **Sales sheet** — The script finds the Sales tab in the spreadsheet it is bound to. (input: Rows of Product, Region, Sales; output: Sheet object)
- **Read values** — One call reads the whole table; slice(1) drops the header row. (input: Sheet; output: records: 4 rows × 3 values)
- **Validate** — Rows with a missing product, region or non-numeric amount are skipped with continue. (input: Each record; output: Only complete rows with numeric amounts)
- **Group by region** — Each amount is added to its region's running total and to the grand total. (input: Valid records; output: Map { East → 1350, West → 650 }, grandTotal 2000)
- **Dashboard sheet** — The result is written in one batch call and a summary is logged. (input: Output array 4 × 2; output: Dashboard!A1:B4 and the execution log)

## Code walkthrough

### 1. Connect to Google Sheets (Code.gs lines 8–12)

```javascript
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const salesSheet = ss.getSheetByName("Sales");

  if (!salesSheet) {
    throw new Error("Sales sheet not found.");
```

SpreadsheetApp is the Apps Script service for Google Sheets. getActiveSpreadsheet() returns the spreadsheet this script is bound to, and getSheetByName("Sales") returns the tab called exactly Sales. If no tab has that name it returns null, so the if statement stops the program with a clear message instead of failing later with a confusing "Cannot read properties of null" error.

- **Why:** Every later step needs the Sales sheet. Failing early with a readable message is what a user can act on.
- **Input:** The bound spreadsheet with tabs Sales (and maybe Dashboard).
- **Output:** salesSheet: a Sheet object, or an Error "Sales sheet not found."
- **Watch out:** The name is case-sensitive: a tab called "sales" or "Sales " (trailing space) is not found.
- **Modify it:** Read the sheet name from a constant at the top of the file so it can be changed in one place: const SOURCE_SHEET = "Sales";

### 2. Retrieve spreadsheet data (Code.gs lines 15–16)

```javascript
  const rows = salesSheet.getDataRange().getValues();
  const records = rows.slice(1);
```

getDataRange() selects the rectangle from A1 to the last cell with data, and getValues() returns it as a two-dimensional array: one inner array per row. With the sample data rows is [["Product","Region","Sales"],["Laptop","East",1200],["Monitor","West",450],["Keyboard","East",150],["Headset","West",200]]. slice(1) returns a new array that starts at index 1, which removes the header row.

- **Why:** Reading everything in one call is much faster than reading cell by cell, and arrays are easy to process with JavaScript.
- **Input:** salesSheet (Sales!A1:C5)
- **Output:** records: 4 rows, e.g. ["Laptop","East",1200]
- **Watch out:** If someone types a note far below the table, getDataRange() grows to include the blank rows in between; the validation step skips them.
- **Modify it:** Use rows.slice(2) if your sheet has a title row above the headers.

### 3. Validate and process records (Code.gs lines 22–29)

```javascript
  for (const [product, region, amount] of records) {
    if (
      !product ||
      !region ||
      typeof amount !== "number" ||
      !Number.isFinite(amount)
    ) {
      continue;
```

for...of visits each record, and the destructuring pattern [product, region, amount] names the three columns. The if statement skips a record when the product or region is empty or the amount is not a finite number. typeof amount !== "number" catches text such as "Unknown" and empty cells (""), and Number.isFinite rejects NaN and Infinity. continue jumps to the next record.

- **Why:** One bad row should not ruin every total. Skipping invalid rows keeps the dashboard correct for the valid data.
- **Input:** One record, e.g. ["Monitor","West","Unknown"]
- **Output:** Either the loop continues to aggregation or the record is skipped
- **Watch out:** Silently skipping hides problems. The production variation counts skipped rows so you can report them.
- **Modify it:** Also skip negative amounts by adding || amount < 0 to the condition.

### 4. Aggregate sales (Code.gs lines 32–38)

```javascript
    totals.set(
      region,
      (totals.get(region) || 0) + amount
    );

    grandTotal += amount;
    processed++;
```

totals is a Map from region to running total. totals.get(region) returns the current total, or undefined the first time a region appears, so (totals.get(region) || 0) starts new regions at zero. The new total is stored back with totals.set(). grandTotal and processed track the overall sum and the number of valid rows. After the sample data the Map is East → 1350, West → 650.

- **Why:** Grouping is the heart of most reports: total by region, by product, by month. A Map makes the grouping key explicit.
- **Input:** A valid record such as ["Keyboard","East",150] and the current Map
- **Output:** Map East → 1350, grandTotal 2000, processed 4 (after all records)
- **Watch out:** Keys must match exactly: "East" and "east" become two regions. Normalize text first if your data is inconsistent.
- **Modify it:** Group by product instead: change totals.set(region, ...) to use product, and rename the header to Product.

### 5. Write results (Code.gs lines 41–60)

```javascript
  const output = [
    ["Region", "Total Sales"],
    ...Array.from(totals.entries()),
    ["Grand Total", grandTotal]
  ];

  const dashboard =
    ss.getSheetByName("Dashboard") ||
    ss.insertSheet("Dashboard");

  dashboard.clearContents();

  dashboard
    .getRange(1, 1, output.length, 2)
    .setValues(output);

  console.log({
    processed,
    grandTotal
  });
```

output is a rectangular array: a header row, one [region, total] row per Map entry, and a Grand Total row, all with two columns. The Dashboard sheet is reused if it exists or created with insertSheet(). clearContents() removes the previous run's values, then getRange(1, 1, output.length, 2) selects exactly as many rows and columns as the array has, and setValues() writes everything in one call. console.log writes {processed, grandTotal} to the execution log.

- **Why:** One batch write is fast and keeps the sheet consistent. Logging gives a quick check without opening the sheet.
- **Input:** totals Map and grandTotal
- **Output:** Dashboard!A1:B4 = Region | Total Sales, East 1350, West 650, Grand Total 2000; log {"processed":4,"grandTotal":2000}
- **Watch out:** clearContents() wipes the entire Dashboard sheet, including anything a person typed there. Only use it on a sheet the script owns; see SafeDashboard.gs for a managed range.
- **Modify it:** Add an Average row: ["Average Sale", processed ? grandTotal / processed : 0] before the Grand Total row.

## Guided build

1. **Load the sample data** — Open the Data tab and click Load Sample Data. Expected: The Sales sheet shows 4 records under a header row. Checkpoint: Sales sheet has a header and 4 records
2. **Connect to the Sales sheet** — In the Build tab editor, replace the Step 2 TODO with the connection code, then click Check Step. Expected: The function runs without an error. With the Sales sheet missing it stops with "Sales sheet not found." Checkpoint: Finds Sales and rejects a missing sheet
3. **Read the rows** — Add the getDataRange().getValues() and slice(1) lines and log the record count. Click Check Step. Expected: The execution log shows 4 records. Checkpoint: Logs 4 records
4. **Validate and total by region** — Add the Map, the for...of loop with the validation condition and the totals.set line. Log the Map. Click Check Step. Expected: The log shows Map(2) [["East",1350],["West",650]]. Checkpoint: Map holds East 1350 and West 650
5. **Write the Dashboard sheet** — Build the output array, get or create the Dashboard sheet, clear it and write with setValues(). Click Check Step. Expected: A Dashboard sheet appears with East 1350, West 650 and Grand Total 2000. Checkpoint: Dashboard matches the expected table
6. **Log the summary and run twice** — Add the console.log({ processed, grandTotal }) call. Click Check Step, which runs the function twice. Expected: The log shows {"processed":4,"grandTotal":2000} and the second run leaves the same 4-row Dashboard. Checkpoint: Logs the summary and is safe to run twice

## Reflection

- Which line would break first if your real spreadsheet had a title row above the headers, and how would you change it?
- Why is skipping invalid rows sometimes dangerous, and what would you add so skipped rows are not forgotten?
- What did the Map make easier compared with separate variables like eastTotal and westTotal?
- Where in your own work do you total a list by category every week?
- What would you check before running this on a spreadsheet shared with your team?

