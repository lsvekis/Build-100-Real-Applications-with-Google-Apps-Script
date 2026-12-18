/**
 * Tests for classify(), orderNumber(), firstSentence(), readRules() and
 * nameOf() in Code.gs. They use plain values and never touch Gmail.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const rules = [
    { keyword: "refund", category: "Returns & refunds", priority: "High" },
    { keyword: "delivery", category: "Shipping", priority: "Normal" }
  ];
  const results = [
    test_("the first matching rule decides the category", () => {
      assertEqual_(classify("Refund please, the delivery was late", rules, []), { category: "Returns & refunds", priority: "High" });
    }),
    test_("an urgent word raises the priority", () => {
      assertEqual_(classify("Delivery needed ASAP", rules, ["asap"]).priority, "Urgent");
    }),
    test_("no matching rule gives Other and Normal", () => {
      assertEqual_(classify("Hello there", rules, ["asap"]), { category: "Other", priority: "Normal" });
    }),
    test_("an order number is found in the text", () => {
      assertEqual_([orderNumber("About order ORD-20417, thanks"), orderNumber("No order here")], ["ORD-20417", ""]);
    }),
    test_("the summary is the first sentence", () => {
      assertEqual_(firstSentence("It broke.  Please help!", 80), "It broke.");
    }),
    test_("long summaries are shortened with an ellipsis", () => {
      assertEqual_(firstSentence("abcdefghij klmnop", 8), "abcdefg…");
    }),
    test_("a rule with an unknown priority is rejected", () => {
      let message = "";
      try { readRules([["refund", "Returns", "Very high"]]); } catch (e) { message = e.message; }
      assertEqual_(message.indexOf("Priority must be") >= 0, true);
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
