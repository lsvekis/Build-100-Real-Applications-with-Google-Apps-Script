/**
 * Optional setup for Project 20. Creates, only if missing: Drafts and Exports
 * folders, a Quote and a Letter template, and the Requests, Templates and
 * Audit Log sheets with sample requests due in two weeks. Folder IDs are
 * saved in Script Properties. Nothing is deleted, shared or sent.
 */
function setupWorkflow() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];
  ["DRAFTS_FOLDER_ID:Drafts", "EXPORTS_FOLDER_ID:Exports"].forEach(pair => {
    const [key, name] = pair.split(":");
    if (!exists_(props.getProperty(key), id => DriveApp.getFolderById(id))) {
      props.setProperty(key, DriveApp.createFolder(name).getId());
      created.push(name + " folder");
    }
  });
  if (!ss.getSheetByName("Templates")) {
    const quote = createTemplate_("Quote Template", "Quote {{Request ID}} for {{Client}}", ["Version {{Version}}", "Total: {{Amount}}", "This quote is valid until {{Due Date}}."]);
    const letter = createTemplate_("Letter Template", "Letter for {{Client}}", ["Reference {{Request ID}} · version {{Version}}", "Amount due: {{Amount}} by {{Due Date}}."]);
    ss.insertSheet("Templates").getRange(1, 1, 3, 2).setValues([["Type", "Template ID"], ["Quote", quote], ["Letter", letter]]);
    created.push("templates");
  }
  if (!ss.getSheetByName("Requests")) {
    const due = new Date();
    due.setDate(due.getDate() + 14);
    const rows = [FLOW_CONFIG.columns,
      ["R-101", "Quote", "Northwind Traders", "ana@example.com", 5445, due, "", "", "", "", "", ""],
      ["R-102", "Letter", "Blue Harbor Clinic", "ben@example.com", 800, due, "", "", "", "", "", ""]];
    ss.insertSheet("Requests").getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push("Requests sheet");
  }
  if (!ss.getSheetByName("Audit Log")) {
    ss.insertSheet("Audit Log").getRange(1, 1, 1, FLOW_CONFIG.auditHeaders.length).setValues([FLOW_CONFIG.auditHeaders]);
    created.push("Audit Log sheet");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the folders, templates and sheets already exist.");
  return created.length ? "created" : "skipped";
}

function createTemplate_(name, title, lines) {
  const doc = DocumentApp.create(name);
  const body = doc.getBody();
  body.getParagraphs()[0].setText(title).setHeading(DocumentApp.ParagraphHeading.TITLE);
  lines.forEach(line => body.appendParagraph(line));
  doc.saveAndClose();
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
