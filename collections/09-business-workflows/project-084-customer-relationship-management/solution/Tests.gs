/**
 * Tests for Code.gs. They use plain values only: no Gmail search and no
 * tasks are created (every case below stays beyond the horizon or closed).
 * Run runAllTests.
 */
function runAllTests() {
  const settings = { taskListId: "unused", followUpDays: 7 };
  const today = new Date(2026, 2, 16, 9);
  const horizon = "2026-03-23";
  const contact = (stage, last, next, taskId) => ["C-1", "Ana Silva", "Birch Ltd", "ana@example.com", stage, "Maya", last || "", next || "", taskId || "", ""];
  const counts = () => ({ created: 0, rescheduled: 0, dated: 0, errors: 0 });
  const results = [
    test_("dates become yyyy-MM-dd keys", () => {
      assertEqual_([dayKey_(new Date(2026, 2, 5)), dayKey_("not a date")], ["2026-03-05", ""]);
    }),
    test_("adding days crosses months", () => {
      assertEqual_(dayKey_(addDays_(new Date(2026, 2, 28), 7)), "2026-04-04");
    }),
    test_("won and lost contacts are closed", () => {
      assertEqual_([followUp_(contact("Won"), settings, today, horizon, counts()).status, followUp_(contact("Lost"), settings, today, horizon, counts()).status], ["Closed (Won)", "Closed (Lost)"]);
    }),
    test_("a far follow-up is only scheduled", () => {
      assertEqual_(followUp_(contact("Lead", "", new Date(2026, 2, 30)), settings, today, horizon, counts()).status, "Scheduled 2026-03-30");
    }),
    test_("a missing date counts from the last contact", () => {
      const n = counts();
      const out = followUp_(contact("Lead", new Date(2026, 2, 20)), settings, today, horizon, n);
      assertEqual_([dayKey_(out.next), n.dated], ["2026-03-27", 1]);
    }),
    test_("without a last contact the date counts from today", () => {
      const out = followUp_(contact("Qualified", "", ""), settings, new Date(2026, 2, 20), horizon, counts());
      assertEqual_(dayKey_(out.next), "2026-03-27");
    }),
    test_("the horizon is inclusive by date", () => {
      assertEqual_(dayKey_(new Date(2026, 2, 23, 18)) > horizon, false);
    }),
    test_("the email pattern refuses spaces", () => {
      assertEqual_([EMAIL.test("ana@example.com"), EMAIL.test("ana silva@example.com")], [true, false]);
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
