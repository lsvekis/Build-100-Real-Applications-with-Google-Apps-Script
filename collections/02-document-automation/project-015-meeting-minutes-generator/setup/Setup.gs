/**
 * Optional setup for Project 15. Creates the Meetings, Notes and Action Items
 * sheets with sample data, only if they are missing. Minutes documents are
 * created later by generateMinutes() in My Drive. Nothing is deleted or shared.
 */
function setupMinutes() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];
  const d = (month, day) => new Date(2026, month - 1, day);
  const sheets = {
    "Meetings": [
      ["Meeting ID", "Title", "Date", "Attendees", "Status", "Minutes URL"],
      ["M-101", "Weekly Product Sync", d(3, 16), "Ana Silva, Ben Okafor, Cara Nguyen", "", ""],
      ["M-102", "Budget Review", d(3, 17), "Dev Patel; Eve Martin", "", ""]
    ],
    "Notes": [
      ["Meeting ID", "Type", "Text", "Owner", "Due"],
      ["M-101", "Discussion", "Release 2.3 is on track for April.", "", ""],
      ["M-101", "Decision", "Move the beta to March 30.", "", ""],
      ["M-101", "Action", "Update the release notes", "Ben Okafor", d(3, 20)],
      ["M-101", "", "Action: Book the demo room", "Cara Nguyen", d(3, 19)],
      ["M-102", "", "Decision: Freeze new travel until April.", "", ""],
      ["M-102", "Action", "Send the revised forecast", "Eve Martin", d(3, 24)]
    ],
    "Action Items": [["Meeting ID", "Action", "Owner", "Due", "Status"]]
  };
  Object.keys(sheets).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const rows = sheets[name];
    ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push(name);
  });
  console.log(created.length ? "Created sheets: " + created.join(", ") + "." : "Setup skipped: the sheets already exist.");
  return created.length ? "created" : "skipped";
}
