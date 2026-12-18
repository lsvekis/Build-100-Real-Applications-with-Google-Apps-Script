/**
 * Optional setup for Project 36. Creates, only if missing, the Attachment
 * Settings, Attachment Rules and Attachment Log sheets, and a practice
 * folder "Attachment Practice" in My Drive with Invoices, Receipts and
 * Documents inside. The rules point at those new folders. Nothing is sent,
 * deleted, moved or shared.
 */
function setupAttachments() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];
  if (!ss.getSheetByName("Attachment Settings")) {
    const rows = [["Setting", "Value"], ["Search", "has:attachment newer_than:30d"], ["Allowed Types", "pdf, png, jpg, csv, xlsx"], ["Max Size MB", 10]];
    ss.insertSheet("Attachment Settings").getRange(1, 1, rows.length, 2).setValues(rows);
    created.push("Attachment Settings sheet");
  }
  if (!ss.getSheetByName("Attachment Log")) {
    ss.insertSheet("Attachment Log").getRange(1, 1, 1, 6).setValues([["Saved At", "File", "Folder", "File ID", "Message ID", "Hash"]]);
    created.push("Attachment Log sheet");
  }
  if (!ss.getSheetByName("Attachment Rules")) {
    const found = DriveApp.getRootFolder().getFoldersByName("Attachment Practice");
    const root = found.hasNext() ? found.next() : DriveApp.getRootFolder().createFolder("Attachment Practice");
    const sub = name => { const f = root.getFoldersByName(name); return f.hasNext() ? f.next() : root.createFolder(name); };
    const rows = [["Types", "Name Contains", "Folder ID"],
      ["pdf", "invoice", sub("Invoices").getId()],
      ["pdf, png, jpg", "receipt", sub("Receipts").getId()],
      ["pdf", "", sub("Documents").getId()]];
    ss.insertSheet("Attachment Rules").getRange(1, 1, rows.length, 3).setValues(rows);
    created.push("Attachment Rules sheet", "Attachment Practice folders");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: everything already exists.");
  return created.length ? "created" : "skipped";
}
