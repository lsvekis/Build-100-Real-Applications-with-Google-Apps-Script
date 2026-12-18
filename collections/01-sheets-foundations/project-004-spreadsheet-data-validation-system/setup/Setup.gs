/**
 * Optional setup for Project 04. Creates a "Customers" sheet with sample data
 * (including deliberate problems) only if it does not exist yet.
 */
function setupCustomersSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName("Customers")) {
    console.log('Setup skipped: a "Customers" sheet already exists, so nothing was changed.');
    return "skipped";
  }
  const data = [
    ["ID", "Name", "Email", "Amount", "Category"],
    ["C001", "Ada Lovelace", "ada@example.com", 1200, "Retail"],
    ["C002", "Grace Hopper", "grace@example", 450, "wholesale"],
    ["C003", "", "linus@example.com", "n/a", "Online"],
    ["C001", "Margaret Hamilton", "margaret@example.com", -50, "Retail"],
    ["C005", "Alan Turing", "alan@example.com", 300, "Partner"]
  ];
  const sheet = ss.insertSheet("Customers");
  sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
  sheet.setFrozenRows(1);
  console.log('Created "Customers" with ' + (data.length - 1) + " sample records.");
  return "created";
}
