/**
 * Tests for scanPlaceholders(), templateIssues() and readRequired() in
 * Code.gs. They use plain text and never open documents.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const results = [
    test_("placeholders are listed in order of first appearance", () => {
      assertEqual_(scanPlaceholders("Dear {{Name}}, your {{Plan}} starts {{Date}}.").names, ["Name", "Plan", "Date"]);
    }),
    test_("spaces inside the braces are ignored in the name", () => {
      assertEqual_(scanPlaceholders("Manager: {{ Manager }}").names, ["Manager"]);
    }),
    test_("a missing opening brace makes the text unbalanced", () => {
      assertEqual_(scanPlaceholders("Proposal for {Client}} and {{Date}}"), { names: ["Date"], balanced: false });
    }),
    test_("missing required placeholders are reported", () => {
      assertEqual_(templateIssues({ names: ["Client", "ITEMS"], balanced: true }, ["Client", "ITEMS", "Total"]), ["missing {{Total}}"]);
    }),
    test_("a template that could not be opened has one issue", () => {
      assertEqual_(templateIssues(null, ["Name"]), ["document not found"]);
    }),
    test_("an unknown category is reported", () => {
      assertEqual_(templateIssues({ names: ["Name"], balanced: true }, undefined), ["unknown category"]);
    }),
    test_("required placeholders are split and trimmed", () => {
      const map = readRequired([["Category", "Required"], ["Letters", " Name ; Date,Plan "]]);
      assertEqual_(map.get("Letters"), ["Name", "Date", "Plan"]);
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
