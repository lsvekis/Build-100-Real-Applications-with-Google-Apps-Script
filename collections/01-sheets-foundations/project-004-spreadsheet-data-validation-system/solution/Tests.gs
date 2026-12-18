/**
 * Tests for findIssues() and EMAIL_PATTERN in Code.gs.
 * Run runAllTests; results appear in the execution log.
 */
const TEST_HEADERS = ["ID", "Name", "Email", "Amount", "Category"];

function runAllTests() {
  const results = [
    test_("a valid record has no issues", () => {
      assertEqual_(findIssues(TEST_HEADERS, [["C1", "Ada", "ada@example.com", 10, "Retail"]], VALIDATION_RULES).length, 0);
    }),
    test_("missing required values are reported", () => {
      const issues = findIssues(TEST_HEADERS, [["C1", "", "ada@example.com", 10, "Retail"]], VALIDATION_RULES);
      assertEqual_(issues.map(i => i.field + ": " + i.problem), ["Name: Required value is missing"]);
    }),
    test_("email pattern accepts and rejects the right values", () => {
      assertEqual_(EMAIL_PATTERN.test("ada@example.com"), true);
      assertEqual_(EMAIL_PATTERN.test("grace@example"), false);
      assertEqual_(EMAIL_PATTERN.test("a b@example.com"), false);
    }),
    test_("text and negative amounts are reported", () => {
      const issues = findIssues(TEST_HEADERS, [["C1", "A", "a@b.co", "n/a", "Retail"], ["C2", "B", "b@b.co", -1, "Retail"]], VALIDATION_RULES);
      assertEqual_(issues.map(i => i.problem), ["Not a number", "Below minimum 0"]);
    }),
    test_("categories: wrong case is inconsistent, others unknown", () => {
      const issues = findIssues(TEST_HEADERS, [["C1", "A", "a@b.co", 1, "online"], ["C2", "B", "b@b.co", 1, "Partner"]], VALIDATION_RULES);
      assertEqual_(issues.map(i => i.problem), ["Inconsistent category: use Online", "Unknown category"]);
    }),
    test_("duplicate IDs point to the first row", () => {
      const issues = findIssues(TEST_HEADERS, [["C1", "A", "a@b.co", 1, "Retail"], ["C1", "B", "b@b.co", 1, "Retail"]], VALIDATION_RULES);
      assertEqual_(issues.map(i => i.row + " " + i.problem), ["3 Duplicate of row 2"]);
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
