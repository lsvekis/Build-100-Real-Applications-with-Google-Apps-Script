/**
 * Project 01 — Automated Sales Dashboard
 * Reads the Sales sheet, totals sales by region and writes a Dashboard sheet.
 *
 * @OnlyCurrentDoc  Limits authorization to the spreadsheet this script is bound to.
 */
function buildSalesDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const salesSheet = ss.getSheetByName("Sales");

  if (!salesSheet) {
    throw new Error("Sales sheet not found.");
  }

  const rows = salesSheet.getDataRange().getValues();
  const records = rows.slice(1);

  const totals = new Map();
  let grandTotal = 0;
  let processed = 0;

  for (const [product, region, amount] of records) {
    if (
      !product ||
      !region ||
      typeof amount !== "number" ||
      !Number.isFinite(amount)
    ) {
      continue;
    }

    totals.set(
      region,
      (totals.get(region) || 0) + amount
    );

    grandTotal += amount;
    processed++;
  }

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
}
