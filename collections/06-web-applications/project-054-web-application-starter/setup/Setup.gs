/**
 * Optional setup for Project 54: creates a Schedule sheet with four practice
 * sessions in the coming days if it does not exist yet. Then deploy the
 * project as a web app (Deploy → Test deployments to try it first).
 */
function setupSchedule() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Schedule")) {
    console.log("Setup skipped: Schedule already exists.");
    return 0;
  }
  const now = new Date();
  const day = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  const sh = ss.insertSheet("Schedule");
  sh.getRange(1, 1, 5, 5).setNumberFormat("@").setValues([
    ["Date", "Time", "Session", "Room", "Host"],
    ["", "10:00", "Design review", "Room 2", "Ben"],
    ["", "13:00", "Accessibility workshop", "Room 3", "Dana"],
    ["", "09:30", "Customer interviews", "Online", "Ana"],
    ["", "15:30", "Weekly stand-up", "Room 1", "Keiko"],
  ]);
  sh.getRange(2, 1, 4, 1).setNumberFormat("yyyy-mm-dd").setValues([[day(1)], [day(3)], [day(8)], [day(7)]]);
  sh.setFrozenRows(1);
  console.log("Created Schedule with 4 practice sessions. Deploy → Test deployments to open the web app.");
  return 4;
}
