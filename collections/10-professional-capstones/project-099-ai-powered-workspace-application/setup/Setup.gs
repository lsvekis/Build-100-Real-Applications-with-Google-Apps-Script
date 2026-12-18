/**
 * Optional setup for Project 99. Creates Feedback (one practice item),
 * Policy, Reviewers (you) and Audit Log.
 */
function setupDesk() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Feedback")) {
    console.log("Setup skipped: Feedback already exists.");
    return 0;
  }
  const put = (name, rows) => ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  put("Feedback", [["ID", "Received", "Customer", "Channel", "Text", "Status", "Category", "Sentiment", "Urgency", "Summary", "Draft reply", "Approved by"], ["F-1", new Date(), "Practice customer", "Email", "My order arrived late.", "", "", "", "", "", "", ""]]);
  put("Policy", [["Rule", "Phrase", "Reason"], ["Banned", "refund", "Refunds are decided by Billing"], ["Banned", "discount", "Discounts need a manager"], ["Banned", "guarantee", "Replies never give guarantees"]]);
  put("Reviewers", [["Email", "Name"], [Session.getActiveUser().getEmail() || "you@example.com", "You"]]);
  put("Audit Log", [["Time", "User", "Action", "Item", "Result", "Tokens"]]);
  console.log("Created Feedback, Policy, Reviewers and Audit Log. Deploy the web app to use the desk.");
  return 1;
}
