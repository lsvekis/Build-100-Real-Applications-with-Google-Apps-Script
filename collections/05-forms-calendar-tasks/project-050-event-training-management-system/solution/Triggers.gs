/**
 * Optional: runs runEventSystem() every time someone submits the sign-up form.
 * Run installFormSubmitTrigger once in the real Apps Script editor.
 * The simulator does not run triggers.
 */
function installFormSubmitTrigger() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const formId = readSettings(ss.getSheetByName(SYS.settingsSheet).getDataRange().getValues()).formId;
  const exists = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "runEventSystem");
  if (exists) {
    console.log("The form-submit trigger already exists.");
    return;
  }
  ScriptApp.newTrigger("runEventSystem").forForm(formId).onFormSubmit().create();
  console.log("Installed: runEventSystem will run after every form submission.");
}

/** Removes the form-submit trigger. */
function removeFormSubmitTrigger() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "runEventSystem").forEach(t => ScriptApp.deleteTrigger(t));
  console.log("The form-submit trigger was removed.");
}
