/**
 * Optional setup for Project 45. Creates, only if missing, Scheduling Settings
 * and Appointment Requests with one practice request. Reads your calendar only
 * when you run proposeAppointments(); nothing is ever booked.
 */
function setupScheduling() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let created = 0;
  if (!ss.getSheetByName("Scheduling Settings")) {
    ss.insertSheet("Scheduling Settings").getRange(1, 1, 8, 2).setValues([["Setting", "Value"], ["Calendar ID", ""], ["Day Start", "09:00"], ["Day End", "17:00"], ["Slot Minutes", 30], ["Buffer Minutes", 15], ["Days Ahead", 7], ["Working Days", "Mon, Tue, Wed, Thu, Fri"]]);
    created++;
  }
  if (!ss.getSheetByName("Appointment Requests")) {
    const now = new Date();
    const sh = ss.insertSheet("Appointment Requests");
    sh.getRange(1, 1, 2, 12).setValues([
      ["Request ID", "Name", "Email", "Minutes", "Earliest", "Latest", "Preferred", "Status", "Option 1", "Option 2", "Option 3", "Notes"],
      ["R-001", "Practice client", "client@example.com", 30, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5), "Any", "", "", "", "", ""],
    ]);
    sh.setFrozenRows(1);
    created++;
  }
  console.log(created ? "Created " + created + " sheet(s). Leave Calendar ID blank to use your default calendar." : "Setup skipped: the sheets already exist.");
  return created;
}
