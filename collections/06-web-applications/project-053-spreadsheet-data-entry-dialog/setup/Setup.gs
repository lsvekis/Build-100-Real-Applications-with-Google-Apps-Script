/**
 * Optional setup for Project 53: creates the Categories and Expenses sheets
 * if they do not exist yet. Reload the spreadsheet afterwards to see the
 * Expenses menu, then choose New expense….
 */
function setupExpenses() {
  const ss = SpreadsheetApp.getActive();
  let created = 0;
  if (!ss.getSheetByName("Categories")) {
    const list = ss.insertSheet("Categories");
    list.getRange(1, 1, 6, 1).setValues([["Category"], ["Travel"], ["Meals"], ["Supplies"], ["Software"], ["Training"]]);
    created++;
  }
  if (!ss.getSheetByName("Expenses")) {
    const sh = ss.insertSheet("Expenses");
    sh.getRange(1, 1, 1, 7).setValues([["Date", "Employee", "Category", "Amount", "Description", "Receipt", "Entered by"]]);
    sh.setFrozenRows(1);
    created++;
  }
  console.log(created ? "Created " + created + " sheet(s). Reload the spreadsheet and choose Expenses → New expense…." : "Setup skipped: Categories and Expenses already exist.");
  return created;
}
