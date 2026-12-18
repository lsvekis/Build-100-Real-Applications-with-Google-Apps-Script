/**
 * Optional setup for Project 03. Creates an "Orders" sheet with sample data
 * only if it does not exist yet. It never overwrites an existing sheet.
 */
function setupOrdersSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName("Orders")) {
    console.log('Setup skipped: an "Orders" sheet already exists, so nothing was changed.');
    return "skipped";
  }
  const data = [
    ["Item", "Qty", "Unit Price", "Discount %", "Customer"],
    ["Laptop", 2, 1200, 10, "  ada   lovelace "],
    ["Monitor", 3, 450, 0, "GRACE HOPPER"],
    ["Keyboard", 5, 30, 20, "linus torvalds"],
    ["Headset", 1, 199.99, 5, "margaret hamilton"]
  ];
  const sheet = ss.insertSheet("Orders");
  sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
  sheet.setFrozenRows(1);
  console.log('Created "Orders" with ' + (data.length - 1) + " sample orders.");
  return "created";
}
