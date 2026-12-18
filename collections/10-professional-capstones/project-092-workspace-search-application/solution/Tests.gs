/**
 * Tests for Code.gs. They use plain values only and never search Drive or
 * Gmail. Run runAllTests.
 */
function runAllTests() {
  const results = [
    test_("words are cleaned and short or common words dropped", () => {
      assertEqual_(terms_("What is OUR parental-leave policy??"), ["parental-leave", "policy"]);
    }),
    test_("duplicates count once and at most five words are kept", () => {
      assertEqual_(terms_("leave leave one two three four five six"), ["leave", "one", "two", "three", "four"]);
    }),
    test_("a query without a usable word is refused", () => {
      assertThrows_(() => terms_("is it ok"), "Type at least one word");
    }),
    test_("only Yes rows are allowed", () => {
      const s = sourcesFrom_([["Drive folder", "f1", "HR", "Yes"], ["Gmail label", "x", "X", "No"], ["Gmail label", "y", "Y", ""]]);
      assertEqual_([s.allowed.length, s.notAllowed], [1, 2]);
    }),
    test_("an unknown kind stops the search", () => {
      assertThrows_(() => sourcesFrom_([["Shared drive", "d1", "Team", "Yes"]]), "is not a kind");
    }),
    test_("a word in the title counts 3", () => {
      assertEqual_(rank_("Leave policy", "nothing", ["leave"]), 3);
    }),
    test_("every mention in the text counts 1", () => {
      assertEqual_(rank_("Notes", "Leave here, leave there", ["leave"]), 2);
    }),
    test_("the evidence is the line with the most words", () => {
      assertEqual_(evidence_("Leave policy\nParental leave is 18 weeks.\nSick leave", ["parental", "leave"]), "Parental leave is 18 weeks.");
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
