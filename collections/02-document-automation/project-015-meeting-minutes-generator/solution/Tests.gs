/**
 * Tests for classifyNote(), groupNotes(), sortActions() and findColumns() in
 * Code.gs. They use plain values and never create documents.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const d = day => new Date(2026, 2, day);
  const results = [
    test_("the Type column decides the kind of note", () => {
      assertEqual_(classifyNote(" Decision ", "Ship on Friday"), { type: "decision", text: "Ship on Friday" });
    }),
    test_("an Action: prefix is detected and removed", () => {
      assertEqual_(classifyNote("", "action:  Book the room"), { type: "action", text: "Book the room" });
    }),
    test_("a note with no type or prefix is discussion", () => {
      assertEqual_(classifyNote("", "Customers asked for CSV export."), { type: "discussion", text: "Customers asked for CSV export." });
    }),
    test_("actions without an owner are Unassigned", () => {
      const map = groupNotes([["Meeting ID", "Type", "Text", "Owner", "Due"], ["M-1", "Action", "Call the vendor", "", ""]]);
      assertEqual_(map.get("M-1")[0].owner, "Unassigned");
    }),
    test_("empty notes are ignored", () => {
      const map = groupNotes([["Meeting ID", "Type", "Text", "Owner", "Due"], ["M-1", "Discussion", "  ", "", ""]]);
      assertEqual_(map.has("M-1"), false);
    }),
    test_("actions are sorted by due date with undated ones last", () => {
      const sorted = sortActions([{ text: "A", due: null }, { text: "B", due: d(20) }, { text: "C", due: d(19) }]);
      assertEqual_(sorted.map(a => a.text), ["C", "B", "A"]);
    }),
    test_("a missing column is reported by name", () => {
      let message = "";
      try { findColumns(["Meeting ID", "Text"], MIN_CONFIG.noteColumns, "Notes"); } catch (e) { message = e.message; }
      assertEqual_(message, "Missing column in Notes: Type");
    })
  ];
  const passed = results.filter(Boolean).length;
  console.log(passed + " passed, " + (results.length - passed) + " failed");
  return { passed, failed: results.length - passed };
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
