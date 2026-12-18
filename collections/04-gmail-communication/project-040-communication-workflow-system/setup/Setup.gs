/**
 * Optional setup for Project 40. Creates, only if missing, the six workflow
 * sheets with one practice contact (you), one unapproved template and one
 * campaign waiting for approval. Approve the template and the campaign
 * yourself before preparing drafts. Nothing is sent.
 */
function setupWorkflow() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const me = Session.getEffectiveUser().getEmail();
  const sheets = {
    "Contacts": [["Email", "First Name", "Last Name", "Company", "Segment", "Opted Out"], [me, "Practice", "Person", "Practice Co", "Practice", ""]],
    "Templates": [["Template ID", "Subject", "Body", "Approved"], ["T-HELLO", "Hello from {{Company}}", "Hi {{First Name}},\n\nThis is a practice message.\n", ""]],
    "Campaigns": [["Campaign", "Template", "Segment", "Status", "Approved By"], ["PRACTICE-1", "T-HELLO", "Practice", "Draft", ""]],
    "Outbox": [["Campaign", "Email", "Name", "Subject", "Draft ID", "Status", "Prepared At", "Last Checked"]],
    "Audit Log": [["Time", "User", "Action", "Campaign", "Details"]],
    "Workflow Settings": [["Setting", "Value"], ["Max Drafts Per Run", 20]]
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
