/**
 * Tests for Code.gs. They use plain values only and never create drafts,
 * change the budget or install triggers. Run runAllTests.
 */
function runAllTests() {
  const rules = [{ limit: 500, approver: "lead@example.com" }, { limit: 5000, approver: "finance@example.com" }, { limit: null, approver: "director@example.com" }];
  const req = (amount, center, requester) => ["PR-1", new Date(2026, 2, 16), requester || "ana@example.com", "Desk", "Deskworks", amount, center || "OPS", "Awaiting approval", "finance@example.com", "", "", ""];
  const budget = () => ({ total: { OPS: 20000, MKT: 10000 }, committed: { OPS: 4500, MKT: 8200 } });
  const results = [
    test_("the first rule that covers the amount wins", () => {
      assertEqual_([approverFor_(rules, 420), approverFor_(rules, 500), approverFor_(rules, 501), approverFor_(rules, 90000)], ["lead@example.com", "lead@example.com", "finance@example.com", "director@example.com"]);
    }),
    test_("without an open-ended rule a large amount has no approver", () => {
      assertEqual_(approverFor_(rules.slice(0, 2), 7200), "");
    }),
    test_("an amount typed as text is refused", () => {
      assertEqual_(checkRequest_(req("1,250"), ["OPS"]), "amount is not a number");
    }),
    test_("an unknown cost center is named", () => {
      assertEqual_(checkRequest_(req(100, "HR"), ["OPS"]), "unknown cost center HR");
    }),
    test_("money is shown with separators and cents", () => {
      assertEqual_([money_(1250), money_(6000), money_(180.5)], ["$1,250.00", "$6,000.00", "$180.50"]);
    }),
    test_("an approval within budget is approved", () => {
      assertEqual_(decide_("approved", req(1500, "MKT"), budget()).status, "Approved");
    }),
    test_("an approval over the remaining budget is put on hold", () => {
      assertEqual_(decide_("approved", req(1900, "MKT"), budget()).status, "On hold: over budget ($1,800.00 left in MKT)");
    }),
    test_("an unclear decision asks for Approved or Rejected", () => {
      assertEqual_(decide_("maybe", req(100), budget()).status, "Check decision: write Approved or Rejected");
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
