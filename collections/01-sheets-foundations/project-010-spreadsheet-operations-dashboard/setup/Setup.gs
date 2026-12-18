/**
 * Optional setup for Project 10. Creates Orders and Tickets sheets with
 * sample data, only for sheets that do not exist yet. Change the dates to
 * the current month to see revenue in a real spreadsheet.
 */
function setupOperations() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const d = (month, day) => new Date(2026, month - 1, day);
  const sheets = {
    Orders: [
      ["Order ID", "Date", "Customer", "Region", "Amount", "Status"],
      ["O-0999", d(2, 27), "Birch Ltd", "West", 1800, "Shipped"],
      ["O-1001", d(3, 2), "Acme Co", "East", 2400, "Shipped"],
      ["O-1002", d(3, 4), "Birch Ltd", "West", 1250, "Shipped"],
      ["O-1003", d(3, 5), "Cobalt Inc", "East", 980, "Cancelled"],
      ["O-1004", d(3, 9), "Delta LLC", "North", 3100, "Processing"],
      ["O-1005", d(3, 11), "Acme Co", "East", 1500, "Shipped"],
      ["O-1006", d(3, 13), "Echo Group", "West", "", "Processing"],
      ["O-1007", d(3, 14), "Fjord AS", "North", 760, "Shiped"]
    ],
    Tickets: [
      ["Ticket ID", "Opened", "Customer", "Priority", "Status"],
      ["T-501", d(3, 3), "Acme Co", "High", "Open"],
      ["T-502", d(3, 8), "Birch Ltd", "Low", "Closed"],
      ["T-503", d(3, 10), "Delta LLC", "Medium", "Open"],
      ["T-504", d(3, 12), "Echo Group", "High", "In progress"],
      ["T-505", d(3, 15), "Cobalt Inc", "Urgent", "Open"]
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
