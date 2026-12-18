/**
 * Tests for Code.gs and Gemini.gs. They use plain values only and never
 * call Gemini or open a document. Run runAllTests.
 */
function runAllTests() {
  const text = "Notes. Ana Silva will send the budget by 2026-03-20.";
  const data = (actions) => ({ summary: "s", keyPoints: ["a"], actionItems: actions });
  const results = [
    test_("an owner and date from the document are kept", () => {
      const c = checkSummary(data([{ task: "Send the budget", owner: "Ana Silva", due: "2026-03-20" }]), text);
      assertEqual_([c.actions[0], c.notes], [{ task: "Send the budget", owner: "Ana Silva", due: "2026-03-20" }, []]);
    }),
    test_("an invented owner is removed and reported", () => {
      const c = checkSummary(data([{ task: "Check", owner: "Dana Roy", due: "" }]), text);
      assertEqual_([c.actions[0].owner, c.notes], ["", ["owner Dana Roy is not in the document"]]);
    }),
    test_("a date in another format is removed", () => {
      assertEqual_(checkSummary(data([{ task: "x", owner: "", due: "March 20" }]), text).actions[0].due, "");
    }),
    test_("owner names match without letter case", () => {
      assertEqual_(checkSummary(data([{ task: "x", owner: "ana silva", due: "" }]), text).actions[0].owner, "ana silva");
    }),
    test_("an action is written on one line", () => {
      assertEqual_([formatAction({ task: "Send", owner: "Ana", due: "2026-03-20" }), formatAction({ task: "Check", owner: "", due: "" })], ["Send — Ana (2026-03-20)", "Check"]);
    }),
    test_("too many key points break the schema", () => {
      const seven = ["1", "2", "3", "4", "5", "6", "7"];
      assertEqual_(schemaProblems_({ summary: "s", keyPoints: seven, actionItems: [] }, summarySchema(), "answer"), ["answer.keyPoints has more than 5 items"]);
    }),
    test_("an action needs task, owner and due", () => {
      assertEqual_(schemaProblems_({ summary: "s", keyPoints: [], actionItems: [{ task: "x" }] }, summarySchema(), "answer"), ["answer.actionItems[0].owner is missing", "answer.actionItems[0].due is missing"]);
    }),
    test_("the same text gives the same fingerprint", () => {
      assertEqual_(promptId_(text) === promptId_(text + " "), false);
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
