/**
 * Optional setup for Project 93. Creates the Collections, Index and Questions
 * Log sheets. No collection is approved until you add a folder and set
 * Approved to Yes. It never stores a key.
 */
function setupAssistant() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Collections")) {
    console.log("Setup skipped: Collections already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Collections");
  sh.getRange(1, 1, 1, 4).setValues([["Code", "Name", "Folder ID", "Approved"]]);
  sh.setFrozenRows(1);
  ss.insertSheet("Index").getRange(1, 1, 1, 7).setValues([["Passage ID", "Collection", "Document", "Section", "Text", "URL", "Flag"]]);
  ss.insertSheet("Questions Log").getRange(1, 1, 1, 5).setValues([["Time", "User", "Question", "Status", "Citations"]]);
  console.log("Created Collections, Index and Questions Log. Add a folder of Google Docs with a short Code, set Approved to Yes, then run Rebuild the index.");
  return 1;
}
