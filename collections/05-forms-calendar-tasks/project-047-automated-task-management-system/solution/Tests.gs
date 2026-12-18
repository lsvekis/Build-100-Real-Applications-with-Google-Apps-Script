/**
 * Tests for rowToTask(), changesFor() and ownerSummary() in Code.gs. They use
 * plain values and never call the Tasks service. Run runAllTests.
 */
function runAllTests() {
  const due = new Date(2026, 2, 20);
  const row = (extra) => Object.assign(["T-1", "Prepare slides", "Dana Kim", due, "", "", "", "", ""], extra || {});
  const task = (extra) => Object.assign({ id: "t1", title: "Prepare slides", notes: "Owner: Dana Kim · Key: T-1", due: "2026-03-20T00:00:00.000Z", status: "needsAction" }, extra || {});
  const results = [
    test_("a row becomes a task with the date only", () => {
      assertEqual_(rowToTask(row()), { title: "Prepare slides", notes: "Owner: Dana Kim · Key: T-1", status: "needsAction", due: "2026-03-20T00:00:00.000Z" });
    }),
    test_("notes come before the owner line", () => {
      assertEqual_(rowToTask(row({ 4: "Use the template" })).notes, "Use the template\nOwner: Dana Kim · Key: T-1");
    }),
    test_("a due date typed as text is an error", () => {
      assertEqual_(rowToTask(row({ 3: "next week" })).error, "Due must be a date or empty");
    }),
    test_("an unchanged task needs no patch", () => {
      assertEqual_(changesFor(task(), rowToTask(row())).names, []);
    }),
    test_("a new due date is patched", () => {
      const ch = changesFor(task({ due: "2026-03-19T00:00:00.000Z" }), rowToTask(row()));
      assertEqual_([ch.names, ch.patch], [["due"], { due: "2026-03-20T00:00:00.000Z" }]);
    }),
    test_("a completed task is never reopened", () => {
      assertEqual_(changesFor(task({ status: "completed" }), rowToTask(row())).names, []);
    }),
    test_("owners get open, overdue, soon and completed counts", () => {
      const today = new Date(2026, 2, 16);
      const rows = [["A", "x", "Dana", new Date(2026, 2, 13), "", "", "t1"], ["B", "y", "Dana", new Date(2026, 2, 18), "", "", "t2"], ["C", "z", "Dana", "", "", "Yes", "t3"], ["D", "w", "Sam", new Date(2026, 2, 30), "", "", ""]];
      assertEqual_(ownerSummary(rows, today), [{ owner: "Dana", open: 2, overdue: 1, soon: 1, completed: 1 }]);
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
