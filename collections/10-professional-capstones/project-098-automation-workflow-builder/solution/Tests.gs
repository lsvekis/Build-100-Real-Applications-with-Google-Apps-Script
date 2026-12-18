/**
 * Tests for Code.gs. They use plain values only: no sheets or properties.
 * Run runAllTests.
 */
function runAllTests() {
  const item = (values) => ({ get: (k) => values[k] });
  const steps = [{ step: 1, action: "require", field: "Name", value: "" }, { step: 2, action: "check", field: "Amount", value: "max:100" }];
  const results = [
    test_("rules are parsed", () => {
      assertEqual_([parseRule_("email").kind, parseRule_("max:250").n, parseRule_("oneOf:A|B").options], ["email", 250, ["A", "B"]]);
    }),
    test_("an unknown rule is refused", () => {
      assertThrows_(() => parseRule_("below:5"), "unknown rule below:5");
    }),
    test_("a number above the maximum stops", () => {
      assertEqual_(ruleProblem_(1800, "max:1000", "Amount"), "Amount 1800 is above 1000");
    }),
    test_("text is not a number above 0", () => {
      assertEqual_(ruleProblem_("n/a", "number>0", "Amount"), "Amount must be a number above 0");
    }),
    test_("a bad email address stops", () => {
      assertEqual_(ruleProblem_("not-an-email", "email", "Email"), "Email is not an email address");
    }),
    test_("placeholders are filled", () => {
      assertEqual_(fill_("IT setup for {{Name}}", item({ Name: "Maya" })), "IT setup for Maya");
    }),
    test_("a valid workflow has no problems", () => {
      assertEqual_(workflowProblems_(steps, ["require", "check"], ["Name", "Amount"], null), []);
    }),
    test_("an unapproved action is a problem", () => {
      assertEqual_(workflowProblems_(steps, ["require"], ["Name", "Amount"], null), [{ step: 2, text: "check is not approved in the Actions sheet" }]);
    }),
    test_("a gap in the steps is a problem", () => {
      assertEqual_(workflowProblems_([steps[0], { step: 3, action: "require", field: "Name", value: "" }], ["require"], ["Name"], null), [{ step: 3, text: "steps must be numbered 1 to 2 without gaps" }]);
    }),
    test_("the fingerprint changes with an approval", () => {
      assertEqual_(fingerprint_(steps, ["require", "check"]) === fingerprint_(steps, ["require"]), false);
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
