/**
 * Optional setup for Project 100. Creates Claims, Policy (four
 * categories), Approvers (you) and Audit Log.
 */
function setupClaims() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Claims")) {
    console.log("Setup skipped: Claims already exists.");
    return 0;
  }
  const put = (name, rows) => ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  put("Claims", [["ID", "Submitted", "Employee", "Spent on", "Category", "Amount", "Description", "Receipt", "Status", "Reviewer", "Note", "Key"]]);
  put("Policy", [["Category", "Limit", "Receipt over"], ["Travel", 500, 75], ["Meals", 60, 25], ["Supplies", 200, 50], ["Training", 1000, 0]]);
  put("Approvers", [["Email", "Name"], [Session.getActiveUser().getEmail() || "you@example.com", "You"]]);
  put("Audit Log", [["Time", "User", "Action", "Claim", "Result"]]);
  console.log("Created Claims, Policy, Approvers and Audit Log. Deploy the web app to submit and decide claims.");
  return 1;
}
