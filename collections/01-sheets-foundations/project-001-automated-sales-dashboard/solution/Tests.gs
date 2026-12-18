/**
 * Tests for the pure calculation in SafeDashboard.gs.
 * Run runAllTests from the Apps Script editor; results appear in the execution log.
 */
function runAllTests() {
  const results = [
    test_("totals by region from the sample data", () => {
      const s = summarizeSales([["Laptop", "East", 1200], ["Monitor", "West", 450], ["Keyboard", "East", 150], ["Headset", "West", 200]]);
      assertEqual_(s.totals.East, 1350);
      assertEqual_(s.totals.West, 650);
      assertEqual_(s.grandTotal, 2000);
    }),
    test_("skips text, blank and missing values", () => {
      const s = summarizeSales([["Laptop", "East", 1200], ["Monitor", "West", "Unknown"], ["", "East", 50], ["Mouse", "", 25]]);
      assertEqual_(s.processed, 1);
      assertEqual_(s.skipped, 3);
      assertEqual_(s.grandTotal, 1200);
    }),
    test_("empty input gives zero totals", () => {
      const s = summarizeSales([]);
      assertEqual_(s.grandTotal, 0);
      assertEqual_(Object.keys(s.totals).length, 0);
    }),
    test_("dashboard rows are rectangular with a grand total last", () => {
      const rows = toDashboardRows(summarizeSales([["A", "West", 5], ["B", "East", 7]]));
      assertEqual_(JSON.stringify(rows), JSON.stringify([["Region", "Total Sales"], ["East", 7], ["West", 5], ["Grand Total", 12]]));
    })
  ];
  const passed = results.filter(Boolean).length;
  console.log(passed + " passed, " + (results.length - passed) + " failed");
  return { passed, failed: results.length - passed };
}

function test_(name, fn) {
  try {
    fn();
    console.log("PASS " + name);
    return true;
  } catch (e) {
    console.log("FAIL " + name + ": " + e.message);
    return false;
  }
}

function assertEqual_(actual, expected) {
  if (actual !== expected) {
    throw new Error("expected " + JSON.stringify(expected) + " but got " + JSON.stringify(actual));
  }
}
