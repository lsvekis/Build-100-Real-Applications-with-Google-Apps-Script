/**
 * Tests for questionStats(), categorySummary() and statusFor() in Code.gs.
 * They use plain values and never open the form. Run runAllTests.
 */
function runAllTests() {
  const scale = (values) => ({ type: "SCALE", lower: 1, upper: 5, values: values.map(String) });
  const m = (question, category) => ({ question: question, category: category || "Content" });
  const results = [
    test_("the average is rounded to two decimals", () => {
      assertEqual_(questionStats(m("Clear"), scale([4, 4, 5, 2, 5, 3, 4, 4])).average, 3.88);
    }),
    test_("top-2 box counts 4s and 5s on a 1-5 scale", () => {
      assertEqual_(questionStats(m("Pace"), scale([3, 2, 4, 2, 3, 1, 4, 3])).top2, 25);
    }),
    test_("blank answers are not responses", () => {
      assertEqual_(questionStats(m("Venue"), scale([3, "", 2])).responses, 2);
    }),
    test_("checkbox answers are counted per option", () => {
      const s = questionStats(m("Topics", "Next"), { type: "CHECKBOX", values: [["Formulas", "Apps Script"], ["Apps Script"], []] });
      assertEqual_([s.responses, s.top, s.average], [2, "Apps Script (2 of 2)", ""]);
    }),
    test_("a question missing from the form is flagged", () => {
      assertEqual_([questionStats(m("Gone"), undefined).type, questionStats(m("Gone"), undefined).note], ["Missing", "Not found in the form"]);
    }),
    test_("categories pool their scores", () => {
      const cats = categorySummary([questionStats(m("A"), scale([5, 4])), questionStats(m("B"), scale([3, 2]))], 3);
      assertEqual_([cats[0].n, cats[0].average, cats[0].top2, cats[0].status], [4, 3.5, 50, "Good"]);
    }),
    test_("status thresholds", () => {
      assertEqual_([statusFor(4, 8, 3), statusFor(3.5, 8, 3), statusFor(3.49, 8, 3), statusFor(5, 2, 3)], ["Strong", "Good", "Needs attention", "Too few responses"]);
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
