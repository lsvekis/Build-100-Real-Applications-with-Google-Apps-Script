/**
 * Optional: runs dailyDeadlineRun() every morning between 8 and 9.
 * Run installDailyDeadlineTrigger once in the real Apps Script editor.
 * The simulator does not run triggers.
 */
function installDailyDeadlineTrigger() {
  const exists = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === "dailyDeadlineRun");
  if (exists) {
    console.log("The daily trigger already exists.");
    return;
  }
  ScriptApp.newTrigger("dailyDeadlineRun").timeBased().everyDays(1).atHour(8).create();
  console.log("Installed: dailyDeadlineRun will run every day between 8 and 9.");
}

/** Removes the daily trigger. */
function removeDailyDeadlineTrigger() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "dailyDeadlineRun").forEach(t => ScriptApp.deleteTrigger(t));
  console.log("The daily trigger was removed.");
}
