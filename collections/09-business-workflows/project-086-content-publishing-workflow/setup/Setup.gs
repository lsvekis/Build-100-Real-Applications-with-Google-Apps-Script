/**
 * Optional setup for Project 86. Creates a practice Drafts folder, a
 * template document and the Settings, Content and History sheets with one
 * accepted idea. Every address is your own; nothing is sent.
 */
function setupPublishing() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Content")) {
    console.log("Setup skipped: Content already exists.");
    return 0;
  }
  const me = Session.getActiveUser().getEmail() || "you@example.com";
  const folder = DriveApp.createFolder("Content drafts (practice)");
  const template = DocumentApp.create("Content template (practice)");
  template.getBody().appendParagraph("{{TITLE}}").setHeading(DocumentApp.ParagraphHeading.HEADING1);
  template.getBody().appendParagraph("By {{AUTHOR}}");
  template.getBody().appendParagraph("TODO: write the article here.");
  template.saveAndClose();
  ss.insertSheet("Settings").getRange(1, 1, 6, 2).setValues([["Setting", "Value"], ["Drafts Folder ID", folder.getId()], ["Template Doc ID", template.getId()], ["Reviewer Email", me], ["Announce To", me], ["Minimum words", 50]]);
  ss.insertSheet("Content").getRange(1, 1, 2, 11).setValues([
    ["ID", "Title", "Author", "Author Email", "Stage", "Ready", "Doc ID", "Decision", "Comments", "Published URL", "Note"],
    ["C-1", "Practice article", "You", me, "Accepted", "", "", "", "", "", ""],
  ]);
  ss.insertSheet("History").getRange(1, 1, 1, 5).setValues([["Time", "ID", "From", "To", "Detail"]]);
  console.log("Created a practice folder, a template and three sheets. Advance items to create the first draft.");
  return 1;
}
