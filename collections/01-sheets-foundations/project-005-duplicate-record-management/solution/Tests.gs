/**
 * Tests for duplicateKey(), groupDuplicates() and rowsToRemove() in Code.gs.
 * Run runAllTests; results appear in the execution log.
 */
const H = ["Name", "Email", "City"];

function runAllTests() {
  const results = [
    test_("emails match ignoring case and spaces", () => {
      assertEqual_(duplicateKey("Ada", " ADA@Example.com ", "London"), duplicateKey("A. L.", "ada@example.com", "Paris"));
    }),
    test_("rows without email match on name and city", () => {
      assertEqual_(duplicateKey("linus  torvalds", "", "helsinki"), "name:linus torvalds|helsinki");
    }),
    test_("same name in a different city is not a duplicate", () => {
      assertEqual_(groupDuplicates(H, [["Linus", "", "Helsinki"], ["Linus", "", "Portland"]]).length, 0);
    }),
    test_("groups keep sheet row numbers", () => {
      const groups = groupDuplicates(H, [["A", "a@x.co", ""], ["B", "b@x.co", ""], ["A", "A@X.CO", ""]]);
      assertEqual_(groups.map(g => g.map(m => m.row)), [[2, 4]]);
    }),
    test_("rows marked No are removed", () => {
      const records = [["A", "a@x.co", ""], ["A", "a@x.co", ""]];
      const review = [[1, 2, "A", "a@x.co", "", "Yes"], [1, 3, "A", "a@x.co", "", "No"]];
      assertEqual_(Array.from(rowsToRemove(review, records, 3)), [3]);
    }),
    test_("a group with no Keep = Yes is rejected", () => {
      const records = [["A", "a@x.co", ""], ["A", "a@x.co", ""]];
      let message = "";
      try { rowsToRemove([[1, 2, "A", "a@x.co", "", "No"], [1, 3, "A", "a@x.co", "", "No"]], records, 3); } catch (e) { message = e.message; }
      assertEqual_(message, "Group 1 has no row marked Keep = Yes.");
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
