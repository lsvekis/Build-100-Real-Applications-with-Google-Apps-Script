/**
 * Optional setup for Project 90. Creates the configuration sheets (Rules,
 * Steps, Roles, Templates), Requests with one practice request and History.
 * Every role is you; nothing is sent.
 */
function setupPlatform() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Requests")) {
    console.log("Setup skipped: Requests already exists.");
    return 0;
  }
  const me = Session.getActiveUser().getEmail() || "you@example.com";
  ss.insertSheet("Rules").getRange(1, 1, 3, 3).setValues([["Workflow", "Field", "Rule"], ["Purchase", "Title", "required"], ["Purchase", "Amount", "number>0"]]);
  ss.insertSheet("Steps").getRange(1, 1, 3, 3).setValues([["Workflow", "Role", "Condition"], ["Purchase", "Manager", "always"], ["Purchase", "Finance", "amount>1000"]]);
  ss.insertSheet("Roles").getRange(1, 1, 3, 2).setValues([["Role", "Email"], ["Manager", me], ["Finance", me]]);
  ss.insertSheet("Templates").getRange(1, 1, 5, 3).setValues([
    ["Key", "Subject", "Body"],
    ["approval", "Approval needed: {{ID}} {{Title}}", "Hi,\n\n{{Requester}} asks for approval of {{Workflow}} request {{ID}}: {{Title}} ({{Amount}}).\n\nWrite Approved or Rejected in the Decision column.\n\nOperations"],
    ["approved", "Approved: {{ID}} {{Title}}", "Hi,\n\nYour {{Workflow}} request {{ID}} ({{Title}}) is approved.\n\nOperations"],
    ["rejected", "Not approved: {{ID}} {{Title}}", "Hi,\n\nYour {{Workflow}} request {{ID}} ({{Title}}) was not approved.\n\nOperations"],
    ["changes", "Changes needed: {{ID}} {{Title}}", "Hi,\n\nPlease fix your {{Workflow}} request {{ID}}: {{Note}}.\n\nOperations"],
  ]);
  ss.insertSheet("Requests").getRange(1, 1, 2, 11).setValues([
    ["ID", "Workflow", "Requester", "Title", "Amount", "Details", "Status", "Step", "Approver", "Decision", "Note"],
    ["R-1", "Purchase", me, "Practice purchase", 1200, "", "", "", "", "", ""],
  ]);
  ss.insertSheet("History").getRange(1, 1, 1, 4).setValues([["Time", "ID", "Event", "Detail"]]);
  console.log("Created the configuration sheets, Requests and History. Process requests.");
  return 1;
}
