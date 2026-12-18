/**
 * Installs or removes the weekly time-driven trigger for generateWeeklyReport().
 * Run installWeeklyTrigger() once from the Apps Script editor. Triggers are
 * real Google infrastructure: they are not simulated in the practice workspace.
 */
function installWeeklyTrigger() {
  const exists = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "generateWeeklyReport");
  if (exists) {
    console.log("The weekly trigger is already installed.");
    return "skipped";
  }
  ScriptApp.newTrigger("generateWeeklyReport")
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(7)
    .create();
  console.log("Installed: generateWeeklyReport runs every Monday between 7 and 8 a.m. (script time zone).");
  return "created";
}

function removeWeeklyTrigger() {
  let removed = 0;
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === "generateWeeklyReport")
    .forEach(t => { ScriptApp.deleteTrigger(t); removed++; });
  console.log("Removed " + removed + " trigger(s).");
  return removed;
}
