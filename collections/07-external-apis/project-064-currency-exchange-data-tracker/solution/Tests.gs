/**
 * Tests for the pure functions in Code.gs. They use plain values only and
 * never call the API. Run runAllTests.
 */
function runAllTests() {
  const settings = [["Setting", "Value"], ["Base", "cad"], ["Symbols", " usd, EUR ,"], ["Backfill Start", "2026-03-09"]];
  const results = [
    test_("settings are read and upper-cased", () => {
      const s = readFxSettings(settings);
      assertEqual_([s.base, s.symbols, s.start, s.end], ["CAD", ["USD", "EUR"], "2026-03-09", ""]);
    }),
    test_("a code that is not three letters is refused", () => {
      assertThrows_(() => readFxSettings([["Setting", "Value"], ["Base", "CAD"], ["Symbols", "USD, EURO"]]), "EURO is not a three-letter currency code");
    }),
    test_("the base cannot also be a symbol", () => {
      assertThrows_(() => readFxSettings([["Setting", "Value"], ["Base", "CAD"], ["Symbols", "CAD"]]), "is the base currency");
    }),
    test_("rates become rows in the order of Symbols", () => {
      assertEqual_(ratesToRows("2026-03-13", "CAD", { EUR: 0.64, USD: 0.7 }, ["USD", "EUR"]), [["2026-03-13", "CAD", "USD", 0.7], ["2026-03-13", "CAD", "EUR", 0.64]]);
    }),
    test_("a missing rate is refused", () => {
      assertThrows_(() => ratesToRows("2026-03-13", "CAD", { EUR: 0.64 }, ["USD"]), "no rate for USD");
    }),
    test_("the key ignores how the date is stored", () => {
      assertEqual_(rowKey(["2026-03-13", "CAD", "USD"]), "2026-03-13|CAD|USD");
    }),
    test_("change is a percentage with two decimals", () => {
      assertEqual_([changePercent(0.6991, 0.6964), changePercent(1, 1), changePercent(0.9, 1)], [0.39, 0, -10]);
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
