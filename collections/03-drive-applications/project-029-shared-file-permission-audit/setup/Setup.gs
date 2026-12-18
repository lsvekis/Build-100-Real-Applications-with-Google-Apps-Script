/**
 * Optional setup for Project 29. Creates the Audit Settings sheet, only if
 * missing, with your own email domain, and points AUDIT_FOLDER_ID at your
 * My Drive if it is not set. Change the property to a smaller folder to audit
 * just that folder. Nothing in Drive is created, changed or shared.
 */
function setupAudit() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const props = PropertiesService.getScriptProperties();
  const created = [];
  if (!ss.getSheetByName("Audit Settings")) {
    const email = Session.getEffectiveUser().getEmail();
    const domain = email.indexOf("@") > 0 ? email.split("@").pop() : "example.com";
    const rows = [["Setting", "Value"], ["Company Domain", domain], ["Max Editors", 10]];
    ss.insertSheet("Audit Settings").getRange(1, 1, rows.length, 2).setValues(rows);
    created.push("Audit Settings sheet for " + domain);
  }
  if (!props.getProperty("AUDIT_FOLDER_ID")) {
    props.setProperty("AUDIT_FOLDER_ID", DriveApp.getRootFolder().getId());
    created.push("AUDIT_FOLDER_ID set to My Drive");
  }
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: settings and folder are already set.");
  return created.length ? "created" : "skipped";
}
