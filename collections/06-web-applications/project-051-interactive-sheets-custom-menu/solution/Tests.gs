/**
 * Tests for isOverdue(), compareDue(), summarize(), normalizeId() and
 * parseColour() in Code.gs. They use plain values only. Run runAllTests.
 */
function runAllTests() {
  const today = new Date(2026, 2, 16);
  const row = (due, status, owner) => ["T-1", "Task", owner === undefined ? "Ana" : owner, due, status || "Open"];
  const results = [
    test_("open tasks before today are overdue; today and done are not", () => {
      assertEqual_([isOverdue(row(new Date(2026, 2, 13)), today), isOverdue(row(today), today), isOverdue(row(new Date(2026, 2, 13), "Done"), today), isOverdue(row(""), today)], [true, false, false, false]);
    }),
    test_("sorting puts dates first, earliest first", () => {
      const rows = [row(""), row(new Date(2026, 2, 20)), row(new Date(2026, 2, 10))];
      assertEqual_(rows.slice().sort(compareDue).map(r => r[3] instanceof Date ? r[3].getDate() : "blank"), [10, 20, "blank"]);
    }),
    test_("the summary counts open, overdue and done", () => {
      const s = summarize([row(new Date(2026, 2, 13)), row(new Date(2026, 2, 20), "Open", "Ben"), row("", "done")], today);
      assertEqual_([s.open, s.overdue, s.done, s.byOwner], [2, 1, 1, { Ana: 1, Ben: 1 }]);
    }),
    test_("rows without a task are ignored", () => {
      assertEqual_(summarize([["", "", "", "", ""]], today).open, 0);
    }),
    test_("task numbers are normalized", () => {
      assertEqual_(["t3", " T-3 ", "T-03", "x9"].map(normalizeId), ["T-3", "T-3", "T-3", "X9"]);
    }),
    test_("colours are checked and lower-cased", () => {
      assertEqual_([parseColour("#FFD966"), parseColour("ffd966"), parseColour(""), parseColour("red")], ["#ffd966", "#ffd966", "#f4c7c3", null]);
    }),
    test_("a task without an owner is counted under (nobody)", () => {
      assertEqual_(summarize([row(today, "Open", "")], today).byOwner, { "(nobody)": 1 });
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
