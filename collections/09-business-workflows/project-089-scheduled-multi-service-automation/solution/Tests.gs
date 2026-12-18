/**
 * Tests for Code.gs. They use plain functions only: Gmail is not searched,
 * nothing waits for real and no drafts are created. Run runAllTests.
 */
function runAllTests() {
  const flaky = (failures, message) => { let calls = 0; return () => { calls++; if (calls <= failures) throw new Error(message); return "ok after " + calls; }; };
  const results = [
    test_("a call that works is tried once", () => {
      assertEqual_(withRetry_(() => 42), { value: 42, attempts: 1 });
    }),
    test_("a transient error is retried", () => {
      assertEqual_(withRetry_(flaky(2, "Service unavailable: try again later")), { value: "ok after 3", attempts: 3 });
    }),
    test_("retries stop after the last attempt", () => {
      assertThrows_(() => withRetry_(flaky(5, "Request timed out")), "timed out");
    }),
    test_("other errors are not retried", () => {
      let attempts = 0;
      try { withRetry_(flaky(1, "Invalid argument: id")); } catch (e) { attempts = e.attempts; }
      assertEqual_(attempts, 1);
    }),
    test_("transient messages are recognized", () => {
      assertEqual_(["Exception: Service invoked too many times", "Address unavailable", "Rate limit exceeded"].map(m => TRANSIENT.test(m)), [true, false, true]);
    }),
    test_("order subjects are parsed", () => {
      const p = ORDER.exec("Order #1043 - 3 items - $1,129.50");
      assertEqual_([p[1], p[2]], ["1043", "1,129.50"]);
    }),
    test_("a subject without an amount does not match", () => {
      assertEqual_(ORDER.exec("Question about order 1043"), null);
    }),
    test_("the batch limit is small", () => {
      assertEqual_(JOB.maxPerRun > 0 && JOB.maxPerRun <= 50, true);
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
