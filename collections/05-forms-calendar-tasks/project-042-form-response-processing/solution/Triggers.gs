/**
 * Optional: run handleFormSubmit(e) automatically each time the form is
 * submitted. Run installSubmitTrigger() once from the editor; it does nothing
 * if the trigger already exists. Remove it in the editor under Triggers.
 * (Triggers are not simulated in the browser; use the real Apps Script editor.)
 */
function installSubmitTrigger() {
  const exists = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "handleFormSubmit");
  if (exists) {
    console.log("The form-submit trigger is already installed.");
    return;
  }
  ScriptApp.newTrigger("handleFormSubmit")
    .forSpreadsheet(SpreadsheetApp.getActiveSpreadsheet())
    .onFormSubmit()
    .create();
  console.log("Installed: handleFormSubmit runs after each form submission.");
}
