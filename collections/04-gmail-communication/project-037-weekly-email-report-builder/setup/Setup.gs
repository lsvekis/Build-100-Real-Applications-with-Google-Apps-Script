/**
 * Optional setup for Project 37. Creates, only if missing, the Sales sheet
 * with its headers, Report Settings and Report Log. Put your own address in
 * Recipients while you practise. Nothing is sent.
 */
function setupWeeklyReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const me = Session.getEffectiveUser().getEmail();
  const sheets = {
    "Sales": [["Date", "Region", "Rep", "Product", "Amount", "Status"]],
    "Report Settings": [["Setting", "Value"], ["Recipients", me], ["Subject", "Weekly sales — week of {{Week}}"], ["Greeting", "Hi team,"], ["Skip Empty Weeks", "Yes"], ["Week Of", ""]],
    "Report Log": [["Week", "Draft ID", "Created At", "Total"]]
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
