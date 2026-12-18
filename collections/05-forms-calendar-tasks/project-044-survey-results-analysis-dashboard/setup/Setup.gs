/**
 * Optional setup for Project 44. Creates, only if missing, Survey Settings and
 * a Question Map, plus a practice feedback form, and writes the form's ID into
 * Survey Settings. Answer the form a few times before building the dashboard.
 */
function setupSurvey() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName("Question Map")) {
    ss.insertSheet("Question Map").getRange(1, 1, 5, 2).setValues([["Question", "Category"], ["The content was relevant to my work", "Content"], ["The pace was right", "Delivery"], ["Would you recommend this workshop?", "Overall"], ["Topics for the next session", "Next steps"]]);
  }
  let settings = ss.getSheetByName("Survey Settings");
  if (!settings) {
    settings = ss.insertSheet("Survey Settings");
    settings.getRange(1, 1, 4, 2).setValues([["Setting", "Value"], ["Survey Name", "Practice workshop feedback"], ["Minimum Responses", 3], ["Form ID", ""]]);
  }
  const values = settings.getDataRange().getValues();
  const row = values.findIndex(r => r[0] === "Form ID");
  if (row >= 0 && String(values[row][1]).trim()) {
    console.log("Setup skipped: the survey form already exists (" + values[row][1] + ").");
    return "skipped";
  }
  const form = FormApp.create("Practice workshop feedback");
  form.addScaleItem().setTitle("The content was relevant to my work").setBounds(1, 5).setRequired(true);
  form.addScaleItem().setTitle("The pace was right").setBounds(1, 5).setRequired(true);
  form.addMultipleChoiceItem().setTitle("Would you recommend this workshop?").setChoiceValues(["Yes", "Maybe", "No"]);
  form.addCheckboxItem().setTitle("Topics for the next session").setChoiceValues(["Formulas", "Apps Script", "Charts", "Pivot tables"]);
  form.addParagraphTextItem().setTitle("Other comments");
  settings.getRange(row + 1, 2).setValue(form.getId());
  console.log("Created the survey form: " + form.getPublishedUrl());
  return "created";
}
