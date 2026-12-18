/**
 * Project 77 — AI Receipt and Expense Extractor (starter)
 * Follow the Build tab. Each TODO matches one build step.
 */
const POLICY = {
  sheet: "Receipts",
  summarySheet: "Expense Summary",
  categories: ["Meals", "Travel", "Lodging", "Office supplies", "Parking", "Other"],
  currencies: ["CAD", "USD"],
  maxAgeDays: 90,
  reviewAbove: 500,
  instructions: [
    "Read the receipt below and return the expense fields.",
    "date: the purchase date (for a hotel, the departure date) as yyyy-mm-dd. currency: a 3-letter code.",
    "items: each charged line with its amount. subtotal, tax and total exactly as printed; tax is 0 when none is shown.",
    "category: one of the allowed categories. Copy numbers; never calculate or correct them.",
  ].join("\n"),
};

/** Menu: extract and check every new receipt. Nothing is approved. */
function extractReceipts() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(POLICY.sheet);
  const values = sh.getDataRange().getValues();
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  const counts = { ready: 0, check: 0, skipped: 0, failed: 0, waiting: 0, tokens: 0 };
  values.slice(1).forEach((r, i) => {
    const status = String(r[10]);
    if (!String(r[0]).trim() || !(status === "" || status.indexOf("Failed:") === 0 || status.indexOf("Waiting") === 0)) return;
    const out = extractRow_(String(r[0]).trim(), String(r[2]), today);
    counts[out.count]++;
    counts.tokens += out.tokens || 0;
    sh.getRange(i + 2, 4, 1, 8).setValues([out.write]);
  });
  const message = "Extracted " + (counts.ready + counts.check) + " receipt(s): " + counts.ready + " ready for review, " + counts.check + " to check, " + counts.skipped + " skipped, " + counts.failed + " failed" + (counts.waiting ? ", " + counts.waiting + " waiting for a pasted answer" : "") + " (" + counts.tokens + " tokens). Nothing is approved automatically.";
  console.log(message);
  return counts;
}

/** One receipt: what to count and columns D–K. */
function extractRow_(id, text, today) {
  // Step 2: skip empty receipt text (no request); ask Gemini with receiptSchema(); return the eight values for columns D–K with Status Ready for review, or Check: and the problems from checkReceipt(). Catch errors so one receipt cannot stop the others.
  return { count: "failed", write: ["", "", "", "", "", "", "", "Failed: not built yet"] };
}

/** The JSON shape: fields, line items and a category from the policy. */
function receiptSchema() {
  return {
    type: "object",
    required: ["merchant", "date", "currency", "items", "subtotal", "tax", "total", "category"],
    properties: {
      merchant: { type: "string", maxLength: 80 },
      date: { type: "string" },
      currency: { type: "string" },
      items: { type: "array", maxItems: 30, items: { type: "object", required: ["description", "amount"], properties: { description: { type: "string" }, amount: { type: "number" } } } },
      subtotal: { type: "number", minimum: 0 },
      tax: { type: "number", minimum: 0 },
      total: { type: "number", minimum: 0 },
      category: { type: "string", enum: POLICY.categories },
    },
  };
}

/** Money and policy checks; returns the list of problems (empty when all pass). */
function checkReceipt(d, text, today) {
  // Step 3: compare in cents: items = subtotal, subtotal + tax = total, the total is printed in the text; the date is real, not in the future, not older than maxAgeDays; the currency is accepted; totals over reviewAbove need a manager.
  return [];
}

/** Whole cents, so 0.1 + 0.2 problems never happen. */
function cents_(x) {
  return Math.round(Number(x) * 100);
}

/** 17508 → "175.08". */
function money_(c) {
  return (c / 100).toFixed(2);
}

function realDate_(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === v;
}

function daysBetween_(a, b) {
  return Math.round((new Date(b + "T00:00:00Z") - new Date(a + "T00:00:00Z")) / 86400000);
}

/** Menu: totals of Approved receipts per category and currency (counted by code). */
function expenseSummary() {
  // Step 4: group Approved rows by category and currency; count them and add their totals in cents; write Category | Currency | Receipts | Total to Expense Summary.
  console.log("Expense Summary is not built yet.");
  return [];
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("AI Receipts")
    .addItem("Extract new receipts", "extractReceipts")
    .addItem("Update the Expense Summary (Approved only)", "expenseSummary")
    .addToUi();
}
