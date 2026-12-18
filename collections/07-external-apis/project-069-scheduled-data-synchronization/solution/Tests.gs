/**
 * Tests for the pure functions in Code.gs. They use plain values only and
 * never call the API. Run runAllTests.
 */
function runAllTests() {
  const header = ["id", "userId", "title", "completed", "Status", "Last changed"];
  const now = "2026-03-16 09:00";
  const results = [
    test_("a first sync adds every record", () => {
      const p = planSync([header], [{ id: 1, userId: 1, title: "A", completed: false }], now);
      assertEqual_([p.table[1], p.counts.added], [[1, 1, "A", false, "Active", now], 1]);
    }),
    test_("a changed record is updated in place", () => {
      const p = planSync([header, [1, 1, "A", false, "Active", "old"]], [{ id: 1, userId: 1, title: "A", completed: true }], now);
      assertEqual_([p.table.length, p.table[1], p.counts.updated], [2, [1, 1, "A", true, "Active", now], 1]);
    }),
    test_("a missing record is marked Removed once", () => {
      const p = planSync([header, [1, 1, "A", false, "Active", "old"], [2, 1, "B", false, "Removed", "old"]], [], now);
      assertEqual_([p.table[1][4], p.table[2][5], p.counts.removed], ["Removed", "old", 1]);
    }),
    test_("duplicate ids are refused", () => {
      assertThrows_(() => checkRecords([{ id: 1 }, { id: 1 }]), "sent id 1 twice");
    }),
    test_("only 429 and 5xx are retried", () => {
      assertEqual_([isRetryable(429), isRetryable(503), isRetryable(404), isRetryable(400)], [true, true, false, false]);
    }),
    test_("pauses grow and respect Retry-After", () => {
      assertEqual_([retryDelay(1, 0), retryDelay(2, 0), retryDelay(3, 0), retryDelay(1, 5), retryDelay(1, 120)], [1000, 2000, 4000, 5000, 30000]);
    }),
    test_("a list is required", () => {
      assertThrows_(() => checkRecords({ error: "x" }), "did not send a list");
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
