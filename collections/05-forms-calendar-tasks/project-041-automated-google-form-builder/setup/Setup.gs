/**
 * Optional setup for Project 41. Creates, only if missing, the Form Settings
 * and Questions sheets with a short practice survey. No form is created until
 * you run buildForm().
 */
function setupFormBuilder() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = {
    "Form Settings": [["Setting", "Value"], ["Title", "Practice Feedback Survey"], ["Description", "A practice form built from a spreadsheet."], ["Confirmation Message", "Thanks for your feedback!"], ["Collect Email", "No"], ["Form ID", ""]],
    "Questions": [["Question", "Type", "Choices", "Required", "Help Text"],
      ["Your name", "Short answer", "", "Yes", ""],
      ["How satisfied are you?", "Linear scale", "1-5", "Yes", "1 = not at all, 5 = very"],
      ["What should we improve?", "Paragraph", "", "No", ""]],
  };
  const created = [];
  Object.keys(sheets).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const rows = sheets[name];
    ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push(name);
  });
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: everything already exists.");
  return created.length ? "created" : "skipped";
}
