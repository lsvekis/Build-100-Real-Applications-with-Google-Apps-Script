/**
 * Optional setup for Project 31. Creates, only if missing, the Recipients and
 * Message Settings sheets with three practice rows. Use your own address for
 * the practice rows so any draft you send by mistake reaches only you.
 * Nothing is sent and nothing is deleted.
 */
function setupDraftBuilder() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const me = Session.getEffectiveUser().getEmail();
  const created = [];
  if (!ss.getSheetByName("Recipients")) {
    const rows = [["Name", "Email", "Company", "Plan", "Renewal Date", "Draft Status", "Draft ID"],
      ["Practice Person", me, "Practice Co", "Pro", new Date(2026, 3, 1), "", ""],
      ["Second Practice", me, "Example Ltd", "Basic", new Date(2026, 3, 15), "", ""],
      ["", "not-an-email", "Broken Row Inc", "Pro", new Date(2026, 4, 1), "", ""]];
    const sheet = ss.insertSheet("Recipients");
    sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    sheet.getRange(2, 5, rows.length - 1, 1).setNumberFormat("yyyy-mm-dd");
    created.push("Recipients sheet");
  }
  if (!ss.getSheetByName("Message Settings")) {
    const rows = [["Setting", "Value"],
      ["Subject", "Your {{Plan}} plan renews on {{Renewal Date}}"],
      ["Body", "Hi {{First Name}},\n\nYour {{Plan}} plan for {{Company}} renews on {{Renewal Date}}. Reply to this email if you would like to change plans before then.\n\nThanks,\nCustomer Success"],
      ["Max Drafts", 20],
      ["CC", ""]];
    ss.insertSheet("Message Settings").getRange(1, 1, rows.length, 2).setValues(rows);
    created.push("Message Settings sheet");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: everything already exists.");
  return created.length ? "created" : "skipped";
}
