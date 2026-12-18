/**
 * Project 77 — AI Receipt and Expense Extractor.
 *
 * Turns receipt text pasted into the Receipts sheet into expense fields:
 * merchant, date, currency, line items, subtotal, tax, total and category.
 * The code then checks the money and the policy: items must add up to the
 * subtotal, subtotal plus tax must equal the total, the total must appear in
 * the receipt, the date must be real, not in the future and not too old, the
 * currency must be accepted, and large amounts are marked for a manager.
 * Nothing is ever approved automatically: a person sets Status to Approved,
 * and only Approved rows are counted in the Expense Summary. Amounts are
 * compared in cents. Gemini.gs holds the shared client.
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
  const empty = ["", "", "", "", "", "", ""];
  if (!text.trim()) return { count: "skipped", write: empty.concat(["Skipped: no receipt text"]) };
  try {
    const answer = askGemini_(buildPrompt_(POLICY.instructions, text), receiptSchema(), id);
    if (!answer) return { count: "waiting", write: empty.concat(["Waiting for a pasted answer in AI Exchange"]) };
    const d = answer.data;
    const issues = checkReceipt(d, text, today);
    return {
      count: issues.length ? "check" : "ready", tokens: answer.tokens,
      write: [d.merchant, d.date, d.currency, d.subtotal, d.tax, d.total, d.category, issues.length ? "Check: " + issues.join("; ") : "Ready for review"],
    };
  } catch (e) {
    return { count: "failed", write: empty.concat(["Failed: " + e.message]) };
  }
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
  const issues = [];
  const itemCents = d.items.reduce((n, it) => n + cents_(it.amount), 0);
  if (d.items.length && itemCents !== cents_(d.subtotal)) issues.push("items add up to " + money_(itemCents) + ", not the subtotal " + money_(cents_(d.subtotal)));
  if (cents_(d.subtotal) + cents_(d.tax) !== cents_(d.total)) issues.push("subtotal + tax is " + money_(cents_(d.subtotal) + cents_(d.tax)) + ", not the total " + money_(cents_(d.total)));
  if (text.replace(/,/g, "").indexOf(money_(cents_(d.total))) < 0) issues.push("total " + money_(cents_(d.total)) + " is not in the receipt text");
  if (!realDate_(d.date)) issues.push("date " + d.date + " is not a real yyyy-mm-dd date");
  else if (d.date > today) issues.push("date " + d.date + " is in the future");
  else if (daysBetween_(d.date, today) > POLICY.maxAgeDays) issues.push("older than " + POLICY.maxAgeDays + " days");
  if (POLICY.currencies.indexOf(d.currency) < 0) issues.push("currency " + d.currency + " is not accepted");
  if (cents_(d.total) > POLICY.reviewAbove * 100) issues.push("over " + POLICY.reviewAbove + ": needs a manager");
  return issues;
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
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ss.getSheetByName(POLICY.sheet).getDataRange().getValues().slice(1).filter(r => r[10] === "Approved");
  const groups = {};
  rows.forEach(r => {
    const key = r[9] + "|" + r[5];
    if (!groups[key]) groups[key] = { category: r[9], currency: r[5], count: 0, cents: 0 };
    groups[key].count++;
    groups[key].cents += cents_(r[8]);
  });
  const table = Object.keys(groups).sort().map(k => [groups[k].category, groups[k].currency, groups[k].count, groups[k].cents / 100]);
  const out = ss.getSheetByName(POLICY.summarySheet) || ss.insertSheet(POLICY.summarySheet);
  out.clearContents();
  out.getRange(1, 1, table.length + 1, 4).setValues([["Category", "Currency", "Receipts", "Total"]].concat(table));
  console.log("Expense Summary: " + rows.length + " approved receipt(s) in " + table.length + " group(s).");
  return table;
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("AI Receipts")
    .addItem("Extract new receipts", "extractReceipts")
    .addItem("Update the Expense Summary (Approved only)", "expenseSummary")
    .addToUi();
}
