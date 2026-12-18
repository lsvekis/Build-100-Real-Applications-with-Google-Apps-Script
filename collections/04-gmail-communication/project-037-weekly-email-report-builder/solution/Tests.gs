/**
 * Tests for weekRange(), summarize(), money(), changeText(), escapeHtml() and
 * readSettings() in Code.gs. They use plain values and never touch Gmail.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const tz = "America/Toronto";
  const ymd = (d) => Utilities.formatDate(d, tz, "yyyy-MM-dd");
  const rows = [
    [new Date(2026, 2, 9), "East", "Ana", "Widget", 100, "Paid"],
    [new Date(2026, 2, 10), "West", "Ben", "Widget", 300, "Paid"],
    [new Date(2026, 2, 11), "West", "Ben", "Widget", 50, "Cancelled"],
    [new Date(2026, 2, 16), "East", "Ana", "Widget", 999, "Paid"]
  ];
  const results = [
    test_("last week runs from Monday to the next Monday", () => {
      const w = weekRange(new Date(2026, 2, 11, 15, 0), tz);
      assertEqual_([ymd(w.start), ymd(w.end)], ["2026-03-02", "2026-03-09"]);
    }),
    test_("cancelled rows and other weeks are not counted", () => {
      const s = summarize(rows, new Date(2026, 2, 9), new Date(2026, 2, 16));
      assertEqual_([s.orders, s.total, s.cancelled], [2, 400, 1]);
    }),
    test_("regions are sorted by total and the top rep is found", () => {
      const s = summarize(rows, new Date(2026, 2, 9), new Date(2026, 2, 16));
      assertEqual_([s.regions.map(g => g.name), s.topRep], [["West", "East"], { name: "Ben", total: 300 }]);
    }),
    test_("money has thousands separators and two decimals", () => {
      assertEqual_([money(1234567.5), money(-5)], ["$1,234,567.50", "-$5.00"]);
    }),
    test_("the change is a percentage with one decimal", () => {
      assertEqual_([changeText(4450.5, 3000), changeText(100, 0)], ["+48.4% vs the previous week", "no sales in the previous week to compare with"]);
    }),
    test_("HTML special characters are escaped", () => {
      assertEqual_(escapeHtml("<b>R&D</b>"), "&lt;b&gt;R&amp;D&lt;/b&gt;");
    }),
    test_("a recipient that is not an email address is rejected", () => {
      let message = "";
      try { readSettings([["Recipients", "team@example.com, Dana"]], tz); } catch (e) { message = e.message; }
      assertEqual_(message, "Report Settings: \"Dana\" is not an email address.");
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
