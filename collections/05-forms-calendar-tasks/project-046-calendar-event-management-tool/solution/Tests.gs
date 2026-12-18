/**
 * Tests for toSpec(), differences() and planRow() in Code.gs. A small fake
 * calendar stands in for CalendarApp, so no real event is read or written.
 */
function runAllTests() {
  const day = new Date(2026, 2, 19);
  const row = (id, title, start, end, extra) => Object.assign([id, title, day, start, end, "Room 1", "", "", "Yes", "", "", ""], extra || {});
  const fakeEvent = (id, title, start, end, tag) => ({
    getId: () => id, getTitle: () => title, getStartTime: () => start, getEndTime: () => end,
    getLocation: () => "Room 1", getDescription: () => "", getGuestList: () => [], getTag: () => tag || null,
  });
  const at = (h, m) => new Date(2026, 2, 19, h, m || 0);
  const fakeCal = (events) => ({
    getEventById: (id) => events.find(e => e.getId() === id) || null,
    getEvents: (a, b) => events.filter(e => e.getStartTime() < b && e.getEndTime() > a),
  });
  const results = [
    test_("a row becomes start and end times on its date", () => {
      const s = toSpec(row("E-1", "Clinic", "12:00", "13:00"));
      assertEqual_([s.start.getTime(), s.end.getTime()], [at(12).getTime(), at(13).getTime()]);
    }),
    test_("an end before the start is an error", () => {
      assertEqual_(toSpec(row("E-1", "Demo", "11:00", "10:00")).error, "End is not after Start");
    }),
    test_("bad guests are reported", () => {
      assertEqual_(toSpec(row("E-1", "Demo", "11:00", "12:00", { 7: "ana@example.com, bob(at)example" })).error, "Invalid guest bob(at)example");
    }),
    test_("a new row with a free time is ready to create", () => {
      assertEqual_(planRow(row("E-1", "Clinic", "12:00", "13:00"), fakeCal([])).action, "create");
    }),
    test_("an overlapping event is a conflict", () => {
      const plan = planRow(row("E-1", "Clinic", "12:00", "13:00"), fakeCal([fakeEvent("x", "Lunch", at(12, 30), at(13, 30))]));
      assertEqual_(plan.message, "Conflict with Lunch");
    }),
    test_("the row's own event is not a conflict, and a changed end is an update", () => {
      const plan = planRow(row("E-1", "Clinic", "12:00", "13:30", { 10: "ev-1" }), fakeCal([fakeEvent("ev-1", "Clinic", at(12), at(13), "E-1")]));
      assertEqual_(plan.message, "Ready to update: end time");
    }),
    test_("a cancelled row is marked once", () => {
      const ev = fakeEvent("ev-1", "[Cancelled] Clinic", at(12), at(13), "E-1");
      assertEqual_(planRow(row("E-1", "Clinic", "12:00", "13:00", { 8: "Cancelled", 10: "ev-1" }), fakeCal([ev])).message, "Unchanged");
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
