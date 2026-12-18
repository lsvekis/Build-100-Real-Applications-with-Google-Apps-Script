/**
 * Optional setup for Project 98. Creates Items (one practice item),
 * Workflows (one practice workflow), Actions (the registry's actions, only
 * require and check approved) and Orders. Run validateWorkflows next.
 */
function setupWorkflows() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Workflows")) {
    console.log("Setup skipped: Workflows already exists.");
    return 0;
  }
  const put = (name, rows) => ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  put("Items", [["ID", "Workflow", "Name", "Email", "Amount", "Route", "Status", "Done steps", "Log"], ["I-1", "purchase", "Practice item", Session.getActiveUser().getEmail() || "you@example.com", 25, "", "", 0, ""]]);
  put("Workflows", [["Workflow", "Step", "Action", "Field", "Value"], ["purchase", 1, "require", "Name", ""], ["purchase", 2, "check", "Amount", "max:1000"]]);
  put("Actions", [["Action", "Approved", "Note"], ["require", "Yes", ""], ["check", "Yes", ""], ["set", "No", ""], ["copyTo", "No", ""], ["stamp", "No", ""]]);
  put("Orders", [["ID", "Name", "Amount", "Route"]]);
  console.log("Created Items, Workflows, Actions and Orders. Run Validate workflows, then Run workflows.");
  return 1;
}
