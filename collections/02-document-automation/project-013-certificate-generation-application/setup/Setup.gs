/**
 * Optional setup for Project 13. Creates, only if missing: a "Certificate
 * Template" document, a "Certificates" folder, and the Participants and Courses
 * sheets with sample data. IDs are saved in Script Properties.
 * Nothing is deleted or shared.
 */
function setupCertificates() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];

  if (!exists_(props.getProperty("TEMPLATE_ID"), id => DriveApp.getFileById(id))) {
    const doc = DocumentApp.create("Certificate Template");
    const body = doc.getBody();
    body.getParagraphs()[0].setText("Certificate of Completion").setHeading(DocumentApp.ParagraphHeading.TITLE);
    ["This certifies that", "{{Name}}", "has successfully completed", "{{Course}}", "({{Hours}} hours) on {{Completed On}}", "Instructor: {{Instructor}}", "Certificate ID: {{Certificate ID}}"]
      .forEach(text => body.appendParagraph(text));
    body.getParagraphs().forEach(p => p.setAlignment(DocumentApp.HorizontalAlignment.CENTER));
    doc.saveAndClose();
    props.setProperty("TEMPLATE_ID", doc.getId());
    created.push("template");
  }
  if (!exists_(props.getProperty("CERTIFICATES_FOLDER_ID"), id => DriveApp.getFolderById(id))) {
    props.setProperty("CERTIFICATES_FOLDER_ID", DriveApp.createFolder("Certificates").getId());
    created.push("folder");
  }
  const d = (month, day) => new Date(2026, month - 1, day);
  const sheets = {
    "Participants": [
      ["Name", "Email", "Course", "Completed On", "Attendance", "Score", "Certificate ID", "Status", "PDF URL"],
      ["Ana Silva", "ana@example.com", "Apps Script Basics", d(3, 13), 0.95, 88, "", "", ""],
      ["Ben Okafor", "ben@example.com", "Apps Script Basics", d(3, 13), 0.75, 91, "", "", ""],
      ["Cara Nguyen", "cara@example.com", "Sheets for Teams", d(3, 12), 100, 72, "", "", ""],
      ["Fay Ortiz", "fay@example.com", "Apps Script Basics", d(3, 13), 0.85, 70, "", "", ""]
    ],
    "Courses": [
      ["Course", "Hours", "Instructor"],
      ["Apps Script Basics", 6, "Maya Chen"],
      ["Sheets for Teams", 4, "Omar Haddad"]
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
