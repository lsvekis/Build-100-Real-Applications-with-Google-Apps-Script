/**
 * Optional setup for Project 42. Creates, only if missing, a Processing Rules
 * sheet and a practice "Form Responses 1" sheet with two responses, so you can
 * try the processor before linking a real form. With a real form, link it to
 * this spreadsheet (Responses → Link to Sheets) and delete the practice sheet.
 */
function setupRequests() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const me = Session.getEffectiveUser().getEmail();
  const now = new Date();
  const inDays = n => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  const sheets = {
    "Processing Rules": [["Setting", "Value"], ["Request Types", "Laptop; Monitor; Headset; Software licence"], ["Max Quantity", 10], ["Lead Days", 3], ["Email Domain", me.split("@")[1]]],
    "Form Responses 1": [["Timestamp", "Email Address", "Full Name", "Team", "Request Type", "Quantity", "Needed By"],
      [now, me, "Practice Person", "Sales", "Monitor", 1, inDays(7)],
      [new Date(now.getTime() - 60000), me, "Practice Person", "Sales", "Tablet", 1, inDays(1)]],
  };
  const created = [];
  Object.keys(sheets).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const rows = sheets[name];
    ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push(name);
  });
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: everything already exists.");
  return created.length ? "created" : "skipped";
}
