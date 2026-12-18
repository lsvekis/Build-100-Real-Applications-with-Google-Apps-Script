/**
 * Optional setup for Project 05. Creates a "Contacts" sheet with sample data
 * (including duplicates) only if it does not exist yet.
 */
function setupContacts() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName("Contacts")) {
    console.log('Setup skipped: a "Contacts" sheet already exists, so nothing was changed.');
    return "skipped";
  }
  const data = [
    ["Name", "Email", "City"],
    ["Ada Lovelace", "ada@example.com", "London"],
    ["Grace Hopper", "grace@example.com", "New York"],
    ["ada lovelace", " ADA@example.com ", "London"],
    ["Linus Torvalds", "", "Helsinki"],
    ["Margaret Hamilton", "margaret@example.com", "Boston"],
    ["linus  torvalds", "", "helsinki"],
    ["A. Lovelace", "ada@example.com", "Paris"]
  ];
  const sheet = ss.insertSheet("Contacts");
  sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
  sheet.setFrozenRows(1);
  console.log('Created "Contacts" with ' + (data.length - 1) + " sample records.");
  return "created";
}
