/**
 * Optional setup for Project 06. Creates Products and Movements sheets with
 * sample data, only for sheets that do not exist yet.
 */
function setupInventory() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = {
    Products: [
      ["SKU", "Product", "Opening Stock", "Reorder Point", "Target Stock", "Avg Daily Usage"],
      ["P-100", "Printer Paper", 40, 20, 100, 5],
      ["P-200", "Toner", 6, 4, 12, 0.5],
      ["P-300", "Pens", 120, 50, 200, 10],
      ["P-400", "Staples", 10, 5, 30, 1]
    ],
    Movements: [
      ["Date", "SKU", "Type", "Qty"],
      [new Date(2026, 2, 9), "P-100", "OUT", 15],
      [new Date(2026, 2, 10), "P-300", "OUT", 80],
      [new Date(2026, 2, 11), "P-200", "OUT", 3],
      [new Date(2026, 2, 12), "P-100", "IN", 10],
      [new Date(2026, 2, 13), "P-400", "OUT", 10],
      [new Date(2026, 2, 13), "P-999", "OUT", 2],
      [new Date(2026, 2, 14), "P-300", "RETURN", 5]
    ]
  };
  const created = [];
  Object.keys(sheets).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const data = sheets[name];
    ss.insertSheet(name).getRange(1, 1, data.length, data[0].length).setValues(data);
    created.push(name);
  });
  console.log(created.length ? "Created " + created.join(" and ") + "." : "Setup skipped: both sheets already exist, so nothing was changed.");
  return created.length ? "created" : "skipped";
}
