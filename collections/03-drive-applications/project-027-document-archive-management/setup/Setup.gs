/**
 * Optional setup for Project 27. Creates, only if missing, the Archive Rules
 * sheet with three example rules, and an "Archive Practice" folder with
 * Contracts and Reports subfolders and small text files. New files are
 * never old, so change Not Modified For (Days) to 0 to try the preview.
 * Nothing is deleted or shared.
 */
function setupArchive() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const props = PropertiesService.getScriptProperties();
  const created = [];
  let ok = false;
  const id = props.getProperty("ARCHIVE_ROOT_ID");
  if (id) {
    try { DriveApp.getFolderById(id); ok = true; } catch (e) { ok = false; }
  }
  if (!ok) {
    const root = DriveApp.createFolder("Archive Practice");
    root.createFolder("Contracts").createFile("Old contract.txt", "Practice contract.", MimeType.PLAIN_TEXT);
    root.createFolder("Reports").createFile("Weekly report.txt", "Practice report.", MimeType.PLAIN_TEXT);
    props.setProperty("ARCHIVE_ROOT_ID", root.getId());
    created.push("Archive Practice folder with 2 files");
  }
  if (!ss.getSheetByName("Archive Rules")) {
    const rows = [["Rule", "Folder", "Type", "Name Contains", "Not Modified For (Days)", "Archive To"],
      ["Old contracts", "Contracts", "", "", 365, "Contracts / {year}"],
      ["Old reports", "Reports", "", "report", 180, "Reports / {year}"],
      ["Anything untouched for two years", "*", "", "", 730, "Untouched / {year}"]];
    ss.insertSheet("Archive Rules").getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push("Archive Rules sheet");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the folder and rules already exist.");
  return created.length ? "created" : "skipped";
}
