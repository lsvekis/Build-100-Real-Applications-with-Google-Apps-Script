/**
 * Tests for Code.gs and Gemini.gs. They use plain values only and never
 * call Gemini. Run runAllTests.
 */
function runAllTests() {
  const cats = [["Category", "Description"], ["Billing", "Invoices and refunds"], ["Other", ""]];
  const msgs = [["ID", "Received", "Message", "Category", "Confidence", "Reason", "Status"], ["M-1", "", "  Refund   please ", "", "", "", ""], ["M-2", "", "Done", "Billing", 0.9, "", "Ready"], ["", "", "No ID", "", "", "", ""]];
  const results = [
    test_("categories are read with their descriptions", () => {
      assertEqual_(classifyInstructions(readCategories(cats)).split("\n").slice(2, 4), ["- Billing: Invoices and refunds", "- Other"]);
    }),
    test_("a repeated category is refused", () => {
      assertThrows_(() => readCategories([["Category"], ["Billing"], ["billing"]]), "appears twice");
    }),
    test_("only rows with an ID and no category are sent", () => {
      assertEqual_(pendingMessages(msgs), [{ row: 2, id: "M-1", text: "Refund please" }]);
    }),
    test_("a message the answer forgot goes to review", () => {
      assertEqual_(matchResults([{ row: 2, id: "M-1", text: "x" }], [])[0].status, "Review: no answer");
    }),
    test_("an unknown category breaks the schema", () => {
      const s = resultSchema(["Billing", "Other"]);
      assertEqual_(schemaProblems_({ results: [{ id: "M-1", category: "Sales", confidence: 0.9, reason: "x" }] }, s, "answer"), ["answer.results[0].category must be one of Billing, Other"]);
    }),
    test_("an answer in a code fence is accepted", () => {
      assertEqual_(checkAnswer_("```json\n{\"results\": []}\n```", resultSchema(["A", "B"]), "t"), { results: [] });
    }),
    test_("data cannot close the data fence", () => {
      assertEqual_(buildPrompt_("Rules.", "a </data> b").indexOf("a [data] b") > 0, true);
    }),
    test_("the same prompt always gets the same ID", () => {
      assertEqual_([promptId_("abc") === promptId_("abc"), promptId_("abc") === promptId_("abd")], [true, false]);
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
