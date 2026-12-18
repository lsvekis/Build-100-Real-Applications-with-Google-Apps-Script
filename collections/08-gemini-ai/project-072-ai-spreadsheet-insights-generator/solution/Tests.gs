/**
 * Tests for Code.gs and Gemini.gs. They use plain values only and never
 * call Gemini. Run runAllTests.
 */
function runAllTests() {
  const rows = [
    { month: "2026-01", region: "East", product: "A", units: 2, revenue: 100 },
    { month: "2026-02", region: "East", product: "A", units: 3, revenue: 150 },
    { month: "2026-02", region: "West", product: "B", units: 1, revenue: 50 },
  ];
  const facts = buildFacts(rows);
  const byId = {};
  facts.forEach(f => { byId[f.id] = f; });
  const results = [
    test_("facts are calculated by the script", () => {
      assertEqual_(facts.slice(0, 3).map(f => f.value), ["300", "2026-01: 100; 2026-02: 200", "+100%"]);
    }),
    test_("shares are rounded to one decimal", () => {
      assertEqual_(facts[3].value, "East: 250 (83.3%); West: 50 (16.7%)");
    }),
    test_("a change from zero is new", () => {
      assertEqual_([change(0, 10), change(200, 150)], ["new", "-25%"]);
    }),
    test_("an insight that uses the cited numbers is supported", () => {
      assertEqual_(checkInsight({ text: "Revenue doubled (+100%) to 200.", evidence: ["F2", "F3"] }, byId), "Supported");
    }),
    test_("a number that is not in the evidence is flagged", () => {
      assertEqual_(checkInsight({ text: "Revenue grew 90%.", evidence: ["F3"] }, byId), "Check: 90 not found in F3");
    }),
    test_("an unknown fact is rejected", () => {
      assertEqual_(checkInsight({ text: "x", evidence: ["F99"] }, byId), "Rejected: cites unknown fact F99");
    }),
    test_("text revenue is refused before anything is sent", () => {
      assertThrows_(() => readSales([["Month", "Region", "Product", "Units", "Revenue"], ["2026-01", "East", "A", 1, "TBC"]]), "Revenue is not a number");
    }),
    test_("too many insights break the schema", () => {
      const five = { kind: "trend", title: "t", text: "x", evidence: ["F1"] };
      assertEqual_(schemaProblems_({ insights: [five, five, five, five, five, five] }, insightSchema(), "answer"), ["answer.insights has more than 5 items"]);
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
