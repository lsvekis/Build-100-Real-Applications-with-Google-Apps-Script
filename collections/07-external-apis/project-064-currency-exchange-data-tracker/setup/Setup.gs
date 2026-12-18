/**
 * Optional setup for Project 64: creates FX Settings (Canadian dollar base,
 * three currencies, a one-week backfill range). Run it once, then run
 * backfillRates() and buildSummary().
 */
function setupFx() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("FX Settings")) {
    console.log("Setup skipped: FX Settings already exists.");
    return 0;
  }
  const sh = ss.insertSheet("FX Settings");
  sh.getRange(1, 1, 5, 2).setValues([
    ["Setting", "Value"],
    ["Base", "CAD"],
    ["Symbols", "USD, EUR, GBP"],
    ["Backfill Start", "2026-03-09"],
    ["Backfill End", "2026-03-13"],
  ]);
  sh.getRange("B4:B5").setNumberFormat("@");
  console.log("Created FX Settings. Change the backfill dates to a recent week, then run backfillRates().");
  return 4;
}
