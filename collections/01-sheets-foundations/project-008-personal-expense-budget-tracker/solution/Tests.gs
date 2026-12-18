/**
 * Tests for summarizeSpending(), categorize() and budgetStatus() in Code.gs.
 * Run runAllTests; results appear in the execution log.
 */
const E_HEAD = ["Date", "Description", "Amount", "Category"];
const B_HEAD = ["Category", "Monthly Budget"];
const TZ = "America/Toronto";

function runAllTests() {
  const march = new Date(2026, 2, 5);
  const results = [
    test_("a typed category wins over keywords", () => {
      assertEqual_(categorize("Pizza at the market", "Gifts", CATEGORY_RULES), "Gifts");
    }),
    test_("keywords are matched case-insensitively", () => {
      assertEqual_([categorize("FreshMart GROCERY", "", CATEGORY_RULES), categorize("Concert", "", CATEGORY_RULES)], ["Groceries", "Uncategorized"]);
    }),
    test_("status thresholds", () => {
      assertEqual_([budgetStatus(50, 100, 0.9), budgetStatus(90, 100, 0.9), budgetStatus(100.01, 100, 0.9)], ["Under", "Near limit", "Over"]);
    }),
    test_("cents are added without floating-point noise", () => {
      const r = summarizeSpending([E_HEAD, [march, "a", 0.1, "X"], [march, "b", 0.2, "X"]], [B_HEAD, ["X", 1]], "2026-03", TZ);
      assertEqual_(r.rows[0][2], 0.3);
    }),
    test_("other months and invalid amounts are skipped", () => {
      const r = summarizeSpending([E_HEAD, [new Date(2026, 1, 27), "old", 5, "X"], [march, "bad", "n/a", "X"], [march, "neg", -4, "X"]], [B_HEAD, ["X", 10]], "2026-03", TZ);
      assertEqual_([r.stats.otherMonths, r.stats.invalid, r.stats.expenses], [1, 2, 0]);
    }),
    test_("categories without a budget are reported", () => {
      const r = summarizeSpending([E_HEAD, [march, "gift", 25, "Gifts"]], [B_HEAD, ["X", 10]], "2026-03", TZ);
      assertEqual_(r.rows[1], ["Gifts", "", 25, "", "", "No budget"]);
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
