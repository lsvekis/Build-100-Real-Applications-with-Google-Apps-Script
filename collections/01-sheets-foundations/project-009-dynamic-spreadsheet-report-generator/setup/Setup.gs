/**
 * Optional setup for Project 09. Creates Sales and Report Settings sheets with
 * sample data, only for sheets that do not exist yet.
 */
function setupReportGenerator() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const d = (month, day) => new Date(2026, month - 1, day);
  const sheets = {
    Sales: [
      ["Date", "Region", "Category", "Rep", "Amount"],
      [d(2, 26), "East", "Hardware", "Ana", 400],
      [d(3, 2), "East", "Software", "Ana", 1200],
      [d(3, 3), "West", "Hardware", "Ben", 300],
      [d(3, 4), "East", "Hardware", "Cara", 80],
      [d(3, 5), "North", "Services", "Dev", 950],
      [d(3, 6), "West", "Software", "Ben", 640],
      [d(3, 9), "East", "Services", "Cara", 220],
      [d(3, 10), "West", "Hardware", "Ana", 150],
      [d(3, 12), "East", "Software", "Ana", 500],
      [d(3, 15), "west", "Services", "Ben", 410],
      [d(3, 16), "East", "Software", "Cara", 700]
    ],
    "Report Settings": [
      ["Setting", "Value"],
      ["Start Date", d(3, 1)],
      ["End Date", d(3, 15)],
      ["Region", "East, West"],
      ["Category", ""],
      ["Min Amount", 100],
      ["Group By", "Rep"]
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
