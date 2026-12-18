/**
 * Tests for validateRequest(), isOwner(), isDoneStatus(), toPublic() and nextId() in Code.gs.
 * They use plain values only. Run runAllTests.
 */
function runAllTests() {
  const row = ["Q-3", new Date(2026, 2, 11), " Learner@Example.com ", "Second monitor", "IT", "Normal", "For data work.", "In progress", "keiko@example.com", "Budget code 4410", new Date(2026, 2, 12)];
  const results = [
    test_("a complete form is accepted and tidied; priority defaults to Normal", () => {
      const c = validateRequest({ title: "  Projector   bulb ", category: "Facilities", priority: "", details: " Room 2 " });
      assertEqual_([c.errors, c.value.title, c.value.priority, c.value.details], [[], "Projector bulb", "Normal", "Room 2"]);
    }),
    test_("title and category are required", () => {
      assertEqual_(validateRequest({}).errors, ["Title is required.", "Choose a category from the list."]);
    }),
    test_("High priority needs details", () => {
      assertEqual_(validateRequest({ title: "VPN", category: "IT", priority: "High" }).errors, ["Explain why the request is urgent."]);
    }),
    test_("owners match in any capitals; blank owners match nobody", () => {
      assertEqual_([isOwner(row, "learner@example.com"), isOwner(row, "ben@example.com"), isOwner(["Q-9", "", ""], "")], [true, false, false]);
    }),
    test_("Done and Cancelled count as finished", () => {
      assertEqual_([isDoneStatus(" Done "), isDoneStatus("cancelled"), isDoneStatus("In progress")], [true, true, false]);
    }),
    test_("the public view never contains internal columns", () => {
      const p = toPublic(row, "America/Toronto");
      assertEqual_([Object.keys(p).join(","), p.submitted, JSON.stringify(p).indexOf("4410")], ["id,title,category,priority,status,submitted,updated", "11 Mar 2026", -1]);
    }),
    test_("the next ID follows the highest number", () => {
      assertEqual_([nextId(["Q-1", "Q-7", "Q-3"]), nextId([])], ["Q-8", "Q-1"]);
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
