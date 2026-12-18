/**
 * Optional setup for Project 65: creates the Pages sheet. Replace the
 * example addresses with pages of a site you own or may inspect.
 */
function setupPages() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Pages")) {
    console.log("Setup skipped: Pages already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Pages");
  sh.getRange(1, 1, 3, 1).setValues([
    ["URL"],
    ["https://www.example.com/"],
    ["https://www.example.com/about"],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Pages. Replace the addresses with your own pages, then run inspectPages().");
  return 2;
}
