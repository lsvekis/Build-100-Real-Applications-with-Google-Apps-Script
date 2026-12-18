/**
 * Optional setup for Project 77. Creates the Receipts sheet with one practice
 * receipt. It never stores a key and never approves anything.
 */
function setupReceipts() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Receipts")) {
    console.log("Setup skipped: Receipts already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Receipts");
  sh.getRange(1, 1, 2, 11).setValues([
    ["Receipt ID", "Submitted by", "Receipt text", "Merchant", "Date", "Currency", "Subtotal", "Tax", "Total", "Category", "Status"],
    ["R-001", "Practice", "PRACTICE CAFE\n2026-03-12\nSandwich 9.50\nCoffee 3.25\nSubtotal 12.75\nHST 1.66\nTOTAL CAD 14.41", "", "", "", "", "", "", "", ""],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Receipts with one practice receipt. Paste receipt text into column C; never paste full card numbers.");
  return 1;
}
