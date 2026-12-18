/**
 * Tests for classifySignIn() and learnerStatus() in Code.gs. They use plain
 * values and never open the form. Run runAllTests.
 */
function runAllTests() {
  const roster = { "ana@example.com": { name: "Ana", team: "Sales" } };
  const sessions = [
    { code: "S1", title: "Kick-off", date: new Date(2026, 2, 9), required: true },
    { code: "S2", title: "Lab", date: new Date(2026, 2, 11), required: true },
    { code: "S3", title: "Office hours", date: new Date(2026, 2, 13), required: false },
  ];
  const assignments = [{ name: "Quiz 1", due: new Date(2026, 2, 12) }, { name: "Project", due: new Date(2026, 2, 20) }];
  const today = new Date(2026, 2, 16);
  const status = (codes, scores) => learnerStatus(new Set(codes), scores, sessions, assignments, 70, today);
  const results = [
    test_("a first sign-in is recorded, a second is a duplicate", () => {
      const seen = new Set();
      assertEqual_([classifySignIn("ana@example.com", sessions[0], roster, seen), classifySignIn("ana@example.com", sessions[0], roster, seen)], ["Recorded", "Duplicate"]);
    }),
    test_("strangers and unknown sessions are not recorded", () => {
      assertEqual_([classifySignIn("omar@example.com", sessions[0], roster, new Set()), classifySignIn("ana@example.com", undefined, roster, new Set())], ["Not on roster", "Unknown session"]);
    }),
    test_("everything attended and passed is complete", () => {
      assertEqual_(status(["S1", "S2"], { "Quiz 1": 90, "Project": 80 }).status, "Complete");
    }),
    test_("a missed past session puts a learner at risk", () => {
      const s = status(["S1"], { "Quiz 1": 90 });
      assertEqual_([s.status, s.notes], ["At risk", "Missed Lab; Project due 20 Mar"]);
    }),
    test_("a score below the pass mark is at risk", () => {
      assertEqual_(status(["S1", "S2"], { "Quiz 1": 60 }).notes, "Quiz 1 score 60 is below 70; Project due 20 Mar");
    }),
    test_("on track with a future assignment is in progress", () => {
      const s = status(["S1", "S2", "S3"], { "Quiz 1": 75 });
      assertEqual_([s.status, s.required, s.optional, s.passed, s.average], ["In progress", "2 of 2", 1, "1 of 2", 75]);
    }),
    test_("the average has one decimal", () => {
      assertEqual_(status(["S1", "S2"], { "Quiz 1": 92, "Project": 85 }).average, 88.5);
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
