/**
 * Optional setup for Project 30. Creates, only if missing: a "Managed
 * Workspace" folder with an Inbox of small practice files (its ID is saved in
 * Script Properties), the Categories sheet and the Manager Settings sheet.
 * Nothing is deleted or shared.
 */
function setupManager() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const props = PropertiesService.getScriptProperties();
  const created = [];
  let ok = false;
  const id = props.getProperty("MANAGER_ROOT_ID");
  if (id) {
    try { DriveApp.getFolderById(id); ok = true; } catch (e) { ok = false; }
  }
  if (!ok) {
    const root = DriveApp.createFolder("Managed Workspace");
    const inbox = root.createFolder("Inbox");
    inbox.createFile("Invoice practice.txt", "Practice invoice.", MimeType.PLAIN_TEXT);
    inbox.createFile("Contract practice.txt", "Practice contract.", MimeType.PLAIN_TEXT);
    inbox.createFile("Meeting notes.txt", "Practice notes.", MimeType.PLAIN_TEXT);
    props.setProperty("MANAGER_ROOT_ID", root.getId());
    created.push("Managed Workspace folder with 3 files");
  }
  if (!ss.getSheetByName("Categories")) {
    const rows = [["Category", "Type", "Name Contains", "Target Folder"],
      ["Invoices", "", "invoice", "Library / Finance / Invoices"],
      ["Contracts", "", "contract", "Library / Legal / Contracts"],
      ["Reports", "Google Docs", "report", "Library / Reports"],
      ["Images", "Image", "", "Library / Images"],
      ["Spreadsheets", "Google Sheets", "", "Library / Finance"]];
    ss.insertSheet("Categories").getRange(1, 1, rows.length, 4).setValues(rows);
    created.push("Categories sheet");
  }
  if (!ss.getSheetByName("Manager Settings")) {
    const rows = [["Setting", "Value"], ["Search Text", ""], ["Category", ""]];
    ss.insertSheet("Manager Settings").getRange(1, 1, rows.length, 2).setValues(rows);
    created.push("Manager Settings sheet");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: everything already exists.");
  return created.length ? "created" : "skipped";
}
