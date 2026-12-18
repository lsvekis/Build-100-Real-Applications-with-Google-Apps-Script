/**
 * Optional setup for Project 23. Creates, only if missing: a "Projects"
 * root folder in My Drive (its ID is saved in Script Properties), and the
 * Projects and Folder Templates sheets with two example projects.
 * Nothing is deleted or shared.
 */
function setupProjectFolders() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];
  let ok = false;
  const id = props.getProperty("PROJECTS_ROOT_ID");
  if (id) {
    try { DriveApp.getFolderById(id); ok = true; } catch (e) { ok = false; }
  }
  if (!ok) {
    props.setProperty("PROJECTS_ROOT_ID", DriveApp.createFolder("Projects").getId());
    created.push("Projects folder");
  }
  const sheets = {
    "Projects": [
      ["Project Code", "Project Name", "Client", "Template", "Status", "Folder URL", "Created"],
      ["P-101", "Website Redesign", "Northwind", "Standard", "Ready", "", ""],
      ["P-102", "Spring Campaign", "Lakeside", "Marketing", "Draft", "", ""]
    ],
    "Folder Templates": [
      ["Template", "Path"],
      ["Standard", "01 Admin"], ["Standard", "02 Design/Drafts"], ["Standard", "02 Design/Final"], ["Standard", "03 Delivery"],
      ["Marketing", "Briefs"], ["Marketing", "Assets/Images"], ["Marketing", "Assets/Video"], ["Marketing", "Reports"]
    ]
  };
  Object.keys(sheets).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const rows = sheets[name];
    ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push(name + " sheet");
  });
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the folder and sheets already exist.");
  return created.length ? "created" : "skipped";
}
