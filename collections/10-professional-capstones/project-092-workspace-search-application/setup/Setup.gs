/**
 * Optional setup for Project 92. Creates the Sources and Search Log sheets.
 * No source is allowed until you add one: put a Drive folder ID or a Gmail
 * label name in Source and Yes in Allowed.
 */
function setupSearch() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Sources")) {
    console.log("Setup skipped: Sources already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Sources");
  sh.getRange(1, 1, 1, 4).setValues([["Kind", "Source", "Name", "Allowed"]]);
  sh.setFrozenRows(1);
  ss.insertSheet("Search Log").getRange(1, 1, 1, 4).setValues([["Time", "User", "Words", "Results"]]);
  console.log("Created Sources and Search Log. Add a Drive folder ID or a Gmail label per row with Allowed set to Yes.");
  return 1;
}
