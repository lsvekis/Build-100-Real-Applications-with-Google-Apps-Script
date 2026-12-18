/**
 * Optional setup for Project 58: creates a Resources sheet with practice
 * entries (placeholder links) and a Managers sheet with your own email, if they
 * do not exist yet. Replace the placeholder links with real document links.
 */
function setupResources() {
  const ss = SpreadsheetApp.getActive();
  let created = 0;
  if (!ss.getSheetByName("Resources")) {
    const now = new Date();
    const sh = ss.insertSheet("Resources");
    sh.getRange(1, 1, 5, 9).setValues([
      ["ID", "Title", "Type", "Audience", "Topic", "URL", "Status", "Updated", "Summary"],
      ["R-01", "Expense policy", "Policy", "All staff", "Finance", "https://docs.google.com/document/d/REPLACE-ME", "Approved", now, "How to claim travel and meal expenses."],
      ["R-02", "Onboarding guide", "Guide", "All staff", "People", "https://docs.google.com/document/d/REPLACE-ME", "Approved", now, "First week checklist for new staff."],
      ["R-03", "Budget template", "Template", "Managers", "Finance", "https://docs.google.com/spreadsheets/d/REPLACE-ME", "Approved", now, "Quarterly budget planning sheet."],
      ["R-04", "Remote work policy", "Policy", "All staff", "People", "https://docs.google.com/document/d/REPLACE-ME", "Draft", now, "Under review: not shown in the portal."],
    ]);
    sh.setFrozenRows(1);
    created++;
  }
  if (!ss.getSheetByName("Managers")) {
    const m = ss.insertSheet("Managers");
    m.getRange(1, 1, 2, 1).setValues([["Manager email"], [Session.getActiveUser().getEmail()]]);
    created++;
  }
  console.log(created ? "Created " + created + " sheet(s). Deploy → Test deployments to open the portal." : "Setup skipped: Resources and Managers already exist.");
  return created;
}
