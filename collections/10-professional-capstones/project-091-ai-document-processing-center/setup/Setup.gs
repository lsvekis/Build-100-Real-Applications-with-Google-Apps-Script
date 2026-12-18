/**
 * Optional setup for Project 91. Creates the Types, Queue, Register and Audit
 * Log sheets and one practice invoice (a Google Doc in My Drive). The project
 * only reads Drive, so it does not create or move folders: make an inbox
 * folder, move the practice Doc into it and save the folder's ID in Script
 * Properties as INBOX_FOLDER_ID. It never stores a key.
 */
function setupCenter() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Types")) {
    console.log("Setup skipped: Types already exists.");
    return 0;
  }
  const types = ss.insertSheet("Types");
  types.getRange(1, 1, 9, 4).setValues([
    ["Type", "Field", "Kind", "Required"],
    ["Invoice", "Vendor", "text", true],
    ["Invoice", "Invoice number", "text", true],
    ["Invoice", "Total", "number", true],
    ["Invoice", "Due date", "date", true],
    ["Contract", "Party", "text", true],
    ["Contract", "Start date", "date", true],
    ["Contract", "End date", "date", false],
    ["Contract", "Value", "number", false],
  ]);
  types.setFrozenRows(1);
  ss.insertSheet("Queue").getRange(1, 1, 1, 8).setValues([["File ID", "File name", "Last updated", "Type", "Data", "Confidence", "Status", "Decision"]]);
  ss.insertSheet("Register").getRange(1, 1, 1, 6).setValues([["Recorded", "File ID", "File name", "Type", "Data", "Recorded by"]]);
  ss.insertSheet("Audit Log").getRange(1, 1, 1, 4).setValues([["Time", "File ID", "Event", "Detail"]]);
  const doc = DocumentApp.create("Practice invoice");
  doc.getBody().appendParagraph("Invoice INV-1001 from Practice Supplies Ltd.");
  doc.getBody().appendParagraph("Total due: 250.00 dollars. Due date: 2026-04-30.");
  doc.saveAndClose();
  console.log("Created Types, Queue, Register, Audit Log and the Practice invoice Doc. Move the Doc into a new inbox folder and save that folder's ID as INBOX_FOLDER_ID in Script Properties.");
  return 1;
}
