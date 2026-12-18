/**
 * Optional setup for Project 89. Creates the Settings, Orders and Runs
 * sheets with you as the manager and Paused = Yes, so nothing runs until you
 * change it. Label a test email "orders" with a subject like
 * "Order #1001 - 2 items - $25.00" before running.
 */
function setupAutomation() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Orders")) {
    console.log("Setup skipped: Orders already exists.");
    return 0;
  }
  const me = Session.getActiveUser().getEmail() || "you@example.com";
  ss.insertSheet("Settings").getRange(1, 1, 3, 2).setValues([["Setting", "Value"], ["Manager Email", me], ["Paused", "Yes"]]);
  ss.insertSheet("Orders").getRange(1, 1, 1, 6).setValues([["Message ID", "Received", "Order", "Customer", "Amount", "Status"]]);
  ss.insertSheet("Runs").getRange(1, 1, 1, 6).setValues([["Time", "Run ID", "Step", "Result", "Attempts", "Detail"]]);
  console.log("Created Settings (Paused = Yes), Orders and Runs. Set Paused to No, then Run now.");
  return 1;
}
