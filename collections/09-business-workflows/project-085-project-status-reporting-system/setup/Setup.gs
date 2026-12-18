/**
 * Optional setup for Project 85. Creates a practice Drive folder for the
 * reports and the Settings, Projects, Milestones and Report Log sheets with
 * one practice project. Nothing is shared.
 */
function setupProjects() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Projects")) {
    console.log("Setup skipped: Projects already exists.");
    return 0;
  }
  const folder = DriveApp.createFolder("Status reports (practice)");
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  ss.insertSheet("Settings").getRange(1, 1, 2, 2).setValues([["Setting", "Value"], ["Reports Folder ID", folder.getId()]]);
  ss.insertSheet("Projects").getRange(1, 1, 2, 10).setValues([
    ["ID", "Project", "Owner", "Due", "Status", "Done %", "Next Milestone", "Next Due", "Overdue", "Health"],
    ["P-1", "Practice project", "You", day(30), "Active", "", "", "", "", ""],
  ]);
  ss.insertSheet("Milestones").getRange(1, 1, 3, 5).setValues([
    ["Project ID", "Milestone", "Due", "Completed", "Owner"],
    ["P-1", "Plan agreed", day(-2), "", "You"],
    ["P-1", "First version", day(5), "", "You"],
  ]);
  ss.insertSheet("Report Log").getRange(1, 1, 1, 3).setValues([["Week", "Document ID", "Created"]]);
  console.log("Created Status reports (practice) and four sheets. Update health, then create the weekly report.");
  return 1;
}
