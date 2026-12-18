/**
 * Tests for normalizeName(), groupCandidates(), matchType(),
 * groupsMovingEveryCopy() and isApproved() in Code.gs. They use plain values
 * and never touch Drive. Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  const DOC = "application/vnd.google-apps.document";
  const f = (name, mimeType, size, day) => ({ id: name, name: name, mimeType: mimeType, size: size, created: new Date(2026, 0, day), updated: new Date(2026, 0, day) });
  const results = [
    test_("copy markers, extensions and capitals are removed", () => {
      assertEqual_(normalizeName("Copy of Budget 2026 (1).XLSX", false), "budget 2026");
    }),
    test_("Google file names keep their dots", () => {
      assertEqual_(normalizeName("Q1.Review", true), "q1.review");
    }),
    test_("files are grouped by cleaned name and type, oldest first", () => {
      const groups = groupCandidates([f("Copy of Budget.xlsx", XLSX, 10, 5), f("Budget.xlsx", XLSX, 10, 2), f("Budget", DOC, 0, 1)]);
      assertEqual_(groups.map(g => g.map(x => x.name)), [["Budget.xlsx", "Copy of Budget.xlsx"]]);
    }),
    test_("equal sizes are a strong match", () => {
      assertEqual_(matchType([f("a", XLSX, 10, 1), f("b", XLSX, 10, 2)]), "Same name, type and size");
    }),
    test_("different sizes need a person to compare", () => {
      assertEqual_(matchType([f("a", XLSX, 10, 1), f("b", XLSX, 12, 2)]), "Same name and type, different size");
    }),
    test_("a group where every copy is marked is blocked", () => {
      const cols = { Group: 0, "Move to Review": 1 };
      assertEqual_(Array.from(groupsMovingEveryCopy([[1, "Yes"], [1, "Yes"], [2, "Yes"], [2, ""]], cols)), [1]);
    }),
    test_("Yes, Move and true count as approval", () => {
      assertEqual_([isApproved("Yes"), isApproved(" move "), isApproved(true), isApproved("maybe")], [true, true, true, false]);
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
