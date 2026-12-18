/**
 * Optional setup for Project 26. Creates, only if missing, a "Duplicate
 * Practice" folder with two subfolders and small text files, some of them
 * copies, and saves its ID in Script Properties. Nothing is deleted or shared.
 */
function setupDuplicates() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("DUPLICATE_FOLDER_ID");
  if (id) {
    try {
      DriveApp.getFolderById(id);
      console.log("Setup skipped: the practice folder already exists.");
      return "skipped";
    } catch (e) {
      // The saved folder is gone; create a new one below.
    }
  }
  const root = DriveApp.createFolder("Duplicate Practice");
  const reports = root.createFolder("Reports");
  const old = root.createFolder("Old");
  const text = "Practice file for the duplicate detector.";
  reports.createFile("Budget 2026.txt", text, MimeType.PLAIN_TEXT);
  old.createFile("Copy of Budget 2026.txt", text, MimeType.PLAIN_TEXT);
  root.createFile("Budget 2026 (1).txt", text, MimeType.PLAIN_TEXT);
  reports.createFile("Plan.txt", "Version one.", MimeType.PLAIN_TEXT);
  old.createFile("Plan (1).txt", "Version two, longer.", MimeType.PLAIN_TEXT);
  root.createFile("Invoice 2026-03-02.txt", "Unique file.", MimeType.PLAIN_TEXT);
  props.setProperty("DUPLICATE_FOLDER_ID", root.getId());
  console.log("Created Duplicate Practice with 6 files in 3 folders.");
  return "created";
}
