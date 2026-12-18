/**
 * Optional setup for Project 97. Create a spreadsheet for the tracker, put
 * its ID in the TRACKER_SHEET_ID Script Property, then run setupTracker().
 * It adds the Requests sheet with its header row and changes nothing else.
 */
function setupTracker() {
  const id = PropertiesService.getScriptProperties().getProperty("TRACKER_SHEET_ID");
  if (!id) throw new Error("Add TRACKER_SHEET_ID in Script Properties first.");
  const ss = SpreadsheetApp.openById(id);
  if (ss.getSheetByName("Requests")) {
    console.log("Setup skipped: Requests already exists.");
    return 0;
  }
  ss.insertSheet("Requests").getRange(1, 1, 1, 9).setValues([["ID", "Message ID", "From", "Subject", "Summary", "Priority", "Status", "Added by", "Added"]]);
  console.log("Created the Requests sheet. Install a test deployment and open Gmail.");
  return 1;
}
