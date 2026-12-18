/**
 * Tests for Code.gs and Gemini.gs. They use plain values only and never
 * call Gemini or touch Gmail. Run runAllTests.
 */
function runAllTests() {
  const d = (priority, needsHuman, reason) => ({ category: "Order", priority: priority, summary: "s", needsHuman: needsHuman, reason: reason || "", suggestedReply: "r" });
  const results = [
    test_("the model's answer stands when no rule applies", () => {
      assertEqual_(applyRules_(d("Normal", false), "Where is my order?"), { priority: "Normal", needsHuman: false, reason: "" });
    }),
    test_("urgent words raise the priority", () => {
      assertEqual_(applyRules_(d("Low", false), "The site is down").priority, "High");
    }),
    test_("a refund always needs a person", () => {
      assertEqual_(applyRules_(d("Normal", false), "Please refund me"), { priority: "Normal", needsHuman: true, reason: "rule: mentions refund" });
    }),
    test_("the model's reason is kept next to the rule", () => {
      assertEqual_(applyRules_(d("Normal", true, "Angry customer"), "I want to cancel").reason, "Angry customer; rule: mentions cancel");
    }),
    test_("words inside other words do not match", () => {
      assertEqual_(applyRules_(d("Normal", false), "Download the cancelled-looking form").needsHuman, false);
    }),
    test_("an unknown category breaks the schema", () => {
      const bad = Object.assign(d("Normal", false), { category: "Sales" });
      assertEqual_(schemaProblems_(bad, triageSchema(), "answer"), ["answer.category must be one of Order, Billing, Technical, Feedback, Other"]);
    }),
    test_("needsHuman must be true or false", () => {
      const bad = Object.assign(d("Normal", "maybe"));
      assertEqual_(schemaProblems_(bad, triageSchema(), "answer"), ["answer.needsHuman should be boolean but is string"]);
    }),
    test_("the schema has no field that could approve or send", () => {
      assertEqual_(Object.keys(triageSchema().properties).filter(k => /approve|send|status|decision/i.test(k)), []);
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
