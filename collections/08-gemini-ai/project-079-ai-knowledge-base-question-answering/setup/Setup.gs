/**
 * Optional setup for Project 79. Creates a practice handbook Doc and the
 * Sources and Questions sheets. It never stores a key.
 */
function setupKnowledgeBase() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Sources")) {
    console.log("Setup skipped: Sources already exists.");
    return 0;
  }
  const doc = DocumentApp.create("Practice handbook");
  const body = doc.getBody();
  body.appendParagraph("Leave").setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph("Full-time staff get 20 days of paid vacation per year.");
  body.appendParagraph("Remote work").setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph("Staff may work from home up to two days a week with their manager's agreement.");
  doc.saveAndClose();
  ss.insertSheet("Sources").getRange(1, 1, 2, 2).setValues([["Key", "Doc ID"], ["HB", doc.getId()]]);
  ss.insertSheet("Questions").getRange(1, 1, 2, 5).setValues([["ID", "Question", "Answer", "Sources", "Status"], ["Q-1", "How many vacation days do full-time staff get?", "", "", ""]]);
  console.log("Created Practice handbook, Sources and Questions. Run Build the index, then Answer new questions.");
  return 1;
}
