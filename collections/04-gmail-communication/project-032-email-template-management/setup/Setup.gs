/**
 * Optional setup for Project 32. Creates, only if missing, the Templates,
 * Variables, Contacts and Template Settings sheets with practice content. The
 * practice contact uses your own address. Nothing is sent or deleted.
 */
function setupTemplates() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const me = Session.getEffectiveUser().getEmail();
  const sheets = {
    "Templates": [["Template", "Category", "Subject", "Body", "Status", "Owner"],
      ["Welcome", "Onboarding", "Welcome, {{first_name}}", "Hi {{first_name}},\n\nThanks for choosing us, {{company}}.\n\n{{agent}}", "Active", "Practice"],
      ["Payment reminder", "Billing", "Payment reminder", "Hi {{first_name}}, we have not received {{amount_due}} yet.", "Active", "Practice"]],
    "Variables": [["Variable", "Source Column", "Default", "Format"], ["first_name", "Name", "there", "first word"], ["company", "Company", "your team", "text"], ["agent", "", "Customer Success", "text"]],
    "Contacts": [["Name", "Email", "Company"], ["Practice Person", me, "Practice Co"]],
    "Template Settings": [["Setting", "Value"], ["Template", "Welcome"], ["Contact Email", me]]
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
