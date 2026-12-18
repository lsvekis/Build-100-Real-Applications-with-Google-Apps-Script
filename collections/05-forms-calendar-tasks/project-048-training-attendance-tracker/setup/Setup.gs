/**
 * Optional setup for Project 48. Creates, only if missing, the settings,
 * roster, sessions, assignments and scores sheets, and a practice sign-in form
 * whose Session choices are the session titles. Writes the form's ID.
 */
function setupTraining() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const now = new Date();
  const day = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  const make = (name, rows) => { if (!ss.getSheetByName(name)) ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows); };
  make("Roster", [["Email", "Name", "Team"], [Session.getActiveUser().getEmail() || "you@example.com", "You", "Practice"]]);
  make("Sessions", [["Code", "Title", "Date", "Required"], ["S1", "Kick-off", day(1), "Yes"], ["S2", "Hands-on lab", day(3), "Yes"], ["S3", "Office hours", day(5), "No"]]);
  make("Assignments", [["Assignment", "Due"], ["Quiz 1", day(4)]]);
  make("Scores", [["Email", "Assignment", "Score", "Submitted"]]);
  let settings = ss.getSheetByName("Training Settings");
  if (!settings) {
    settings = ss.insertSheet("Training Settings");
    settings.getRange(1, 1, 3, 2).setValues([["Setting", "Value"], ["Pass Score", 70], ["Form ID", ""]]);
  }
  const values = settings.getDataRange().getValues();
  const row = values.findIndex(r => r[0] === "Form ID");
  if (row >= 0 && String(values[row][1]).trim()) {
    console.log("Setup skipped: the sign-in form already exists (" + values[row][1] + ").");
    return "skipped";
  }
  const form = FormApp.create("Practice training sign-in");
  form.addTextItem().setTitle("Email").setRequired(true);
  form.addMultipleChoiceItem().setTitle("Session").setChoiceValues(["Kick-off", "Hands-on lab", "Office hours"]).setRequired(true);
  settings.getRange(row + 1, 2).setValue(form.getId());
  console.log("Created the sign-in form: " + form.getPublishedUrl());
  return "created";
}
