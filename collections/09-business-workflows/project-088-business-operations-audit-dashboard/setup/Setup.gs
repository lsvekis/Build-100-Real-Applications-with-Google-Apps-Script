/**
 * Optional setup for Project 88. Creates the Settings and Audit Log sheets
 * and writes a few practice rows with logAction_, the same helper your own
 * workflows can call.
 */
function setupAudit() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Audit Log")) {
    console.log("Setup skipped: Audit Log already exists.");
    return 0;
  }
  ss.insertSheet("Settings").getRange(1, 1, 2, 2).setValues([["Setting", "Value"], ["Stale hours", 72]]);
  ss.insertSheet("Audit Log").getRange(1, 1, 1, 7).setValues([["Time", "Workflow", "Run ID", "Record", "Action", "Result", "Message"]]);
  logAction_("Practice", "run-1", "R-1", "check", "Success", "");
  logAction_("Practice", "run-1", "R-2", "check", "Failed", "Value missing: amount");
  console.log("Created Settings and Audit Log with two practice rows. Build the dashboard.");
  return 1;
}
