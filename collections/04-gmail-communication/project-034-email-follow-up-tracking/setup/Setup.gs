/**
 * Optional setup for Project 34. Creates, only if missing, the Gmail label
 * Follow-up, the Follow-Ups sheet with its headers and the Follow-Up Settings
 * sheet. Add the label to a few conversations in Gmail, then run
 * syncFollowUps. Nothing is sent or deleted.
 */
function setupFollowUps() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const created = [];
  if (!GmailApp.getUserLabelByName("Follow-up")) {
    GmailApp.createLabel("Follow-up");
    created.push("Gmail label Follow-up");
  }
  if (!ss.getSheetByName("Follow-Ups")) {
    ss.insertSheet("Follow-Ups").getRange(1, 1, 1, 10).setValues([["Contact", "Email", "Topic", "Thread ID", "Last Contact", "Last From", "Follow-Up Days", "Due", "Status", "Follow-Up Draft"]]);
    created.push("Follow-Ups sheet");
  }
  if (!ss.getSheetByName("Follow-Up Settings")) {
    const rows = [["Setting", "Value"], ["Label", "Follow-up"], ["Default Days", 3], ["Message", "Hi {{First Name}},\n\nJust following up on {{Topic}}. Is there anything you need from me?\n\nThanks"]];
    ss.insertSheet("Follow-Up Settings").getRange(1, 1, rows.length, 2).setValues(rows);
    created.push("Follow-Up Settings sheet");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: everything already exists.");
  return created.length ? "created" : "skipped";
}
