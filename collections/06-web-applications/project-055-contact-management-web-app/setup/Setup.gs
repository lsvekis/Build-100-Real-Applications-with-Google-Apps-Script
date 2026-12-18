/**
 * Optional setup for Project 55: creates a Contacts sheet with three practice
 * contacts (example.com addresses) if it does not exist yet. Then deploy the
 * project as a web app (Deploy → Test deployments to try it first).
 */
function setupContacts() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Contacts")) {
    console.log("Setup skipped: Contacts already exists.");
    return 0;
  }
  const now = new Date();
  const sh = ss.insertSheet("Contacts");
  sh.getRange(1, 1, 4, 7).setValues([
    ["ID", "Name", "Email", "Phone", "Company", "Tags", "Updated"],
    ["C-1", "Ana Silva", "ana.silva@example.com", "416-555-0101", "Northwind", "client", now],
    ["C-2", "Ben Okafor", "ben@example.com", "", "Contoso", "supplier", now],
    ["C-3", "Keiko Tanaka", "keiko@example.org", "", "Fabrikam", "client, vip", now],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Contacts with 3 practice contacts. Deploy → Test deployments to open the web app.");
  return 3;
}
