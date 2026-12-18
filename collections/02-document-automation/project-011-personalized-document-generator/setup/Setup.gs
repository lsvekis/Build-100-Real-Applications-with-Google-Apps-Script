/**
 * Optional setup for Project 11. Creates, only if they do not exist yet:
 * a "Welcome Letter Template" document, a "Generated Letters" folder and a
 * Recipients sheet with sample rows. Their IDs are saved in Script Properties.
 * Nothing is deleted or shared.
 */
function setupDocumentGenerator() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];

  if (!existing_(props.getProperty("TEMPLATE_ID"), id => DriveApp.getFileById(id))) {
    const doc = DocumentApp.create("Welcome Letter Template");
    const body = doc.getBody();
    body.getParagraphs()[0].setText("Welcome to Northwind Learning").setHeading(DocumentApp.ParagraphHeading.TITLE);
    body.appendParagraph("Date: {{Today}}");
    body.appendParagraph("Dear {{Name}},");
    body.appendParagraph("Thank you for choosing the {{Plan}} plan for {{Company}}. Your access starts on {{Start Date}}.");
    body.appendParagraph("Your next steps").setHeading(DocumentApp.ParagraphHeading.HEADING2);
    body.appendListItem("Sign in with {{Email}}");
    body.appendListItem("Book your onboarding call");
    body.appendParagraph("Kind regards,");
    body.appendParagraph("The Northwind team");
    doc.saveAndClose();
    props.setProperty("TEMPLATE_ID", doc.getId());
    created.push("template");
  }
  if (!existing_(props.getProperty("OUTPUT_FOLDER_ID"), id => DriveApp.getFolderById(id))) {
    props.setProperty("OUTPUT_FOLDER_ID", DriveApp.createFolder("Generated Letters").getId());
    created.push("folder");
  }
  if (!ss.getSheetByName("Recipients")) {
    const d = (month, day) => new Date(2026, month - 1, day);
    const rows = [
      ["Name", "Email", "Company", "Plan", "Start Date", "Status", "Document URL"],
      ["Ana Silva", "ana@example.com", "Silva Design", "Team", d(3, 23), "", ""],
      ["Ben Okafor", "ben@example.com", "Okafor Logistics", "Starter", d(4, 1), "", ""],
      ["Cara Nguyen", "cara@example", "Nguyen Bakery", "Pro", d(3, 30), "", ""],
      ["Eve Martin", "eve@example.com", "Martin & Co", "Team", d(4, 6), "", ""]
    ];
    ss.insertSheet("Recipients").getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push("Recipients sheet");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the template, folder and Recipients sheet already exist.");
  return created.length ? "created" : "skipped";
}

/** True when the ID is set and the file or folder can be opened. */
function existing_(id, open) {
  if (!id) return false;
  try {
    open(id);
    return true;
  } catch (e) {
    return false;
  }
}
