/**
 * Optional setup for Project 66: creates the Cities sheet with three cities.
 * Run it once, then run buildBriefing().
 */
function setupCities() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Cities")) {
    console.log("Setup skipped: Cities already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Cities");
  sh.getRange(1, 1, 4, 3).setValues([
    ["City", "Country code", "Currency"],
    ["Lisbon", "PT", "EUR"],
    ["London", "GB", "GBP"],
    ["New York", "US", "USD"],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Cities. Run buildBriefing() next.");
  return 3;
}
