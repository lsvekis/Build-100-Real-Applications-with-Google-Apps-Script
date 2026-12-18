/**
 * Optional setup for Project 95. Creates Requests (with one practice
 * request), Library and Audit Log. Create a folder for drafts yourself and
 * put its ID in the LESSON_FOLDER_ID Script Property.
 */
function setupStudio() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Requests")) {
    console.log("Setup skipped: Requests already exists.");
    return 0;
  }
  const put = (name, rows) => ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  put("Requests", [["Request ID", "Topic", "Audience", "Minutes", "Objectives", "Status", "Draft Doc ID", "Version", "Review", "Reviewer note"],
    ["L-1", "Spreadsheet formulas basics", "New office staff", 30, "Write a SUM formula\nUse relative and absolute references", "New", "", "", "", ""]]);
  put("Library", [["Approved", "Request ID", "Document", "URL", "Version", "Approved by"]]);
  put("Audit Log", [["Time", "Request ID", "Event", "Detail"]]);
  console.log("Created Requests, Library and Audit Log. Add LESSON_FOLDER_ID in Script Properties, then run Generate drafts.");
  return 1;
}
