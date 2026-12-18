/**
 * Tests for Code.gs. They use plain values only: no sheets, Drive or
 * requests. Run runAllTests.
 */
function runAllTests() {
  const row = (day, revenue) => ({ day: day, region: "North", values: { Revenue: revenue } });
  const rows = [row("d1", 100), row("d2", 300), row("p1", 200)];
  const metric = (aggregate, target) => ({ id: "M", label: "L", column: "Revenue", aggregate: aggregate, target: target === undefined ? null : target });
  const results = [
    test_("sum, average and count", () => {
      assertEqual_([aggregate_([1, 2, 4], "sum"), aggregate_([1, 2, 4], "average"), aggregate_([1, 2, 4], "count")], [7, 2, 3]);
    }),
    test_("the average of nothing is 0", () => {
      assertEqual_(aggregate_([], "average"), 0);
    }),
    test_("this week, the previous week and the change", () => {
      const t = metricsFor_(rows, [metric("sum")], ["d1", "d2"], ["p1"])[0];
      assertEqual_([t.value, t.previous, t.change], [400, 200, 100]);
    }),
    test_("no previous value means no change", () => {
      assertEqual_(metricsFor_(rows, [metric("sum")], ["d1"], ["p9"])[0].change, null);
    }),
    test_("a target that is met is On target", () => {
      assertEqual_(metricsFor_(rows, [metric("sum", 400)], ["d1", "d2"], ["p1"])[0].status, "On target");
    }),
    test_("a target that is missed is Below target", () => {
      assertEqual_(metricsFor_(rows, [metric("sum", 500)], ["d1", "d2"], ["p1"])[0].status, "Below target");
    }),
    test_("numbers from the tables are allowed", () => {
      assertEqual_(numbersNotIn_(["Revenue reached 56,500, up 36%."], [56500, 36]), []);
    }),
    test_("a number that is not in the tables is found", () => {
      assertEqual_(numbersNotIn_(["Revenue reached 60,000."], [56500]), ["60,000"]);
    }),
    test_("each unknown number is listed once", () => {
      assertEqual_(numbersNotIn_(["12 and 12", "and 12"], [1]), ["12"]);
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

function assertThrows_(fn, includes) {
  try {
    fn();
  } catch (e) {
    if (String(e.message).indexOf(includes) >= 0) return;
    throw new Error("Expected an error containing \"" + includes + "\" but got: " + e.message);
  }
  throw new Error("Expected an error containing \"" + includes + "\" but nothing was thrown.");
}
