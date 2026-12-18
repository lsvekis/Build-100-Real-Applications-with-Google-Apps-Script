# Project 03 — Custom Spreadsheet Function Toolkit

Build five custom spreadsheet functions you can type into any cell (LINE_TOTAL, PROPER_NAME, INITIALS, COUNT_ABOVE and WEIGHTED_AVERAGE) with input validation, range support and JSDoc so they show up in autocomplete.

## Architecture

- **Formula in a cell** — Sheets evaluates the arguments and calls your function with their values. (input: =LINE_TOTAL(B2, C2, D2); output: Arguments 2, 1200, 10)
- **Validate** — Wrong types or a discount outside 0–100 stop with a message. (input: qty, price, discount; output: Numbers in range, or an Error)
- **Calculate** — The total is rounded to cents. (input: Valid numbers; output: 2160)
- **Range support** — Ranges are processed row by row and a 2D array is returned. (input: 2D arrays from B2:B5, C2:C5, D2:D5; output: [[2160],[1350],[120],[189.99]])
- **Cell result** — The value appears in the cell; the spreadsheet is never modified by the function. (input: Return value; output: Value in the cell, or spilled values)

## Code walkthrough

### 1. Document a custom function (Code.gs lines 11–18)

```javascript
 * Calculates quantity × unit price minus a percentage discount, rounded to cents.
 * Accepts single cells or matching single-column ranges.
 *
 * @param {number|number[][]} qty Quantity or a range of quantities.
 * @param {number|number[][]} price Unit price or a range of prices.
 * @param {number|number[][]} discount Discount percentage 0–100 (optional).
 * @return {number|number[][]} The line total, or one total per row.
 * @customfunction
```

The JSDoc comment above a function becomes its help text in Sheets. The first line is the description, each @param names an argument and its type, @return describes the result, and @customfunction tells Sheets to list LINE_TOTAL in formula autocomplete. Without the tag the function still works when typed exactly, but users cannot discover it.

- **Why:** A function people cannot find or understand will not be reused.
- **Input:** Nothing at run time: Sheets reads this when you type =LIN…
- **Output:** Autocomplete entry LINE_TOTAL(qty, price, discount) with help text
- **Watch out:** The help text is only as accurate as you keep it. Update @param lines when arguments change.
- **Modify it:** Add an example to the description: "Example: =LINE_TOTAL(2, 1200, 10) returns 2160".

### 2. Validate, calculate and round (Code.gs lines 27–35)

```javascript
function lineTotal_(qty, price, discount) {
  const pct = discount === "" || discount === undefined ? 0 : discount;
  if (typeof qty !== "number" || typeof price !== "number" || typeof pct !== "number") {
    throw new Error("LINE_TOTAL needs numbers for quantity, price and discount.");
  }
  if (pct < 0 || pct > 100) {
    throw new Error("Discount must be between 0 and 100.");
  }
  return Math.round(qty * price * (1 - pct / 100) * 100) / 100;
```

lineTotal_ handles one row. A blank discount cell arrives as "", so it becomes 0. typeof checks that all three are numbers; text such as "two" throws an Error whose message the cell shows behind #ERROR!. A discount outside 0–100 is rejected too. Finally qty × price × (1 − pct/100) is rounded to cents: 2 × 1200 × 0.9 = 2160.

- **Why:** Clear errors at the cell tell the user exactly which input to fix, instead of silently showing a wrong number.
- **Input:** qty 2, price 1200, discount 10
- **Output:** 2160 (or an Error for invalid input)
- **Watch out:** The trailing underscore makes lineTotal_ private: =lineTotal_(…) in a cell fails with #NAME?.
- **Modify it:** Allow discounts written as fractions (0.1) by converting values below 1: if (pct > 0 && pct < 1) pct = pct * 100;

### 3. Accept ranges and spill results (Code.gs lines 21–24)

```javascript
  if (Array.isArray(qty)) {
    return qty.map((row, i) => [lineTotal_(row[0], price[i][0], Array.isArray(discount) ? discount[i][0] : discount)]);
  }
  return lineTotal_(qty, price, discount);
```

