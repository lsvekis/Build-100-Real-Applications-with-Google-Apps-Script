/**
 * Optional setup for Project 56: creates the Items sheet with four practice
 * items and an empty Movements log if they do not exist yet. Then deploy the
 * project as a web app (Deploy → Test deployments to try it first).
 */
function setupInventory() {
  const ss = SpreadsheetApp.getActive();
  let created = 0;
  if (!ss.getSheetByName("Items")) {
    const sh = ss.insertSheet("Items");
    sh.getRange(1, 1, 5, 6).setValues([
      ["SKU", "Name", "Category", "Qty", "Reorder at", "Location"],
      ["CBL-101", "USB-C cable 1 m", "Cables", 42, 20, "A1"],
      ["KBD-210", "Wireless keyboard", "Peripherals", 6, 8, "B2"],
      ["MON-300", "27-inch monitor", "Displays", 12, 4, "C1"],
      ["MSE-115", "Optical mouse", "Peripherals", 3, 10, "B2"],
    ]);
    sh.setFrozenRows(1);
    created++;
  }
  if (!ss.getSheetByName("Movements")) {
    const log = ss.insertSheet("Movements");
    log.getRange(1, 1, 1, 6).setValues([["Date", "SKU", "Change", "Reason", "By", "Balance"]]);
    log.setFrozenRows(1);
    created++;
  }
  console.log(created ? "Created " + created + " sheet(s). Deploy → Test deployments to open the web app." : "Setup skipped: Items and Movements already exist.");
  return created;
}
