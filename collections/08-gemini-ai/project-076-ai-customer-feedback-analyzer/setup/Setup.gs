/**
 * Optional setup for Project 76. Creates the Feedback and Themes sheets
 * with practice comments. It never stores a key.
 */
function setupFeedback() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Feedback")) {
    console.log("Setup skipped: Feedback already exists.");
    return 0;
  }
  const fb = ss.insertSheet("Feedback");
  fb.getRange(1, 1, 3, 10).setValues([
    ["ID", "Date", "Channel", "Comment", "Sentiment", "Themes", "Issue", "Summary", "Review", "Status"],
    ["P-01", "2026-03-16", "Survey", "Practice comment: the booking page was quick and easy.", "", "", "", "", "", ""],
    ["P-02", "2026-03-16", "Email", "Practice comment: I waited a long time for a reply from support.", "", "", "", "", "", ""],
  ]);
  fb.setFrozenRows(1);
  const th = ss.insertSheet("Themes");
  th.getRange(1, 1, 4, 2).setValues([
    ["Theme", "Description"],
    ["Website", "The website and online booking"],
    ["Support", "Help from staff by phone, email or chat"],
    ["Pricing", "Prices, plans and fees"],
  ]);
  console.log("Created Feedback and Themes with practice data. Replace them with comments you are allowed to send to an AI service.");
  return 1;
}