When the formula passes ranges, qty arrives as [[2],[3],[5],[1]] instead of 2. Array.isArray(qty) detects that, and map() calls lineTotal_ for each row: row[0] is that row's quantity and price[i][0] the matching price. Each result is wrapped in [ ] so the return value is a column: [[2160],[1350],[120],[189.99]], which fills the formula cell and the three cells below it.

- **Why:** One formula for a whole column is easier to maintain than a formula copied into every row.
- **Input:** B2:B5, C2:C5, D2:D5 as 2D arrays
- **Output:** [[2160],[1350],[120],[189.99]] spilling into 4 rows
- **Watch out:** If a cell in the spill area already has a value, Sheets shows #REF! rather than overwriting it.
- **Modify it:** Support a single discount for every row: Array.isArray(discount) ? discount[i][0] : discount already does this; try =LINE_TOTAL(B2:B5, C2:C5, 10).

### 4. Text helpers: PROPER_NAME and INITIALS (Code.gs lines 52–64)

```javascript
function properName_(value) {
  return String(value).trim().replace(/\s+/g, " ").toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
}

/**
 * Returns the initials of a name: "Grace Hopper" → "GH".
 *
 * @param {string} name A full name.
 * @return {string} The capitalized initials.
 * @customfunction
 */
function INITIALS(name) {
  return String(name).trim().split(/\s+/).filter(Boolean).map(word => word[0].toUpperCase()).join("");
```

properName_ converts the value to a string, trims it, collapses repeated spaces, lower-cases it and capitalizes the first letter of each word: "  ada   lovelace " → "Ada Lovelace". INITIALS splits on runs of whitespace, drops empty pieces with filter(Boolean), takes the first character of each word in upper case and joins them: "GRACE HOPPER" → "GH".

- **Why:** Readable names like =PROPER_NAME(E2) replace nested built-in formulas like =PROPER(TRIM(E2)).
- **Input:** "  ada   lovelace " / "GRACE HOPPER"
- **Output:** "Ada Lovelace" / "GH"
- **Watch out:** Title case changes names such as "McDonald" to "Mcdonald".
- **Modify it:** Make INITIALS add dots: join(".") + "." gives "G.H.".

### 5. Range processing: COUNT_ABOVE and WEIGHTED_AVERAGE (Code.gs lines 76–107)

```javascript
function COUNT_ABOVE(range, threshold) {
  const values = Array.isArray(range) ? range.flat() : [range];
  return values.filter(v => typeof v === "number" && v > threshold).length;
}

/**
 * Weighted average: sum(value × weight) / sum(weight).
 * Rows where either cell is not a number are skipped.
 *
 * @param {number[][]} values The values.
 * @param {number[][]} weights The weights, same size as values.
 * @return {number} The weighted average.
 * @customfunction
 */
function WEIGHTED_AVERAGE(values, weights) {
  const v = values.flat();
  const w = weights.flat();
  if (v.length !== w.length) {
    throw new Error("Values and weights must be the same size.");
  }
  let total = 0;
  let weightSum = 0;
  v.forEach((value, i) => {
    if (typeof value === "number" && typeof w[i] === "number") {
      total += value * w[i];
      weightSum += w[i];
    }
  });
  if (weightSum === 0) {
    throw new Error("Weights must not all be zero.");
  }
  return total / weightSum;
```

COUNT_ABOVE flattens the range into one list and counts the numbers above the threshold, so text and blank cells are ignored: quantities 2, 3, 5, 1 above 2 → 2. WEIGHTED_AVERAGE flattens both ranges, checks they are the same size, adds value × weight and the weights for numeric pairs, and divides: (1200×2 + 450×3 + 30×5 + 199.99×1) / 11 = 372.7263…, shown as 372.73 with ROUND.

- **Why:** These replace hard-to-read SUMPRODUCT and COUNTIF combinations with named, validated functions.
- **Input:** B2:B5 and 2 / C2:C5 and B2:B5
- **Output:** 2 / 372.7263…
- **Watch out:** Dividing by zero weights would give NaN or Infinity; the function throws a clear error instead.
- **Modify it:** Add an optional third argument to COUNT_ABOVE to count values below instead.

