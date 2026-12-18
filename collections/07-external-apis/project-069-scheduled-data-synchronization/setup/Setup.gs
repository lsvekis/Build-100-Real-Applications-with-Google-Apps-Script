/**
 * Optional setup for Project 69. The first syncNow() creates the Todos
 * sheet by itself, so this only explains the next steps.
 */
function setupSync() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Todos")) {
    console.log("Setup skipped: Todos already exists.");
    return 0;
  }
  console.log("Run syncNow() once to create Todos. Run it again: nothing is duplicated. Then use installHourlySync() if you want it hourly.");
  return 1;
}
