/**
 * Optional setup for Project 82. Creates the Requests, Rules, Budget and
 * Audit Log sheets with one practice request. Every approver in the practice
 * rules is your own address, so all drafts come to you. It sends nothing.
 */
function setupPurchasing() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Requests")) {
    console.log("Setup skipped: Requests already exists.");
    return 0;
  }
  const me = Session.getActiveUser().getEmail() || "you@example.com";
  ss.insertSheet("Requests").getRange(1, 1, 2, 12).setValues([
    ["ID", "Submitted", "Requester", "Item", "Supplier", "Amount", "Cost Center", "Status", "Approver", "Decision", "Approver Draft", "Requester Draft"],
    ["PR-1", new Date(), me, "Practice item", "Practice supplier", 120, "OPS", "", "", "", "", ""],
  ]);
  ss.insertSheet("Rules").getRange(1, 1, 4, 2).setValues([["Up to", "Approver"], [500, me], [5000, me], ["", me]]);
  ss.insertSheet("Budget").getRange(1, 1, 3, 3).setValues([["Cost Center", "Budget", "Committed"], ["OPS", 5000, 0], ["MKT", 3000, 0]]);
  ss.insertSheet("Audit Log").getRange(1, 1, 1, 4).setValues([["Time", "Request ID", "Event", "Detail"]]);
  console.log("Created four practice sheets. Review new requests, write Approved in Decision, then process decisions.");
  return 1;
}
