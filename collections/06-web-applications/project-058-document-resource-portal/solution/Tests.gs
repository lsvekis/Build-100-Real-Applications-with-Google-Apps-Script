/**
 * Tests for roleFor(), isVisible(), scoreResource(), safeUrl() and toItem() in Code.gs.
 * They use plain values only. Run runAllTests.
 */
function runAllTests() {
  const row = (audience, status) => ["R-9", "Travel request form", "Form", audience, "Travel", "https://docs.google.com/forms/d/X", status, "", "Request approval before booking travel."];
  const results = [
    test_("managers are found in any capitals; others are staff", () => {
      assertEqual_([roleFor(" Ana@Example.com ", ["ana@example.com"]), roleFor("ben@example.com", ["ana@example.com"]), roleFor("", [""])], ["manager", "staff", "staff"]);
    }),
    test_("only approved resources are visible", () => {
      assertEqual_([isVisible(row("All staff", "Approved"), "staff"), isVisible(row("All staff", "Draft"), "manager"), isVisible(row("All staff", " approved "), "staff")], [true, false, true]);
    }),
    test_("manager resources only for managers; unknown audiences for nobody", () => {
      assertEqual_([isVisible(row("Managers", "Approved"), "staff"), isVisible(row("Managers", "Approved"), "manager"), isVisible(row("Everyone", "Approved"), "manager")], [false, true, false]);
    }),
    test_("title matches count most", () => {
      assertEqual_([scoreResource(row("All staff", "Approved"), ["travel"]), scoreResource(row("All staff", "Approved"), ["approval"]), scoreResource(row("All staff", "Approved"), [])], [6, 1, 1]);
    }),
    test_("every word must match somewhere", () => {
      assertEqual_(scoreResource(row("All staff", "Approved"), ["travel", "laptop"]), 0);
    }),
    test_("only Google Docs and Drive links are shown", () => {
      assertEqual_([safeUrl(" https://drive.google.com/file/d/X "), safeUrl("http://example.com/x"), safeUrl("javascript:alert(1)"), safeUrl("")], ["https://drive.google.com/file/d/X", "", "", ""]);
    }),
    test_("items are plain text values", () => {
      const it = toItem(["R-1", " Expense policy ", "Policy", "All staff", "Finance", "https://docs.google.com/document/d/X", "Approved", new Date(2026, 1, 10), "Claims."], "America/Toronto");
      assertEqual_([it.title, it.updated, typeof it.updated], ["Expense policy", "10 Feb 2026", "string"]);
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
