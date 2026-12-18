/**
 * Tests for Code.gs. They use plain values only: no form, calendar, Drive or
 * spreadsheet. Run runAllTests.
 */
function runAllTests() {
  const key = [{ question: "Q1", answer: "Report it" }, { question: "Q2", answer: "Nobody" }, { question: "Q3", answer: "SUM" }];
  const results = [
    test_("all answers right is 100", () => {
      assertEqual_(score_({ Q1: "Report it", Q2: "Nobody", Q3: "SUM" }, key), 100);
    }),
    test_("two of three right is 67", () => {
      assertEqual_(score_({ Q1: "Report it", Q2: "IT", Q3: "SUM" }, key), 67);
    }),
    test_("a missing answer counts as wrong", () => {
      assertEqual_(score_({ Q1: "Report it" }, key), 33);
    }),
    test_("answers are compared after trimming", () => {
      assertEqual_(score_({ Q1: " Report it ", Q2: "Nobody", Q3: "SUM" }, key), 100);
    }),
    test_("missing sessions come first", () => {
      assertEqual_(status_(1, 2, 100, 80), "In progress: 1 of 2 sessions");
    }),
    test_("no score yet", () => {
      assertEqual_(status_(2, 2, undefined, 80), "In progress: assessment not taken");
    }),
    test_("a score below the pass mark", () => {
      assertEqual_(status_(2, 2, 75, 80), "Not passed: best score 75%, pass mark 80%");
    }),
    test_("all sessions and a high score are Complete", () => {
      assertEqual_(status_(3, 2, 95, 80), "Complete");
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
