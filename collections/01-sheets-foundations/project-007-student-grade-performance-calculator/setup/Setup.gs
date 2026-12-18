/**
 * Optional setup for Project 07. Creates the Scores sheet with sample data,
 * only if it does not exist yet.
 */
function setupScores() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName("Scores")) {
    console.log("Setup skipped: Scores already exists, so nothing was changed.");
    return "skipped";
  }
  const data = [
    ["Student ID", "Name", "Assignments", "Quizzes", "Midterm", "Final"],
    ["S01", "Ada Lovelace", 95, 88, 92, 96],
    ["S02", "Ben Ortiz", 78, 85, 70, 74],
    ["S03", "Chen Wei", 62, 55, 58, 61],
    ["S04", "Dana Price", 88, 90, 81, 85],
    ["S05", "Eli Novak", 91, 80, "", 84]
  ];
  ss.insertSheet("Scores").getRange(1, 1, data.length, data[0].length).setValues(data);
  console.log("Created Scores.");
  return "created";
}