### 6. Write example formulas (a normal function) (Code.gs lines 114–130)

```javascript
function insertToolkitExamples() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName("Orders")) {
    throw new Error("Orders sheet not found.");
  }
  const sheet = ss.getSheetByName("Toolkit") || ss.insertSheet("Toolkit");
  sheet.clearContents();
  const examples = [
    ["Example", "Result", "", "Line totals (spill)"],
    ["Line total for Laptop", "=LINE_TOTAL(Orders!B2, Orders!C2, Orders!D2)", "", "=LINE_TOTAL(Orders!B2:B5, Orders!C2:C5, Orders!D2:D5)"],
    ["Customer name cleaned", "=PROPER_NAME(Orders!E2)", "", ""],
    ["Customer initials", "=INITIALS(Orders!E3)", "", ""],
    ["Orders with Qty above 2", "=COUNT_ABOVE(Orders!B2:B5, 2)", "", ""],
    ["Average price weighted by Qty", "=ROUND(WEIGHTED_AVERAGE(Orders!C2:C5, Orders!B2:B5), 2)", "", ""]
  ];
  sheet.getRange(1, 1, examples.length, 4).setValues(examples);
  console.log("Wrote " + (examples.length - 1) + " example formulas to Toolkit.");
```

insertToolkitExamples is not a custom function: you run it from the editor, so it may change the spreadsheet. It checks that Orders exists, gets or creates the Toolkit sheet, clears it and writes a 6 × 4 array in one setValues() call. Strings that start with = are stored as formulas, and Sheets then calls the custom functions to fill in the results.

- **Why:** It shows every function working and gives users ready-made examples to copy.
- **Input:** The Orders sheet
- **Output:** Toolkit!A1:D6 with formulas and their results; log "Wrote 5 example formulas to Toolkit."
- **Watch out:** clearContents() wipes the Toolkit sheet each run; keep your own notes elsewhere.
- **Modify it:** Add a row that demonstrates an error: ["Invalid input", "=LINE_TOTAL(\"two\", 10, 0)", "", ""].

## Guided build

1. **Load the orders** — Open the Data tab and load the Orders with LINE_TOTAL formulas dataset. Expected: Orders shows 4 orders; column F shows #NAME? or blanks until the function exists. Checkpoint: Orders has a header and 4 orders
2. **Write LINE_TOTAL** — Return qty × price minus the discount, rounded to cents. Click Check Step (it recalculates the formulas). Expected: Orders!F2 shows 2160. Checkpoint: F2 = 2160
3. **Validate the inputs** — Move the calculation into lineTotal_() and throw clear errors for non-numbers and discounts outside 0–100. Click Check Step. Expected: With the invalid dataset, F2 shows #ERROR! with "LINE_TOTAL needs numbers…" and F3 with "Discount must be between 0 and 100." Checkpoint: Invalid inputs show clear errors
4. **Support ranges** — If qty is an array, return one [total] per row. Click Check Step. Expected: H2:H5 shows 2160, 1350, 120, 189.99 from one formula. Checkpoint: The H2 formula spills 4 totals
5. **Add the text helpers** — Add PROPER_NAME and INITIALS. Click Check Step (it types =PROPER_NAME(E2) and =INITIALS(E3) into G2 and G3). Expected: G2 shows Ada Lovelace and G3 shows GH. Checkpoint: Names are tidied
6. **Finish the toolkit** — Add COUNT_ABOVE, WEIGHTED_AVERAGE and insertToolkitExamples (complete source). Run insertToolkitExamples with Check Step. Expected: The Toolkit sheet shows all five examples with results. Checkpoint: Toolkit matches the expected table

## Reflection

- Which formula do you copy most often in your own spreadsheets, and what would you call it as a custom function?
- Why are custom functions read-only, and how does that shape what they should do?
- What makes an error message in a cell useful to a non-developer?
- When would a built-in formula be the better choice?
- How would you share a toolkit like this with your team?

