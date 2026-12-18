/**
 * Optional setup for Project 80. Creates the Requests, Review and Audit Log
 * sheets with one practice request from your own address. It never stores a
 * key, never approves anything and never sends email.
 */
function setupWorkflow() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Requests")) {
    console.log("Setup skipped: Requests already exists.");
    return 0;
  }
  const me = Session.getActiveUser().getEmail() || "you@example.com";
  ss.insertSheet("Requests").getRange(1, 1, 2, 10).setValues([
    ["ID", "Received", "From", "Subject", "Message", "Category", "Priority", "Summary", "Needs human", "Status"],
    ["REQ-1", new Date(), me, "Practice request", "Hello, this is a practice request. When are you open on Saturdays?", "", "", "", "", ""],
  ]);
  ss.insertSheet("Review").getRange(1, 1, 1, 8).setValues([["Action ID", "Request ID", "To", "Reply subject", "Reply body", "Decision", "Draft ID", "Notes"]]);
  ss.insertSheet("Audit Log").getRange(1, 1, 1, 4).setValues([["Time", "Action ID", "Event", "Detail"]]);
  console.log("Created Requests, Review and Audit Log with one practice request to yourself. Triage, review, set Decision to Approved, then process decisions.");
  return 1;
}
