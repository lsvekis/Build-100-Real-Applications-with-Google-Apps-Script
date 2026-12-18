/**
 * Tests for reportWeeks(), aggregate(), compare(), formatValue(),
 * formatChange() and readMetrics() in Code.gs. They use plain values and never
 * create documents. Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const tz = "America/Toronto";
  const results = [
    test_("on a Monday the report covers the previous Monday to Sunday", () => {
      assertEqual_(reportWeeks(new Date(2026, 2, 16, 9), tz), { current: { start: "2026-03-09", end: "2026-03-15" }, previous: { start: "2026-03-02", end: "2026-03-08" } });
    }),
    test_("on a Sunday the report still covers the last full week", () => {
      assertEqual_(reportWeeks(new Date(2026, 2, 22), tz).current, { start: "2026-03-09", end: "2026-03-15" });
    }),
    test_("average and sum", () => {
      assertEqual_([aggregate([2, 4, 9], "sum"), aggregate([2, 4, 9], "average"), aggregate([], "sum")], [15, 5, null]);
    }),
    test_("fewer tickets is better when higher is not better", () => {
      assertEqual_(compare(45, 50, false), { change: -0.1, verdict: "better" });
    }),
    test_("no data last week means there is nothing to compare", () => {
      assertEqual_(compare(10, 0, true), { change: null, verdict: "new" });
    }),
    test_("values and changes are formatted for people", () => {
      assertEqual_([formatValue(12345.6, "money"), formatValue(4.25, "decimal"), formatChange(0.0842), formatChange(-0.031)], ["$12,346", "4.3", "+8.4% ▲", "-3.1% ▼"]);
    }),
    test_("an unknown aggregation is refused", () => {
      let message = "";
      try { readMetrics([WEEK_CONFIG.metricColumns, ["Orders", "Orders", "median", "number", "yes"]]); } catch (e) { message = e.message; }
      assertEqual_(message, "Aggregation for Orders must be sum or average.");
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
  const a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error("expected " + b + " but got " + a);
  }
}
