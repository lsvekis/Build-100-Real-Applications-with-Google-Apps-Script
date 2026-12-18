/**
 * Tests for seatFor(), eventAction(), messageFor() and readSessions() in
 * Code.gs. They use plain values and a fake event. Run runAllTests.
 */
function runAllTests() {
  const session = (extra) => Object.assign({ id: "S-1", title: "Basics", status: "Approved", capacity: 2, location: "Room A",
    start: new Date(2026, 2, 18, 9, 0), end: new Date(2026, 2, 18, 11, 0) }, extra || {});
  const reg = (email, status) => ["r", new Date(2026, 2, 10), "Ana Silva", email, "S-1", status, ""];
  const fakeEvent = (title, start, end, location) => ({ getTitle: () => title, getStartTime: () => start, getEndTime: () => end, getLocation: () => location });
  const settings = { organizer: "Sam Rivera", programme: "Spring" };
  const results = [
    test_("seats go in order until the session is full", () => {
      const rows = [reg("a@example.com", "Confirmed")];
      assertEqual_([seatFor({ email: "b@example.com" }, session(), rows), seatFor({ email: "c@example.com" }, session(), rows.concat([reg("b@example.com", "Confirmed")]))], ["Confirmed", "Full"]);
    }),
    test_("a cancelled place frees its seat", () => {
      assertEqual_(seatFor({ email: "c@example.com" }, session({ capacity: 1 }), [reg("a@example.com", "Cancelled")]), "Confirmed");
    }),
    test_("bad emails, unknown and closed sessions are refused", () => {
      assertEqual_([seatFor({ email: "a(at)example.com" }, session(), []), seatFor({ email: "a@example.com" }, undefined, []), seatFor({ email: "a@example.com" }, session({ status: "Proposed" }), [])], ["Invalid email", "Unknown session", "Session not open"]);
    }),
    test_("events are created, updated, cancelled once or left alone", () => {
      const s = session(), same = fakeEvent("Basics", s.start, s.end, "Room A");
      assertEqual_([eventAction(s, null), eventAction(s, same), eventAction(s, fakeEvent("Basics", s.start, s.end, "Room B")), eventAction(session({ status: "Cancelled" }), same), eventAction(session({ status: "Cancelled" }), fakeEvent("[Cancelled] Basics", s.start, s.end, "Room A"))], ["create", "none", "update", "cancel", "none"]);
    }),
    test_("a confirmed row gets a confirmation; others get nothing", () => {
      const msg = messageFor(reg("a@example.com", "Confirmed"), session(), settings);
      assertEqual_([msg.subject, messageFor(reg("a@example.com", "Duplicate"), session(), settings)], ["Confirmed: Basics (S-1)", null]);
    }),
    test_("no drafts for sessions that are not approved", () => {
      assertEqual_(messageFor(reg("a@example.com", "Confirmed"), session({ status: "Cancelled" }), settings), null);
    }),
    test_("session rows explain bad times", () => {
      const head = ["Session ID", "Title", "Date", "Start", "End", "Location", "Capacity", "Status"];
      const rows = readSessions([head, ["s-1", "Basics", new Date(2026, 2, 18), "10:00", "09:00", "Room A", 2, "approved"], ["S-2", "Intro", new Date(2026, 2, 19), "9.30", "11:00", "Room B", 2, "Approved"]]);
      assertEqual_([rows[0].id, rows[0].status, rows[0].problem, rows[1].problem], ["S-1", "Approved", "Error: End is not after Start", "Error: Start and End must look like 09:30"]);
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
