/**
 * Tests for validateResponse(), canonicalType(), nextReferenceNumber(),
 * parseFormDate() and daysBetween() in Code.gs. They use plain values and
 * never read the form or the sheets. Run runAllTests; results appear in the log.
 */
function runAllTests() {
  const rules = { types: ["Laptop", "Monitor"], maxQuantity: 10, leadDays: 3, domain: "example.com" };
  const rec = (over) => Object.assign({ received: new Date(2026, 2, 12, 10, 15), email: "ana@example.com", name: "Ana Silva", team: "Sales", request: "Laptop", quantity: "1", neededBy: new Date(2026, 2, 20) }, over);
  const results = [
    test_("a complete response is accepted", () => {
      assertEqual_(validateResponse(rec({}), rules), []);
    }),
    test_("request types match without regard to case", () => {
      assertEqual_([canonicalType(" laptop ", rules.types), canonicalType("Tablet", rules.types)], ["Laptop", ""]);
    }),
    test_("quantity must be a whole number within the limit", () => {
      assertEqual_([validateResponse(rec({ quantity: "11" }), rules), validateResponse(rec({ quantity: "2.5" }), rules)], [["Quantity must be a whole number from 1 to 10"], ["Quantity must be a whole number from 1 to 10"]]);
    }),
    test_("the email must be in the allowed domain", () => {
      assertEqual_(validateResponse(rec({ email: "ana@cedar.example" }), rules), ["Email must end with @example.com"]);
    }),
    test_("lead days are counted on the calendar", () => {
      assertEqual_([validateResponse(rec({ neededBy: new Date(2026, 2, 15) }), rules).length, validateResponse(rec({ neededBy: new Date(2026, 2, 14) }), rules)], [0, ["Needed By is less than 3 days after the request"]]);
    }),
    test_("references continue from the highest number", () => {
      assertEqual_([nextReferenceNumber(["REQ-0001", "REQ-0009", ""]), nextReferenceNumber([])], [10, 1]);
    }),
    test_("dates written as text are read", () => {
      assertEqual_([parseFormDate("2026-03-20").getTime(), parseFormDate("soon")], [new Date(2026, 2, 20).getTime(), null]);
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
