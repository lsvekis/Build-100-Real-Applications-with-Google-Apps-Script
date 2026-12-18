/**
 * Tests for matchRule(), emailOf(), readRules() and readSettings() in Code.gs.
 * They use plain values and never touch Gmail.
 * Run runAllTests; results appear in the execution log.
 */
function runAllTests() {
  const rules = readRules([
    ["Finance", "", "invoice", "", "No"],
    ["Security", "bank.example", "sign-in", "", "No"],
    ["Newsletters", "", "", "unsubscribe", "Yes"]
  ]);
  const mail = (from, subject, body) => ({ from, subject, body });
  const results = [
    test_("a rule matches when its condition matches", () => {
      assertEqual_(matchRule(mail("billing@x.example", "invoice 12", ""), rules).label, "Finance");
    }),
    test_("a rule with two conditions needs both", () => {
      assertEqual_([matchRule(mail("alerts@bank.example", "new sign-in", ""), rules).label, matchRule(mail("statements@bank.example", "your statement", "sign-in to view"), rules)], ["Security", null]);
    }),
    test_("the first matching rule wins", () => {
      assertEqual_(matchRule(mail("a@x.example", "invoice", "unsubscribe here"), rules).label, "Finance");
    }),
    test_("the archive setting is read as Yes or not", () => {
      assertEqual_(rules.map(r => r.archive), [false, false, true]);
    }),
    test_("the sender's address is taken from the display form", () => {
      assertEqual_(emailOf("Bank Alerts <Alerts@Bank.example>"), "alerts@bank.example");
    }),
    test_("a rule without any condition is rejected", () => {
      let message = "";
      try { readRules([["Misc", "", "", "", "No"]]); } catch (e) { message = e.message; }
      assertEqual_(message, "Label Rules row 2: give at least one of From Contains, Subject Contains or Body Contains.");
    }),
    test_("Max Threads must be between 1 and 500", () => {
      let message = "";
      try { readSettings([["Search", "in:inbox"], ["Max Threads", 900]]); } catch (e) { message = e.message; }
      assertEqual_(message, "Label Settings: Max Threads must be between 1 and 500.");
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
