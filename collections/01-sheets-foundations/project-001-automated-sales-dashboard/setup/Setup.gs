/**
 * Optional setup for Project 01. Run setupSalesSheet once from the Apps Script editor.
 * Creates a "Sales" sheet with the sample data only if it does not exist yet.
 * It never overwrites an existing sheet.
 */
function setupSalesSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName("Sales")) {
    console.log('Setup skipped: a "Sales" sheet already exists, so nothing was changed.');
    return "skipped";
  }
  const data = [
    ["Product", "Region", "Sales"],
    ["Laptop", "East", 1200],
    ["Monitor", "West", 450],
    ["Keyboard", "East", 150],
    ["Headset", "West", 200]
  ];
  const sheet = ss.insertSheet("Sales");
  sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
  sheet.setFrozenRows(1);
  console.log('Created "Sales" with ' + (data.length - 1) + " sample records. To reset, delete the Sales and Dashboard sheets and run setup again.");
  return "created";
}
