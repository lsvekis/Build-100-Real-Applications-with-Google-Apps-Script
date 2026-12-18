/**
 * Tests for readSettings(), parseCriteria(), matches() and buildReport() in Code.gs.
 * Run runAllTests; results appear in the execution log.
 */
const HEAD = ["Date", "Region", "Category", "Rep", "Amount"];
const COLS = { Date: 0, Region: 1, Category: 2, Rep: 3, Amount: 4 };
const ALL = { start: null, end: null, regions: [], categories: [], minAmount: null, groupBy: "Rep" };

function runAllTests() {
  const d = (day) => new Date(2026, 2, day);
  const results = [
    test_("settings become an object", () => {
      assertEqual_(readSettings([["Setting", "Value"], [" Region ", "East"], ["", "ignored"]]), { Region: "East" });
    }),
    test_("lists are split, trimmed and lower-cased", () => {
      assertEqual_(list_(" East, west ,"), ["east", "west"]);
    }),
    test_("blank criteria match every dated row", () => {
      assertEqual_(matches([d(1), "X", "Y", "Z", 1], COLS, ALL), true);
    }),
    test_("an invalid Group By is rejected", () => {
      let message = "";
      try { parseCriteria({ "Group By": "Month" }); } catch (e) { message = e.message; }
      assertEqual_(message, "Report Settings: Group By must be one of Region, Category, Rep.");
    }),
    test_("start after end is rejected", () => {
      let message = "";
      try { parseCriteria({ "Start Date": d(10), "End Date": d(1) }); } catch (e) { message = e.message; }
      assertEqual_(message, "Report Settings: Start Date is after End Date.");
    }),
    test_("groups are totalled and sorted by total", () => {
      const r = buildReport([HEAD, [d(1), "E", "S", "Ana", 100], [d(2), "E", "S", "Ben", 300], [d(3), "E", "S", "Ana", 50]], ALL);
      assertEqual_(r.summary, [["Ben", 1, 300, 300], ["Ana", 2, 150, 75], ["Total", 3, 450, 150]]);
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
