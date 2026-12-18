/**
 * Optional setup for Project 28. Creates, only if missing, an "Upload
 * Practice" folder with a text file, a CSV file and an HTML file that can be
 * converted, and saves its ID in Script Properties. Nothing is deleted or
 * shared. Upload your own Word or Excel file to the folder to try those types.
 */
function setupConversion() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("CONVERT_SOURCE_ID");
  if (id) {
    try {
      DriveApp.getFolderById(id);
      console.log("Setup skipped: the practice folder already exists.");
      return "skipped";
    } catch (e) {
      // The saved folder is gone; create a new one below.
    }
  }
  const folder = DriveApp.createFolder("Upload Practice");
  folder.createFile("Meeting notes.txt", "Agenda\nBudget review\nNext steps", MimeType.PLAIN_TEXT);
  folder.createFile("Price list.csv", "Item,Price\nConsulting hour,120\nWorkshop,950", MimeType.CSV);
  folder.createFile("Welcome.html", "<h1>Welcome</h1><p>First day checklist</p>", MimeType.HTML);
  props.setProperty("CONVERT_SOURCE_ID", folder.getId());
  console.log("Created Upload Practice with 3 files.");
  return "created";
}
