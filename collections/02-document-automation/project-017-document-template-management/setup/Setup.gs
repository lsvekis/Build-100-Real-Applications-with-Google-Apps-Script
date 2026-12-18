/**
 * Optional setup for Project 17. Creates, only if missing: a "Templates"
 * folder with two sample templates, and the Template Library and Categories
 * sheets. The folder ID is saved in Script Properties. Nothing is deleted
 * or shared.
 */
function setupTemplateLibrary() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];
  let welcomeId = "", invoiceId = "";

  if (!exists_(props.getProperty("TEMPLATES_FOLDER_ID"), id => DriveApp.getFolderById(id))) {
    const folder = DriveApp.createFolder("Templates");
    props.setProperty("TEMPLATES_FOLDER_ID", folder.getId());
    welcomeId = createSample_(folder, "Welcome Letter", "Welcome, {{Name}}", ["Your first day is {{Date}}.", "Your manager is {{Manager}}."]);
    invoiceId = createSample_(folder, "Invoice", "Invoice {{Invoice Number}}", ["Bill to: {{Client}}", "{{ITEMS}}", "Total due: {{Total}}"]);
    created.push("folder and 2 templates");
  }
  const sheets = {
    "Template Library": [
      ["Name", "Category", "Document ID", "Status", "Placeholders", "Issues", "Last Checked"],
      ["Welcome Letter", "Letters", welcomeId, "Active", "", "", ""],
      ["Invoice", "Invoices", invoiceId, "Active", "", "", ""]
    ],
    "Categories": [
      ["Category", "Required"],
      ["Letters", "Name; Date"],
      ["Invoices", "Client; ITEMS; Total"],
      ["Proposals", "Client; SERVICES; PRICING"],
      ["Certificates", "Name; Course"]
    ]
  };
  Object.keys(sheets).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const rows = sheets[name];
    ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push(name + " sheet");
  });
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the folder and sheets already exist.");
  return created.length ? "created" : "skipped";
}

/** Creates a document with a title and paragraphs, moves it into the folder and returns its ID. */
function createSample_(folder, name, title, lines) {
  const doc = DocumentApp.create(name);
  const body = doc.getBody();
  body.getParagraphs()[0].setText(title).setHeading(DocumentApp.ParagraphHeading.TITLE);
  lines.forEach(line => body.appendParagraph(line));
  doc.saveAndClose();
  DriveApp.getFileById(doc.getId()).moveTo(folder);
  return doc.getId();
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
