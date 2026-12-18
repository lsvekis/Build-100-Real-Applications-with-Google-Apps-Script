/**
 * Optional setup for Project 08. Creates Expenses and Budgets sheets with
 * sample data, only for sheets that do not exist yet.
 */
function setupBudget() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = {
    Expenses: [
      ["Date", "Description", "Amount", "Category"],
      [new Date(2026, 1, 27), "Grocery run (February)", 70, ""],
      [new Date(2026, 2, 2), "FreshMart grocery", 85.4, ""],
      [new Date(2026, 2, 3), "Cafe Luna", 12.5, ""],
      [new Date(2026, 2, 5), "Uber to airport", 38, ""],
      [new Date(2026, 2, 6), "City Hydro", 96.2, "Utilities"],
      [new Date(2026, 2, 8), "Supermarket weekly shop", 132.75, ""],
      [new Date(2026, 2, 9), "Pizza night", 41, ""],
      [new Date(2026, 2, 10), "Concert tickets", 60, ""],
      [new Date(2026, 2, 11), "Gas station fuel", 55.3, ""],
      [new Date(2026, 2, 11), "Bus pass top-up", 20, ""],
      [new Date(2026, 2, 12), "Restaurant birthday dinner", 98, ""],
      [new Date(2026, 2, 13), "Internet bill", 75, ""],
      [new Date(2026, 2, 14), "Birthday gift", 25, "Gifts"],
      [new Date(2026, 2, 15), "Refund pending", "n/a", ""]
    ],
    Budgets: [
      ["Category", "Monthly Budget"],
      ["Groceries", 400],
      ["Dining", 150],
      ["Transport", 120],
      ["Utilities", 200]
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
