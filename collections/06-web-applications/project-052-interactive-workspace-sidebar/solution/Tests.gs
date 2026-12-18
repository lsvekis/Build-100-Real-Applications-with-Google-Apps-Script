/**
 * Tests for validateAction(), toItem(), nextId() and byDue() in Code.gs.
 * They use plain values only. Run runAllTests.
 */
function runAllTests() {
  const today = new Date(2026, 2, 16);
  const tz = "America/Toronto";
  const results = [
    test_("a complete form is accepted and tidied", () => {
      const c = validateAction({ action: "  Send   minutes ", owner: " Ana ", due: "2026-03-20" }, today);
      assertEqual_([c.errors, c.value.action, c.value.owner, c.value.due.getDate()], [[], "Send minutes", "Ana", 20]);
    }),
    test_("missing fields are explained together", () => {
      assertEqual_(validateAction({ action: "", owner: "" }, today).errors, ["Action is required.", "Owner is required."]);
    }),
    test_("a past due date is refused; today is fine", () => {
      assertEqual_([validateAction({ action: "a", owner: "b", due: "2026-03-15" }, today).errors, validateAction({ action: "a", owner: "b", due: "2026-03-16" }, today).errors], [["Due cannot be in the past."], []]);
    }),
    test_("items carry text dates, never Date objects", () => {
      const it = toItem(["A-2", "Send invitations", "Ben", new Date(2026, 2, 13), "Open"], today, tz);
      assertEqual_([it.due, it.overdue, typeof it.due], ["Fri 13 Mar", true, "string"]);
    }),
    test_("the next ID follows the highest number", () => {
      assertEqual_([nextId(["A-1", "A-2"]), nextId(["A-1", "A-7", "A-3"]), nextId([])], ["A-3", "A-8", "A-1"]);
    }),
    test_("dated actions sort first", () => {
      const rows = [["A-1", "x", "", ""], ["A-2", "y", "", new Date(2026, 2, 20)], ["A-3", "z", "", new Date(2026, 2, 13)]];
      assertEqual_(rows.slice().sort(byDue).map(r => r[0]), ["A-3", "A-2", "A-1"]);
    }),
    test_("an action that is too long is refused", () => {
      assertEqual_(validateAction({ action: new Array(SB.maxLength + 2).join("x"), owner: "Ana" }, today).errors, ["Action must be at most " + SB.maxLength + " characters."]);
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
