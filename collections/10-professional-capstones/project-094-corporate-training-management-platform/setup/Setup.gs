/**
 * Optional setup for Project 94. Creates the sheets with one practice course
 * and you as the only participant, plus a practice certificate template Doc.
 * Create the assessment form and a Certificates folder yourself and paste
 * their IDs into Settings. Setup never invites anyone.
 */
function setupTraining() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Courses")) {
    console.log("Setup skipped: Courses already exists.");
    return 0;
  }
  const me = Session.getActiveUser().getEmail() || "you@example.com";
  const template = DocumentApp.create("Certificate template");
  template.getBody().setText("Certificate of completion\n{{Name}}\nhas completed {{Course}}\nwith a score of {{Score}}%\n{{Date}}");
  template.saveAndClose();
  const put = (name, rows) => ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  put("Settings", [["Setting", "Value"], ["Calendar ID", me], ["Assessment Form ID", ""], ["Certificate Template ID", template.getId()], ["Certificates Folder ID", ""]]);
  put("Courses", [["Course ID", "Title", "Sessions required", "Pass mark (%)"], ["PRA", "Practice course", 1, 70]]);
  put("Sessions", [["Session ID", "Course ID", "Title", "Start", "End", "Room", "Event ID"]]);
  put("Attendance", [["Session ID", "Email", "Present"]]);
  put("Enrolments", [["Course ID", "Name", "Email", "Sessions attended", "Best score", "Status", "Certificate ID"], ["PRA", "You", me, "", "", "", ""]]);
  put("Answer Key", [["Course ID", "Question", "Correct answer"], ["PRA", "What does Apps Script automate?", "Google Workspace"]]);
  put("Scores", [["Response ID", "Submitted", "Email", "Course ID", "Score", "Result"]]);
  console.log("Created the training sheets and a Certificate template Doc. Create a form with Email, Course ID and your questions, and a Certificates folder, then paste their IDs into Settings.");
  return 1;
}
