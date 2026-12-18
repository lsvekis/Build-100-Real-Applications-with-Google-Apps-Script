/**
 * Optional setup for Project 74. Creates the Email Requests sheet with one
 * practice request addressed to you. It never stores a key, never approves
 * a row and never sends anything.
 */
function setupEmailAssistant() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Email Requests")) {
    console.log("Setup skipped: Email Requests already exists.");
    return 0;
  }
  const me = Session.getActiveUser().getEmail() || "you@example.com";
  const sh = ss.insertSheet("Email Requests");
  sh.getRange(1, 1, 2, 10).setValues([
    ["ID", "To", "Name", "Purpose", "Key points", "Tone", "Subject", "Body", "Status", "Draft ID"],
    ["E-001", me, "Practice reader", "Thank them for testing the email assistant", "This is a practice email; nothing is sent until you send it from Gmail Drafts", "Friendly", "", "", "", ""],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Email Requests with one practice request to your own address. Write email text, review it, set Status to Approved, then create drafts.");
  return 1;
}
