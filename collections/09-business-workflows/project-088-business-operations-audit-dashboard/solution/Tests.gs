/**
 * Tests for Code.gs. They use plain rows only; no sheet is read or written.
 * Run runAllTests.
 */
function runAllTests() {
  const now = new Date(2026, 2, 16, 9);
  const at = (d, h) => new Date(2026, 2, d, h);
  const row = (time, workflow, run, record, result, message) => [time, workflow, run, record, "step", result, message || ""];
  const results = [
    test_("causes drop the details after the colon", () => {
      assertEqual_([cause_("Receipt not found: 77a"), cause_("Timeout"), cause_("")], ["Receipt not found", "Timeout", "(no message)"]);
    }),
    test_("runs, actions and failures are counted", () => {
      const s = summarize_([row(at(16, 8), "A", "r1", "1", "Success"), row(at(16, 8), "A", "r1", "2", "Failed"), row(at(15, 8), "A", "r0", "1", "Success")], now, 72)[0];
      assertEqual_([s.runs, s.actions, s.failed, s.percent], [2, 3, 1, 33]);
    }),
    test_("a failure in the last run means Failing", () => {
      assertEqual_(summarize_([row(at(15, 8), "A", "r0", "1", "Failed"), row(at(16, 8), "A", "r1", "2", "Failed")], now, 72)[0].status, "Failing");
    }),
    test_("old failures with a clean last run are OK", () => {
      assertEqual_(summarize_([row(at(15, 8), "A", "r0", "1", "Failed"), row(at(16, 8), "A", "r1", "1", "Success")], now, 72)[0].status, "OK");
    }),
    test_("workflows keep their first-seen order", () => {
      assertEqual_(summarize_([row(at(16, 1), "B", "b", "1", "Success"), row(at(16, 2), "A", "a", "1", "Success")], now, 72).map(s => s.workflow), ["B", "A"]);
    }),
    test_("a later success resolves a record", () => {
      assertEqual_(unresolved_([row(at(15, 8), "A", "r0", "1", "Failed"), row(at(16, 8), "A", "r1", "1", "Success")]), []);
    }),
    test_("failures since the last success are counted", () => {
      const u = unresolved_([row(at(14, 8), "A", "r", "1", "Failed"), row(at(15, 8), "A", "r", "1", "Success"), row(at(15, 9), "A", "r", "1", "Failed"), row(at(16, 8), "A", "r", "1", "Failed")]);
      assertEqual_([u.length, u[0].failures, u[0].first.getDate()], [1, 2, 15]);
    }),
    test_("time decides, not row order", () => {
      assertEqual_(unresolved_([row(at(16, 8), "A", "r1", "1", "Success"), row(at(15, 8), "A", "r0", "1", "Failed")]), []);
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
