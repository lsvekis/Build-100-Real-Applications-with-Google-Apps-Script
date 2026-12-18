/**
 * Tests for Code.gs. They use plain values only: no Gmail, sheets or cards.
 * Run runAllTests.
 */
function runAllTests() {
  const ev = (inputs) => ({ commonEventObject: { formInputs: inputs } });
  const results = [
    test_("a normal summary and priority are fine", () => {
      assertEqual_(inputProblem_("Projector broken", "High"), "");
    }),
    test_("a summary that is too short is refused", () => {
      assertEqual_(inputProblem_("ok", "Normal"), "Summary must be 3 to 120 characters.");
    }),
    test_("a summary that is too long is refused", () => {
      assertEqual_(inputProblem_(new Array(122).join("x"), "Normal"), "Summary must be 3 to 120 characters.");
    }),
    test_("an unknown priority is refused", () => {
      assertEqual_(inputProblem_("Projector broken", "Urgent"), "Priority must be Low, Normal, High.");
    }),
    test_("the next ID follows the highest", () => {
      assertEqual_(nextId_([{ id: "R-2" }, { id: "R-7" }, { id: "R-3" }]), "R-8");
    }),
    test_("the first ID is R-1", () => {
      assertEqual_(nextId_([]), "R-1");
    }),
    test_("a card input is read", () => {
      assertEqual_(inputValue_(ev({ summary: { stringInputs: { value: ["Hello"] } } }), "summary"), "Hello");
    }),
    test_("a missing card input is empty", () => {
      assertEqual_(inputValue_(ev({}), "summary"), "");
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

function assertThrows_(fn, includes) {
  try {
    fn();
  } catch (e) {
    if (String(e.message).indexOf(includes) >= 0) return;
    throw new Error("Expected an error containing \"" + includes + "\" but got: " + e.message);
  }
  throw new Error("Expected an error containing \"" + includes + "\" but nothing was thrown.");
}
