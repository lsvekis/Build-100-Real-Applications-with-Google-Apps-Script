/**
 * Optional setup for Project 22. Creates, only if missing: an "Organizer
 * Inbox" folder with four small practice files, an "Organized" folder with
 * an Invoices subfolder, and the Organizer Rules sheet. Folder IDs are saved
 * in Script Properties. Nothing is deleted, moved or shared.
 */
function setupOrganizer() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];
  if (!exists_(props.getProperty("ORGANIZER_INBOX_ID"))) {
    const inbox = DriveApp.createFolder("Organizer Inbox");
    inbox.createFile("Invoice March - Northwind.txt", "Practice invoice", MimeType.PLAIN_TEXT);
    inbox.createFile("Q1 budget notes.txt", "Practice budget notes", MimeType.PLAIN_TEXT);
    inbox.createFile("prices.csv", "Item,Price\nAudit,1200", MimeType.CSV);
    inbox.createFile("random.txt", "Practice file with no rule", MimeType.PLAIN_TEXT);
    props.setProperty("ORGANIZER_INBOX_ID", inbox.getId());
    created.push("Organizer Inbox with 4 files");
  }
  if (!exists_(props.getProperty("ORGANIZER_ROOT_ID"))) {
    const root = DriveApp.createFolder("Organized");
    root.createFolder("Invoices");
    props.setProperty("ORGANIZER_ROOT_ID", root.getId());
    created.push("Organized folder");
  }
  if (!ss.getSheetByName("Organizer Rules")) {
    const rows = [["Keyword", "Type", "Target Folder"], ["invoice", "", "Invoices"], ["budget", "", "Finance"], ["", "CSV", "Data"]];
    ss.insertSheet("Organizer Rules").getRange(1, 1, rows.length, 3).setValues(rows);
    created.push("Organizer Rules sheet");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the folders and rules already exist.");
  return created.length ? "created" : "skipped";
}

function exists_(id) {
  if (!id) return false;
  try {
    DriveApp.getFolderById(id);
    return true;
  } catch (e) {
    return false;
  }
}
