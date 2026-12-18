/**
 * Optional setup for Project 57: creates a Sales sheet with eight practice
 * orders in the last three months if it does not exist yet. Then deploy the
 * project as a web app (Deploy → Test deployments to try it first).
 */
function setupSales() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Sales")) {
    console.log("Setup skipped: Sales already exists.");
    return 0;
  }
  const now = new Date();
  const day = (m, d) => new Date(now.getFullYear(), now.getMonth() - m, d);
  const sh = ss.insertSheet("Sales");
  sh.getRange(1, 1, 9, 5).setValues([
    ["Date", "Region", "Product", "Units", "Revenue"],
    [day(2, 8), "North", "Widgets", 10, 500],
    [day(2, 15), "South", "Gadgets", 4, 360],
    [day(1, 3), "North", "Gadgets", 5, 450],
    [day(1, 11), "West", "Widgets", 12, 600],
    [day(1, 19), "South", "Widgets", 8, 400],
    [day(0, 2), "North", "Widgets", 7, 350],
    [day(0, 9), "West", "Gadgets", 3, 270],
    [day(0, 12), "East", "Cables", 15, 150],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Sales with 8 practice orders. Deploy → Test deployments to open the dashboard.");
  return 8;
}
