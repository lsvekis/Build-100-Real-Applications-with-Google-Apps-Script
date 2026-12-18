/**
 * Optional setup for Project 96. Creates Sales (with a few practice rows),
 * Metrics and Reports. Create a folder for reports yourself and put its ID
 * in the REPORT_FOLDER_ID Script Property.
 */
function setupReporting() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Metrics")) {
    console.log("Setup skipped: Metrics already exists.");
    return 0;
  }
  const day = (k) => new Date(Date.now() - k * 86400000);
  const put = (name, rows) => ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  put("Sales", [["Date", "Region", "Product", "Units", "Revenue"], [day(3), "North", "Practice item", 10, 1000], [day(2), "South", "Practice item", 5, 500], [day(10), "North", "Practice item", 8, 800]]);
  put("Metrics", [["Metric ID", "Label", "Column", "Aggregate", "Target"], ["M1", "Revenue", "Revenue", "sum", 1200], ["M2", "Units sold", "Units", "sum", ""], ["M3", "Orders", "Revenue", "count", ""]]);
  put("Reports", [["Week starting", "Doc ID", "AI summary", "Tokens", "Built"]]);
  console.log("Created Sales, Metrics and Reports. Add REPORT_FOLDER_ID in Script Properties, then run Build this week's report.");
  return 1;
}
