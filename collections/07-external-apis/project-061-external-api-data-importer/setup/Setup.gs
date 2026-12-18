/**
 * Optional setup for Project 61: creates the Import Settings sheet pointing at
 * JSONPlaceholder's /users list (a free practice API with fictional people).
 * Run it once, then run importData().
 */
function setupImport() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Import Settings")) {
    console.log("Setup skipped: Import Settings already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Import Settings");
  sh.getRange(1, 1, 5, 2).setValues([
    ["Setting", "Value"],
    ["Source URL", "https://jsonplaceholder.typicode.com/users"],
    ["Target Sheet", "Users"],
    ["Columns", "id, name, username, email, address.city, company.name"],
    ["Records Path", ""],
  ]);
  sh.setFrozenRows(1);
  sh.autoResizeColumns(1, 2);
  console.log("Created Import Settings. Run importData() next.");
  return 4;
}
