/**
 * Tests that call the custom functions directly, the same way a cell would.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const results = [
    test_("LINE_TOTAL applies the discount and rounds to cents", () => {
      assertEqual_(LINE_TOTAL(2, 1200, 10), 2160);
      assertEqual_(LINE_TOTAL(1, 199.99, 5), 189.99);
    }),
    test_("LINE_TOTAL treats a blank discount as 0", () => {
      assertEqual_(LINE_TOTAL(3, 450, ""), 1350);
    }),
    test_("LINE_TOTAL returns one row per input row for ranges", () => {
      assertEqual_(LINE_TOTAL([[2], [5]], [[10], [30]], [[0], [20]]), [[20], [120]]);
    }),
    test_("LINE_TOTAL rejects text quantities", () => {
      let message = "";
      try { LINE_TOTAL("two", 10, 0); } catch (e) { message = e.message; }
      assertEqual_(message, "LINE_TOTAL needs numbers for quantity, price and discount.");
    }),
    test_("PROPER_NAME and INITIALS clean names", () => {
      assertEqual_(PROPER_NAME("  ada   lovelace "), "Ada Lovelace");
      assertEqual_(INITIALS("GRACE HOPPER"), "GH");
    }),
    test_("COUNT_ABOVE ignores text and blanks", () => {
      assertEqual_(COUNT_ABOVE([[1], [5], ["x"], [""], [9]], 2), 2);
    }),
    test_("WEIGHTED_AVERAGE weights each value", () => {
      assertEqual_(WEIGHTED_AVERAGE([[10], [20]], [[1], [3]]), 17.5);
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
