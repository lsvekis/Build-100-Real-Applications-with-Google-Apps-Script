/**
 * Tests for normalizeType(), parseChoices(), parseScale(), isYes() and
 * checkAll() in Code.gs. They use plain values and never create a form.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const q = (title, typeText, choicesText) => ({ row: 2, title, typeText, choicesText: choicesText || "", required: false, help: "" });
  const results = [
    test_("type words become Google Forms item types", () => {
      assertEqual_([normalizeType("Multiple choice"), normalizeType("  linear   SCALE "), normalizeType("Rating")], ["MULTIPLE_CHOICE", "SCALE", ""]);
    }),
    test_("choices are split on semicolons and trimmed", () => {
      assertEqual_(parseChoices("Search; Friend ;; Event"), ["Search", "Friend", "Event"]);
    }),
    test_("a scale needs 0 or 1 up to 3 to 10", () => {
      assertEqual_([parseScale("1-5"), parseScale("0 - 10"), parseScale("1-12"), parseScale("")], [{ lower: 1, upper: 5 }, { lower: 0, upper: 10 }, null, { lower: 1, upper: 5 }]);
    }),
    test_("yes, x and true mean required", () => {
      assertEqual_([isYes("Yes"), isYes(" x "), isYes(true), isYes("no"), isYes("")], [true, true, true, false, false]);
    }),
    test_("a choice question needs two different choices", () => {
      const [a, b] = checkAll([q("Colour", "Dropdown", "Red"), q("Size", "Dropdown", "S; M; s")]);
      assertEqual_([a.problems, b.problems], [["Needs at least 2 choices"], ["Choice \"s\" is listed twice"]]);
    }),
    test_("the same question twice is reported", () => {
      const out = checkAll([q("Name", "Short answer"), Object.assign(q("name", "Short answer"), { row: 5 })]);
      assertEqual_(out[1].problems, ["Same question as row 2"]);
    }),
    test_("an unknown type is reported", () => {
      assertEqual_(checkAll([q("Stars", "Rating")])[0].problems, ["Unknown type \"Rating\""]);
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
