/**
 * Tests for readRules(), matchRule(), describeRule() and isApproved() in
 * Code.gs. They use plain values and never touch Drive.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const rules = readRules([["Keyword", "Type", "Target Folder"], ["Invoice", "PDF", "Invoices"], ["", "JPEG image", "Images"], ["budget", "", "Finance"], ["", "", "Nowhere"]]);
  const results = [
    test_("rules are read in order, lower-cased and trimmed", () => {
      assertEqual_(rules[0], { keyword: "invoice", type: "PDF", target: "Invoices" });
    }),
    test_("a rule needs a target and a keyword or a type", () => {
      assertEqual_(rules.length, 3);
    }),
    test_("keyword and type must both match", () => {
      assertEqual_(matchRule({ name: "Invoice March.pdf", type: "PDF" }, rules).target, "Invoices");
      assertEqual_(matchRule({ name: "Invoice March.docx", type: "Word" }, rules), null);
    }),
    test_("keywords ignore capital letters", () => {
      assertEqual_(matchRule({ name: "Q1 BUDGET.xlsx", type: "Excel" }, rules).target, "Finance");
    }),
    test_("the first matching rule wins", () => {
      const two = rules.concat([{ keyword: "invoice", type: "", target: "Other" }]);
      assertEqual_(matchRule({ name: "invoice.pdf", type: "PDF" }, two).target, "Invoices");
    }),
    test_("rules are described in words", () => {
      assertEqual_(describeRule(rules[0]), "keyword \"invoice\", type PDF");
    }),
    test_("Yes, y, TRUE and a ticked checkbox approve; anything else does not", () => {
      assertEqual_([isApproved("Yes"), isApproved(" y "), isApproved(true), isApproved("TRUE"), isApproved(""), isApproved("no"), isApproved(false)], [true, true, true, true, false, false, false]);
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
