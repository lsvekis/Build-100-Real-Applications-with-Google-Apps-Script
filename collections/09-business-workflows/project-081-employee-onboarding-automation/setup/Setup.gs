/**
 * Optional setup for Project 81. Creates a practice folder, a welcome
 * template document, a practice task list and the four sheets, with one
 * practice employee who uses your own address. It changes nothing else in
 * your Drive, Tasks or Gmail and sends nothing.
 */
function setupOnboarding() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Employees")) {
    console.log("Setup skipped: Employees already exists.");
    return 0;
  }
  const folder = DriveApp.createFolder("Onboarding (practice)");
  const template = DocumentApp.create("Welcome pack template (practice)");
  const body = template.getBody();
  body.appendParagraph("Welcome to {{Company}}, {{Name}}!").setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph("Role: {{Role}}");
  body.appendParagraph("Manager: {{Manager}}");
  body.appendParagraph("First day: {{Start Date}}");
  body.appendParagraph("Questions? Contact {{HR Contact}}.");
  template.saveAndClose();
  DriveApp.getFileById(template.getId()).moveTo(folder);
  const list = Tasks.Tasklists.insert({ title: "Onboarding (practice)" });
  const me = Session.getActiveUser().getEmail() || "you@example.com";
  const start = new Date();
  start.setDate(start.getDate() + 7);
  ss.insertSheet("Settings").getRange(1, 1, 6, 2).setValues([
    ["Setting", "Value"], ["Company", "Practice Company"], ["HR Contact", "People Team"],
    ["Parent Folder ID", folder.getId()], ["Welcome Template ID", template.getId()], ["Task List ID", list.id],
  ]);
  ss.insertSheet("Employees").getRange(1, 1, 2, 12).setValues([
    ["ID", "Name", "Email", "Role", "Manager", "Start Date", "Approved", "Status", "Folder ID", "Doc ID", "Tasks", "Draft ID"],
    ["E-1", "Practice Person", me, "Practice role", "Your manager", start, false, "", "", "", "", ""],
  ]);
  ss.insertSheet("Checklist").getRange(1, 1, 4, 2).setValues([
    ["Task", "Days from start"], ["Prepare laptop and accounts", -3], ["Welcome meeting with manager", 0], ["Complete security training", 2],
  ]);
  ss.insertSheet("Audit Log").getRange(1, 1, 1, 4).setValues([["Time", "Employee ID", "Event", "Detail"]]);
  console.log("Created the practice folder, template, task list and four sheets. Set Approved for E-1 to TRUE (or Insert → Checkbox and tick it), then onboard.");
  return 1;
}
