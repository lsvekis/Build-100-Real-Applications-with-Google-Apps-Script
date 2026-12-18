/**
 * Optional setup for Project 52: creates an Actions sheet with four practice
 * actions if it does not exist yet. Reload the spreadsheet afterwards to see
 * the Actions menu, then choose Open the sidebar.
 */
function setupActions() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Actions")) {
    console.log("Setup skipped: Actions already exists.");
    return 0;
  }
  const now = new Date();
  const day = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  const sh = ss.insertSheet("Actions");
  sh.getRange(1, 1, 5, 5).setValues([
    ["ID", "Action", "Owner", "Due", "Status"],
    ["A-1", "Book venue", "Ana", day(2), "Open"],
    ["A-2", "Send invitations", "Ben", day(-1), "Open"],
    ["A-3", "Order catering", "Ana", day(4), "Open"],
    ["A-4", "Print name tags", "Ben", "", "Done"],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Actions with 4 practice actions. Reload the spreadsheet and choose Actions → Open the sidebar.");
  return 4;
}
