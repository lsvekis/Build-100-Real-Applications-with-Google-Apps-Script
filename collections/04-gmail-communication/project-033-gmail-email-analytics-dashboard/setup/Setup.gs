/**
 * Optional setup for Project 33. Creates, only if missing, the Analytics
 * Settings sheet with a search for your inbox over the last 30 days and your
 * own domain as the team domain. Change the Query to a label your team uses.
 * The mailbox is only read.
 */
function setupAnalytics() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName("Analytics Settings")) {
    console.log("Setup skipped: everything already exists.");
    return "skipped";
  }
  const domain = Session.getEffectiveUser().getEmail().split("@").pop();
  const rows = [["Setting", "Value"], ["Query", "in:inbox newer_than:30d"], ["Team Domain", domain], ["Max Threads", 50]];
  ss.insertSheet("Analytics Settings").getRange(1, 1, rows.length, 2).setValues(rows);
  console.log("Created Analytics Settings.");
  return "created";
}
