/**
 * Tests for Code.gs. They use plain values only: no Drive, Docs or requests.
 * Run runAllTests.
 */
function runAllTests() {
  const req = (minutes, objectives, version, note) => ["L-9", "Topic", "Staff", minutes, objectives, "", "", version || "", "", note || ""];
  const lesson = (minutes, objectives, extra) => Object.assign({
    title: "T",
    outline: minutes.map(m => ({ heading: "H", minutes: m, points: ["p"] })),
    examples: [{ objective: 1, text: "An example." }],
    quiz: objectives.map(o => ({ objective: o, question: "Q", choices: ["a", "b", "c", "d"], answer: 0, explanation: "E" })),
    resources: [{ title: "A book", kind: "Book" }],
  }, extra || {});
  const results = [
    test_("a complete request has no problems", () => {
      assertEqual_(requestProblems_(req(30, "One\nTwo")), []);
    }),
    test_("minutes outside 10 to 90 are refused", () => {
      assertEqual_(requestProblems_(req(120, "One\nTwo")), ["Minutes must be a whole number from 10 to 90"]);
    }),
    test_("one objective is not enough", () => {
      assertEqual_(requestProblems_(req(30, "One")), ["list 2 to 5 objectives, one per line"]);
    }),
    test_("a new version needs a reviewer note", () => {
      assertEqual_(requestProblems_(req(30, "One\nTwo", 1, "")), ["a new version needs a reviewer note"]);
    }),
    test_("blank lines are not objectives", () => {
      assertEqual_(objectivesOf_("One\n\n Two \n"), ["One", "Two"]);
    }),
    test_("a lesson that fits has no problems", () => {
      assertEqual_(lessonProblems_(lesson([10, 20], [1, 2]), 30, 2), []);
    }),
    test_("the outline must add up to the minutes", () => {
      assertEqual_(lessonProblems_(lesson([10, 15], [1, 2]), 20, 2), ["the outline adds up to 25 minutes, not 20"]);
    }),
    test_("every objective needs a quiz question", () => {
      assertEqual_(lessonProblems_(lesson([30], [1, 1]), 30, 2), ["objective 2 has no quiz question"]);
    }),
    test_("repeated choices are found", () => {
      const l = lesson([30], [1]);
      l.quiz[0].choices = ["Yes", "No", "yes", "Maybe"];
      assertEqual_(lessonProblems_(l, 30, 1), ["question 1 repeats a choice"]);
    }),
    test_("links are not accepted", () => {
      assertEqual_(lessonProblems_(lesson([30], [1], { resources: [{ title: "https://example.com", kind: "Article" }] }), 30, 1), ["links are not accepted; resources are titles to look up"]);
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
