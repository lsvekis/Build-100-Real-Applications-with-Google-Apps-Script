/**
 * Optional setup for Project 47. Creates, only if missing, Task Settings and a
 * Task Sheet with two practice rows. The task list itself is created by
 * syncTasks() when Create List If Missing is Yes.
 */
function setupTaskSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let created = 0;
  if (!ss.getSheetByName("Task Settings")) {
    ss.insertSheet("Task Settings").getRange(1, 1, 3, 2).setValues([["Setting", "Value"], ["Task List", "Practice Task Sheet"], ["Create List If Missing", "Yes"]]);
    created++;
  }
  if (!ss.getSheetByName("Task Sheet")) {
    const now = new Date();
    const sh = ss.insertSheet("Task Sheet");
    sh.getRange(1, 1, 3, 9).setValues([
      ["Task Key", "Title", "Owner", "Due", "Notes", "Done", "Task ID", "Sync Status", "Last Synced"],
      ["P-1", "Try the Task Sheet", "You", new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2), "Practice task from Project 47", "", "", "", ""],
      ["P-2", "Mark me done in Google Tasks", "You", "", "", "", "", "", ""],
    ]);
    sh.setFrozenRows(1);
    created++;
  }
  console.log(created ? "Created " + created + " sheet(s). Run syncTasks to create the practice tasks." : "Setup skipped: the sheets already exist.");
  return created;
}
