/**
 * Optional setup for Project 73. Creates the Documents sheet and one
 * practice Google Doc in your Drive. It never stores a key and never
 * ticks Share with AI for you on real documents.
 */
function setupSummarizer() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Documents")) {
    console.log("Setup skipped: Documents already exists.");
    return 0;
  }
  const doc = DocumentApp.create("Practice meeting notes");
  doc.getBody().appendParagraph("Practice meeting notes, 12 March 2026");
  doc.getBody().appendParagraph("Ana Silva will send the updated budget by 2026-03-20.");
  doc.saveAndClose();
  const sh = ss.insertSheet("Documents");
  sh.getRange(1, 1, 2, 8).setValues([
    ["Document ID", "Title", "Share with AI", "Summary", "Key points", "Action items", "Fingerprint", "Status"],
    [doc.getId(), "Practice meeting notes", true, "", "", "", "", ""],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Documents and a practice Doc. Add your own document IDs and tick Share with AI only for documents you may send to an AI service.");
  return 1;
}
