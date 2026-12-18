/**
 * Tests for Code.gs and Gemini.gs. They use plain values only and never
 * call Gemini or touch Gmail. Run runAllTests.
 */
function runAllTests() {
  const source = "Invoice INV-2207 was due on 2026-03-01; pay at https://pay.example.com/inv-2207";
  const email = (subject, body) => ({ subject: subject, body: body });
  const results = [
    test_("a clean email has no issues", () => {
      assertEqual_(checkEmail(email("Invoice INV-2207", "Hi Tom,\nPlease pay at https://pay.example.com/inv-2207.\nSam"), source), []);
    }),
    test_("a placeholder is reported", () => {
      assertEqual_(checkEmail(email("Hello", "Thanks,\n[Your name]"), source), ["placeholder [Your name]"]);
    }),
    test_("a template tag is reported", () => {
      assertEqual_(checkEmail(email("Hi {{name}}", "Body"), source), ["placeholder {{name}}"]);
    }),
    test_("an email address that is not in the request is reported", () => {
      assertEqual_(checkEmail(email("Hello", "Copy finance@example.com"), source), ["address not in the request: finance@example.com"]);
    }),
    test_("a new address is not a valid To", () => {
      assertEqual_([ADDRESS.test("tom.becker@example.com"), ADDRESS.test("sam at example dot com")], [true, false]);
    }),
    test_("only new, rewrite, waiting and failed rows get new text", () => {
      assertEqual_(["", "Rewrite", "Waiting for a pasted answer", "Failed: x", "Ready for review", "Approved", "Draft created"].map(needsText_), [true, true, true, true, false, false, false]);
    }),
    test_("a long subject breaks the schema", () => {
      assertEqual_(schemaProblems_({ subject: new Array(80).join("x") + "xx", body: "b" }, emailSchema(), "answer"), ["answer.subject is longer than 78 characters"]);
    }),
    test_("subject and body are required", () => {
      assertEqual_(schemaProblems_({ subject: "s" }, emailSchema(), "answer"), ["answer.body is missing"]);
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
