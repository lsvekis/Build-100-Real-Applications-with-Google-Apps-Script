/**
 * Tests for summarize(), groupTotals(), money(), monthKey() and unique() in Code.gs.
 * They use plain values only. Run runAllTests.
 */
function runAllTests() {
  const tz = "America/Toronto";
  const rows = [
    { date: new Date(2026, 0, 8), region: "North", product: "Widgets", units: 10, revenue: 500 },
    { date: new Date(2026, 1, 3), region: "North", product: "Gadgets", units: 5, revenue: 450 },
    { date: new Date(2026, 1, 11), region: "West", product: "Widgets", units: 12, revenue: 600 },
  ];
  const results = [
    test_("money adds the currency and thousands separators", () => {
      assertEqual_([money(3580), money(999.6), money(1234567), money(0)], ["$3,580", "$1,000", "$1,234,567", "$0"]);
    }),
    test_("KPIs add up revenue, units and orders", () => {
      assertEqual_(summarize(rows), { revenue: "$1,550", units: 27, orders: 3, average: "$517" });
    }),
    test_("no rows gives zero KPIs, not NaN", () => {
      assertEqual_(summarize([]), { revenue: "$0", units: 0, orders: 0, average: "$0" });
    }),
    test_("group totals carry text and bar lengths", () => {
      const g = groupTotals(rows, r => r.region, k => k);
      assertEqual_(g, [{ key: "North", label: "North", value: 950, text: "$950", pct: 100 }, { key: "West", label: "West", value: 600, text: "$600", pct: 63 }]);
    }),
    test_("grouping no rows gives an empty list", () => {
      assertEqual_(groupTotals([], r => r.region, k => k), []);
    }),
    test_("month keys sort in time order", () => {
      assertEqual_([monthKey(new Date(2026, 1, 28), tz), monthKey(new Date(2025, 11, 1), tz)], ["2026-02", "2025-12"]);
    }),
    test_("unique values are sorted", () => {
      assertEqual_(unique(["West", "North", "West", "East"]), ["East", "North", "West"]);
    }),
  ];
  const passed = results.filter(Boolean).length;
  console.log(passed + " passed, " + (results.length - passed) + " failed");
  return passed === results.length;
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
  const a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error("expected " + b + " but got " + a);
  }
}
