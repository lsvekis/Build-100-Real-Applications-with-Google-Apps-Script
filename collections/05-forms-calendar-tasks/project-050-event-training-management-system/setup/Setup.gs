/**
 * Optional setup for Project 50. Only if System Settings is missing, it
 * creates a practice sign-up form, a "Training Packs (practice)" folder and
 * a brief template document, then the four sheets with one practice session
 * next week. Everything it creates is new and safe to delete afterwards.
 */
function setupTrainingSystem() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName("System Settings")) {
    console.log("Setup skipped: System Settings already exists.");
    return 0;
  }
  const form = FormApp.create("Training sign-up (practice)");
  form.addTextItem().setTitle("Full name").setRequired(true);
  form.addTextItem().setTitle("Email").setRequired(true);
  form.addMultipleChoiceItem().setTitle("Session").setChoiceValues(["P-1 · Practice session"]).setRequired(true);

  const folder = DriveApp.createFolder("Training Packs (practice)");
  const template = DocumentApp.create("Session Brief Template (practice)");
  const body = template.getBody();
  body.appendParagraph("Session brief: {{Title}}").setHeading(DocumentApp.ParagraphHeading.TITLE);
  ["Programme: {{Programme}}", "Session: {{Session ID}}", "When: {{When}}", "Where: {{Location}}", "Seats taken: {{Seats}}"].forEach(t => body.appendParagraph(t));
  body.appendParagraph("Participants").setHeading(DocumentApp.ParagraphHeading.HEADING2);
  template.saveAndClose();

  const me = Session.getActiveUser().getEmail() || "Organizer";
  ss.insertSheet("System Settings").getRange(1, 1, 7, 2).setValues([
    ["Setting", "Value"], ["Programme", "Practice Training Programme"], ["Organizer", me],
    ["Form ID", form.getId()], ["Calendar ID", ""], ["Training Folder ID", folder.getId()], ["Brief Template ID", template.getId()],
  ]);
  const now = new Date();
  const sessions = ss.insertSheet("Sessions");
  sessions.getRange(1, 1, 2, 12).setValues([
    ["Session ID", "Title", "Date", "Start", "End", "Location", "Capacity", "Status", "Calendar Event ID", "Folder URL", "Brief URL", "Notes"],
    ["P-1", "Practice session", new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7), "'10:00", "'11:00", "Online", 5, "Approved", "", "", "", ""],
  ]);
  sessions.setFrozenRows(1);
  ss.insertSheet("Registrations").getRange(1, 1, 1, 7).setValues([["Response ID", "Registered At", "Name", "Email", "Session ID", "Status", "Draft"]]);
  ss.insertSheet("Audit Log").getRange(1, 1, 1, 3).setValues([["Time", "Step", "Detail"]]);
  console.log("Created 4 sheets, a practice form, a folder and a brief template. Open the form, sign up once, then run runEventSystem.");
  return 4;
}
