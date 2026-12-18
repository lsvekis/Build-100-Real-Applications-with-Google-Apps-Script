/**
 * Optional setup for Project 83. Creates two practice folders (Receipts and
 * Reports) and the Settings, Policy and Expenses sheets with one practice
 * line. Put your own receipt files in the Receipts folder and copy their IDs
 * into the Receipt ID column. Nothing else in your Drive is changed.
 */
function setupExpenses() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Expenses")) {
    console.log("Setup skipped: Expenses already exists.");
    return 0;
  }
  const receipts = DriveApp.createFolder("Receipts (practice)");
  const reports = DriveApp.createFolder("Expense reports (practice)");
  ss.insertSheet("Settings").getRange(1, 1, 4, 2).setValues([["Setting", "Value"], ["Receipts Folder ID", receipts.getId()], ["Reports Folder ID", reports.getId()], ["Max age (days)", 90]]);
  ss.insertSheet("Policy").getRange(1, 1, 5, 3).setValues([["Category", "Max per item", "Receipt over"], ["Meals", 75, 25], ["Travel", 1500, 0], ["Office supplies", 200, 50], ["Software", 500, 0]]);
  ss.insertSheet("Expenses").getRange(1, 1, 2, 9).setValues([
    ["Line ID", "Employee", "Date", "Category", "Description", "Amount", "Receipt ID", "Status", "Checked"],
    ["EXP-1", "Practice Person", new Date(), "Meals", "Practice lunch", 18.5, "", "", ""],
  ]);
  console.log("Created the practice folders and three sheets. Check expenses, then prepare the review report.");
  return 1;
}
