/**
 * Tests for freeTimes(), optionsFor() and checkRequest() in Code.gs. They use
 * plain values and never read your calendar. Run runAllTests.
 */
function runAllTests() {
  const settings = { dayStart: 540, dayEnd: 1020, slotMinutes: 30, buffer: 15, daysAhead: 5, workingDays: [1, 2, 3, 4, 5] };
  const tue = new Date(2026, 2, 17), wed = new Date(2026, 2, 18);
  const t = (day, h, m) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m || 0);
  const hhmm = (d) => Utilities.formatDate(d, Session.getScriptTimeZone(), "EEE HH:mm");
  const req = (minutes, preferred) => ({ minutes: minutes, earliest: tue, latestEnd: new Date(2026, 2, 19), preferred: preferred || "any" });
  const results = [
    test_("a meeting and its buffer are cut out of the day", () => {
      const free = freeTimes([{ start: t(tue, 9), end: t(tue, 10) }], settings, tue, wed);
      assertEqual_(free.map(w => hhmm(w.start) + "-" + hhmm(w.end)), ["Tue 10:15-Tue 17:00"]);
    }),
    test_("weekends are skipped", () => {
      assertEqual_(freeTimes([], settings, new Date(2026, 2, 21), new Date(2026, 2, 23)).length, 0);
    }),
    test_("an all-day event blocks the whole day", () => {
      assertEqual_(freeTimes([{ start: wed, end: new Date(2026, 2, 19) }], settings, wed, new Date(2026, 2, 19)).length, 0);
    }),
    test_("options start on the slot grid, one per day", () => {
      const free = freeTimes([{ start: t(tue, 9), end: t(tue, 10) }], settings, tue, new Date(2026, 2, 19));
      assertEqual_(optionsFor(req(45), free, [], settings).map(o => hhmm(o.start)), ["Tue 10:30", "Wed 09:00"]);
    }),
    test_("afternoon requests start at 12:00 or later", () => {
      const free = freeTimes([], settings, tue, wed);
      assertEqual_(optionsFor(req(60, "afternoon"), free, [], settings).map(o => hhmm(o.start)), ["Tue 12:00"]);
    }),
    test_("a time already offered is not offered again", () => {
      const free = freeTimes([], settings, tue, wed);
      const taken = [{ start: t(tue, 9), end: t(tue, 9, 30) }];
      assertEqual_(optionsFor(req(30), free, taken, settings).map(o => hhmm(o.start)), ["Tue 10:00"]);
    }),
    test_("bad requests are explained", () => {
      assertEqual_([checkRequest(["R", "A", "a@example", 30, tue, wed]), checkRequest(["R", "A", "a@example.com", 300, tue, wed]), checkRequest(["R", "A", "a@example.com", 30, wed, tue])],
        ["Invalid email: a@example", "Minutes must be a whole number from 15 to 240.", "Latest is before Earliest."]);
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
