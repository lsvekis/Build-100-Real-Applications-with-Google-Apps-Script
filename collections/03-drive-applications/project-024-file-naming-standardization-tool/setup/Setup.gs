/**
 * Optional setup for Project 24. Creates, only if missing: a "Naming
 * Practice" folder with four small text files with untidy names (its ID is
 * saved in Script Properties) and the Naming Settings sheet. Nothing is
 * deleted or shared.
 */
function setupNaming() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];
  let ok = false;
  const id = props.getProperty("NAMING_FOLDER_ID");
  if (id) {
    try { DriveApp.getFolderById(id); ok = true; } catch (e) { ok = false; }
  }
  if (!ok) {
    const folder = DriveApp.createFolder("Naming Practice");
    ["FINAL invoice northwind 2026-03-02.txt", "Copy of meeting_notes_20260310.txt", "budget   v2 (1).txt", "2026-01-15 Launch Plan.txt"].forEach(name => {
      folder.createFile(name, "Practice file for the naming tool.", MimeType.PLAIN_TEXT);
    });
    props.setProperty("NAMING_FOLDER_ID", folder.getId());
    created.push("Naming Practice folder with 4 files");
  }
  if (!ss.getSheetByName("Naming Settings")) {
    const rows = [["Setting", "Value"], ["Case", "Title"], ["Separator", " "], ["Remove Words", "copy of; final; draft"]];
    ss.insertSheet("Naming Settings").getRange(1, 1, rows.length, 2).setValues(rows);
    created.push("Naming Settings sheet");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the folder and settings already exist.");
  return created.length ? "created" : "skipped";
}
