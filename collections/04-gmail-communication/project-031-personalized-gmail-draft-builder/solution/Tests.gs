/**
 * Tests for fillTemplate(), unfilledPlaceholders(), validateRecipient() and
 * readSettings() in Code.gs. They use plain values and never touch Gmail.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const tz = "America/Toronto";
  const rec = { _row: 2, Name: "Ana Silva", Email: "ana@example.com", Plan: "Pro", "Renewal Date": new Date(2026, 3, 1) };
  const S = [["Setting", "Value"], ["Subject", "Hi"], ["Body", "Text"]];
  const results = [
    test_("placeholders are replaced by column values", () => {
      assertEqual_(fillTemplate("{{Plan}} plan", rec, tz), "Pro plan");
    }),
    test_("First Name is the first word of Name", () => {
      assertEqual_(fillTemplate("Hi {{First Name}}", rec, tz), "Hi Ana");
    }),
    test_("dates are written as words", () => {
      assertEqual_(fillTemplate("on {{Renewal Date}}", rec, tz), "on April 1, 2026");
    }),
    test_("unknown placeholders are kept and reported once", () => {
      assertEqual_(unfilledPlaceholders(fillTemplate("{{Plann}} {{Plann}}", rec, tz)), ["{{Plann}}"]);
    }),
    test_("an address without a dot after @ is invalid", () => {
      assertEqual_(validateRecipient({ _row: 3, Name: "B", Email: "b@example" }, {}), "invalid email address");
    }),
    test_("the second row with the same address is a duplicate", () => {
      const seen = {};
      validateRecipient({ _row: 2, Name: "A", Email: "a@example.com" }, seen);
      assertEqual_(validateRecipient({ _row: 5, Name: "A2", Email: "A@example.com " }, seen), "duplicate of row 2");
    }),
    test_("Max Drafts defaults to 20 when blank", () => {
      assertEqual_(readSettings(S).maxDrafts, 20);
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
