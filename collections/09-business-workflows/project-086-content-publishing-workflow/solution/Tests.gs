/**
 * Tests for Code.gs. They use plain values only: no documents are copied
 * and no drafts are created. Run runAllTests.
 */
function runAllTests() {
  const ctx = () => ({ settings: { minWords: 5 }, n: { docs: 0, review: 0, back: 0, approved: 0, published: 0, check: 0, errors: 0, drafts: 0 } });
  const item = (stage, more) => {
    const r = ["C-1", "Practice", "Ana", "ana@example.com", stage, "", "", "", "", "", ""];
    Object.keys(more || {}).forEach(k => { r[KC[k]] = more[k]; });
    return r;
  };
  const results = [
    test_("a short draft is not ready", () => {
      assertEqual_(draftProblem_("Only three words", 5), "3 words; at least 5 needed");
    }),
    test_("TODO notes block a review", () => {
      assertEqual_(draftProblem_("One two three four five TODO", 5), "remove TODO notes");
    }),
    test_("a complete draft is ready", () => {
      assertEqual_(draftProblem_("One two three four five six", 5), "");
    }),
    test_("ideas and published items wait", () => {
      assertEqual_([advance_(item("Idea"), ctx()), advance_(item("Published"), ctx())], [null, null]);
    }),
    test_("a missing title is reported", () => {
      assertEqual_(advance_(item("Accepted", { title: " " }), ctx()).note, "Check: title missing");
    }),
    test_("an unknown stage is reported", () => {
      assertEqual_(advance_(item("Reviewed"), ctx()).note, "Check: unknown stage Reviewed");
    }),
    test_("drafting waits until Ready is Yes", () => {
      assertEqual_([advance_(item("Drafting"), ctx()), advance_(item("In review"), ctx()), advance_(item("Approved"), ctx())], [null, null, null]);
    }),
    test_("unclear decisions and plain http are refused", () => {
      assertEqual_([advance_(item("In review", { decision: "ok" }), ctx()).note, advance_(item("Approved", { url: "http://example.com/a" }), ctx()).note], ["Check decision: write Approved or Changes requested", "Check: the Published URL must start with https://"]);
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
