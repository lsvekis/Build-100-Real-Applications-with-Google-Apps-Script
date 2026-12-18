/**
 * Project 03 — Custom Spreadsheet Function Toolkit
 * Custom functions you can type into any cell, like =LINE_TOTAL(B2, C2, D2).
 * Each one validates its input, works on single cells and on ranges,
 * and never changes the spreadsheet (custom functions are read-only).
 *
 * @OnlyCurrentDoc
 */

/**
 * Calculates quantity × unit price minus a percentage discount, rounded to cents.
 * Accepts single cells or matching single-column ranges.
 *
 * @param {number|number[][]} qty Quantity or a range of quantities.
 * @param {number|number[][]} price Unit price or a range of prices.
 * @param {number|number[][]} discount Discount percentage 0–100 (optional).
 * @return {number|number[][]} The line total, or one total per row.
 * @customfunction
 */
function LINE_TOTAL(qty, price, discount) {
  if (Array.isArray(qty)) {
    return qty.map((row, i) => [lineTotal_(row[0], price[i][0], Array.isArray(discount) ? discount[i][0] : discount)]);
  }
  return lineTotal_(qty, price, discount);
}

function lineTotal_(qty, price, discount) {
  const pct = discount === "" || discount === undefined ? 0 : discount;
  if (typeof qty !== "number" || typeof price !== "number" || typeof pct !== "number") {
    throw new Error("LINE_TOTAL needs numbers for quantity, price and discount.");
  }
  if (pct < 0 || pct > 100) {
    throw new Error("Discount must be between 0 and 100.");
  }
  return Math.round(qty * price * (1 - pct / 100) * 100) / 100;
}

/**
 * Trims, collapses spaces and capitalizes each word of a name.
 *
 * @param {string|string[][]} text A name or a range of names.
 * @return {string|string[][]} The cleaned name(s).
 * @customfunction
 */
function PROPER_NAME(text) {
  if (Array.isArray(text)) {
    return text.map(row => row.map(cell => properName_(cell)));
  }
  return properName_(text);
}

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
}

/**
 * Counts the numbers in a range that are greater than a threshold.
 * Text and blank cells are ignored.
 *
 * @param {number[][]} range The cells to check.
 * @param {number} threshold Count values above this number.
 * @return {number} How many values are above the threshold.
 * @customfunction
 */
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
}

/**
 * Writes example formulas to a Toolkit sheet so you can see every function working.
 * This is a normal function (run it from the editor), not a custom function.
 */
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
}
