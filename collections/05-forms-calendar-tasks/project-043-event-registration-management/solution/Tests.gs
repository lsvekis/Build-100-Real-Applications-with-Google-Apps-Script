/**
 * Tests for allocate() and draftFor() in Code.gs. They use plain values and
 * never read the form or Gmail. Run runAllTests; results appear in the log.
 */
function runAllTests() {
  const sessions = [{ name: "Morning", capacity: 2, waitlist: 1 }];
  const reg = (name, email, status) => ({ name, email: email || name.toLowerCase() + "@example.com", session: "Morning", status: status || "" });
  const settings = { eventName: "Workshop", eventDate: new Date(2026, 2, 18), organizer: "Sam" };
  const results = [
    test_("seats go in registration order, then the waiting list, then full", () => {
      const out = allocate([reg("Ana"), reg("Ben"), reg("Cy"), reg("Di")], sessions);
      assertEqual_(out.map(p => p.status + (p.position || "")), ["Confirmed", "Confirmed", "Waitlisted1", "Full"]);
    }),
    test_("a cancellation frees a seat for the next person", () => {
      const out = allocate([reg("Ana", "", "Cancelled"), reg("Ben"), reg("Cy")], sessions);
      assertEqual_(out.map(p => p.status), ["Cancelled", "Confirmed", "Confirmed"]);
    }),
    test_("the same person twice is a duplicate", () => {
      assertEqual_(allocate([reg("Ana"), reg("Ana", "ANA@example.com ")], sessions)[1].status, "Duplicate");
    }),
    test_("invalid emails and unknown sessions get no seat", () => {
      const out = allocate([reg("Lu", "lu(at)example.org"), Object.assign(reg("Mo"), { session: "Evening" })], sessions);
      assertEqual_(out.map(p => p.status), ["Invalid email", "Unknown session"]);
    }),
    test_("a confirmed row without a draft gets a confirmation", () => {
      const msg = draftFor(["resp-1", new Date(), "Ana Silva", "ana@example.com", "Morning", "", "Confirmed", "", "", ""], settings);
      assertEqual_([msg.type, msg.subject], ["confirmation", "You're registered: Workshop (Morning)"]);
    }),
    test_("dietary needs are mentioned only when given", () => {
      const msg = draftFor(["resp-1", new Date(), "Ana Silva", "ana@example.com", "Morning", "No nuts", "Confirmed", "", "", ""], settings);
      assertEqual_(msg.body.indexOf("Dietary needs noted: No nuts") > 0, true);
    }),
    test_("rows that already have their draft get nothing", () => {
      assertEqual_([draftFor(["r", new Date(), "Ana", "a@example.com", "Morning", "", "Confirmed", "", "Draft r-1", ""], settings), draftFor(["r", new Date(), "Ben", "b@example.com", "Morning", "", "Waitlisted", 1, "", "Draft r-2"], settings)], [null, null]);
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
