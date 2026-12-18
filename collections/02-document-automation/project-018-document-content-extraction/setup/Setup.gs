/**
 * Optional setup for Project 18. Creates, only if missing: a "Signed
 * Contracts" folder with two sample contracts and the Fields sheet. The
 * folder ID is saved in Script Properties. Nothing is deleted or shared.
 */
function setupExtraction() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];

  if (!exists_(props.getProperty("SOURCE_FOLDER_ID"), id => DriveApp.getFolderById(id))) {
    const folder = DriveApp.createFolder("Signed Contracts");
    props.setProperty("SOURCE_FOLDER_ID", folder.getId());
    createContract_(folder, "Contract - Northwind Traders", "Service Agreement",
      ["Client: Northwind Traders", "Account owner: Ana Silva", "Start date: 2026-04-01"], [["Item", "Amount"], ["Contract value", "$12,000.00"]]);
    createContract_(folder, "Contract - Blue Harbor Clinic", "Maintenance Agreement",
      ["Client: Blue Harbor Clinic", "Contract value: 4,800", "Start date: 2026-04-15", "Account owner: Ben Okafor"], null);
    created.push("folder and 2 contracts");
  }
  if (!ss.getSheetByName("Fields")) {
    const rows = [["Field", "Label", "Type"], ["Client", "Client", "text"], ["Contract Value", "Contract value", "number"], ["Start Date", "Start date", "date"], ["Account Owner", "Account owner", "text"]];
    ss.insertSheet("Fields").getRange(1, 1, rows.length, 3).setValues(rows);
    created.push("Fields sheet");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the folder and Fields sheet already exist.");
  return created.length ? "created" : "skipped";
}

function createContract_(folder, name, title, lines, table) {
  const doc = DocumentApp.create(name);
  const body = doc.getBody();
  body.getParagraphs()[0].setText(title).setHeading(DocumentApp.ParagraphHeading.TITLE);
  lines.forEach(line => body.appendParagraph(line));
  if (table) body.appendTable(table);
  doc.saveAndClose();
  DriveApp.getFileById(doc.getId()).moveTo(folder);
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
