/**
 * Optional setup for Project 75. Creates the Fields sheet and one practice
 * contract (a Google Doc in My Drive). The project only has read access to
 * Drive, so it does not create or move folders: make a folder, move the
 * practice Doc into it and put the folder ID in Script Properties as
 * EXTRACT_FOLDER_ID. It never stores a key.
 */
function setupExtractor() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Fields")) {
    console.log("Setup skipped: Fields already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Fields");
  sh.getRange(1, 1, 6, 4).setValues([
    ["Field", "Type", "Required", "Description"],
    ["Vendor", "text", true, "Company that provides the service, as written in the file"],
    ["Contract value", "number", true, "Total value in dollars, digits only"],
    ["Start date", "date", true, "Date the service starts, yyyy-mm-dd"],
    ["End date", "date", false, "Date the service ends, yyyy-mm-dd; leave out if there is none"],
    ["Notice period (days)", "number", false, "Days of notice needed to cancel"],
  ]);
  sh.setFrozenRows(1);
  const doc = DocumentApp.create("Practice cleaning contract");
  doc.getBody().appendParagraph("This agreement is between Riverside Events and Northwind Cleaning Ltd.");
  doc.getBody().appendParagraph("Total contract value: 18,000 dollars. The agreement starts on 2026-04-01.");
  doc.saveAndClose();
  console.log("Created Fields and the Practice cleaning contract Doc. Move the Doc into a new folder and save that folder's ID as EXTRACT_FOLDER_ID in Script Properties.");
  return 1;
}
