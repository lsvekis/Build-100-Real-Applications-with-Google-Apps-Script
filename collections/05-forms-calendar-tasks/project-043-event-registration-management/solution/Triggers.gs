/**
 * Optional: update registrations automatically after each form submission.
 * Run installRegistrationTrigger() once from the editor; it does nothing if the
 * trigger already exists. Drafts are still prepared only from the menu.
 * (Triggers are not simulated in the browser; use the real Apps Script editor.)
 */
function installRegistrationTrigger() {
  const exists = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "syncRegistrations");
  if (exists) {
    console.log("The registration trigger is already installed.");
    return;
  }
  const formId = readSettings(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(REG_CONFIG.settingsSheet).getDataRange().getValues()).formId;
  ScriptApp.newTrigger("syncRegistrations").forForm(formId).onFormSubmit().create();
  console.log("Installed: syncRegistrations runs after each registration.");
}
