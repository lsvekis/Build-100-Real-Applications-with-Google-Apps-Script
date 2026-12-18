/**
 * Optional setup for Project 49. Creates, only if missing, Deadline Settings
 * and a Deadlines sheet with two practice deadlines owned by you.
 */
function setupDeadlines() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let created = 0;
  if (!ss.getSheetByName("Deadline Settings")) {
    ss.insertSheet("Deadline Settings").getRange(1, 1, 3, 2).setValues([["Setting", "Value"], ["Reminder Days", 7], ["Calendar ID", ""]]);
    created++;
  }
  if (!ss.getSheetByName("Deadlines")) {
    const now = new Date();
    const me = Session.getActiveUser().getEmail() || "you@example.com";
    const sh = ss.insertSheet("Deadlines");
    sh.getRange(1, 1, 3, 8).setValues([
      ["Deadline ID", "Item", "Owner", "Due", "Status", "Calendar Event ID", "Last Reminder", "Notes"],
      ["P-1", "Practice deadline (safe to delete)", me, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2), "Open", "", "", ""],
      ["P-2", "Practice overdue item", me, new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1), "Open", "", "", ""],
    ]);
    sh.setFrozenRows(1);
    created++;
  }
  console.log(created ? "Created " + created + " sheet(s)." : "Setup skipped: the sheets already exist.");
  return created;
}
