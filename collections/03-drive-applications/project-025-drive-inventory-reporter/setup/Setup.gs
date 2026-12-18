/**
 * Optional setup for Project 25. Creates the Inventory Search sheet with
 * empty filters, only if it is missing. It does not create, change or share
 * anything in Drive.
 */
function setupInventory() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName("Inventory Search")) {
    console.log("Setup skipped: Inventory Search already exists.");
    return "skipped";
  }
  const rows = [["Setting", "Value"], ["Name Contains", ""], ["Type", ""], ["Modified After", ""], ["Folder ID", ""], ["Stale After Days", 180]];
  ss.insertSheet("Inventory Search").getRange(1, 1, rows.length, 2).setValues(rows);
  console.log("Created Inventory Search. Fill in any filters, then run runInventory().");
  return "created";
}
