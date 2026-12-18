/**
 * Optional setup for Project 84. Creates a practice task list and the
 * Settings, Contacts and Interactions sheets with one practice contact that
 * uses your own address. Gmail is only read later; nothing is sent.
 */
function setupCrm() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Contacts")) {
    console.log("Setup skipped: Contacts already exists.");
    return 0;
  }
  const list = Tasks.Tasklists.insert({ title: "CRM follow-ups (practice)" });
  const me = Session.getActiveUser().getEmail() || "you@example.com";
  ss.insertSheet("Settings").getRange(1, 1, 3, 2).setValues([["Setting", "Value"], ["Task List ID", list.id], ["Follow-up days", 7]]);
  ss.insertSheet("Contacts").getRange(1, 1, 2, 10).setValues([
    ["ID", "Name", "Company", "Email", "Stage", "Owner", "Last Contact", "Next Follow-up", "Task ID", "Follow-up Status"],
    ["C-1", "Practice Contact", "Practice Company", me, "Lead", "You", "", "", "", ""],
  ]);
  ss.insertSheet("Interactions").getRange(1, 1, 1, 5).setValues([["Message ID", "Date", "Contact ID", "Direction", "Subject"]]);
  console.log("Created a practice task list and three sheets. Log emails, then schedule follow-ups.");
  return 1;
}
