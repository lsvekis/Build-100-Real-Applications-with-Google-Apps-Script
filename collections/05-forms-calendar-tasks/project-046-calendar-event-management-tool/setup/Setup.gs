/**
 * Optional setup for Project 46. Creates, only if missing, Event Settings and
 * Event Requests with one practice row for tomorrow. Nothing is added to your
 * calendar until you approve the row and run applyApprovedEvents().
 */
function setupEventSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let created = 0;
  if (!ss.getSheetByName("Event Settings")) {
    ss.insertSheet("Event Settings").getRange(1, 1, 2, 2).setValues([["Setting", "Value"], ["Calendar ID", ""]]);
    created++;
  }
  if (!ss.getSheetByName("Event Requests")) {
    const now = new Date();
    const sh = ss.insertSheet("Event Requests");
    sh.getRange(1, 1, 2, 12).setValues([
      ["Event ID", "Title", "Date", "Start", "End", "Location", "Description", "Guests", "Approved", "Status", "Calendar Event ID", "Last Synced"],
      ["E-001", "Practice event (safe to delete)", new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), "16:00", "16:30", "", "Created by Project 46", "", "", "", "", ""],
    ]);
    sh.setFrozenRows(1);
    created++;
  }
  console.log(created ? "Created " + created + " sheet(s). Preview first; type Yes in Approved to create the event." : "Setup skipped: the sheets already exist.");
  return created;
}
