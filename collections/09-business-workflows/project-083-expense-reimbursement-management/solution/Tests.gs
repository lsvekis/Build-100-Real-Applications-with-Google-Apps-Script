/**
 * Tests for Code.gs. They use plain values only and never read Drive or
 * create documents. Run runAllTests.
 */
function runAllTests() {
  const policy = { Meals: { max: 75, receiptOver: 25 }, Travel: { max: 1500, receiptOver: 0 } };
  const settings = { maxAgeDays: 90 };
  const day = (d) => new Date(2026, 2, d, 12);
  const line = (id, employee, date, category, amount, status) => [id, employee, date, category, "x", amount, "", status || "", ""];
  const results = [
    test_("a line within policy has no problems", () => {
      assertEqual_(lineProblems_(line("E1", "Ana", day(10), "Meals", 62.4), policy, settings), []);
    }),
    test_("a line over the limit names the limit", () => {
      assertEqual_(lineProblems_(line("E1", "Ben", day(9), "Meals", 180), policy, settings), ["over the Meals limit of $75.00"]);
    }),
    test_("an unknown category is named", () => {
      assertEqual_(lineProblems_(line("E1", "Dev", day(12), "Gifts", 50), policy, settings), ["unknown category Gifts"]);
    }),
    test_("an amount typed as text stops the other checks", () => {
      assertEqual_(lineProblems_(line("E1", "Tom", day(12), "Meals", "12,50"), policy, settings), ["amount is not a number"]);
    }),
    test_("old lines are reported", () => {
      assertEqual_(lineProblems_(line("E1", "Luis", new Date(2025, 10, 20), "Meals", 24), policy, settings), ["older than 90 days"]);
    }),
    test_("a later line with the same employee, date and amount is a duplicate", () => {
      const rows = [[], line("E1", "Ana", day(10), "Meals", 62.4), line("E2", "Ana", day(10), "Meals", 62.4)];
      assertEqual_([duplicateOf_(rows, 1), duplicateOf_(rows, 2)], ["", "E1"]);
    }),
    test_("a rejected line is not a duplicate source", () => {
      const rows = [[], line("E1", "Ana", day(10), "Meals", 62.4, "Rejected"), line("E2", "Ana", day(10), "Meals", 62.4)];
      assertEqual_(duplicateOf_(rows, 2), "");
    }),
    test_("totals count OK and Approved lines separately", () => {
      const rows = [line("E1", "Ana", day(10), "Meals", 62.4, "OK"), line("E2", "Ana", day(11), "Travel", 148, "Approved"), line("E3", "Ana", day(11), "Meals", 99, "Check: x")];
      assertEqual_(summarize_(rows), [{ employee: "Ana", lines: 3, ok: 62.4, approved: 148, check: 1 }]);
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
