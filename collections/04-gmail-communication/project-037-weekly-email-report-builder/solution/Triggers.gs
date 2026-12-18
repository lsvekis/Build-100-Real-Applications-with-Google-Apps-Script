/**
 * Installs or removes the Monday trigger for createWeeklyReportDraft().
 * Run installWeeklyTrigger() once from the Apps Script editor. Triggers are
 * real Google infrastructure: they are not simulated in the practice workspace.
 * The trigger only creates a draft; it never sends the report.
 */
function installWeeklyTrigger() {
  const exists = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "createWeeklyReportDraft");
  if (exists) {
    console.log("The weekly trigger is already installed.");
    return "skipped";
  }
  ScriptApp.newTrigger("createWeeklyReportDraft")
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(7)
    .create();
  console.log("Installed: createWeeklyReportDraft runs every Monday between 7 and 8 a.m. (script time zone).");
  return "created";
}

function removeWeeklyTrigger() {
  let removed = 0;
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === "createWeeklyReportDraft")
    .forEach(t => { ScriptApp.deleteTrigger(t); removed++; });
  console.log("Removed " + removed + " trigger(s).");
  return removed;
}
