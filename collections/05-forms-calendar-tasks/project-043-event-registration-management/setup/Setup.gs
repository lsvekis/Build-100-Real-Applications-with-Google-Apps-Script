/**
 * Optional setup for Project 43. Creates, only if missing, the settings and
 * sessions sheets and a practice registration form, and writes the form's ID
 * into Registration Settings. Share the form link yourself when you are ready.
 */
function setupRegistration() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const now = new Date();
  if (!ss.getSheetByName("Sessions")) {
    ss.insertSheet("Sessions").getRange(1, 1, 3, 3).setValues([["Session", "Capacity", "Waitlist"], ["Morning workshop", 10, 3], ["Afternoon workshop", 10, 3]]);
  }
  let settings = ss.getSheetByName("Registration Settings");
  if (!settings) {
    settings = ss.insertSheet("Registration Settings");
    settings.getRange(1, 1, 6, 2).setValues([["Setting", "Value"], ["Event Name", "Practice Workshop"], ["Event Date", new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14)], ["Organizer", "Your name"], ["Close When Full", "Yes"], ["Form ID", ""]]);
  }
  const values = settings.getDataRange().getValues();
  const row = values.findIndex(r => r[0] === "Form ID");
  if (row >= 0 && String(values[row][1]).trim()) {
    console.log("Setup skipped: the form already exists (" + values[row][1] + ").");
    return "skipped";
  }
  const form = FormApp.create("Practice Workshop registration");
  form.addTextItem().setTitle("Full name").setRequired(true);
  form.addTextItem().setTitle("Email").setRequired(true);
  form.addMultipleChoiceItem().setTitle("Session").setChoiceValues(["Morning workshop", "Afternoon workshop"]).setRequired(true);
  form.addParagraphTextItem().setTitle("Dietary needs");
  settings.getRange(row + 1, 2).setValue(form.getId());
  console.log("Created the registration form: " + form.getPublishedUrl());
  return "created";
}
