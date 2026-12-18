/**
 * Tests for checkRow(), daysBetween(), reminderFor() and markerAction() in
 * Code.gs. They use plain values and a fake event. Run runAllTests.
 */
function runAllTests() {
  const today = new Date(2026, 2, 16);
  const day = (d) => new Date(2026, 2, d);
  const row = (extra) => Object.assign(["D-1", "Submit report", "dana.kim@example.com", day(18), "Open", "", "", ""], extra || {});
  const fakeEvent = (title, d) => ({ getTitle: () => title, getAllDayStartDate: () => d });
  const results = [
    test_("days between dates ignore the time of day", () => {
      assertEqual_([daysBetween(today, day(13)), daysBetween(today, new Date(2026, 2, 16, 23, 0)), daysBetween(today, day(23))], [-3, 0, 7]);
    }),
    test_("bad rows are explained", () => {
      assertEqual_([checkRow(row({ 2: "dana(at)example.com" })).problem, checkRow(row({ 3: "" })).problem], ["Error: invalid owner email", "No due date"]);
    }),
    test_("the reminder lists overdue first, then due soon", () => {
      const msg = reminderFor("dana.kim@example.com", [{ item: "Website", due: day(16), days: 0 }, { item: "Expenses", due: day(13), days: -3 }]);
      assertEqual_([msg.subject, msg.body.indexOf("Overdue:") < msg.body.indexOf("Due soon:")], ["Deadlines: 1 overdue, 1 due soon", true]);
    }),
    test_("the greeting uses the first part of the address", () => {
      assertEqual_(reminderFor("sam.rivera@example.com", [{ item: "Licence", due: day(18), days: 2 }]).body.split("\n")[0], "Hi Sam,");
    }),
    test_("a future open deadline without a marker gets one", () => {
      assertEqual_(markerAction(checkRow(row()), null, today), "create");
    }),
    test_("an overdue deadline gets no new marker", () => {
      assertEqual_(markerAction(checkRow(row({ 3: day(13) })), null, today), "none");
    }),
    test_("a changed due date moves the marker; done renames it once", () => {
      assertEqual_([markerAction(checkRow(row()), fakeEvent("Due: Submit report", day(17)), today), markerAction(checkRow(row({ 4: "Done" })), fakeEvent("Due: Submit report", day(18)), today), markerAction(checkRow(row({ 4: "Done" })), fakeEvent("[Done] Due: Submit report", day(18)), today)], ["move", "done", "none"]);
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
