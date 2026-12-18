/**
 * Optional setup for Project 38. Creates, only if missing, the Label
 * Settings, Label Rules and Label Log sheets with example rules. Labels are
 * created later, only when you apply an approved row. Nothing is deleted,
 * sent or marked as spam.
 */
function setupLabels() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = {
    "Label Settings": [["Setting", "Value"], ["Search", "in:inbox newer_than:14d"], ["Max Threads", 100]],
    "Label Rules": [["Label", "From Contains", "Subject Contains", "Body Contains", "Archive?"], ["Finance", "", "invoice", "", "No"], ["Newsletters", "", "", "unsubscribe", "Yes"]],
    "Label Log": [["Time", "Thread ID", "Subject", "Label", "Action"]]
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
