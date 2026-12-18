/**
 * Optional setup for Project 63: creates the Locations sheet with three
 * Canadian cities. Run it once, then run refreshWeather().
 */
function setupLocations() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Locations")) {
    console.log("Setup skipped: Locations already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Locations");
  sh.getRange(1, 1, 4, 3).setValues([
    ["Name", "Latitude", "Longitude"],
    ["Toronto", 43.6532, -79.3832],
    ["Halifax", 44.6488, -63.5752],
    ["Calgary", 51.0447, -114.0719],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Locations. Run refreshWeather() next.");
  return 3;
}
