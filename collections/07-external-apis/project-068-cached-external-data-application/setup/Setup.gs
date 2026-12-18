/**
 * Optional setup for Project 68: creates the Places sheet with five rows
 * (two repeated). Run it once, then run enrichPlaces() twice and compare
 * the logs.
 */
function setupPlaces() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Places")) {
    console.log("Setup skipped: Places already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Places");
  sh.getRange(1, 1, 6, 6).setValues([
    ["Place", "Country code", "Latitude", "Longitude", "Time zone", "Source"],
    ["Toronto", "CA", "", "", "", ""],
    ["Lisbon", "PT", "", "", "", ""],
    ["Toronto", "CA", "", "", "", ""],
    ["London", "GB", "", "", "", ""],
    ["Lisbon", "PT", "", "", "", ""],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Places. Run enrichPlaces() twice and compare the logs.");
  return 5;
}
