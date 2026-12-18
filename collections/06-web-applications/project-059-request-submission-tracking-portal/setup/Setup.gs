/**
 * Optional setup for Project 59: creates an empty Requests sheet with the
 * header row if it does not exist yet. Columns I (Assignee) and J (Internal
 * notes) are for the team only: the portal never shows them to requesters.
 */
function setupRequests() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Requests")) {
    console.log("Setup skipped: Requests already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Requests");
  sh.getRange(1, 1, 1, 11).setValues([["ID", "Submitted", "Requester", "Title", "Category", "Priority", "Details", "Status", "Assignee", "Internal notes", "Updated"]]);
  sh.setFrozenRows(1);
  console.log("Created Requests. Deploy for your organization and open the /exec URL.");
  return 1;
}
