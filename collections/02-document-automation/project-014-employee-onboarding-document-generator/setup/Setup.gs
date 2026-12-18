/**
 * Optional setup for Project 14. Creates, only if missing: an "Onboarding
 * Template" document, an "Onboarding Packs" folder, and the Employees and
 * Departments sheets with sample data. IDs are saved in Script Properties.
 * Nothing is deleted or shared.
 */
function setupOnboarding() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];

  if (!exists_(props.getProperty("TEMPLATE_ID"), id => DriveApp.getFileById(id))) {
    const doc = DocumentApp.create("Onboarding Template");
    const body = doc.getBody();
    const H1 = DocumentApp.ParagraphHeading.HEADING1;
    body.getParagraphs()[0].setText("Welcome to the team, {{First Name}}").setHeading(DocumentApp.ParagraphHeading.TITLE);
    body.appendParagraph("Your first day").setHeading(H1);
    ["Start date: {{Start Date}}", "Role: {{Role}} in {{Department}}", "Manager: {{Manager}}", "Buddy: {{Buddy}}"].forEach(t => body.appendParagraph(t));
    body.appendParagraph("Your first-week checklist").setHeading(H1);
    body.appendParagraph("{{CHECKLIST}}");
    body.appendParagraph("Remote setup").setHeading(H1);
    body.appendParagraph("Your laptop will be shipped to your home address by {{Ship By}}.");
    body.appendParagraph("Join the team video call at 9:30 on your first day.");
    body.appendParagraph("Questions").setHeading(H1);
    body.appendParagraph("Contact {{Manager}} or the People team at any time.");
    doc.saveAndClose();
    props.setProperty("TEMPLATE_ID", doc.getId());
    created.push("template");
  }
  if (!exists_(props.getProperty("ONBOARDING_FOLDER_ID"), id => DriveApp.getFolderById(id))) {
    props.setProperty("ONBOARDING_FOLDER_ID", DriveApp.createFolder("Onboarding Packs").getId());
    created.push("folder");
  }
  const d = (month, day) => new Date(2026, month - 1, day);
  const sheets = {
    "Employees": [
      ["Name", "Email", "Department", "Role", "Manager", "Start Date", "Location", "Status", "Document URL"],
      ["Ana Silva", "ana@example.com", "Engineering", "Developer", "Priya Shah", d(3, 23), "Remote", "", ""],
      ["Ben Okafor", "ben@example.com", "Sales", "Account Executive", "Tom Reyes", d(3, 23), "Toronto Office", "", ""],
      ["Cara Nguyen", "cara@example.com", "Engineering", "QA Analyst", "Priya Shah", d(3, 30), "Toronto Office", "", ""]
    ],
    "Departments": [
      ["Department", "Buddy", "Checklist"],
      ["Engineering", "Lena Fischer", "Set up your laptop; Request code repository access; Read the engineering handbook; Pair with your buddy on a small fix"],
      ["Sales", "Omar Haddad", "Complete CRM training; Shadow two client calls; Review the price list"]
    ]
  };
  Object.keys(sheets).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const rows = sheets[name];
    ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push(name + " sheet");
  });
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the template, folder and sheets already exist.");
  return created.length ? "created" : "skipped";
}

function exists_(id, open) {
  if (!id) return false;
  try {
    open(id);
    return true;
  } catch (e) {
    return false;
  }
}
