/**
 * Tests for calculateStock() and statusFor() in Code.gs.
 * Run runAllTests; results appear in the execution log.
 */
const P_HEAD = ["SKU", "Product", "Opening Stock", "Reorder Point", "Target Stock", "Avg Daily Usage"];
const M_HEAD = ["Date", "SKU", "Type", "Qty"];

function runAllTests() {
  const results = [
    test_("IN adds and OUT subtracts", () => {
      const r = calculateStock([P_HEAD, ["A", "Item", 10, 2, 20, 1]], [M_HEAD, ["", "A", "OUT", 4], ["", "A", "IN", 3]]);
      assertEqual_(r.rows[0][2], 9);
    }),
    test_("status thresholds", () => {
      assertEqual_([statusFor(0, 5), statusFor(5, 5), statusFor(6, 5)], ["Out of stock", "Reorder", "OK"]);
    }),
    test_("reorder quantity tops up to the target", () => {
      const r = calculateStock([P_HEAD, ["A", "Item", 3, 4, 12, 0.5]], [M_HEAD]);
      assertEqual_(r.rows[0].slice(2), [3, 6, "Reorder", 9]);
    }),
    test_("unknown SKUs and invalid movements are skipped", () => {
      const r = calculateStock([P_HEAD, ["A", "Item", 10, 2, 20, 1]], [M_HEAD, ["", "Z", "OUT", 1], ["", "A", "RETURN", 1], ["", "A", "OUT", "5"], ["", "A", "OUT", -2]]);
      assertEqual_(r.stats.skippedMovements, 4);
      assertEqual_(r.rows[0][2], 10);
    }),
    test_("duplicate SKUs are rejected", () => {
      let message = "";
      try { calculateStock([P_HEAD, ["A", "x", 1, 1, 1, 1], ["A", "y", 1, 1, 1, 1]], [M_HEAD]); } catch (e) { message = e.message; }
      assertEqual_(message, "Duplicate SKU in Products: A");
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
