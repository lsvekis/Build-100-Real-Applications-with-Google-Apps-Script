/**
 * Tests for Code.gs. They use plain values only: no sheets are read, no
 * documents are created and no triggers are installed. Run runAllTests.
 */
function runAllTests() {
  const today = new Date(2026, 2, 16, 9);
  const day = (d) => new Date(2026, 2, d, 12);
  const ms = (name, due, completed) => ({ name: name, due: due, completed: completed || "", owner: "Ana" });
  const project = (status, due) => ({ status: status, due: due });
  const results = [
    test_("dates become yyyy-MM-dd keys", () => {
      assertEqual_([dayKey_(day(5)), dayKey_("")], ["2026-03-05", ""]);
    }),
    test_("a week starts on Monday", () => {
      assertEqual_([mondayKey_(day(22)), mondayKey_(day(16)), mondayKey_(day(17))], ["2026-03-16", "2026-03-16", "2026-03-16"]);
    }),
    test_("progress counts completed milestones", () => {
      const s = stats_([ms("A", day(1), day(1)), ms("B", day(20)), ms("C", day(30))], today);
      assertEqual_([s.total, s.percent], [3, 33]);
    }),
    test_("the next milestone is the earliest open one", () => {
      const s = stats_([ms("Late", day(30)), ms("Soon", day(18))], today);
      assertEqual_(s.next.name, "Soon");
    }),
    test_("overdue and soon are split at today", () => {
      const s = stats_([ms("Missed", day(12)), ms("Today", day(16)), ms("Friday", day(20)), ms("Later", day(30))], today);
      assertEqual_([s.overdue.map(m => m.name), s.soon.map(m => m.name)], [["Missed"], ["Today", "Friday"]]);
    }),
    test_("on hold wins over everything", () => {
      assertEqual_(health_(project("On hold", day(1)), stats_([ms("A", day(2))], today), today), "On hold");
    }),
    test_("missing data is reported", () => {
      assertEqual_([health_(project("Active", ""), stats_([ms("A", day(20))], today), today), health_(project("Active", day(30)), stats_([], today), today)], ["Check: due date missing", "Check: no milestones"]);
    }),
    test_("overdue, at risk and on track", () => {
      const missed = stats_([ms("A", day(12)), ms("B", day(30))], today);
      assertEqual_([health_(project("Active", day(13)), missed, today), health_(project("Active", day(31)), missed, today), health_(project("Active", day(31)), stats_([ms("B", day(30))], today), today)], ["Overdue", "At risk", "On track"]);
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
