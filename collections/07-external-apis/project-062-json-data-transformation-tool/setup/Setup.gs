/**
 * Optional setup for Project 62: creates Transform Settings and Mapping for
 * JSONPlaceholder's /users list (a free practice API with fictional people).
 * Run it once, then run exploreJson() and transformJson().
 */
function setupTransform() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Transform Settings")) {
    console.log("Setup skipped: Transform Settings already exists.");
    return 0;
  }
  ss.insertSheet("Transform Settings").getRange(1, 1, 3, 2).setValues([
    ["Setting", "Value"],
    ["Source URL", "https://jsonplaceholder.typicode.com/users"],
    ["Output Sheet", "Contacts"],
  ]);
  ss.insertSheet("Mapping").getRange(1, 1, 5, 3).setValues([
    ["Title", "Path", "Transform"],
    ["Name", "name", "text"],
    ["Email domain", "email", "domain"],
    ["City", "address.city", "upper"],
    ["Latitude", "address.geo.lat", "number"],
  ]);
  console.log("Created Transform Settings and Mapping. Run exploreJson() next.");
  return 2;
}
