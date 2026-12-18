/**
 * Tests for Code.gs. They use plain values only: no sheets, page or
 * email. Run runAllTests.
 */
function runAllTests() {
  const policy = { Travel: { limit: 500, receiptOver: 75 }, Meals: { limit: 60, receiptOver: 25 } };
  const claim = (fields) => Object.assign({ spentOn: "2026-03-12", category: "Meals", amount: 20, description: "Team lunch", receipt: "" }, fields);
  const today = "2026-03-16";
  const results = [
    test_("a claim within the rules has no problems", () => {
      assertEqual_(claimProblems_(claim({}), policy, today), []);
    }),
    test_("an unknown category is refused", () => {
      assertEqual_(claimProblems_(claim({ category: "Gifts" }), policy, today), ["the category must be one of Travel, Meals"]);
    }),
    test_("a claim over the limit is refused", () => {
      assertEqual_(claimProblems_(claim({ amount: 61, receipt: "https://example.com/r.pdf" }), policy, today), ["Meals claims are limited to 60.00"]);
    }),
    test_("a receipt is needed over the receipt amount", () => {
      assertEqual_(claimProblems_(claim({ amount: 30 }), policy, today), ["a receipt link (https://…) is needed over 25.00"]);
    }),
    test_("a zero amount is refused", () => {
      assertEqual_(claimProblems_(claim({ amount: 0 }), policy, today), ["the amount must be more than 0"]);
    }),
    test_("a future date is refused", () => {
      assertEqual_(claimProblems_(claim({ spentOn: "2026-03-17" }), policy, today), ["the date is in the future"]);
    }),
    test_("a claim older than 60 days is refused", () => {
      assertEqual_(claimProblems_(claim({ spentOn: "2026-01-14" }), policy, today), ["claims must be made within 60 days"]);
    }),
    test_("the next ID follows the highest number", () => {
      assertEqual_(nextId_(["C-2", "C-10", "C-9"]), "C-11");
    }),
    test_("approvers are matched without case", () => {
      assertEqual_(isApprover_(" Finance@Riverside.example ", ["finance@riverside.example"]), true);
    }),
    test_("days are counted between date keys", () => {
      assertEqual_(daysBetween_("2026-02-28", "2026-03-16"), 16);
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
