/**
 * Tests for Code.gs and Gemini.gs. They use plain values only and never
 * call Gemini or open a document. Run runAllTests.
 */
function runAllTests() {
  const notes = "Photosynthesis happens in the chloroplasts of plant cells.\nIt uses light energy.";
  const q = (choices, quote, question) => ({ question: question || "Where does photosynthesis happen?", choices: choices, answer: 0, explanation: "e", sourceQuote: quote });
  const four = ["Chloroplasts", "Mitochondria", "Nucleus", "Cell wall"];
  const results = [
    test_("a grounded question passes", () => {
      assertEqual_(checkQuestion(q(four, "Photosynthesis happens in the chloroplasts of plant cells."), notes, []), "");
    }),
    test_("a quote that is not in the notes is rejected", () => {
      assertEqual_(checkQuestion(q(four, "Chlorophyll reflects green light."), notes, []), "quote not in the notes for \"Where does photosynthesis happen?\"");
    }),
    test_("repeated choices are rejected, ignoring case", () => {
      assertEqual_(checkQuestion(q(["Oxygen", "oxygen", "Water", "Glucose"], "It uses light energy."), notes, []), "choices repeat in \"Where does photosynthesis happen?\"");
    }),
    test_("a duplicate question is rejected", () => {
      assertEqual_(checkQuestion(q(four, "It uses light energy."), notes, ["where does photosynthesis happen?"]), "duplicate question \"Where does photosynthesis happen?\"");
    }),
    test_("quotes match without case, spacing or the final full stop", () => {
      assertEqual_(checkQuestion(q(four, "it  uses LIGHT energy"), notes, []), "");
    }),
    test_("an answer index of 4 breaks the schema", () => {
      const bad = { questions: [{ question: "x", choices: four, answer: 4, explanation: "e", sourceQuote: "s" }] };
      assertEqual_(schemaProblems_(bad, questionSchema(), "answer"), ["answer.questions[0].answer is above 3"]);
    }),
    test_("three choices break the schema", () => {
      const bad = { questions: [{ question: "x", choices: ["a", "b", "c"], answer: 0, explanation: "e", sourceQuote: "s" }] };
      assertEqual_(schemaProblems_(bad, questionSchema(), "answer"), ["answer.questions[0].choices has fewer than 4 items"]);
    }),
    test_("text is normalized the same way every time", () => {
      assertEqual_(norm_("  Water  Cycle. "), "water cycle");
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
