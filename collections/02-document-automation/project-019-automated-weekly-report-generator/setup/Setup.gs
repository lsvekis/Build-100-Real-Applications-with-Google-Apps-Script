/**
 * Optional setup for Project 19. Creates, only if missing: a "Weekly Reports"
 * folder, the Metrics sheet and a Daily Metrics sheet with two weeks of sample
 * data for two teams (ending yesterday). The folder ID is saved in Script
 * Properties. It does not install the trigger: run installWeeklyTrigger()
 * yourself when you are ready. Nothing is deleted or shared.
 */
function setupWeeklyReport() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss.getSpreadsheetTimeZone();
  const created = [];

  if (!exists_(props.getProperty("WEEKLY_REPORTS_FOLDER_ID"), id => DriveApp.getFolderById(id))) {
    props.setProperty("WEEKLY_REPORTS_FOLDER_ID", DriveApp.createFolder("Weekly Reports").getId());
    created.push("folder");
  }
  if (!ss.getSheetByName("Metrics")) {
    const rows = [["Metric", "Column", "Aggregation", "Format", "Higher Is Better"],
      ["Orders", "Orders", "sum", "number", "yes"],
      ["Revenue", "Revenue", "sum", "money", "yes"],
      ["Support tickets", "Tickets", "sum", "number", "no"],
      ["Satisfaction", "Satisfaction", "average", "decimal", "yes"]];
    ss.insertSheet("Metrics").getRange(1, 1, rows.length, 5).setValues(rows);
    created.push("Metrics sheet");
  }
  if (!ss.getSheetByName("Daily Metrics")) {
    const rows = [["Date", "Team", "Orders", "Revenue", "Tickets", "Satisfaction"]];
    const [y, m, d] = Utilities.formatDate(new Date(), tz, "yyyy-M-d").split("-").map(Number);
    for (let i = 14; i >= 1; i--) {
      const day = new Date(y, m - 1, d - i);
      const north = 25 + (i * 7) % 11, south = 18 + (i * 5) % 9;
      rows.push([day, "North", north, north * 48, 6 + (i * 5) % 4, 4.2 + ((i * 3) % 5) / 10]);
      rows.push([day, "South", south, south * 52, 4 + (i * 3) % 5, 4.0 + ((i * 7) % 6) / 10]);
    }
    ss.insertSheet("Daily Metrics").getRange(1, 1, rows.length, 6).setValues(rows);
    created.push("Daily Metrics sheet");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: the folder and sheets already exist.");
  return created.length ? "created" : "skipped";
}

function exists_(id, open) {
  if (!id) return false;
  try {
    open(id);
    return true;
  } catch (e) {
    return false;
  }
}
