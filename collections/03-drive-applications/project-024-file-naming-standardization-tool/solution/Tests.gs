/**
 * Tests for splitExtension(), findDate(), cleanWords(), applyCase(),
 * readSettings() and standardName() in Code.gs. They use plain values and
 * never touch Drive. Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const settings = readSettings([["Setting", "Value"], ["Case", "Title"], ["Separator", " "], ["Remove Words", "copy of; FINAL ; draft"]]);
  const results = [
    test_("extensions are split off and lower-cased", () => {
      assertEqual_(splitExtension("logo.PNG"), { base: "logo", ext: ".png" });
      assertEqual_(splitExtension("Notes v1.final"), { base: "Notes v1.final", ext: "" });
    }),
    test_("dates are found with dashes, underscores or nothing between", () => {
      assertEqual_(findDate("notes_20260310").date, "2026-03-10");
      assertEqual_(findDate("a 2026_03_02 b").date, "2026-03-02");
    }),
    test_("impossible months are not dates", () => {
      assertEqual_(findDate("order 20261399").date, "");
    }),
    test_("copy markers and configured words are removed", () => {
      assertEqual_(cleanWords("Copy of budget (1) FINAL", settings.removeWords), ["budget"]);
    }),
    test_("settings are read and remove words trimmed", () => {
      assertEqual_(settings, { caseStyle: "title", separator: " ", removeWords: ["copy of", "final", "draft"] });
    }),
    test_("title case capitalizes each word", () => {
      assertEqual_(applyCase(["invoice", "northwind"], "title"), ["Invoice", "Northwind"]);
    }),
    test_("the standard name uses the date in the name before the created date", () => {
      assertEqual_(standardName("FINAL invoice northwind 2026-03-02.pdf", new Date(2026, 0, 1), false, settings, "America/Toronto"), "2026-03-02 Invoice Northwind.pdf");
      assertEqual_(standardName("logo.PNG", new Date(2025, 10, 12), false, settings, "America/Toronto"), "2025-11-12 Logo.png");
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
