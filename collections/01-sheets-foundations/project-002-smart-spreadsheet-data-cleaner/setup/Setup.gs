/**
 * Optional setup for Project 02. Creates a "Raw Data" sheet with messy sample data
 * only if it does not exist yet. It never overwrites an existing sheet.
 */
function setupRawData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName("Raw Data")) {
    console.log('Setup skipped: a "Raw Data" sheet already exists, so nothing was changed.');
    return "skipped";
  }
  const data = [
    ["Name", "Email", "City", "Phone"],
    ["  ada lovelace ", "ADA@Example.com ", "london", "555-0101"],
    ["Grace  Hopper", "grace@example.com", " new york", "555-0102"],
    ["", "", "", ""],
    ["linus torvalds", "", "HELSINKI", "555-0103"],
    ["Margaret Hamilton", "margaret@example.com", "Boston", ""]
  ];
  const sheet = ss.insertSheet("Raw Data");
  sheet.getRange(1, 1, data.length, data[0].length).setNumberFormat("@").setValues(data);
  sheet.setFrozenRows(1);
  console.log('Created "Raw Data" with ' + (data.length - 1) + " sample rows.");
  return "created";
}
