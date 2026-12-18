/**
 * Optional setup for Project 51: creates a Tasks sheet with five practice
 * tasks (two overdue) if it does not exist yet. Reload the spreadsheet
 * afterwards to see the Task Tools menu.
 */
function setupTasks() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Tasks")) {
    console.log("Setup skipped: Tasks already exists.");
    return 0;
  }
  const now = new Date();
  const day = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  const sh = ss.insertSheet("Tasks");
  sh.getRange(1, 1, 6, 5).setValues([
    ["Task #", "Task", "Owner", "Due", "Status"],
    ["T-1", "Send agenda", "Ana", day(-2), "Open"],
    ["T-2", "Book room", "Ben", day(3), "Open"],
    ["T-3", "Order coffee", "Ana", day(-1), "Open"],
    ["T-4", "Print badges", "Ben", day(-3), "Done"],
    ["T-5", "Write thank-you note", "", "", "Open"],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Tasks with 5 practice tasks. Reload the spreadsheet to see the Task Tools menu.");
  return 5;
}
