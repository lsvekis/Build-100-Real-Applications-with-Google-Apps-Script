/**
 * Optional setup for Project 87. Creates the Tickets, Rules and Agents
 * sheets. The only agent is you. Create a Gmail label called "support" and
 * put a test email under it before importing; nothing is sent.
 */
function setupSupport() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Tickets")) {
    console.log("Setup skipped: Tickets already exists.");
    return 0;
  }
  const me = Session.getActiveUser().getEmail() || "you@example.com";
  ss.insertSheet("Tickets").getRange(1, 1, 1, 13).setValues([["ID", "Thread ID", "Received", "From", "Subject", "Category", "Priority", "Agent", "Status", "Due", "Resolved", "Resolution", "Note"]]);
  ss.insertSheet("Rules").getRange(1, 1, 5, 2).setValues([["Keyword", "Category"], ["invoice", "Billing"], ["refund", "Billing"], ["password", "Account"], ["error", "Technical"]]);
  ss.insertSheet("Agents").getRange(1, 1, 2, 3).setValues([["Agent", "Email", "Categories"], ["You", me, "Billing, Account, Technical, General"]]);
  console.log("Created Tickets, Rules and Agents. Label a test email \"support\" in Gmail, then import new tickets.");
  return 1;
}
