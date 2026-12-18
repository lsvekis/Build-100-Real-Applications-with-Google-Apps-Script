/**
 * Optional setup for Project 21. Creates the Drive Explorer and File Types
 * sheets if they are missing and, if no folder is configured yet, points the
 * explorer at My Drive. To explore a smaller folder, replace the Script
 * Property EXPLORER_FOLDER_ID with that folder's ID (the part of its URL after
 * /folders/). Nothing in Drive is created or changed.
 */
function setupExplorer() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];
  if (!props.getProperty("EXPLORER_FOLDER_ID")) {
    props.setProperty("EXPLORER_FOLDER_ID", DriveApp.getRootFolder().getId());
    created.push("EXPLORER_FOLDER_ID (My Drive)");
  }
  [["Drive Explorer", ["Path", "Name", "Type", "Size (KB)", "Modified", "Owner", "ID"]], ["File Types", ["Type", "Files", "Size (KB)"]]].forEach(([name, headers]) => {
    if (ss.getSheetByName(name)) return;
    ss.insertSheet(name).getRange(1, 1, 1, headers.length).setValues([headers]);
    created.push(name + " sheet");
  });
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the folder property and sheets already exist.");
  return created.length ? "created" : "skipped";
}
