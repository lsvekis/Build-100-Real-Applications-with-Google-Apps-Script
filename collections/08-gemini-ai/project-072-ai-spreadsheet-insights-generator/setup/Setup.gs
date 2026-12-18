/**
 * Optional setup for Project 72. Creates a small practice Sales sheet. It
 * never stores a key: add GEMINI_API_KEY and GEMINI_MODEL yourself in
 * Project Settings → Script Properties, or leave the key out to use the
 * AI Exchange sheet with any AI assistant.
 */
function setupInsights() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Sales")) {
    console.log("Setup skipped: Sales already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Sales");
  sh.getRange("A:A").setNumberFormat("@");
  sh.getRange(1, 1, 5, 5).setValues([
    ["Month", "Region", "Product", "Units", "Revenue"],
    ["2026-01", "East", "Starter plan", 40, 2000],
    ["2026-01", "West", "Starter plan", 30, 1500],
    ["2026-02", "East", "Starter plan", 38, 1900],
    ["2026-02", "West", "Starter plan", 28, 1400],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Sales. Months are text (yyyy-MM) so they sort correctly. Only the calculated facts are sent to the AI, never these rows.");
  return 1;
}
