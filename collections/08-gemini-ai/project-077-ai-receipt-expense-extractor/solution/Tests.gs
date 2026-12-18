/**
 * Tests for Code.gs and Gemini.gs. They use plain values only and never
 * call Gemini. Run runAllTests.
 */
function runAllTests() {
  const text = "Subtotal 32.75 Tax 4.26 TOTAL 37.01";
  const ok = { merchant: "Cafe", date: "2026-03-12", currency: "CAD", items: [{ description: "Lunch", amount: 29 }, { description: "Tea", amount: 3.75 }], subtotal: 32.75, tax: 4.26, total: 37.01, category: "Meals" };
  const withValues = (o) => Object.assign({}, ok, o);
  const results = [
    test_("a correct receipt passes every check", () => {
      assertEqual_(checkReceipt(ok, text, "2026-03-16"), []);
    }),
    test_("subtotal + tax must equal the total", () => {
      assertEqual_(checkReceipt(withValues({ total: 37.10 }), text + " 37.10", "2026-03-16"), ["subtotal + tax is 37.01, not the total 37.10"]);
    }),
    test_("a total that is not printed is reported", () => {
      assertEqual_(checkReceipt(ok, "Subtotal 32.75", "2026-03-16"), ["total 37.01 is not in the receipt text"]);
    }),
    test_("items must add up to the subtotal", () => {
      assertEqual_(checkReceipt(withValues({ items: [{ description: "Lunch", amount: 29 }] }), text, "2026-03-16"), ["items add up to 29.00, not the subtotal 32.75"]);
    }),
    test_("future and old dates are reported", () => {
      assertEqual_([checkReceipt(withValues({ date: "2026-03-20" }), text, "2026-03-16"), checkReceipt(withValues({ date: "2025-11-01" }), text, "2026-03-16")], [["date 2026-03-20 is in the future"], ["older than 90 days"]]);
    }),
    test_("other currencies are reported", () => {
      assertEqual_(checkReceipt(withValues({ currency: "EUR" }), text, "2026-03-16"), ["currency EUR is not accepted"]);
    }),
    test_("cents avoid floating-point errors", () => {
      assertEqual_([cents_(0.1) + cents_(0.2) === cents_(0.3), money_(cents_(1250))], [true, "1250.00"]);
    }),
    test_("a category outside the policy breaks the schema", () => {
      assertEqual_(schemaProblems_(withValues({ category: "Fun" }), receiptSchema(), "answer"), ["answer.category must be one of Meals, Travel, Lodging, Office supplies, Parking, Other"]);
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
